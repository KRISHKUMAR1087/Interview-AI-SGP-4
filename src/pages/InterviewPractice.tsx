
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, Code2, Bot, Users, Lock, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/landing/Navbar";

const InterviewPractice = () => {
    const navigate = useNavigate();

    const rounds = [
        {
            title: "Round 1: Aptitude",
            description: "Test your logical reasoning and problem-solving skills with 50 MCQs.",
            icon: <Brain className="w-10 h-10 text-primary" />,
            action: () => navigate("/interview-practice/aptitude"),
            cta: "Start Aptitude Test",
            locked: false,
        },
        {
            title: "Round 2: DSA Challenge",
            description: "Solve 50 Data Structure & Algorithm questions with live code execution.",
            icon: <Code2 className="w-10 h-10 text-blue-500" />,
            action: () => navigate("/interview-practice/dsa"),
            cta: "Start Coding",
            locked: false,
        },
        {
            title: "Round 3: AI Interview",
            description: "Experience a realistic mock interview with our advanced AI interviewer.",
            icon: <Bot className="w-10 h-10 text-purple-500" />,
            action: () => navigate("/interview/setup"),
            cta: "Start AI Interview",
            locked: false,
        },
        {
            title: "Round 4: Human Interview",
            description: "Connect with real industry experts for a 1-on-1 mock interview.",
            icon: <Users className="w-10 h-10 text-gray-400" />,
            action: () => { },
            cta: "Coming Soon",
            locked: true,
        },
    ];

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="container mx-auto px-4 pt-24 pb-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center max-w-2xl mx-auto mb-16"
                >
                    <h1 className="text-4xl font-display font-bold mb-4 gradient-text">
                        Interview Practice Rounds
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Master every stage of your interview process with our comprehensive practice suite.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                    {rounds.map((round, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Card className={`h-full border-white/5 bg-card/50 backdrop-blur-sm hover:border-primary/50 transition-all duration-300 relative overflow-hidden group ${round.locked ? 'opacity-75' : ''}`}>
                                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                <CardHeader>
                                    <div className="bg-background/50 w-fit p-3 rounded-xl mb-4 border border-white/10">
                                        {round.icon}
                                    </div>
                                    <CardTitle className="text-2xl">{round.title}</CardTitle>
                                    <CardDescription className="text-base">
                                        {round.description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Button
                                        variant={round.locked ? "secondary" : "default"} // Changed "outline" to "secondary" if locked to be safe, or just check variants. "hero" is usually custom.
                                        className={`w-full group-hover:translate-x-1 transition-transform ${round.locked ? 'cursor-not-allowed' : ''}`}
                                        onClick={round.action}
                                        disabled={round.locked}
                                    >
                                        {round.locked ? (
                                            <>
                                                <Lock className="w-4 h-4 mr-2" />
                                                {round.cta}
                                            </>
                                        ) : (
                                            <>
                                                {round.cta}
                                                <ArrowRight className="w-4 h-4 ml-2" />
                                            </>
                                        )}
                                    </Button>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default InterviewPractice;
