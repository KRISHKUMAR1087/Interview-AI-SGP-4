import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  MessageSquare,
  Brain,
  Clock,
  Sparkles,
  AlertCircle,
  X
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "@/services/api";
import { useExamSecurity } from "@/hooks/useExamSecurity";
import { ExamSecurityBanner } from "@/components/ExamSecurityBanner";

// --- Types & Interfaces ---

interface Question {
  id: number;
  text: string;
  focus: string;
}

// Extend Window interface for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

type InterviewPhase = "intro" | "asking" | "listening" | "processing" | "feedback" | "completed";

export default function InterviewSession() {
  const navigate = useNavigate();
  const location = useLocation();
  const { type, role, company, categories } = location.state || {};
  // If categories array exists, use it. Otherwise default to single 'type' inside array.
  const activeCategories = (categories && categories.length > 0) ? categories : (type ? [type] : []);

  // --- State ---
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentQuestionText, setCurrentQuestionText] = useState("Initializing interview...");
  const [phase, setPhase] = useState<InterviewPhase>("intro");
  const [transcript, setTranscript] = useState("");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [violationCount, setViolationCount] = useState(0);

  // Helper to determine current category based on index
  const getCurrentCategory = (index: number) => {
    if (activeCategories.length === 0) return "General";
    // If we have 3 categories and 15 questions, each gets 5.
    // If we have fewer, we cycle or just stay on one.
    // Logic: 0-4 -> Cat 0, 5-9 -> Cat 1, 10-14 -> Cat 2

    // Safety check if we have more questions than implied by categories (e.g. single cat)
    if (activeCategories.length === 1) return activeCategories[0];

    const catIndex = Math.floor(index / 5);
    return activeCategories[catIndex] || activeCategories[activeCategories.length - 1]; // fallback to last
  };

  const getNextCategory = (index: number) => {
    // We need the category for the question *after* the current one.
    // currentQuestionIndex is the one we just answered.
    // So we want the category for currentQuestionIndex + 1.
    return getCurrentCategory(index + 1);
  };

  // Media State
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [permissionError, setPermissionError] = useState("");
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Initialize exam security
  const { getViolationCount, resetViolationCount } = useExamSecurity({
    enabled: !isLoading,
    onSecurityViolation: (violationType) => {
      setViolationCount(prev => prev + 1);
      console.warn(`Interview Security Violation: ${violationType}`);
    },
    disableScreenCapture: true,
    disableKeybinds: true,
    enforceFullscreen: false,
    disabledKeybinds: ['ctrl+r', 'ctrl+c', 'ctrl+v', 'ctrl+shift+i', 'ctrl+shift+c', 'ctrl+shift+j', 'f12']
  });

  // Update violation count from hook
  useEffect(() => {
    if (!isLoading) {
      const interval = setInterval(() => {
        setViolationCount(getViolationCount());
      }, 500);
      return () => clearInterval(interval);
    }
  }, [isLoading, getViolationCount]);

  // Live Data & History
  const [interviewHistory, setInterviewHistory] = useState<any[]>([]);
  const [scores, setScores] = useState({
    technical: 0,
    communication: 0,
    confidence: 0,
    count: 0
  });
  // New state for showing scores of the *current* answer
  const [lastScores, setLastScores] = useState<{
    technical: number;
    communication: number;
    confidence: number;
    problemSolving?: number;
  } | null>(null);

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<any>(null);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
  const hasStartedRef = useRef(false);

  // --- Effects ---

  // --- Constants ---
  const PYTHON_API_URL = "http://localhost:8000";

  // --- Effects ---

  // Initialize Interview
  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    const startSession = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          toast.error("You must be logged in to start an interview.");
          navigate("/login");
          return;
        }
        const headers = { 'x-auth-token': token };

        // 1. Determine initial category
        const initialCategory = getCurrentCategory(0);

        // 2. Call Python Backend to Generate Question
        // NOTE: We are using a different library or direct axios call to Python Service
        const response = await api.post(PYTHON_API_URL + '/generate-question', {
          role: role || "Software Engineer",
          type: type || "Behavioral",
          category: initialCategory,
          history: []
        }, { headers });

        if (response.data.success) {
          setCurrentQuestionText(response.data.question);
          setIsLoading(false);
          // Start the flow
          setTimeout(() => {
            askQuestion(response.data.question);
          }, 1000);
        }
      } catch (error: any) {
        console.error("Failed to start interview:", error);

        if (error.response && error.response.status === 401) {
          toast.error("Session expired. Please login again.");
          navigate("/login");
        } else if (error.code === "ERR_NETWORK") {
          toast.error("Cannot connect to AI Server (Port 8000). Is it running?");
        } else {
          toast.error(`Error: ${error.response?.data?.detail || "Failed to start interview"}`);
        }
        // Don't navigate away immediately on connection error so user can read toast, 
        // but maybe stop loading state?
        setIsLoading(false);
      }
    };

    startSession();
  }, [type, role, company, navigate]);


  // --- Effects ---

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Camera & Mic Access
  useEffect(() => {
    const enableMedia = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setIsMicOn(true);
        setIsVideoOn(true);
        setPermissionError("");
      } catch (err) {
        console.error("Error accessing media:", err);
        setPermissionError(`Could not access camera/microphone: ${err.name} - ${err.message}`);
        setIsMicOn(false);
        setIsVideoOn(false);
      }
    };
    enableMedia();
    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, []);


  // --- Functions ---

  const speak = (text: string, callback?: () => void) => {
    window.speechSynthesis.cancel();

    let voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        voices = window.speechSynthesis.getVoices();
        doSpeak(text, callback);
      };
    } else {
      doSpeak(text, callback);
    }
  };

  const doSpeak = (text: string, callback?: () => void) => {
    const utterance = new SpeechSynthesisUtterance(text);
    // Optional: Set voice, rate, pitch
    // utterance.rate = 1.0; 

    utterance.onend = () => {
      speechRef.current = null;
      if (callback) callback();
    };

    utterance.onerror = (e) => {
      console.error("Speech synthesis error", e);
      if (callback) callback(); // Proceed anyway
    };

    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error("Speech recognition not supported in this browser.");
      return;
    }

    // Reset transcript for new answer
    setTranscript("");

    const SpeechRecognition = window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      // setIsMicOn(true); 
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        } else {
          // You could handle interim results separately if needed
        }
      }
      if (finalTranscript) {
        setTranscript(prev => prev + finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setPhase("processing");
    // Small delay to ensure final transcript is captured? 
    // Usually onresult fires before we get here or shortly after stops. 
    // We'll call submit immediately for now.
    handleSubmitAnswer();
  };

  const askQuestion = (text: string) => {
    setPhase("asking");
    setTranscript(""); // Clear previous answer
    speak(text, () => {
      setPhase("listening");
      startListening();
    });
  };

  const handleSubmitAnswer = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { 'x-auth-token': token } : {};

      // Determine correct type for THIS question and NEXT question
      const currentCategory = getCurrentCategory(currentQuestionIndex);
      const nextCategory = getNextCategory(currentQuestionIndex);

      // 1. Evaluate Answer (Python Backend)
      const evalResponse = await api.post(PYTHON_API_URL + '/evaluate-answer', {
        question: currentQuestionText,
        answer: transcript || "(No audio detected)",
        role: role || "Software Engineer"
      }, { headers });

      if (!evalResponse.data) {
        throw new Error('No response data from evaluation');
      }

      if (!evalResponse.data.success) {
        console.error("Evaluation failed:", evalResponse.data);
        toast.error("Failed to evaluate answer. Please try again.");
        setPhase("listening");
        return;
      }

      const evalData = evalResponse.data.data;
      if (!evalData) {
        throw new Error('No evaluation data in response');
      }

      // Safely extract scores with defaults
      const scores = evalData.scores || { technical: 0, communication: 0, confidence: 0 };
      const feedback = evalData.feedback || "Good attempt. Let's move to the next question.";
      const ideal_answer = evalData.ideal_answer || "";

      // Validate scores
      const validScores = {
        technical: Math.min(100, Math.max(0, scores.technical || 0)),
        communication: Math.min(100, Math.max(0, scores.communication || 0)),
        confidence: Math.min(100, Math.max(0, scores.confidence || 0))
      };

      // Update history and scores
      const newHistoryItem = {
        question: currentQuestionText,
        answer: transcript || "(No answer provided)",
        feedback: feedback,
        scores: validScores,
        category: currentCategory
      };

      setInterviewHistory(prev => [...prev, newHistoryItem]);
      setScores(prev => ({
        technical: prev.technical + validScores.technical,
        communication: prev.communication + validScores.communication,
        confidence: prev.confidence + validScores.confidence,
        count: prev.count + 1
      }));

      setLastScores({
        technical: validScores.technical,
        communication: validScores.communication,
        confidence: validScores.confidence,
        problemSolving: 0
      });

      setPhase("feedback");

      // 2. Generate Next Question (Python Backend)
      speak(feedback, async () => {
        // Check if we reached question limit (15)
        if (currentQuestionIndex + 1 >= 15) {
          setPhase("completed");
          handleFinishInterview([...interviewHistory, newHistoryItem]);
        } else {
          // Fetch Next Question
          try {
            const nextQResponse = await api.post(PYTHON_API_URL + '/generate-question', {
              role: role || "Software Engineer",
              type: type || "Behavioral",
              category: nextCategory,
              history: [...interviewHistory, newHistoryItem].map(h => `Q: ${h.question} A: ${h.answer}`)
            }, { headers });

            if (nextQResponse.data && nextQResponse.data.success && nextQResponse.data.question) {
              const nextQuestion = nextQResponse.data.question;
              setCurrentQuestionIndex(prev => prev + 1);
              setCurrentQuestionText(nextQuestion);
              askQuestion(nextQuestion);
            } else {
              throw new Error("Invalid question response format");
            }
          } catch (err) {
            console.error("Error generating next question:", err);
            toast.error("Failed to generate next question. Please try refreshing or restarting.");
            // Option to retry or move to results
            setTimeout(() => {
              handleFinishInterview([...interviewHistory, newHistoryItem]);
            }, 2000);
          }
        }
      });

    } catch (error) {
      console.error("Error processing answer:", error);
      toast.error(`Error processing answer: ${error instanceof Error ? error.message : "Unknown error"}`);
      setPhase("listening");
    }
  };

  const handleFinishInterview = async (finalHistory: any[]) => {
    // ... existing logic ...
    // Stop media
    if (stream) stream.getTracks().forEach(track => track.stop());
    window.speechSynthesis.cancel();
    if (recognitionRef.current) recognitionRef.current.stop();

    // Calculate final averages
    const count = finalHistory.length || 1;
    // Recalculate from final history to be sure
    const totalTech = finalHistory.reduce((acc, item) => acc + (item.scores?.technical || 0), 0);
    const totalComm = finalHistory.reduce((acc, item) => acc + (item.scores?.communication || 0), 0);
    const totalConf = finalHistory.reduce((acc, item) => acc + (item.scores?.confidence || 0), 0);
    const totalProb = finalHistory.reduce((acc, item) => acc + (item.scores?.problemSolving || 0), 0);

    const avgTech = Math.round(totalTech / count);
    const avgComm = Math.round(totalComm / count);
    const avgConf = Math.round(totalConf / count);
    const avgProb = Math.round(totalProb / count);
    const overall = Math.round((avgTech + avgComm + avgConf + avgProb) / 4);

    // Map history to answers format for Results page
    const formattedAnswers = finalHistory.map((item, index) => {
      const itemAvg = ((item.scores?.technical || 0) + (item.scores?.communication || 0) + (item.scores?.confidence || 0)) / 3;
      return {
        questionNumber: index + 1,
        question: item.question,
        transcript: item.answer,
        feedback: item.feedback,
        score: Math.round((itemAvg / 100) * 20) // Scale to 20
      };
    });

    const getAssessment = (score: number) => {
      if (score > 80) return "Excellent demonstrated ability.";
      if (score > 60) return "Good understanding shown.";
      return "Needs improvement in this area.";
    };

    const resultsData = {
      overallScore: overall,
      recommendation: overall > 75 ? "Hire" : "Further Interview",
      duration: formatTime(elapsedTime),
      questionsAnswered: finalHistory.length,
      categories: [
        { name: "Communication", score: avgComm, color: "from-blue-500 to-indigo-500" },
        { name: "Technical", score: avgTech, color: "from-primary to-cyan-400" },
        { name: "Confidence", score: avgConf, color: "from-accent to-orange-400" },
        { name: "Problem Solving", score: avgProb, color: "from-green-500 to-emerald-400" }
      ],
      transcript: finalHistory,
      answers: formattedAnswers,
      strengths: [
        "Completed full interview session.",
        "Demonstrated ability to answer dynamic questions.",
      ],
      improvements: [
        "Review specific feedback for each question in the transcript.",
      ],
      tips: [
        "Practice consistently.",
      ],
      transcriptAnalysis: {
        overallAssessment: overall > 75 ? "Strong performance. The candidate demonstrated good competency." : "Fair performance with room for improvement.",
        technicalSkills: getAssessment(avgTech),
        communicationSkills: getAssessment(avgComm),
        problemSolving: getAssessment(avgProb),
        strengths: ["Completed interview", "Responded to all questions"],
        improvements: ["See detailed feedback"]
      }
    };

    // Save to backend (NODE BACKEND - existing)
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await api.post('/api/interviews', {
          type: 'ai_interview',
          data: {
            interviewType: type || 'Behavioral',
            targetRole: role || 'Software Engineer',
            targetCompany: company || 'Tech Corp',
            overallScore: resultsData.overallScore,
            communicationScore: avgComm,
            technicalScore: avgTech,
            problemSolvingScore: avgProb,
            confidenceScore: avgConf,
            durationSeconds: elapsedTime,
            questionsAnswered: resultsData.questionsAnswered,
            transcript: resultsData.transcript,
            strengths: resultsData.strengths,
            improvements: resultsData.improvements,
            recommendation: resultsData.recommendation
          }
        }, { headers: { 'x-auth-token': token } });
      }
    } catch (error) {
      console.error("Failed to save interview:", error);
    }

    navigate("/interview/results", { state: resultsData });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getPhaseLabel = () => {
    switch (phase) {
      case "asking": return "AI is speaking...";
      case "listening": return "Listening to you...";
      case "processing": return "AI is analyzing...";
      case "feedback": return "AI is giving feedback...";
      case "completed": return "Interview Completed!";
      default: return "Preparing...";
    }
  };

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <header className="border-b border-white/10 flex-shrink-0 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-lg">
                AI Interview<span className="text-primary">Pro</span>
              </span>
            </Link>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="font-mono">{formatTime(elapsedTime)}</span>
              </div>
              <div className="flex gap-2">
                {/* Current Category Badge */}
                <div className="badge badge-outline text-xs px-2 py-1 rounded-full border-primary border text-primary">
                  Topic: {getCurrentCategory(currentQuestionIndex)}
                </div>
                <div className="badge badge-outline text-xs px-2 py-1 rounded-full border border-white/20">
                  {type} - {role}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 overflow-hidden flex flex-col items-center justify-center">
        <div className="flex flex-col w-full max-w-6xl h-full gap-4">

          {/* Security Banner */}
          <ExamSecurityBanner
            title="AI Interview - Security Active"
            showCamera={true}
            cameraActive={isVideoOn}
            showViolationCount={true}
            violationCount={violationCount}
          />

          {/* Video Grid */}
          <div className="grid lg:grid-cols-2 gap-4 flex-grow min-h-0">

            {/* AI Avatar Pane */}
            <div className="glass-card p-4 flex flex-col relative overflow-hidden rounded-2xl border border-white/10 bg-black/40 h-full">
              <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-[10px] font-medium text-primary uppercase tracking-wider">AI Interviewer</span>
              </div>

              <div className="flex-grow flex items-center justify-center relative">
                {/* Visualizer Rings */}
                {phase === 'asking' || phase === 'feedback' ? (
                  <>
                    <motion.div
                      className="absolute border-2 border-primary/20 rounded-full w-32 h-32 md:w-40 md:h-40"
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.2, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  </>
                ) : null}

                <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-gradient-to-br from-gray-800 to-black border-4 border-white/10 flex items-center justify-center shadow-2xl relative z-10">
                  <Brain className={`w-10 h-10 md:w-12 md:h-12 ${phase === 'asking' || phase === 'feedback' ? 'text-primary' : 'text-gray-500'} transition-colors duration-500`} />
                </div>
              </div>

              <div className="mt-2 text-center space-y-1 h-8">
                <p className="text-sm md:text-base font-medium text-white">{getPhaseLabel()}</p>
              </div>

              {/* Score Overlay during Feedback */}
              <AnimatePresence>
                {phase === 'feedback' && lastScores && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md rounded-xl p-3 border border-white/10"
                  >
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Confidence</span>
                        <span className={`font-bold ${lastScores.confidence > 75 ? 'text-green-400' : 'text-orange-400'}`}>
                          {lastScores.confidence}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Comm.</span>
                        <span className={`font-bold ${lastScores.communication > 75 ? 'text-blue-400' : 'text-yellow-400'}`}>
                          {lastScores.communication}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Camera Pane */}
            <div className="glass-card p-0 flex flex-col relative overflow-hidden rounded-2xl border border-white/10 bg-black h-full">
              {/* Protected Label */}
              <div className="absolute top-3 right-3 z-10 flex items-center gap-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg border border-green-500/30">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-[10px] font-medium text-green-400 uppercase tracking-wider">Encrypted</span>
              </div>

              {isVideoOn && !permissionError ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover transform scale-x-[-1]"
                />
              ) : (
                <div className="flex-grow flex items-center justify-center text-muted-foreground flex-col gap-4 p-6 text-center">
                  <VideoOff className="w-12 h-12" />
                  <p className="text-sm">Camera off</p>
                </div>
              )}

              {/* Overlay Controls */}
              <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/90 to-transparent flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isMicOn ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-[10px] font-medium text-white/80 uppercase tracking-wider">
                    {isMicOn ? 'Mic Active' : 'Muted'}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Current Question Section */}
          <div className="glass-card p-4 border border-white/10 rounded-2xl bg-[#0a0a0a] flex-shrink-0 max-h-[150px] overflow-y-auto">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-1">
                <MessageSquare className="w-4 h-4 text-blue-400" />
              </div>
              <div className="space-y-1 flex-grow">
                <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Question {currentQuestionIndex + 1} of 15
                </h3>
                <p className="text-lg font-display font-medium text-white leading-tight">
                  {currentQuestionText}
                </p>

                {transcript && (
                  <div className="mt-2 p-2 bg-white/5 rounded-lg border border-white/5">
                    <p className="text-xs text-gray-400 mb-0.5">Draft:</p>
                    <p className="text-sm text-gray-200 line-clamp-2">{transcript}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Control Bar */}
          <div className="flex items-center justify-center gap-4 py-2 flex-shrink-0">
            <Button
              variant="outline"
              size="icon"
              className={`w-10 h-10 rounded-full border-white/10 ${isVideoOn ? 'bg-white/5 text-white' : 'bg-red-500/20 text-red-500 border-red-500/50'}`}
              onClick={() => setIsVideoOn(!isVideoOn)}
            >
              {isVideoOn ? <VideoIcon className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
            </Button>

            {/* Main Action Button */}
            {phase === 'listening' ? (
              <Button
                size="lg"
                className="h-14 w-14 rounded-full bg-red-500 hover:bg-red-600 shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all scale-100 hover:scale-105"
                onClick={stopListening}
              >
                <div className="w-5 h-5 bg-white rounded-md" />
              </Button>
            ) : (
              <Button
                size="lg"
                className={`h-14 w-14 rounded-full shadow-lg transition-all scale-100 hover:scale-105 ${phase === 'asking' || phase === 'processing' || phase === 'feedback' ? 'bg-gray-700 opacity-50 cursor-not-allowed' : 'bg-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(var(--primary-rgb),0.4)]'}`}
                onClick={() => {
                  // If manually triggering listen
                  speak(currentQuestionText, () => {
                    setPhase("listening");
                    startListening();
                  });
                }}
                disabled={phase === 'asking' || phase === 'processing' || phase === 'feedback'}
              >
                <Mic className="w-7 h-7" />
              </Button>
            )}

            <Button
              variant="outline"
              size="icon"
              className={`w-10 h-10 rounded-full border-white/10 ${isMicOn ? 'bg-white/5 text-white' : 'bg-red-500/20 text-red-500 border-red-500/50'}`}
              onClick={() => setIsMicOn(!isMicOn)}
            >
              {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </Button>

            <div className="w-px h-8 bg-white/10 mx-2" />

            <Button
              variant="destructive"
              size="icon"
              className="w-10 h-10 rounded-full bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20 hover:text-red-400"
              onClick={() => handleFinishInterview(interviewHistory)}
              title="End Interview"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

        </div>
      </main>
    </div>
  );
}
