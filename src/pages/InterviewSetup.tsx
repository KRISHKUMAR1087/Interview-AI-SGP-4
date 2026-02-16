import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  ArrowLeft,
  Briefcase,
  Code,
  Users,
  Lightbulb,
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const interviewTypes = [
  {
    id: "behavioral",
    icon: Users,
    title: "Behavioral",
    description: "Leadership, teamwork, conflict resolution scenarios",
  },
  {
    id: "technical",
    icon: Code,
    title: "Technical",
    description: "Coding, system design, and technical problem-solving",
  },
  {
    id: "case",
    icon: Lightbulb,
    title: "Case Study",
    description: "Business scenarios and analytical thinking",
  },
];

const roles = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Scientist",
  "Product Manager",
  "UX Designer",
  "DevOps Engineer",
];

const companies = [
  "Google",
  "Meta",
  "Amazon",
  "Apple",
  "Microsoft",
  "Netflix",
  "Startup",
  "Other",
];

export default function InterviewSetup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  // Change selectedType to array of strings
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [selectedMode, setSelectedMode] = useState<"standard" | "voice" | "python">("standard");

  const toggleType = (id: string) => {
    // Single select mode
    setSelectedTypes([id]);
  };

  const canProceed = () => {
    if (step === 1) return selectedTypes.length === 1;
    if (step === 2) return selectedRole !== null;
    if (step === 3) return selectedCompany !== null;
    if (step === 4) return true;
    return false;
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      let targetPath = "/interview/session";
      if (selectedMode === "voice") targetPath = "/interview/voice";
      if (selectedMode === "python") targetPath = "/interview/python";

      navigate(targetPath, {
        state: {
          categories: selectedTypes,
          type: selectedTypes[0],
          role: selectedRole,
          company: selectedCompany
        }
      });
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

            {/* Progress */}
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`w-8 h-1 rounded-full transition-colors ${s <= step ? "bg-primary" : "bg-muted"
                    }`}
                />
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Step 1: Interview Type */}
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                Select an Interview Topic
              </h1>
              <p className="text-muted-foreground mb-8">
                Choose 1 topic to cover in your interview session (15 questions).
              </p>

              <div className="space-y-4">
                {interviewTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => toggleType(type.id)}
                    className={`w-full p-6 rounded-xl border-2 transition-all duration-200 text-left flex items-start gap-4 ${selectedTypes.includes(type.id)
                      ? "border-primary bg-primary/10"
                      : "border-white/10 hover:border-white/20 bg-card"
                      }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${selectedTypes.includes(type.id)
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                      }`}>
                      <type.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-semibold text-lg mb-1">{type.title}</h3>
                      <p className="text-sm text-muted-foreground">{type.description}</p>
                    </div>
                    {selectedTypes.includes(type.id) && (
                      <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>
              <div className="mt-4 text-right text-sm text-muted-foreground">
                Selected: {selectedTypes.length} / 1
              </div>
            </motion.div>
          )}

          {/* Step 2: Role */}
          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                What's your target role?
              </h1>
              <p className="text-muted-foreground mb-8">
                We'll tailor questions to your desired position
              </p>

              <div className="grid grid-cols-2 gap-3">
                {roles.map((role) => (
                  <button
                    key={role}
                    onClick={() => setSelectedRole(role)}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${selectedRole === role
                      ? "border-primary bg-primary/10"
                      : "border-white/10 hover:border-white/20 bg-card"
                      }`}
                  >
                    <span className="font-medium">{role}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 3: Company */}
          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                Target company style?
              </h1>
              <p className="text-muted-foreground mb-8">
                Different companies have different interview styles
              </p>

              <div className="grid grid-cols-2 gap-3">
                {companies.map((company) => (
                  <button
                    key={company}
                    onClick={() => setSelectedCompany(company)}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${selectedCompany === company
                      ? "border-primary bg-primary/10"
                      : "border-white/10 hover:border-white/20 bg-card"
                      }`}
                  >
                    <span className="font-medium">{company}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 4: Interview Mode */}
          {step === 4 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                Select Interviewer
              </h1>
              <p className="text-muted-foreground mb-8">
                Choose your AI interviewer persona
              </p>

              <div className="space-y-4">
                <button
                  onClick={() => setSelectedMode("standard")}
                  className={`w-full p-6 rounded-xl border-2 transition-all duration-200 text-left flex items-center gap-4 ${selectedMode === "standard"
                    ? "border-primary bg-primary/10"
                    : "border-white/10 hover:border-white/20 bg-card"
                    }`}
                >
                  <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Standard Interview</h3>
                    <p className="text-sm text-muted-foreground">Classic structured interview format</p>
                  </div>
                </button>

                <button
                  onClick={() => setSelectedMode("voice")}
                  className={`w-full p-6 rounded-xl border-2 transition-all duration-200 text-left flex items-center gap-4 ${selectedMode === "voice"
                    ? "border-purple-500 bg-purple-500/10"
                    : "border-white/10 hover:border-purple-500/20 bg-card"
                    }`}
                >
                  <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-purple-400">Mira (Voice Agent)</h3>
                    <p className="text-sm text-muted-foreground">Indian HR persona with real-time voice</p>
                  </div>
                </button>

                <button
                  onClick={() => setSelectedMode("python")}
                  className={`w-full p-6 rounded-xl border-2 transition-all duration-200 text-left flex items-center gap-4 ${selectedMode === "python"
                    ? "border-green-500 bg-green-500/10"
                    : "border-white/10 hover:border-green-500/20 bg-card"
                    }`}
                >
                  <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Code className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-green-400">Python AI System (Deep Dive)</h3>
                    <p className="text-sm text-muted-foreground">15-Question Adaptive Interview with Scoring</p>
                  </div>
                </button>
              </div>
            </motion.div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-12">
            <Button
              variant="ghost"
              onClick={() => step > 1 ? setStep(step - 1) : navigate("/")}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {step > 1 ? "Back" : "Cancel"}
            </Button>

            <Button
              variant="hero"
              onClick={handleNext}
              disabled={!canProceed()}
            >
              {step === 4 ? "Start Interview" : "Continue"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
