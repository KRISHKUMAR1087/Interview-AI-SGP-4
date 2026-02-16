// import { motion } from "framer-motion";
// import { Button } from "@/components/ui/button";
// import {
//   CheckCircle2,
//   AlertCircle,
//   TrendingUp,
//   MessageSquare,
//   Clock,
//   Target,
//   Award,
//   ArrowRight,
//   ArrowLeft,
//   Download,
//   RotateCcw,
//   Sparkles,
//   Lightbulb
// } from "lucide-react";
// import { Link, useLocation } from "react-router-dom";

// // Default mock data in case page is loaded directly
// const DEFAULT_RESULTS = {
//   overallScore: 85,
//   recommendation: "Further Interview",
//   duration: "12:34",
//   questionsAnswered: 5,
//   categories: [
//     { name: "Communication", score: 88, color: "from-blue-500 to-indigo-500" },
//     { name: "Technical Knowledge", score: 82, color: "from-primary to-cyan-400" },
//     { name: "Problem Solving", score: 90, color: "from-green-500 to-emerald-400" },
//     { name: "Confidence", score: 78, color: "from-accent to-orange-400" },
//   ],
//   strengths: [
//     "Clear and structured responses using STAR method",
//     "Strong technical understanding demonstrated",
//     "Good examples of past experiences",
//   ],
//   improvements: [
//     "Consider adding more quantifiable metrics to your answers",
//     "Take brief pauses before answering complex questions",
//     "Expand on system design knowledge",
//   ],
//   tips: [
//     "Practice answering common behavioral questions in front of a mirror.",
//     "Review key system design concepts for scalability discussions.",
//     "Record yourself to become more aware of your body language."
//   ],
//   transcript: [] as any[]
// };

// export default function InterviewResults() {
//   const location = useLocation();
//   const results = location.state || DEFAULT_RESULTS;

//   const getRecommendationColor = (rec: string) => {
//     switch (rec) {
//       case "Hire":
//         return "text-green-500";
//       case "Further Interview":
//         return "text-accent";
//       case "Pass": // Fallback
//         return "text-green-500";
//       case "Fail":
//         return "text-destructive";
//       default:
//         return "text-foreground";
//     }
//   };

//   return (
//     <div className="min-h-screen bg-background">
//       {/* Header */}
//       <header className="border-b border-white/10">
//         <div className="container mx-auto px-4 py-4">
//           <div className="flex items-center justify-between">
//             <Link to="/" className="flex items-center gap-2">
//               <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center">
//                 <Sparkles className="w-5 h-5 text-primary-foreground" />
//               </div>
//               <span className="font-display font-bold text-xl">
//                 AI Interview<span className="text-primary">Pro</span>
//               </span>
//             </Link>

//             <div className="flex items-center gap-3">
//               <Button variant="ghost" size="sm">
//                 <Download className="w-4 h-4 mr-2" />
//                 Export PDF
//               </Button>
//               <Link to="/">
//                 <Button variant="outline" size="sm">
//                   <ArrowLeft className="w-4 h-4 mr-2" />
//                   Back to Home
//                 </Button>
//               </Link>
//               <Link to="/interview/setup">
//                 <Button variant="hero" size="sm">
//                   <RotateCcw className="w-4 h-4 mr-2" />
//                   New Interview
//                 </Button>
//               </Link>
//             </div>
//           </div>
//         </div>
//       </header>

//       <main className="container max-w-5xl mx-auto px-4 py-12">
//         {/* Hero Score Section */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="text-center mb-12"
//         >
//           <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
//             Interview Complete!
//           </h1>
//           <p className="text-muted-foreground mb-8">
//             Here's your detailed performance analysis
//           </p>

