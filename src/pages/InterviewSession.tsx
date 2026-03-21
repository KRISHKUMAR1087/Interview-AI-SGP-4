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
import { transcriptionService } from "@/services/transcriptionService";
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
    disabledKeybinds: ['ctrl+r', 'ctrl+c', 'ctrl+v', 'ctrl+shift+i', 'ctrl+shift+c', 'ctrl+shift+j', 'f12', 'alt+tab', 'ctrl+t', 'ctrl+shift+t']
  });

  // Update violation count from hook - Auto-increment like seconds timer
  useEffect(() => {
    if (!isLoading) {
      const interval = setInterval(() => {
        setViolationCount(getViolationCount());
      }, 1000); // Update every 1 second like a timer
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

        // Determine initial category
        const initialCategory = getCurrentCategory(0);

        console.log("🚀 Starting Interview:", {
          role: role || "Software Engineer",
          type: type || "Behavioral",  
          category: initialCategory,
          difficulty: interviewDifficulty,
          maxQuestions: maxQuestions
        });

        // Generate first question from Python Backend
        console.log("⏳ Generating first question...");
        const response = await fetch(PYTHON_API_URL + '/generate-question', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-auth-token': token
          },
          body: JSON.stringify({
            role: role || "Software Engineer",
            type: type || "Behavioral",
            category: initialCategory,
            history: [],
            difficulty: interviewDifficulty,
            question_index: 1,
            total_questions: maxQuestions
          })
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log("✅ Question generated:", data);

        if (data.success && data.question) {
          setCurrentQuestionText(data.question);
          setIsLoading(false);
          
          // Start interview flow after 1 second
          setTimeout(() => {
            askQuestion(data.question);
          }, 1000);
        } else {
          throw new Error(data.error || "No question generated");
        }
      } catch (error: any) {
        console.error("❌ Interview Error:", error);
        
        if (error.message.includes("fetch") || error.message.includes("ERR_NETWORK")) {
          toast.error(
            "Cannot connect to AI Server (Port 8000).\n" +
            "Please ensure Python backend is running:\n" +
            "cd python_backend && python -m uvicorn main:app --reload --port 8000"
          );
        } else {
          toast.error(`Error starting interview: ${error.message}`);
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
        console.log("🎤 Requesting media access (video + audio)...");
        
        let mediaStream: MediaStream | null = null;
        let videoFailed = false;
        
        // First try: Video + Audio together
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
              width: { ideal: 1280 },
              height: { ideal: 720 }
            }, 
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
            }
          });
          console.log("✅ Video + Audio granted!");
        } catch (videoAudioErr: any) {
          console.warn("⚠️ Video+Audio failed:", videoAudioErr.name);
          videoFailed = true;
          
          // Second try: Audio only (fallback if video denied)
          try {
            console.log("📝 Trying audio-only access...");
            mediaStream = await navigator.mediaDevices.getUserMedia({ 
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
              }
            });
            console.log("✅ Audio-only granted!");
          } catch (audioErr: any) {
            console.error("❌ Audio-only also failed:", audioErr.name);
            throw videoAudioErr; // Throw original error
          }
        }
        
        if (!mediaStream) {
          throw new Error("Failed to get media stream");
        }
        
        const videoTracks = mediaStream.getVideoTracks();
        const audioTracks = mediaStream.getAudioTracks();
        
        console.log(`📹 Video tracks: ${videoTracks.length}`);
        console.log(`🎤 Audio tracks: ${audioTracks.length}`);
        
        // Critical check: must have at least audio
        if (audioTracks.length === 0) {
          console.error("❌ No audio tracks in stream!");
          throw new Error("Microphone not available in stream");
        }
        
        // Enable all tracks
        videoTracks.forEach(track => {
          track.enabled = true;
          console.log("✅ Video track enabled");
        });
        audioTracks.forEach(track => {
          track.enabled = true;
          console.log("✅ Audio track enabled");
        });
        
        setStream(mediaStream);
        
        // Update video element if video available
        if (videoRef.current && videoTracks.length > 0) {
          videoRef.current.srcObject = mediaStream;
          console.log("✅ Video element updated");
        }
        
        setIsMicOn(audioTracks.length > 0);
        setIsVideoOn(videoTracks.length > 0);
        setPermissionError("");
        
        console.log(`✅ State updated - mic: ${audioTracks.length > 0}, video: ${videoTracks.length > 0}`);
        
        if (videoFailed && videoTracks.length === 0) {
          toast.success("Audio access granted. Proceeding without video.");
        }
      } catch (err: any) {
        console.error("❌ Error accessing media:", err);
        
        let errorMessage = "";
        
        if (err.name === 'NotAllowedError') {
          errorMessage = "🔒 Permission Denied\n\n1. Click the 🔒 lock icon in address bar\n2. Find 'Microphone' → Change to 'Allow'\n3. Refresh this page\n4. Click 'Allow' when prompted";
        } else if (err.name === 'NotFoundError') {
          errorMessage = "🎤 No Microphone Found\n\n1. Connect your microphone\n2. Wait 2 seconds\n3. Refresh the page";
        } else if (err.name === 'NotReadableError') {
          errorMessage = "⚠️ Microphone In Use\n\nClose these apps:\n• Zoom • Teams • Discord • OBS • Other audio apps\n\nThen refresh the page";
        } else if (err.name === 'OverconstrainedError') {
          errorMessage = "⚠️ Microphone Constraints Failed\n\nClick 'Allow' when prompted and ensure your microphone is enabled in system settings";
        } else if (err.name === 'TypeError') {
          errorMessage = "❌ Microphone Not Supported\n\nTry:\n• Different browser (Chrome/Firefox recommended)\n• Check system audio settings\n• Restart browser";
        } else {
          errorMessage = `❌ Microphone Error: ${err.name}\n\nTry:\n1. Refresh page (Ctrl+R)\n2. Check browser permissions\n3. Clear browser cache\n4. Try different browser`;
        }
        
        setPermissionError(errorMessage);
        setIsMicOn(false);
        setIsVideoOn(false);
        
        toast.error(errorMessage);
        
        console.error("📋 Detailed error:", {
          name: err.name,
          message: err.message,
          code: err.code
        });
      }
    };
    
    enableMedia();
    
    return () => {
      if (stream) {
        console.log("🛑 Stopping media tracks...");
        stream.getTracks().forEach(track => {
          track.stop();
          console.log(`✅ Stopped ${track.kind} track`);
        });
      }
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
    console.log(`🎤 startListening called. Stream: ${stream ? 'exists' : 'null'}, isMicOn: ${isMicOn}, permissionError: ${permissionError}`);
    
    if (!stream) {
      const errorMsg = permissionError || "Microphone access not available. Please check browser permissions and refresh the page.";
      console.error("❌", errorMsg);
      toast.error(errorMsg);
      return;
    }

    // Verify stream has audio tracks
    const audioTracks = stream.getAudioTracks();
    if (audioTracks.length === 0) {
      console.error("❌ No audio tracks found in stream");
      toast.error("Microphone not detected. Please connect a microphone and refresh.");
      setPermissionError("No microphone detected");
      setIsMicOn(false);
      return;
    }

    // Check if audio track is enabled
    if (!audioTracks[0].enabled) {
      console.warn("⚠️ Audio track is disabled, enabling it...");
      audioTracks[0].enabled = true;
    }

    console.log(`✅ Stream verified: ${audioTracks.length} audio track(s), enabled: ${audioTracks[0].enabled}`);

    // Reset transcript for new answer
    setTranscript("");
    setLiveTranscript(""); // Reset live display
    audioChunksRef.current = [];

    console.log("🎤 Starting recording...");

    try {
      // Try multiple mime types for better compatibility
      const mimeTypes = [
        'audio/webm',
        'audio/webm;codecs=opus',
        'audio/mp4',
        'audio/wav',
        'audio/ogg'
      ];

      let selectedMimeType = 'audio/webm';
      for (const mime of mimeTypes) {
        if (MediaRecorder.isTypeSupported(mime)) {
          selectedMimeType = mime;
          console.log(`✅ Using mime type: ${mime}`);
          break;
        }
      }

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: selectedMimeType
      });

      let silenceDetected = false;
      let lastDataTime = Date.now();
      const SILENCE_TIMEOUT = 2000; // 2 seconds of silence to auto-stop

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          lastDataTime = Date.now();
          console.log(`📦 Audio chunk received: ${event.data.size} bytes`);
        }
      };

      mediaRecorder.onstop = async () => {
        console.log("⏹️ Recording stopped, processing audio...");
        setLiveTranscript("📝 Transcribing...");
        
        // Combine audio chunks into a single blob
        const audioBlob = new Blob(audioChunksRef.current, { 
          type: selectedMimeType 
        });
        
        console.log(`📊 Total audio blob size: ${audioBlob.size} bytes`);
        console.log(`📊 Total chunks: ${audioChunksRef.current.length}`);

        if (audioBlob.size === 0) {
          console.warn("⚠️ Empty audio blob - no audio was recorded");
          toast.error("No audio detected. Please speak clearly into the microphone.");
          setPhase("listening");
          setLiveTranscript("❌ No audio detected");
          
          // Auto-retry
          setTimeout(() => {
            setLiveTranscript("");
            startListening();
          }, 1500);
          return;
        }

        // Check if audio is too short (less than 1 second)
        if (audioBlob.size < 8000) {
          console.warn("⚠️ Audio too short");
          toast.error("Audio too short. Please speak more.");
          setPhase("listening");
          setLiveTranscript("❌ Audio too short");
          
          setTimeout(() => {
            setLiveTranscript("");
            startListening();
          }, 1500);
          return;
        }
        
        // Use transcription service with fallbacks
        try {
          setLiveTranscript("📝 Processing audio...");
          
          const result = await transcriptionService.transcribeAudio(audioBlob, {
            language: 'en-IN',
            maxRetries: 3
          });

          if (result.success && result.text && result.text.trim().length > 0) {
            console.log(`✅ Transcription successful (${result.method}): "${result.text}"`);
            console.log(`📊 Confidence: ${(result.confidence * 100).toFixed(1)}%`);
            
            setTranscript(result.text);
            setLiveTranscript(`✅ Transcribed: ${result.text}`);
            
            // Brief pause to show transcribed text, then process
            setTimeout(async () => {
              setPhase("processing");
              await handleSubmitAnswer(result.text);
            }, 1200);
          } else {
            console.error("❌ Transcription failed:", result.message);
            toast.error(result.message || "Failed to transcribe audio. Please try again.");
            setPhase("listening");
            setLiveTranscript("❌ " + (result.message || "Transcription failed"));
            
            // Allow retry
            setTimeout(() => {
              setLiveTranscript("");
              startListening();
            }, 2000);
          }
        } catch (error: any) {
          console.error("❌ Transcription service error:", error);
          toast.error("Error transcribing audio. Please try again.");
          setPhase("listening");
          setLiveTranscript("❌ Transcription error: " + (error.message || "Unknown"));
          
          setTimeout(() => {
            setLiveTranscript("");
          }, 3000);
        }
      };

      mediaRecorder.onerror = (event: any) => {
        console.error("❌ MediaRecorder error:", event.error);
        toast.error("Recording error: " + event.error);
        setLiveTranscript("❌ Recording error");
      };

      mediaRecorderRef.current = mediaRecorder;
      
      // Request smaller time slices for better audio capture
      mediaRecorder.start(100); // Request data every 100ms
      setLiveTranscript("🎤 Listening... (Press Stop when done)");
      setPhase("listening");
      
    } catch (error) {
      console.error("❌ Error starting media recorder:", error);
      toast.error("Failed to start recording");
      setLiveTranscript("");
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
      const finalTranscript = answering || transcript || "(No audio detected)";
      const currentCategory = getCurrentCategory(currentQuestionIndex);
      const nextCategory = getNextCategory(currentQuestionIndex);

      console.log("📝 Evaluating answer...", { finalTranscript, currentCategory });

      // 1. Evaluate Answer via Python Backend
      const evalResponse = await fetch(PYTHON_API_URL + '/evaluate-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token || ''
        },
        body: JSON.stringify({
          question: currentQuestionText,
          answer: finalTranscript,
          role: role || "Software Engineer"
        })
      });

      if (!evalResponse.ok) {
        throw new Error(`Evaluation failed: HTTP ${evalResponse.status}`);
      }

      const evalData = await evalResponse.json();
      console.log("✅ Evaluation result:", evalData);

      if (!evalData.success || !evalData.data) {
        throw new Error(evalData.error || "Invalid evaluation response");
      }

      const scores = evalData.data.scores || { technical: 0, communication: 0, confidence: 0 };
      const feedback = evalData.data.feedback || "Good attempt. Let's move to the next question.";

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
            console.log("⏳ Generating next question...");
            const nextQIndex = currentQuestionIndex + 1;
            
            const nextQResponse = await fetch(PYTHON_API_URL + '/generate-question', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token || ''
              },
              body: JSON.stringify({
                role: role || "Software Engineer",
                type: type || "Behavioral",
                category: nextCategory,
                history: [...interviewHistory, newHistoryItem].map(h => `Q: ${h.question} A: ${h.answer}`),
                difficulty: interviewDifficulty,
                question_index: nextQIndex + 1,
                total_questions: maxQuestions
              })
            });

            if (!nextQResponse.ok) {
              throw new Error(`HTTP ${nextQResponse.status}: ${nextQResponse.statusText}`);
            }

            const nextQData = await nextQResponse.json();
            console.log("✅ Next question generated:", nextQData);

            if (nextQData.success && nextQData.question) {
              const nextQuestion = nextQData.question;
              setCurrentQuestionIndex(prev => prev + 1);
              setCurrentQuestionText(nextQuestion);
              askQuestion(nextQuestion);
            } else {
              throw new Error(nextQData.error || "No question generated");
            }
          } catch (err) {
            console.error("❌ Error generating next question:", err);
            toast.error(`Error generating next question: ${err instanceof Error ? err.message : "Unknown error"}`);
            
            // Finish interview after error
            setTimeout(() => {
              handleFinishInterview([...interviewHistory, newHistoryItem]);
            }, 2000);
          }
        }
      });

    } catch (error) {
      console.error("❌ Error processing answer:", error);
      toast.error(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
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

      {/* Microphone Permission Error Banner */}
      {permissionError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-950/40 border-l-4 border-red-500 px-4 py-3 text-red-200"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-400" />
            <div className="flex-grow">
              <p className="font-semibold text-sm mb-1">Microphone Error</p>
              <pre className="text-xs whitespace-pre-wrap font-mono text-red-100 bg-red-950/30 p-2 rounded border border-red-500/20">
                {permissionError}
              </pre>
            </div>
          </div>
        </motion.div>
      )}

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

          {/* Live Transcription Display */}
          {liveTranscript && (phase === 'listening' || phase === 'processing') && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="px-4 py-3 rounded-lg bg-blue-500/10 border border-blue-500/30 text-sm text-blue-200 text-center"
            >
              {liveTranscript}
            </motion.div>
          )}

          {/* Transcription Result */}
          {transcript && phase === 'processing' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="px-4 py-2 rounded text-xs text-muted-foreground text-center"
            >
              📝 Transcribed: "{transcript}"
            </motion.div>
          )}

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
