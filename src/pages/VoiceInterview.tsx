import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, PhoneOff, Volume2, User, Video, VideoOff } from "lucide-react";
import { toast } from "sonner";
import api from "@/services/api";
import { sarvamAI } from "@/services/sarvamAI";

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
    const [isVideoOn, setIsVideoOn] = useState(true);
    const [history, setHistory] = useState<any[]>([]);
    const [usingSarvam, setUsingSarvam] = useState(false);

    // Refs
    const recognitionRef = useRef<any>(null);
    const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const hasInitialized = useRef(false);

    // --- Voice Logic ---

    // Initialize camera/video
    useEffect(() => {
        if (!isVideoOn) {
            stopVideo();
            return;
        }

        const startVideo = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { width: { ideal: 1280 }, height: { ideal: 720 } },
                    audio: false 
                });
                
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    mediaStreamRef.current = stream;
                }
            } catch (err) {
                console.error("Video permission error:", err);
                toast.error("Cannot access camera. Please check permissions.");
                setIsVideoOn(false);
            }
        };

        startVideo();

        return () => {
            stopVideo();
        };
    }, [isVideoOn]);

    const stopVideo = () => {
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    };

    const speak = (text: string, onEnd?: () => void) => {
        // Try Sarvam AI first if configured
        if (usingSarvam) {
            speakWithSarvam(text, onEnd);
        } else {
            speakWithWebSpeech(text, onEnd);
        }
    };

    const speakWithSarvam = async (text: string, onEnd?: () => void) => {
        setPhase("speaking");
        try {
            const result = await sarvamAI.textToSpeech(text, {
                language: 'en',
                speaker: 'meera',
                speakingRate: 1.0,
                pitch: 1.0
            });

            if (result.success && result.audioBase64) {
                // Create audio element and play
                const audio = new Audio();
                audio.src = `data:audio/wav;base64,${result.audioBase64}`;
                
                audio.onended = () => {
                    speechRef.current = null;
                    if (onEnd) onEnd();
                };

                audio.onerror = () => {
                    console.error("Audio playback error");
                    if (onEnd) onEnd();
                };

                await audio.play();
            } else {
                throw new Error("Failed to generate speech");
            }
        } catch (err) {
            console.error("Sarvam TTS Error:", err);
            // Fallback to Web Speech API
            speakWithWebSpeech(text, onEnd);
        }
    };

    const speakWithWebSpeech = (text: string, onEnd?: () => void) => {
        window.speechSynthesis.cancel();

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
            if (onEnd) onEnd();
        };

        speechRef.current = utterance;
        window.speechSynthesis.speak(utterance);
    };

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
            toast.error("Speech recognition not supported.");
            return;
        }

        if (recognitionRef.current) recognitionRef.current.stop();

        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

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
        };

        recognition.onend = () => {
            if (phase === "listening" && !speechRef.current) {
                try {
                    recognition.start();
                } catch (e) {
                    // Ignore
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
                    setTimeout(startListening, 500);
                });
            }
        } catch (err) {
            console.error("Chat error:", err);
            toast.error("Connection interrupted.");
            setPhase("listening");
        }
    };

    // --- Initialization ---

    useEffect(() => {
        if (hasInitialized.current) return;
        hasInitialized.current = true;

        const init = async () => {
            // Check Sarvam AI status
            const sarvamStatus = await sarvamAI.getStatus();
            if (sarvamStatus.success && sarvamStatus.configured) {
                setUsingSarvam(true);
                toast.info("Using Sarvam AI for voice");
            }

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
            stopVideo();
        };
    }, []);

    // --- UI ---

    return (
        <div className="h-screen w-full bg-slate-900 flex flex-col items-center justify-between py-4 px-4 relative overflow-hidden font-sans">

            {/* Header - Compact */}
            <header className="z-10 flex flex-col items-center gap-1 mb-2">
                <div className="flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-gray-700 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">Live Interview • Mira</span>
                </div>
                <h1 className="text-lg md:text-xl font-bold text-white">{company || "Interview Session"}</h1>
            </header>

            {/* Main Content - Video Focus */}
            <main className="z-10 flex-grow flex flex-col lg:flex-row items-center justify-center w-full gap-4 mb-4">
                
                {/* Video Feed - Primary */}
                <div className="flex-1 w-full h-full max-w-3xl flex items-center justify-center bg-black rounded-lg overflow-hidden shadow-2xl border border-green-500/30">
                    {isVideoOn ? (
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                            <div className="flex flex-col items-center gap-3">
                                <VideoOff className="w-12 h-12 text-gray-500" />
                                <p className="text-gray-400 text-sm">Camera is off</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* AI Status & Chat - Secondary */}
                <div className="w-full lg:w-96 flex flex-col gap-4">
                    {/* AI Avatar */}
                    <div className="relative flex justify-center">
                        {phase === "speaking" && (
                            <>
                                <motion.div
                                    className="absolute inset-0 bg-purple-500/20 rounded-full w-32 h-32 mx-auto"
                                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.0, 0.3] }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                />
                            </>
                        )}
                        <div className="relative w-24 h-24 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg border-2 border-purple-400">
                            <User className="w-12 h-12 text-white/90" />
                            <div className="absolute -bottom-1 px-2 py-1 bg-white rounded-full shadow-md border border-gray-100 flex items-center gap-1">
                                {phase === "speaking" && <Volume2 className="w-2 h-2 text-purple-600" />}
                                {phase === "listening" && <Mic className="w-2 h-2 text-green-600" />}
                                <span className="text-xs font-bold text-gray-700">
                                    {phase === "speaking" ? "Speaking" : phase === "listening" ? "Listening" : "Thinking"}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Chat Display */}
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 h-32 overflow-y-auto">
                        <p className={`text-sm leading-relaxed transition-opacity ${phase === "listening" ? "text-gray-400 italic" : "text-white"}`}>
                            {phase === "speaking" 
                                ? aiMessage 
                                : transcript 
                                    ? `"${transcript}"` 
                                    : "Listening..."}
                        </p>
                    </div>

                    {/* AI Provider Badge */}
                    <div className="text-xs text-center text-gray-400">
                        {usingSarvam ? (
                            <span className="text-blue-400">🎙️ Sarvam AI</span>
                        ) : (
                            <span>Web Audio API</span>
                        )}
                    </div>
                </div>

            </main>

            {/* Controls - Bottom */}
            <footer className="z-10 w-full flex items-center justify-center gap-4 pb-2">
                <Button
                    variant="outline"
                    size="icon"
                    className="w-10 h-10 rounded-full border-2 border-green-500 bg-green-500/10 hover:bg-green-500/20"
                    onClick={() => setIsVideoOn(!isVideoOn)}
                    title={isVideoOn ? "Turn off camera" : "Turn on camera"}
                >
                    {isVideoOn ? <Video className="w-4 h-4 text-green-400" /> : <VideoOff className="w-4 h-4 text-red-400" />}
                </Button>

                <Button
                    variant="outline"
                    size="icon"
                    className="w-10 h-10 rounded-full border-2 border-blue-500 bg-blue-500/10 hover:bg-blue-500/20"
                    onClick={() => setIsMicOn(!isMicOn)}
                    title={isMicOn ? "Mute" : "Unmute"}
                >
                    {isMicOn ? <Mic className="w-4 h-4 text-blue-400" /> : <MicOff className="w-4 h-4 text-red-400" />}
                </Button>

                <Button
                    className="w-12 h-12 rounded-full bg-red-600 hover:bg-red-700 shadow-lg"
                    onClick={() => navigate("/")}
                    title="End interview"
                >
                    <PhoneOff className="w-5 h-5 text-white" />
                </Button>
            </footer>
        </div>
    );
}
