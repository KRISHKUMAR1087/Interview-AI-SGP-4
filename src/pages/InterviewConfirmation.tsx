import { useLocation, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
    ArrowRight,
    ArrowLeft,
    Sparkles,
    CheckCircle2,
    Briefcase,
    Building,
    MonitorPlay
} from "lucide-react";

export default function InterviewConfirmation() {
    const location = useLocation();
    const navigate = useNavigate();
    const { type, role, company } = location.state || {};

    // If accessed directly without state, redirect to setup
    if (!type || !role || !company) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <p className="text-xl mb-4">No interview details found.</p>
                <Button onClick={() => navigate("/interview/setup")}>
                    Go to Setup
                </Button>
            </div>
        );
    }

    const handleStart = () => {
        navigate("/interview/session", { state: { type, role, company } });
    };

    const handleBack = () => {
        // Navigate back to setup, potentially could pass state back to pre-fill?
        // For now simple navigation back
        navigate("/interview/setup");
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
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[80vh]">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-xl w-full"
                >
                    <div className="text-center mb-10">
                        <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
                            Ready for your Interview?
                        </h1>
                        <p className="text-muted-foreground text-lg">
                            Confirm your details below to start the session.
                        </p>
                    </div>

                    <div className="bg-card border border-white/10 rounded-2xl p-8 space-y-6 shadow-xl">

                        {/* Type */}
                        <div className="flex items-center gap-5 p-4 rounded-xl bg-white/5 border border-white/5">
                            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                                <MonitorPlay className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Interview Type</p>
                                <p className="font-semibold text-lg capitalize">{type}</p>
                            </div>
                        </div>

                        {/* Role */}
                        <div className="flex items-center gap-5 p-4 rounded-xl bg-white/5 border border-white/5">
                            <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                                <Briefcase className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Target Role</p>
                                <p className="font-semibold text-lg">{role}</p>
                            </div>
                        </div>

                        {/* Company */}
                        <div className="flex items-center gap-5 p-4 rounded-xl bg-white/5 border border-white/5">
                            <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400">
                                <Building className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Target Company</p>
                                <p className="font-semibold text-lg">{company}</p>
                            </div>
                        </div>

                    </div>

                    <div className="flex justify-between mt-10 gap-4">
                        <Button
                            variant="outline"
                            size="lg"
                            onClick={handleBack}
                            className="w-full border-white/20 hover:bg-white/5"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Change Details
                        </Button>

                        <Button
                            variant="hero"
                            size="lg"
                            onClick={handleStart}
                            className="w-full"
                        >
                            Start Interview
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </div>

                </motion.div>
            </main>
        </div>
    );
}