//           <div className="inline-flex items-center gap-6 glass-card p-6 glow">
//             {/* Score Circle */}
//             <div className="relative w-24 h-24">
//               <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
//                 <circle
//                   className="stroke-muted"
//                   strokeWidth="8"
//                   fill="none"
//                   cx="50"
//                   cy="50"
//                   r="42"
//                 />
//                 <motion.circle
//                   className="stroke-primary"
//                   strokeWidth="8"
//                   fill="none"
//                   cx="50"
//                   cy="50"
//                   r="42"
//                   strokeLinecap="round"
//                   initial={{ pathLength: 0 }}
//                   animate={{ pathLength: results.overallScore / 100 }}
//                   transition={{ duration: 1.5, ease: "easeOut" }}
//                   style={{
//                     strokeDasharray: "264",
//                     strokeDashoffset: "0",
//                   }}
//                 />
//               </svg>
//               <div className="absolute inset-0 flex items-center justify-center">
//                 <span className="font-display text-3xl font-bold">
//                   {results.overallScore}
//                 </span>
//               </div>
//             </div>

//             <div className="text-left">
//               <p className="text-sm text-muted-foreground mb-1">Recommendation</p>
//               <p className={`text-2xl font-bold ${getRecommendationColor(results.recommendation)}`}>
//                 {results.recommendation}
//               </p>
//               <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
//                 <span className="flex items-center gap-1">
//                   <Clock className="w-4 h-4" />
//                   {results.duration}
//                 </span>
//                 <span className="flex items-center gap-1">
//                   <MessageSquare className="w-4 h-4" />
//                   {results.questionsAnswered} questions
//                 </span>
//               </div>
//             </div>
//           </div>
//         </motion.div>

//         <div className="grid lg:grid-cols-3 gap-6">
//           {/* Categories */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.2 }}
//             className="lg:col-span-2"
//           >
//             <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
//               <Target className="w-5 h-5 text-primary" />
//               Performance Breakdown
//             </h2>

//             <div className="grid sm:grid-cols-2 gap-3">
//               {results.categories.map((cat: any, index: number) => (
//                 <div key={cat.name} className="glass-card p-4">
//                   <div className="flex items-center justify-between mb-3">
//                     <span className="font-medium">{cat.name}</span>
//                     <span className="font-bold text-lg">{cat.score}</span>
//                   </div>
//                   <div className="h-2 bg-muted rounded-full overflow-hidden">
//                     <motion.div
//                       className={`h-full bg-gradient-to-r ${cat.color} rounded-full`}
//                       initial={{ width: 0 }}
//                       animate={{ width: `${cat.score}%` }}
//                       transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
//                     />
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </motion.div>

//           {/* Quick Stats */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.4 }}
//             className="space-y-3"
//           >
//             <div className="glass-card p-4">
//               <div className="flex items-center gap-3 mb-2">
//                 <Award className="w-5 h-5 text-accent" />
//                 <span className="font-medium">Top Skill</span>
//               </div>
//               <p className="text-2xl font-bold gradient-text">Problem Solving</p>
//               <p className="text-sm text-muted-foreground">90/100</p>
//             </div>

//             <div className="glass-card p-4">
//               <div className="flex items-center gap-3 mb-2">
//                 <TrendingUp className="w-5 h-5 text-primary" />
//                 <span className="font-medium">Improvement Area</span>
//               </div>
//               <p className="text-xl font-bold">Confidence</p>
//               <p className="text-sm text-muted-foreground">78/100</p>
//             </div>
//           </motion.div>
//         </div>

//         {/* Detailed Transcript Section */}
//         {results.transcript && results.transcript.length > 0 && (
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.5 }}
//             className="glass-card p-5 mt-6"
//           >
//             <h3 className="font-display text-lg font-semibold mb-6 flex items-center gap-2">
//               <MessageSquare className="w-5 h-5 text-primary" />
//               Interview Transcript
//             </h3>
//             <div className="space-y-6">
//               {results.transcript.map((item: any, index: number) => (
//                 <div key={index} className="border-b border-white/10 pb-6 last:border-0 last:pb-0">
//                   <div className="mb-2">
//                     <p className="text-sm text-primary font-bold mb-1">Question {index + 1}</p>
//                     <p className="font-medium">{item.question}</p>
//                   </div>
//                   <div className="ml-4 pl-4 border-l-2 border-white/10 mb-2">
//                     <p className="text-sm text-muted-foreground mb-1">Your Answer:</p>
//                     <p className="text-gray-300 italic">"{item.answer}"</p>
//                   </div>
//                   <div className="ml-4 pl-4 border-l-2 border-green-500/50 bg-green-500/5 p-3 rounded-r-lg">
//                     <p className="text-sm text-green-400 font-medium mb-1 flex items-center gap-2">
//                       <Sparkles className="w-3 h-3" /> AI Feedback:
//                     </p>
//                     <p className="text-sm text-gray-300">{item.feedback}</p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </motion.div>
//         )}

