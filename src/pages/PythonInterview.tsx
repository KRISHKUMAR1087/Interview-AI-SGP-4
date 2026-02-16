import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff, Volume2, Send } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { motion } from "framer-motion";

// Python Backend URL
const API_URL = "http://localhost:8000";

type Phase = "init" | "speaking_question" | "listening" | "processing" | "feedback" | "completed";

export default function PythonInterview() {
    const navigate = useNavigate();
    const location = useLocation();
    const { type, role, company, categories } = location.state || {};

    // State
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [phase, setPhase] = useState<Phase>("init");
    const [currentQuestion, setCurrentQuestion] = useState<string>("");
    const [currentQuestionId, setCurrentQuestionId] = useState<string>("");
    const [questionCount, setQuestionCount] = useState(0);
    const [transcript, setTranscript] = useState("");
    const [feedback, setFeedback] = useState("");
    const [isMicOn, setIsMicOn] = useState(true);

    // Refs
    const videoRef = useRef<HTMLVideoElement>(null);
    const recognitionRef = useRef<any>(null);
    const hasInitialized = useRef(false);

    // --- Init ---
    useEffect(() => {
        if (hasInitialized.current) return;
        hasInitialized.current = true;

        initSession();

        return () => {
            window.speechSynthesis.cancel();
            if (recognitionRef.current) recognitionRef.current.stop();
        };
    }, []);

    const initSession = async () => {
        try {
            // Media
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            if (videoRef.current) videoRef.current.srcObject = stream;

            // Start Backend Session
            const res = await axios.post(`${API_URL}/start-interview`, {
                role: role || "Software Engineer",
                company: company || "Tech Corp",
                categories: categories || ["General"],
                type: type || "Technical"
            });

            if (res.data.success) {
                setSessionId(res.data.session_id);
                // Get First Question
                fetchNextQuestion(res.data.session_id);
            }
        } catch (err) {
            console.error("Init Error:", err);
            toast.error("Failed to start interview. Is Python backend running?");
        }
    };

    const fetchNextQuestion = async (sessId: string) => {
        try {
            const res = await axios.get(`${API_URL}/get-question/${sessId}`);

            if (res.data.completed) {
                setPhase("completed");
                speak("Thank you. The interview is now complete. We will evaluate your results.");
                return;
            }

            const qData = res.data.question;
            setCurrentQuestion(qData.text);
            setCurrentQuestionId(qData.id);
            setQuestionCount(prev => prev + 1);
            setTranscript("");
            setFeedback("");

            // Speak Question
            speak(qData.text, () => {
                setPhase("listening");
                startListening();
            });

        } catch (err) {
            console.error("Fetch Q Error:", err);
            toast.error("Error fetching question.");
        }
    };

    // --- Voice ---

    const speak = (text: string, onEnd?: () => void) => {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 1.0;
        u.onend = () => {
            if (onEnd) onEnd();
        };
        setPhase("speaking_question");
        window.speechSynthesis.speak(u);
    };

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
            toast.error("Speech Recognition not supported.");
            return;
        }

        if (recognitionRef.current) recognitionRef.current.stop();

        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
            let final = "";
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) final += event.results[i][0].transcript;
                else setTranscript(event.results[i][0].transcript);
            }
            if (final) {
                setTranscript(final);
                recognition.stop();
                handleUserResponse(final);
            }
        };

        recognition.onError = (e: any) => console.error("Mic Error:", e);
        recognitionRef.current = recognition;
        recognition.start();
    };

    const handleUserResponse = async (ans: string) => {
        // User finished speaking. Submit?
        // Optional: Add a small delay or "Confirm" button? 
        // For "Real time", we just submit.
        await submitAnswer(ans);
    };

    const submitAnswer = async (ans: string) => {
        setPhase("processing");
        try {
            const res = await axios.post(`${API_URL}/submit-interview-answer`, {
                session_id: sessionId,
                question_id: currentQuestionId,
                answer: ans
            });

            if (res.data.success) {
                const fb = res.data.feedback;
                // AI Feedback is JSON string usually, or object
                // Let's assume backend returns parsed object or string
                // Logic in backend: returns `evaluation` dict.

                // Just proceed to next to keep flow fast? 
                // Or speak brief feedback?
                fetchNextQuestion(sessionId!);
            }
        } catch (err) {
            console.error(err);
            toast.error("Failed to submit answer.");
        }
    };

    // --- UI ---
    return (
        <div className="h-screen w-full bg-slate-900 text-white flex flex-col items-center p-6 relative overflow-hidden">

            {/* Header */}
            <div className="w-full max-w-5xl flex justify-between items-center mb-8 z-10">
                <div>
                    <h1 className="text-xl font-bold text-blue-400">AI Interview</h1>
                    <p className="text-sm text-slate-400">{role} @ {company}</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-slate-800 px-4 py-2 rounded-full border border-slate-700">
                        <span className="text-blue-400 font-mono font-bold">{questionCount}</span>
                        <span className="text-slate-500 font-mono">/15</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => navigate("/")}><PhoneOff className="text-red-500" /></Button>
                </div>
            </div>

            {/* Main Area */}
            <div className="flex-grow w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 z-10">

                {/* AI Avatar / Question */}
                <div className="flex flex-col justify-center items-center bg-slate-800/50 rounded-3xl p-8 border border-slate-700 relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-3xl pointer-events-none" />

                    {/* Visualizer */}
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-8 shadow-lg shadow-blue-500/20">
                        {phase === "speaking_question" && <Volume2 className="w-12 h-12 text-white animate-pulse" />}
                        {phase === "listening" && <Mic className="w-12 h-12 text-white" />}
                        {phase === "processing" && <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />}
                    </div>

                    <div className="text-center w-full">
                        <p className="text-blue-300 text-sm font-semibold uppercase tracking-wider mb-4">Current Question</p>
                        <p className="text-xl md:text-2xl font-light leading-relaxed">
                            {currentQuestion || "Initializing..."}
                        </p>
                    </div>
                </div>

                {/* User Video & Transcript */}
                <div className="flex flex-col gap-4">
                    <div className="flex-grow bg-black rounded-3xl overflow-hidden relative border border-slate-700 shadow-2xl">
                        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover opacity-80" />
                        <div className="absolute bottom-4 left-4">
                            <span className="px-3 py-1 bg-black/60 rounded-full text-xs font-mono text-white/70 border border-white/10">YOU</span>
                        </div>
                    </div>

                    <div className="h-48 bg-slate-800/50 rounded-3xl p-6 border border-slate-700 flex flex-col">
                        <p className="text-xs text-slate-400 font-semibold uppercase mb-2">Transcript</p>
                        <div className="flex-grow overflow-y-auto">
                            <p className="text-lg text-slate-200">{transcript || "Listening..."}</p>
                        </div>
                    </div>
                </div>

            </div>

            {/* Controls */}
            <div className="w-full max-w-md mt-8 flex items-center justify-center gap-4 z-10">
                {phase === "listening" && (
                    <Button
                        className="bg-red-500 hover:bg-red-600 w-full py-6 text-lg rounded-xl"
                        onClick={() => {
                            if (recognitionRef.current) recognitionRef.current.stop();
                            // handleUserResponse(transcript); // handled by onresult
                        }}
                    >
                        Stop Speaking
                    </Button>
                )}
                {phase === "speaking_question" && (
                    <p className="text-slate-400 animate-pulse">AI is speaking...</p>
                )}
            </div>

        </div>
    );
}
