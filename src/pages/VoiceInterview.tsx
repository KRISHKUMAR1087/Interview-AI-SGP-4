import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, PhoneOff, Volume2, User } from "lucide-react";
import { toast } from "sonner";
import api from "@/services/api";

type Phase = "init" | "greeting" | "listening" | "processing" | "speaking" | "end";

declare global {
    interface Window {
        webkitSpeechRecognition: any;
    }
}

export default function VoiceInterview() {
    const navigate = useNavigate();
    const location = useLocation();
    const { type, role, company, categories } = location.state || {};

    // State
    const [phase, setPhase] = useState<Phase>("init");
    const [transcript, setTranscript] = useState("");
    const [aiMessage, setAiMessage] = useState("");
    const [isMicOn, setIsMicOn] = useState(true);
    const [history, setHistory] = useState<any[]>([]);

    // Refs
    const recognitionRef = useRef<any>(null);
    const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
    const hasInitialized = useRef(false);

    // --- Voice Logic ---

    const speak = (text: string, onEnd?: () => void) => {
        window.speechSynthesis.cancel();

        // Ensure voices are loaded (Chrome quirk)
        let voices = window.speechSynthesis.getVoices();
        if (voices.length === 0) {
            window.speechSynthesis.onvoiceschanged = () => {
                voices = window.speechSynthesis.getVoices();
                doSpeak(text, voices, onEnd);
            };
        } else {
            doSpeak(text, voices, onEnd);
        }
    };

    const doSpeak = (text: string, voices: SpeechSynthesisVoice[], onEnd?: () => void) => {
        const utterance = new SpeechSynthesisUtterance(text);

        const indianVoice = voices.find(v => v.lang === 'en-IN' && v.name.toLowerCase().includes('female'))
            || voices.find(v => v.lang === 'en-IN')
            || voices.find(v => v.name.includes('India'))
            || voices[0];

        if (indianVoice) utterance.voice = indianVoice;

        // Adjust for a "Human" feel
        utterance.rate = 1.0;
        utterance.pitch = 1.05;

        setPhase("speaking");

        utterance.onend = () => {
            speechRef.current = null;
            if (onEnd) onEnd();
        };

        utterance.onerror = (e) => {
            console.error("TTS Error", e);
            speechRef.current = null;
            if (onEnd) onEnd(); // Proceed anyway
        };

        speechRef.current = utterance;
        window.speechSynthesis.speak(utterance);
    }

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
            toast.error("Speech recognition not supported.");
            return;
        }

        // Stop any current recognition
        if (recognitionRef.current) recognitionRef.current.stop();

        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US'; // User speaks English

        recognition.onstart = () => {
            setPhase("listening");
            setIsMicOn(true);
        };

        recognition.onresult = (event: any) => {
            let final = "";
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    final += event.results[i][0].transcript;
                } else {
                    setTranscript(event.results[i][0].transcript);
                }
            }

            if (final) {
                recognition.stop();
                handleUserResponse(final);
            }
        };

        recognition.onerror = (e: any) => {
            console.error("Speech error", e);
            if (e.error === 'no-speech') {
                // Don't change phase, just let onend restart it
            } else {
                // For other errors, maybe show toast
                // toast.error("Microphone error: " + e.error);
            }
        };

        recognition.onend = () => {
            // Automatically restart if we are supposed to be listening and haven't processed input yet
            if (phase === "listening" && !speechRef.current) {
                try {
                    recognition.start();
                } catch (e) {
                    // Ignore if already started
                }
            }
        };

        recognitionRef.current = recognition;
        try {
            recognition.start();
        } catch (e) {
            console.error("Start error", e);
        }
    };

    const handleUserResponse = async (userText: string) => {
        setPhase("processing");
        setTranscript(userText);

        const newHistory = [...history, { role: "user", content: userText }];
        setHistory(newHistory);

        try {
            const res = await api.post(`/api/voice/chat`, {
                message: userText,
                history: newHistory,
                context: { role, company, categories }
            });

            if (res.data.success) {
                const reply = res.data.reply;
                setAiMessage(reply);
                setHistory(prev => [...prev, { role: "ai", content: reply }]);

                speak(reply, () => {
                    setPhase("listening");
                    setTimeout(startListening, 500); // Small pause before listening
                });
            }
        } catch (err) {
            console.error("Chat error:", err);
            toast.error("Connection interrupted.");
            setPhase("listening");
        }
    };

    // --- Cycle ---

    useEffect(() => {
        if (hasInitialized.current) return;
        hasInitialized.current = true;

        const init = async () => {
            // Init voices
            window.speechSynthesis.getVoices();

            try {
                const res = await api.post(`/api/voice/start`, {
                    type: type || "General",
                    role: role || "Candidate",
                    company: company || "Company",
                    categories: categories || ["General"]
                });

                if (res.data.success) {
                    setAiMessage(res.data.message);
                    speak(res.data.message, () => {
                        setPhase("listening");
                        startListening();
                    });
                }
            } catch (err) {
                console.error("Init failed", err);
                toast.error("Failed to start session.");
            }
        };

        init();

        return () => {
            window.speechSynthesis.cancel();
            if (recognitionRef.current) recognitionRef.current.stop();
        };
    }, []);

    // --- UI ---

    return (
        <div className="h-screen w-full bg-slate-50 flex flex-col items-center justify-between py-12 px-4 relative overflow-hidden font-sans">

            {/* Background Blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
            <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />
            <div className="absolute bottom-[-10%] left-[20%] w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000" />

            {/* Header */}
            <header className="z-10 flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 px-4 py-1.5 bg-white/50 backdrop-blur-md rounded-full border border-gray-200 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Live Call • Mira (HR)</span>
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-gray-800">{company || "Interview Session"}</h1>
                <p className="text-sm text-gray-500">{role || "Candidate Evaluation"}</p>
            </header>

            {/* Visualization */}
            <main className="z-10 flex-grow flex flex-col items-center justify-center w-full max-w-2xl gap-8">

                {/* Avatar/Visualizer */}
                <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
                    {/* Ripple Effect when speaking */}
                    {phase === "speaking" && (
                        <>
                            <motion.div
                                className="absolute inset-0 bg-purple-500/20 rounded-full"
                                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.0, 0.3] }}
                                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            />
                            <motion.div
                                className="absolute inset-0 bg-purple-500/20 rounded-full"
                                animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.0, 0.2] }}
                                transition={{ duration: 2, delay: 0.5, repeat: Infinity, ease: "easeInOut" }}
                            />
                        </>
                    )}

                    <div className="relative w-32 h-32 md:w-40 md:h-40 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center shadow-xl mb-4">
                        <User className="w-16 h-16 text-white/90" />

                        {/* Status Indicator Badge */}
                        <div className="absolute -bottom-2 px-3 py-1 bg-white rounded-full shadow-md border border-gray-100 flex items-center gap-1.5">
                            {phase === "speaking" && <Volume2 className="w-3 h-3 text-purple-600" />}
                            {phase === "listening" && <Mic className="w-3 h-3 text-green-600" />}
                            <span className="text-xs font-bold text-gray-700">
                                {phase === "speaking" ? "Speaking" : phase === "listening" ? "Listening" : "Thinking"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Captions */}
                <div className="text-center space-y-4 px-6 min-h-[100px]">
                    <p className={`text-lg md:text-xl font-medium leading-relaxed transition-opacity duration-300 ${phase === "listening" ? "text-gray-400 italic" : "text-gray-800"}`}>
                        {phase === "speaking" ? aiMessage : `"${transcript}"`}
                    </p>
                </div>

            </main>

            {/* Controls */}
            <footer className="z-10 w-full max-w-md flex items-center justify-center gap-6 pb-8">
                <Button
                    variant="outline"
                    size="icon"
                    className="w-12 h-12 rounded-full border-2 border-gray-200 bg-white hover:bg-gray-50 shadow-sm"
                    onClick={() => setIsMicOn(!isMicOn)}
                >
                    {isMicOn ? <Mic className="w-5 h-5 text-gray-700" /> : <MicOff className="w-5 h-5 text-red-500" />}
                </Button>

                <Button
                    className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 shadow-lg flex items-center justify-center"
                    onClick={() => navigate("/")}
                >
                    <PhoneOff className="w-8 h-8 text-white" />
                </Button>
            </footer>
        </div>
    );
}