//         {/* Feedback Sections */}
//         <div className="grid lg:grid-cols-2 gap-6 mt-6">
//           {/* Strengths */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.5 }}
//             className="glass-card p-5"
//           >
//             <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
//               <CheckCircle2 className="w-5 h-5 text-green-500" />
//               Strengths
//             </h3>
//             <ul className="space-y-3">
//               {results.strengths.map((strength: string, index: number) => (
//                 <li key={index} className="flex items-start gap-3">
//                   <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
//                   <span className="text-muted-foreground">{strength}</span>
//                 </li>
//               ))}
//             </ul>
//           </motion.div>

//           {/* Areas for Improvement */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.6 }}
//             className="glass-card p-5"
//           >
//             <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
//               <AlertCircle className="w-5 h-5 text-accent" />
//               Areas for Improvement
//             </h3>
//             <ul className="space-y-3">
//               {results.improvements.map((improvement: string, index: number) => (
//                 <li key={index} className="flex items-start gap-3">
//                   <div className="w-1.5 h-1.5 rounded-full bg-accent mt-2 flex-shrink-0" />
//                   <span className="text-muted-foreground">{improvement}</span>
//                 </li>
//               ))}
//             </ul>
//           </motion.div>

//           {/* Tips & Tricks - Added Section */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.7 }}
//             className="glass-card p-5 lg:col-span-2"
//           >
//             <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
//               <Lightbulb className="w-5 h-5 text-yellow-500" />
//               Tips & Tricks for Improvement
//             </h3>
//             <div className="grid sm:grid-cols-3 gap-4">
//               {results.tips?.map((tip: string, index: number) => (
//                 <div key={index} className="bg-white/5 border border-white/10 rounded-lg p-4">
//                   <p className="text-sm text-gray-300">{tip}</p>
//                 </div>
//               ))}
//             </div>
//           </motion.div>
//         </div>

//         {/* CTA */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 0.7 }}
//           className="text-center mt-12"
//         >
//           <p className="text-muted-foreground mb-4">
//             Ready to improve your score?
//           </p>
//           <Link to="/interview/setup">
//             <Button variant="hero" size="xl">
//               Practice Again
//               <ArrowRight className="w-5 h-5" />
//             </Button>
//           </Link>
//         </motion.div>
//       </main>
//     </div>
//   );
// }
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  MessageSquare,
  Clock,
  Target,
  Award,
  ArrowRight,
  ArrowLeft,
  Download,
  RotateCcw,
  Sparkles,
  Lightbulb,
  Brain,
  Code2,
  Zap
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

// Default mock data in case page is loaded directly
const DEFAULT_RESULTS = {
  overallScore: 85,
  recommendation: "Further Interview",
  duration: "12:34",
  questionsAnswered: 5,
  answers: [
    { questionNumber: 1, question: "Tell me about yourself", transcript: "Sample answer...", feedback: "Good answer", score: 18 },
    { questionNumber: 2, question: "Why this role?", transcript: "Sample answer...", feedback: "Excellent", score: 19 },
    { questionNumber: 3, question: "Your strengths?", transcript: "Sample answer...", feedback: "Good", score: 17 },
    { questionNumber: 4, question: "Handle conflicts?", transcript: "Sample answer...", feedback: "Decent", score: 16 },
    { questionNumber: 5, question: "Future goals?", transcript: "Sample answer...", feedback: "Great", score: 15 },
  ],
  categories: [
    { name: "Communication", score: 88, color: "from-blue-500 to-indigo-500" },
    { name: "Technical Knowledge", score: 82, color: "from-primary to-cyan-400" },
    { name: "Problem Solving", score: 90, color: "from-green-500 to-emerald-400" },
    { name: "Confidence", score: 78, color: "from-accent to-orange-400" },
  ],
  strengths: [
    "Clear and structured responses using STAR method",
    "Strong technical understanding demonstrated",
    "Good examples of past experiences",
  ],
  improvements: [
    "Consider adding more quantifiable metrics to your answers",
    "Take brief pauses before answering complex questions",
    "Expand on system design knowledge",
  ],
  tips: [
    "Practice answering common behavioral questions in front of a mirror.",
    "Review key system design concepts for scalability discussions.",
    "Record yourself to become more aware of your body language."
  ],
  transcriptAnalysis: {
    overallAssessment: "Overall, your interview performance was strong with clear communication and good technical understanding.",
    strengths: ["Clear communication", "Technical depth", "Structured approach"],
    improvements: ["More specific examples", "STAR method usage", "Metrics inclusion"],
    technicalSkills: "Your technical skills demonstrated are strong with good understanding of concepts.",
    communicationSkills: "Communication is clear, articulate, and well-structured.",
    problemSolving: "Problem-solving approach is logical and methodical.",
  },
  transcript: [] as any[]
};

