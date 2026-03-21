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

const categories = [
  "Python",
  "JavaScript",
  "React",
  "Node.js",
  "System Design",
  "Database Design",
  "API Design",
  "Machine Learning",
  "Data Structures",
  "Problem Solving"
];

export default function InterviewSetup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const canProceed = () => {
    if (step === 1) return selectedType !== null;
    if (step === 2) return selectedRole !== null;
    if (step === 3) return selectedCompany !== null;
    if (step === 4) return selectedCategory !== null;
    return false;
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      // Start AI Interview with simplified config
      navigate("/interview/session", {
        state: {
          type: selectedType,
          role: selectedRole,
          company: selectedCompany,
          categories: [selectedCategory],
          difficulty: "Medium",
          questionCount: 15,
          focusAreas: [],
          topics: [selectedCategory]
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
                Select an Interview Type
              </h1>
              <p className="text-muted-foreground mb-8">
                Choose the type of interview you want to practice
              </p>

              <div className="space-y-4">
                {interviewTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    className={`w-full p-6 rounded-xl border-2 transition-all duration-200 text-left flex items-start gap-4 ${selectedType === type.id
                      ? "border-primary bg-primary/10"
                      : "border-white/10 hover:border-white/20 bg-card"
                      }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${selectedType === type.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                      }`}>
                      <type.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-semibold text-lg mb-1">{type.title}</h3>
                      <p className="text-sm text-muted-foreground">{type.description}</p>
                    </div>
                    {selectedType === type.id && (
                      <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0" />
                    )}
                  </button>
                ))}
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
                Select Your Target Role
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
                Select Target Company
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

          {/* Step 4: Category */}
          {step === 4 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                Select Topic Category
              </h1>
              <p className="text-muted-foreground mb-8">
                Choose the specific topic for your interview questions
              </p>

              <div className="grid grid-cols-2 gap-3">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${selectedCategory === category
                      ? "border-primary bg-primary/10"
                      : "border-white/10 hover:border-white/20 bg-card"
                      }`}
                  >
                    <span className="font-medium">{category}</span>
                  </button>
                ))}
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
              {step === 4 ? "Start Interview" : "Next"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
