
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Navbar } from "@/components/landing/Navbar";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, CheckCircle2, XCircle, Brain, Target, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { beginnerQuestions, moderateQuestions, highQuestions, Question } from "@/data/aptitudeQuestions";
import { useExamSecurity } from "@/hooks/useExamSecurity";
import { ExamSecurityBanner } from "@/components/ExamSecurityBanner";

type Level = "beginner" | "moderate" | "high";

const AptitudeRound = () => {
    const navigate = useNavigate();
    const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [formattedAnswers, setFormattedAnswers] = useState<{ [key: number]: number }>({});
    const [showResults, setShowResults] = useState(false);
    const [violationCount, setViolationCount] = useState(0);
    const [examStarted, setExamStarted] = useState(false);

    // Initialize exam security
    const { getViolationCount, resetViolationCount } = useExamSecurity({
        enabled: examStarted && selectedLevel !== null,
        onSecurityViolation: (violationType) => {
            setViolationCount(prev => prev + 1);
            console.warn(`Aptitude Exam Security Violation: ${violationType}`);
        },
        disableScreenCapture: true,
        disableKeybinds: true,
        enforceFullscreen: false,
        disabledKeybinds: ['ctrl+r', 'ctrl+c', 'ctrl+v', 'ctrl+shift+i', 'ctrl+shift+c', 'ctrl+shift+j', 'f12']
    });

    // Update violation count from hook - Auto-increment like seconds timer
    useEffect(() => {
        if (examStarted) {
            const interval = setInterval(() => {
                setViolationCount(getViolationCount());
            }, 1000); // Update every 1 second like a timer
            return () => clearInterval(interval);
        }
    }, [examStarted, getViolationCount]);

    const getQuestions = (): Question[] => {
        switch (selectedLevel) {
            case "beginner": return beginnerQuestions;
            case "moderate": return moderateQuestions;
            case "high": return highQuestions;
            default: return [];
        }
    };

    const questions = getQuestions();

    const handleLevelSelect = (level: Level) => {
        setSelectedLevel(level);
        setCurrentQuestion(0);
        setFormattedAnswers({});
        setShowResults(false);
        setExamStarted(true);
        resetViolationCount();
    };

    const handleSelect = (optionIndex: number) => {
        setFormattedAnswers({ ...formattedAnswers, [currentQuestion]: optionIndex });
    };

    const calculateScore = () => {
        let score = 0;
        questions.forEach((q, index) => {
            if (formattedAnswers[index] === q.correct) {
                score++;
            }
        });
        return score;
    };

    const submitResults = async () => {
        const score = calculateScore();
        const attemptedCount = Object.keys(formattedAnswers).length;
        const percentage = attemptedCount > 0 ? (score / attemptedCount) * 100 : 0;

        try {
            const token = localStorage.getItem('token');
            if (token && selectedLevel) {
                await fetch('http://localhost:5000/api/interviews', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-auth-token': token
                    },
                    body: JSON.stringify({
                        type: 'aptitude',
                        data: {
                            score,
                            totalQuestions: questions.length,
                            percentage: Math.round(percentage),
                            difficulty: selectedLevel,
                            attempted: attemptedCount
                        }
                    })
                });
            }
        } catch (error) {
            console.error("Failed to save aptitude results:", error);
        }

        setShowResults(true);
    };

    const handleNext = () => {
        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            submitResults();
        }
    };

    const handlePrevious = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(currentQuestion - 1);
        }
    };

    // Level Selection View
    if (!selectedLevel) {
        return (
            <div className="min-h-screen bg-background">
                <Navbar />
                <div className="container mx-auto px-4 pt-24 pb-12">
                    <Button variant="ghost" className="mb-8" onClick={() => navigate("/interview-practice")}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Practice
                    </Button>

                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <h1 className="text-4xl font-display font-bold mb-4">Select Difficulty Level</h1>
                        <p className="text-muted-foreground text-lg">
                            Choose your proficiency level to start the aptitude test. Each level has 50 questions.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                        <Card
                            className="bg-card/50 hover:bg-card/80 transition-all cursor-pointer border-green-500/20 hover:border-green-500"
                            onClick={() => handleLevelSelect("beginner")}
                        >
                            <CardHeader>
                                <Brain className="w-10 h-10 text-green-500 mb-2" />
                                <CardTitle>Beginner</CardTitle>
                                <CardDescription>Perfect for starting out. Basic logical reasoning and math.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">50 Questions</p>
                            </CardContent>
                        </Card>

                        <Card
                            className="bg-card/50 hover:bg-card/80 transition-all cursor-pointer border-yellow-500/20 hover:border-yellow-500"
                            onClick={() => handleLevelSelect("moderate")}
                        >
                            <CardHeader>
                                <Target className="w-10 h-10 text-yellow-500 mb-2" />
                                <CardTitle>Moderate</CardTitle>
                                <CardDescription>Challenge yourself with intermediate problems.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">50 Questions</p>
                            </CardContent>
                        </Card>

                        <Card
                            className="bg-card/50 hover:bg-card/80 transition-all cursor-pointer border-red-500/20 hover:border-red-500"
                            onClick={() => handleLevelSelect("high")}
                        >
                            <CardHeader>
                                <Zap className="w-10 h-10 text-red-500 mb-2" />
                                <CardTitle>High Level</CardTitle>
                                <CardDescription>Advanced questions for top-tier preparation.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">50 Questions</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        );
    }

    if (showResults) {
        const score = calculateScore();
        const attemptedCount = Object.keys(formattedAnswers).length;
        const percentage = attemptedCount > 0 ? (score / attemptedCount) * 100 : 0;

        return (
            <div className="min-h-screen bg-background">
                <Navbar />
                <div className="container mx-auto px-4 pt-24 pb-12">
                    <Button variant="ghost" className="mb-8" onClick={() => setSelectedLevel(null)}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Levels
                    </Button>

                    <Card className="max-w-2xl mx-auto border-white/10">
                        <CardHeader className="text-center">
                            <CardTitle className="text-3xl font-display">
                                {selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)} Aptitude Results
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6 text-center">
                            <div className="flex justify-center">
                                <div className="relative w-40 h-40 flex items-center justify-center rounded-full border-8 border-secondary">
                                    <span className="text-4xl font-bold">{score}/{attemptedCount}</span>
                                </div>
                            </div>
                            <p className="text-xl text-muted-foreground">
                                You scored {Math.round(percentage)}% on attempted questions
                            </p>

                            <div className="text-left mt-8 max-h-[400px] overflow-y-auto pr-4">
                                <h3 className="text-xl font-bold mb-4">Review Attempted Questions</h3>
                                {questions
                                    .map((q, index) => ({ ...q, originalIndex: index }))
                                    .filter((q) => formattedAnswers[q.originalIndex] !== undefined)
                                    .map((q) => (
                                        <div key={q.id} className="mb-4 p-4 rounded-lg bg-card/50 border border-white/5">
                                            <p className="font-medium mb-2">{q.question}</p>
                                            <div className="flex items-center gap-2 text-sm">
                                                <span>Your Answer: {q.options[formattedAnswers[q.originalIndex]]}</span>
                                                {formattedAnswers[q.originalIndex] === q.correct ? (
                                                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                                                ) : (
                                                    <XCircle className="w-4 h-4 text-red-500" />
                                                )}
                                            </div>
                                            {formattedAnswers[q.originalIndex] !== q.correct && (
                                                <p className="text-sm text-green-500 mt-1">Correct Answer: {q.options[q.correct]}</p>
                                            )}
                                        </div>
                                    ))}
                            </div>
                        </CardContent>
                        <CardFooter className="justify-center gap-4">
                            <Button variant="outline" onClick={() => setSelectedLevel(null)} className="w-full">
                                Try Another Level
                            </Button>
                            <Button onClick={() => navigate("/interview-practice")} className="w-full">
                                Finish Practice
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="container mx-auto px-4 pt-24 pb-12">
                <Button variant="ghost" className="mb-8" onClick={() => setSelectedLevel(null)}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Levels
                </Button>

                <ExamSecurityBanner
                    title="Aptitude Exam - Security Active"
                    showCamera={false}
                    showViolationCount={true}
                    violationCount={violationCount}
                />

                <Card className="max-w-3xl mx-auto border-white/10 mt-4">
                    <CardHeader>
                        <div className="flex justify-between items-center mb-4">
                            <CardTitle>
                                {selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)} Level - Question {currentQuestion + 1} of {questions.length}
                            </CardTitle>
                            <span className="text-muted-foreground">Approx. 60 mins</span>
                        </div>
                        <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-2" />
                    </CardHeader>
                    <CardContent className="pt-6">
                        <h2 className="text-xl font-medium mb-6">
                            {questions[currentQuestion].question}
                        </h2>

                        <RadioGroup
                            key={currentQuestion}
                            value={formattedAnswers[currentQuestion]?.toString()}
                            onValueChange={(val) => handleSelect(parseInt(val))}
                            className="space-y-4"
                        >
                            {questions[currentQuestion].options.map((option, index) => (
                                <div key={index} className="flex items-center space-x-2 border border-white/10 rounded-lg p-4 cursor-pointer hover:bg-white/5 transition-colors">
                                    <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                                    <Label htmlFor={`option-${index}`} className="flex-grow cursor-pointer">{option}</Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </CardContent>
                    <CardFooter className="justify-between pt-6">
                        <Button
                            variant="outline"
                            onClick={handlePrevious}
                            disabled={currentQuestion === 0}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={submitResults}
                        >
                            End Test
                        </Button>
                        <Button onClick={handleNext}>
                            {currentQuestion === questions.length - 1 ? "Submit" : "Next"}
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
};

export default AptitudeRound;