export default function InterviewResults() {
  const location = useLocation();
  let results = location.state || DEFAULT_RESULTS;

  console.log("InterviewResults - Received data:", results);

  // Ensure all required fields exist with defaults
  results = {
    overallScore: results?.overallScore || DEFAULT_RESULTS.overallScore,
    recommendation: results?.recommendation || DEFAULT_RESULTS.recommendation,
    duration: results?.duration || DEFAULT_RESULTS.duration,
    questionsAnswered: results?.questionsAnswered || DEFAULT_RESULTS.questionsAnswered,
    answers: results?.answers || DEFAULT_RESULTS.answers,
    categories: results?.categories || DEFAULT_RESULTS.categories,
    strengths: results?.strengths || DEFAULT_RESULTS.strengths,
    improvements: results?.improvements || DEFAULT_RESULTS.improvements,
    tips: results?.tips || DEFAULT_RESULTS.tips,
    transcriptAnalysis: results?.transcriptAnalysis || DEFAULT_RESULTS.transcriptAnalysis,
  };

  console.log("InterviewResults - Final results object:", results);

  // Ensure answers array has proper structure
  if (!Array.isArray(results.answers) || results.answers.length === 0) {
    console.log("Using default answers");
    results.answers = DEFAULT_RESULTS.answers;
  }

  // Ensure duration is a string
  if (typeof results.duration === 'number') {
    const mins = Math.floor(results.duration / 60);
    const secs = results.duration % 60;
    results.duration = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }

  console.log("InterviewResults - Final processed results:", results);

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
      case "Hire":
        return "text-green-500";
      case "Further Interview":
        return "text-accent";
      case "Pass": // Fallback
        return "text-green-500";
      case "Fail":
        return "text-destructive";
      default:
        return "text-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl">
                AI Interview<span className="text-primary">Pro</span>
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
              <Link to="/">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <Link to="/interview/setup">
                <Button variant="hero" size="sm">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  New Interview
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container max-w-5xl mx-auto px-4 py-12">
        {/* Hero Score Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            Interview Complete!
          </h1>
          <p className="text-muted-foreground mb-8">
            Here's your detailed performance analysis
          </p>

          <div className="inline-flex items-center gap-6 glass-card p-6 glow">
            {/* Score Circle */}
            <div className="relative w-32 h-32">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  className="stroke-muted"
                  strokeWidth="8"
                  fill="none"
                  cx="50"
                  cy="50"
                  r="42"
                />
                <motion.circle
                  className="stroke-primary"
                  strokeWidth="8"
                  fill="none"
                  cx="50"
                  cy="50"
                  r="42"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: results.overallScore / 100 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  style={{
                    strokeDasharray: "264",
                    strokeDashoffset: "0",
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-4xl font-bold">
                  {results.overallScore}
                </span>
                <span className="text-xs text-muted-foreground">/ 100</span>
              </div>
            </div>

            <div className="text-left">
              <p className="text-sm text-muted-foreground mb-1">Recommendation</p>
              <p className={`text-2xl font-bold ${getRecommendationColor(results.recommendation)}`}>
                {results.recommendation}
              </p>
              <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {results.duration}
                </span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-4 h-4" />
                  {results.questionsAnswered} questions
                </span>
              </div>
              <div className="mt-3 text-xs bg-primary/10 border border-primary/30 rounded-lg px-3 py-2">
                <p className="text-primary font-semibold">Marking Scheme</p>
                <p className="text-muted-foreground">5 Questions × 20 Marks = 100 Total</p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Categories */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Performance Breakdown
            </h2>

            <div className="grid sm:grid-cols-2 gap-3">
              {results.categories.map((cat: any, index: number) => (
                <div key={index} className="glass-card p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium">{cat.name}</span>
                    <span className="font-bold text-lg">{cat.score}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full bg-gradient-to-r ${cat.color} rounded-full`}
                      initial={{ width: 0 }}
                      animate={{ width: `${cat.score}%` }}
                      transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-3"
          >
            <div className="glass-card p-4">
              <div className="flex items-center gap-3 mb-2">
                <Award className="w-5 h-5 text-accent" />
                <span className="font-medium">Top Skill</span>
              </div>
              <p className="text-2xl font-bold gradient-text">Problem Solving</p>
              <p className="text-sm text-muted-foreground">90/100</p>
            </div>

            <div className="glass-card p-4">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                <span className="font-medium">Improvement Area</span>
              </div>
              <p className="text-xl font-bold">Confidence</p>
              <p className="text-sm text-muted-foreground">78/100</p>
            </div>
          </motion.div>
        </div>

        {/* Question Scores Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6 mt-6"
        >
          <h2 className="font-display text-lg font-semibold mb-6 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Question-wise Scores (20 Marks Each)
          </h2>

          <div className="space-y-4">
            {results.answers && results.answers.map((ans: any, index: number) => {
              const percentage = (ans.score / 20) * 100;
              const scoreColor = ans.score >= 18 ? "text-green-400" : ans.score >= 14 ? "text-blue-400" : ans.score >= 10 ? "text-yellow-400" : "text-orange-400";

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="border border-white/10 rounded-lg p-4 hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-semibold text-primary">Q{ans.questionNumber}: {ans.question}</p>
                      <p className="text-xs text-muted-foreground mt-1">{ans.feedback}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-2xl font-bold ${scoreColor}`}>
                        {ans.score}
                      </p>
                      <p className="text-xs text-muted-foreground">/ 20</p>
                    </div>
                  </div>

                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${ans.score >= 18 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                        ans.score >= 14 ? 'bg-gradient-to-r from-blue-500 to-cyan-500' :
                          ans.score >= 10 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                            'bg-gradient-to-r from-orange-500 to-red-500'
                        }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.8, delay: 0.5 + index * 0.1 }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-gradient-to-r from-primary/10 to-cyan-500/10 border border-primary/30 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Final Score</p>
                <p className="text-2xl font-bold gradient-text">{results.overallScore} / 100</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground mb-1">Average per Question</p>
                <p className="text-2xl font-bold text-primary">{(results.overallScore / 5).toFixed(1)} / 20</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Detailed Transcript Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-5 mt-6"
        >
          <h3 className="font-display text-lg font-semibold mb-6 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            Question-wise Details
          </h3>
          <div className="space-y-6">
            {results.answers && results.answers.map((item: any, index: number) => (
              <div key={index} className="border-b border-white/10 pb-6 last:border-0 last:pb-0">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm text-primary font-bold mb-1">Question {index + 1}</p>
                      <p className="font-medium">{item.question}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block bg-primary/20 border border-primary/50 rounded px-3 py-1">
                        <span className="text-primary font-bold">{item.score}</span>
                        <span className="text-primary/60 text-sm"> / 20</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="ml-4 pl-4 border-l-2 border-white/10 mb-3">
                  <p className="text-xs text-muted-foreground mb-2 font-semibold">Your Answer:</p>
                  <p className="text-sm text-gray-300">"{item.transcript}"</p>
                </div>
                <div className="ml-4 pl-4 border-l-2 border-green-500/50 bg-green-500/5 p-3 rounded-r-lg">
                  <p className="text-xs text-green-400 font-semibold mb-1 flex items-center gap-2">
                    <Sparkles className="w-3 h-3" /> AI Feedback:
                  </p>
                  <p className="text-sm text-gray-300">{item.feedback}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Transcript Analysis Section */}
        {results.transcriptAnalysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-6 mt-8 border-l-4 border-primary"
          >
            <h2 className="font-display text-xl font-semibold mb-6 flex items-center gap-2">
              <Brain className="w-6 h-6 text-primary" />
              AI Interview Analysis
            </h2>

            <div className="space-y-6">
              {/* Overall Assessment */}
              <div>
                <h3 className="font-semibold text-base mb-2 flex items-center gap-2 text-primary">
                  <Target className="w-4 h-4" />
                  Overall Assessment
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {results.transcriptAnalysis.overallAssessment || "Assessment in progress..."}
                </p>
              </div>

              {/* Key Skills Assessment */}
              <div className="grid md:grid-cols-3 gap-4">
                {/* Technical Skills */}
                <div className="bg-white/5 border border-primary/20 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-primary mb-2 flex items-center gap-1">
                    <Code2 className="w-4 h-4" />
                    Technical Skills
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {results.transcriptAnalysis.technicalSkills || "Assessment in progress..."}
                  </p>
                </div>

                {/* Communication Skills */}
                <div className="bg-white/5 border border-primary/20 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-primary mb-2 flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    Communication
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {results.transcriptAnalysis.communicationSkills || "Assessment in progress..."}
                  </p>
                </div>

                {/* Problem Solving */}
                <div className="bg-white/5 border border-primary/20 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-primary mb-2 flex items-center gap-1">
                    <Zap className="w-4 h-4" />
                    Problem-Solving
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {results.transcriptAnalysis.problemSolving || "Assessment in progress..."}
                  </p>
                </div>
              </div>

              {/* Key Strengths from Transcript */}
              <div>
                <h3 className="font-semibold text-base mb-3 flex items-center gap-2 text-green-500">
                  <CheckCircle2 className="w-4 h-4" />
                  Key Strengths from Interview
                </h3>
                <div className="space-y-2">
                  {results.transcriptAnalysis.strengths?.map((strength: string, index: number) => (
                    <div key={index} className="flex items-start gap-3 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
                      <p className="text-muted-foreground">{strength}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Areas for Improvement from Transcript */}
              <div>
                <h3 className="font-semibold text-base mb-3 flex items-center gap-2 text-accent">
                  <AlertCircle className="w-4 h-4" />
                  Areas to Develop
                </h3>
                <div className="space-y-2">
                  {results.transcriptAnalysis.improvements?.map((improvement: string, index: number) => (
                    <div key={index} className="flex items-start gap-3 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 flex-shrink-0" />
                      <p className="text-muted-foreground">{improvement}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Source Badge */}
              <div className="flex justify-end">
                <div className="inline-flex items-center gap-2 text-xs text-muted-foreground bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                  <Sparkles className="w-3 h-3 text-primary" />
                  {results.transcriptAnalysis.source === 'ai-analysis' ? 'AI-Powered Analysis' : 'Analysis'}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Feedback Sections */}
        <div className="grid lg:grid-cols-2 gap-6 mt-6">
          {/* Strengths */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-5"
          >
            <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              Strengths
            </h3>
            <ul className="space-y-3">
              {results.strengths.map((strength: string, index: number) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                  <span className="text-muted-foreground">{strength}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Areas for Improvement */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="glass-card p-5"
          >
            <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-accent" />
              Areas for Improvement
            </h3>
            <ul className="space-y-3">
              {results.improvements.map((improvement: string, index: number) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent mt-2 flex-shrink-0" />
                  <span className="text-muted-foreground">{improvement}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Tips & Tricks - Added Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="glass-card p-5 lg:col-span-2"
          >
            <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              Tips & Tricks for Improvement
            </h3>
            <div className="grid sm:grid-cols-3 gap-4">
              {results.tips?.map((tip: string, index: number) => (
                <div key={index} className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <p className="text-sm text-gray-300">{tip}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="text-center mt-12"
        >
          <p className="text-muted-foreground mb-4">
            Ready to improve your score?
          </p>
          <Link to="/interview/setup">
            <Button variant="hero" size="xl">
              Practice Again
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </motion.div>
      </main>
    </div>
  );
}
