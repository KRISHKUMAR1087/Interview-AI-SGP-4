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
import { sarvamAI } from "@/services/sarvamAI";
import { useExamSecurity } from "@/hooks/useExamSecurity";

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
  const { type, role, company, categories, difficulty, questionCount, focusAreas = [], topics = [] } = location.state || {};
  // If categories array exists, use it. Otherwise default to single 'type' inside array.
  const activeCategories = (categories && categories.length > 0) ? categories : (type ? [type] : []);
  const maxQuestions = questionCount || 15; // Use custom question count or default to 15
  const interviewDifficulty = difficulty || "Medium";
  const focusAreasConfig = focusAreas && focusAreas.length > 0 ? focusAreas : [];
  const topicsConfig = topics && topics.length > 0 ? topics : [];

  // --- State ---
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentQuestionText, setCurrentQuestionText] = useState("");
  const [phase, setPhase] = useState<InterviewPhase>("intro");
  const [transcript, setTranscript] = useState("");
  const [liveTranscript, setLiveTranscript] = useState(""); // Real-time transcription display
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [violationCount, setViolationCount] = useState(0);

  // Helper to determine current category based on index
  const getCurrentCategory = (index: number) => {
    if (activeCategories.length === 0) return "General";
    // If we have 3 categories and N questions, distribute evenly.
    // Logic: 0 to maxQuestions/categories.length-1 -> Cat 0, etc.

    if (activeCategories.length === 1) return activeCategories[0];

    const questionsPerCategory = Math.ceil(maxQuestions / activeCategories.length);
    const catIndex = Math.floor(index / questionsPerCategory);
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
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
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

        console.log("🚀 Starting interview with config:", {
          role: role || "Software Engineer",
          type: type || "Behavioral",
          category: initialCategory,
          difficulty: interviewDifficulty,
          topics: topicsConfig,
          focusAreas: focusAreasConfig,
          maxQuestions: maxQuestions
        });

        // 2. Call Python Backend to Generate Question with full config
        // NOTE: We are using a different library or direct axios call to Python Service
        const response = await api.post(PYTHON_API_URL + '/generate-question', {
          role: role || "Software Engineer",
          type: type || "Behavioral",
          category: initialCategory,
          history: [],
          difficulty: interviewDifficulty,
          topics: topicsConfig.length > 0 ? topicsConfig : undefined,
          focus_areas: focusAreasConfig.length > 0 ? focusAreasConfig : undefined,
          question_index: 1,
          total_questions: maxQuestions
        }, { headers });

        console.log("✅ Question generation response:", response.data);

        if (response.data.success) {
          setCurrentQuestionText(response.data.question);
          setIsLoading(false);
          // Start the flow
          setTimeout(() => {
            askQuestion(response.data.question);
          }, 1000);
        } else {
          console.error("❌ Question generation failed:", response.data);
          toast.error("Failed to generate question: " + (response.data.error || "Unknown error"));
          setIsLoading(false);
        }
      } catch (error: any) {
        console.error("❌ Failed to start interview:", error);

        if (error.response && error.response.status === 401) {
          toast.error("Session expired. Please login again.");
          navigate("/login");
        } else if (error.code === "ERR_NETWORK") {
          toast.error("❌ Cannot connect to AI Server (Port 8000). Is it running? Try: cd python_backend && python main.py");
        } else {
          const errorMsg = error.response?.data?.detail || error.message || "Failed to start interview";
          console.error("Error details:", errorMsg);
          toast.error(`Error: ${errorMsg}`);
        }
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
    if (!stream) {
      toast.error("Microphone access not available");
      return;
    }

    // Reset transcript for new answer
    setTranscript("");
    audioChunksRef.current = [];

    try {
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm'
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Combine audio chunks into a single blob
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        // Send to Sarvam AI for transcription
        try {
          const result = await sarvamAI.speechToText(audioBlob, {
            language: 'en-IN'
          });

          if (result.success && result.text) {
            setTranscript(result.text);
            setPhase("processing");
            // IMPORTANT: Pass transcript directly to avoid async timing issues with state updates
            await handleSubmitAnswer(result.text);
          } else {
            console.warn("Sarvam transcription failed:", result.message);
            toast.error("Failed to transcribe audio. Please try again.");
            setPhase("listening");
          }
        } catch (error) {
          console.error("Sarvam transcription error:", error);
          toast.error("Error transcribing audio");
          setPhase("listening");
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
    } catch (error) {
      console.error("Error starting media recorder:", error);
      toast.error("Failed to start recording");
    }
  };

  const stopListening = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const askQuestion = (text: string) => {
    setPhase("asking");
    setTranscript(""); // Clear previous answer
    speak(text, () => {
      setPhase("listening");
      startListening();
    });
  };

  const handleSubmitAnswer = async (answering: string = "") => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { 'x-auth-token': token } : {};

      // Use the passed transcript or fallback to state
      const finalTranscript = answering || transcript || "(No audio detected)";

      // Determine correct type for THIS question and NEXT question
      const currentCategory = getCurrentCategory(currentQuestionIndex);
      const nextCategory = getNextCategory(currentQuestionIndex);

      console.log("Submitting answer:", { finalTranscript, currentCategory });

      // 1. Evaluate Answer (Python Backend)
      const evalResponse = await api.post(PYTHON_API_URL + '/evaluate-answer', {
        question: currentQuestionText,
        answer: finalTranscript,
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
        answer: finalTranscript,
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
        // Check if we reached question limit
        if (currentQuestionIndex + 1 >= maxQuestions) {
          setPhase("completed");
          handleFinishInterview([...interviewHistory, newHistoryItem]);
        } else {
          // Fetch Next Question
          try {
            const nextQIndex = currentQuestionIndex + 1;
            const nextQResponse = await api.post(PYTHON_API_URL + '/generate-question', {
              role: role || "Software Engineer",
              type: type || "Behavioral",
              category: nextCategory,
              history: [...interviewHistory, newHistoryItem].map(h => `Q: ${h.question} A: ${h.answer}`),
              difficulty: interviewDifficulty,
              topics: topicsConfig.length > 0 ? topicsConfig : undefined,
              focus_areas: focusAreasConfig.length > 0 ? focusAreasConfig : undefined,
              question_index: nextQIndex + 1,  // Question numbers are 1-indexed for display
              total_questions: maxQuestions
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
                {/* Violation Count Badge */}
                {violationCount > 0 && (
                  <div className="badge badge-outline text-xs px-2 py-1 rounded-full border-red-500/50 border text-red-400 bg-red-500/10 animate-pulse">
                    ⚠ Violations: {violationCount}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 overflow-hidden flex flex-col items-center justify-center">
        <div className="flex flex-col w-full h-full gap-4">

          {/* Violation Warning Banner */}
          <AnimatePresence>
            {violationCount > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 flex items-center gap-2 text-red-300"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-semibold">Security Warning: {violationCount} violation{violationCount !== 1 ? 's' : ''} detected</span>
              </motion.div>
            )}
          </AnimatePresence>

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

              {/* Current Question Section */}
              <div className="mt-4 pt-4 border-t border-white/10 flex-grow overflow-y-auto space-y-4">
                {/* Category Info */}
                <div className="flex items-center gap-2 px-3 py-2 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <MessageSquare className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-semibold text-blue-300 uppercase tracking-wider">
                    Category: {getCurrentCategory(currentQuestionIndex)}
                  </span>
                </div>

                {/* Main Question */}
                {currentQuestionText && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-6 bg-gradient-to-b from-primary to-transparent rounded-r" />
                      <h2 className="text-lg font-bold text-white">
                        Question {currentQuestionIndex + 1} of {maxQuestions}
                      </h2>
                    </div>
                    <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-4 ml-2">
                      <p className="text-base font-medium text-white leading-relaxed">
                        {currentQuestionText}
                      </p>
                    </div>
                  </div>
                )}

                {/* Live Transcription Section */}
                {phase === 'listening' && transcript && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-3 space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                      <span className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">
                        Live Transcription
                      </span>
                    </div>
                    <p className="text-sm text-cyan-100 leading-relaxed italic">
                      {transcript}
                    </p>
                  </motion.div>
                )}

                {/* Answer Analysis Section */}
                {phase === 'feedback' && lastScores && interviewHistory.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    {/* Your Answer */}
                    <div className="bg-white/5 border border-white/10 rounded-lg p-3 space-y-1">
                      <h4 className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                        Your Answer
                      </h4>
                      <p className="text-sm text-white leading-relaxed">
                        {interviewHistory[interviewHistory.length - 1]?.answer}
                      </p>
                    </div>

                    {/* Score Breakdown */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border border-blue-500/30 rounded-lg p-3 text-center">
                        <p className="text-xs text-blue-300 font-semibold uppercase mb-1">Technical</p>
                        <p className="text-2xl font-bold text-blue-400">{lastScores.technical}</p>
                      </div>
                      <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 border border-green-500/30 rounded-lg p-3 text-center">
                        <p className="text-xs text-green-300 font-semibold uppercase mb-1">Communication</p>
                        <p className="text-2xl font-bold text-green-400">{lastScores.communication}</p>
                      </div>
                      <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 border border-orange-500/30 rounded-lg p-3 text-center">
                        <p className="text-xs text-orange-300 font-semibold uppercase mb-1">Confidence</p>
                        <p className="text-2xl font-bold text-orange-400">{lastScores.confidence}</p>
                      </div>
                    </div>

                    {/* Feedback */}
                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 space-y-1">
                      <h4 className="text-xs font-semibold text-green-300 uppercase tracking-wider">
                        AI Feedback
                      </h4>
                      <p className="text-sm text-white leading-relaxed">
                        {interviewHistory[interviewHistory.length - 1]?.feedback}
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* Empty State - Waiting for Question */}
                {!currentQuestionText && isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-8 text-center"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="mb-4"
                    >
                      <Sparkles className="w-8 h-8 text-primary" />
                    </motion.div>
                    <p className="text-sm font-medium text-white mb-1">
                      Generating your first question...
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Based on {getCurrentCategory(0)} • {role}
                    </p>
                  </motion.div>
                )}
              </div>

              {/* Score Overlay during Feedback */}
              {/* Score Overlay removed - now shown in feedback section above */}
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

              {/* Draft Transcript Overlay */}
              {transcript && (
                <div className="absolute top-0 left-0 right-0 bottom-[60px] p-4 bg-gradient-to-b from-black/60 to-transparent overflow-y-auto flex flex-col justify-start">
                  <div className="bg-black/70 backdrop-blur-md rounded-lg p-3 border border-white/10 mt-2">
                    <p className="text-xs text-gray-400 mb-2 font-semibold">Your Response:</p>
                    <p className="text-sm text-white leading-relaxed">{transcript}</p>
                  </div>
                </div>
              )}

              {/* Overlay Controls */}
              <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/90 to-transparent flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isMicOn ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-[10px] font-medium text-white/80 uppercase tracking-wider">
                    {isMicOn ? 'Mic Active' : 'Muted'}
                  </span>
                </div>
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
