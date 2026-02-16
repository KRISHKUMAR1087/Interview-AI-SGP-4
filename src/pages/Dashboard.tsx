import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { ArrowRight, Play, User, History, CheckCircle2, XCircle, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/landing/Navbar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

export default function Dashboard() {
    const { user } = useAuth();
    const [aptitudeHistory, setAptitudeHistory] = useState<any[]>([]);
    const [dsaHistory, setDsaHistory] = useState<any[]>([]);
    const [interviewHistory, setInterviewHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const headers = { 'x-auth-token': token || '' };

                const [aptitudeRes, dsaRes, interviewRes] = await Promise.all([
                    fetch('http://localhost:5000/api/interviews/aptitude', { headers }),
                    fetch('http://localhost:5000/api/interviews/dsa', { headers }),
                    fetch('http://localhost:5000/api/interviews', { headers })
                ]);

                const aptitudeData = await aptitudeRes.json();
                const dsaData = await dsaRes.json();
                const interviewData = await interviewRes.json();

                if (aptitudeData.success) {
                    // Map backend data to frontend structure
                    const formattedAptitude = aptitudeData.data.map((item: any) => ({
                        id: item.id,
                        difficulty: item.difficulty || 'Moderate',
                        date: new Date(item.created_at).toLocaleDateString(),
                        score: item.score,
                        totalQuestions: item.total_questions,
                        attempted: item.attempted || 0,
                        wrong: Math.max(0, (item.attempted || 0) - item.score),
                        unattempted: Math.max(0, item.total_questions - (item.attempted || 0))
                    }));
                    setAptitudeHistory(formattedAptitude);
                }

                if (dsaData.success) {
                    const formattedDSA = dsaData.data.map((item: any) => ({
                        id: item.id,
                        questionTitle: item.problem_title || 'DSA Problem',
                        difficulty: item.difficulty || 'Medium',
                        date: new Date(item.created_at).toLocaleDateString(),
                        status: (item.status === 'solved' || item.status === 'Solved') ? 'Solved' : 'Attempted'
                    }));
                    setDsaHistory(formattedDSA);
                }

                if (interviewData.success) {
                    const formattedInterview = interviewData.data.map((item: any) => ({
                        id: item.id,
                        type: item.interview_type,
                        date: new Date(item.created_at).toLocaleDateString(),
                        duration: `${Math.floor((item.duration_seconds || 0) / 60)} min`,
                        overallScore: item.overall_score,
                        communicationScore: item.communication_score || 0,
                        technicalScore: item.technical_score || 0,
                        problemSolvingScore: item.problem_solving_score || 0,
                        confidenceScore: item.confidence_score || 0
                    }));
                    setInterviewHistory(formattedInterview);
                }

            } catch (error) {
                console.error("Failed to fetch dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchData();
        }
    }, [user]);

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="container mx-auto px-4 pt-24 pb-12">
                <div className="max-w-4xl mx-auto space-y-12">
                    {/* WELCOME SECTION */}
                    <div className="space-y-4">
                        <h1 className="font-display text-4xl font-bold">
                            Welcome back, <span className="text-primary">{user?.name || "Candidate"}</span>
                        </h1>
                        <p className="text-muted-foreground text-lg">
                            Ready to ace your next interview? Track your progress and start new sessions here.
                        </p>
                    </div>

                    {/* QUICK ACTIONS */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <Card className="glass-card border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer group">
                            <Link to="/interview-practice">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <Play className="w-5 h-5 text-primary" />
                                        </div>
                                        Start New Interview
                                    </CardTitle>
                                    <CardDescription>
                                        Configure a new mock interview session
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Button variant="link" className="p-0 h-auto group-hover:translate-x-1 transition-transform">
                                        Get Started <ArrowRight className="w-4 h-4 ml-1" />
                                    </Button>
                                </CardContent>
                            </Link>
                        </Card>

                        <Card className="glass-card hover:bg-white/5 transition-colors cursor-pointer group">
                            <Link to="/profile">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <User className="w-5 h-5" />
                                        </div>
                                        Your Profile
                                    </CardTitle>
                                    <CardDescription>
                                        Manage your account details
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Button variant="link" className="p-0 h-auto group-hover:translate-x-1 transition-transform">
                                        View Profile <ArrowRight className="w-4 h-4 ml-1" />
                                    </Button>
                                </CardContent>
                            </Link>
                        </Card>
                    </div>

                    {/* HISTORY SECTION */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            <History className="w-6 h-6 text-primary" />
                            <h2 className="text-2xl font-bold font-display">Recent Activity</h2>
                        </div>

                        <Tabs defaultValue="aptitude" className="w-full">
                            <TabsList className="grid w-full grid-cols-3 bg-secondary/30">
                                <TabsTrigger value="aptitude">Aptitude Results</TabsTrigger>
                                <TabsTrigger value="dsa">DSA Progress</TabsTrigger>
                                <TabsTrigger value="interviews">Interview History</TabsTrigger>
                            </TabsList>

                            {/* APTITUDE TAB */}
                            <TabsContent value="aptitude" className="mt-6">
                                <div className="grid gap-4">
                                    {loading ? <div className="text-center py-10">Loading...</div> : aptitudeHistory.map((item) => (
                                        <Card key={item.id} className="bg-card/50 border-white/5 hover:border-primary/20 transition-colors">
                                            <CardContent className="flex flex-col md:flex-row items-center justify-between p-6 gap-6">
                                                <div className="space-y-1 md:w-1/3">
                                                    <p className="font-semibold text-lg">{item.difficulty} Level Logic Test</p>
                                                    <p className="text-sm text-muted-foreground">{item.date}</p>
                                                    <div className="mt-4 space-y-2">
                                                        <div className="flex justify-between text-sm">
                                                            <span className="text-muted-foreground">Total Questions:</span>
                                                            <span className="font-medium">{item.totalQuestions}</span>
                                                        </div>
                                                        <div className="flex justify-between text-sm">
                                                            <span className="text-muted-foreground">Attempted:</span>
                                                            <span className="font-medium">{item.attempted}</span>
                                                        </div>
                                                        <div className="flex justify-between text-sm">
                                                            <span className="text-muted-foreground">Score:</span>
                                                            <span className="font-medium text-green-500">{item.score}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="h-[200px] w-full md:w-1/3 min-w-[200px]">
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <PieChart>
                                                            <Pie
                                                                data={[
                                                                    { name: 'Correct', value: item.score },
                                                                    { name: 'Wrong', value: (item.attempted || 0) - item.score },
                                                                    { name: 'Unattempted', value: item.totalQuestions - (item.attempted || 0) }
                                                                ]}
                                                                cx="50%"
                                                                cy="50%"
                                                                innerRadius={60}
                                                                outerRadius={80}
                                                                paddingAngle={5}
                                                                dataKey="value"
                                                            >
                                                                <Cell fill="#22c55e" /> {/* Green for Correct */}
                                                                <Cell fill="#ef4444" /> {/* Red for Wrong */}
                                                                <Cell fill="#94a3b8" /> {/* Slate for Unattempted */}
                                                            </Pie>
                                                            <RechartsTooltip
                                                                contentStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', border: 'none', borderRadius: '8px', color: '#fff' }}
                                                            />
                                                            <Legend verticalAlign="bottom" height={36} />
                                                        </PieChart>
                                                    </ResponsiveContainer>
                                                </div>

                                                <div className="text-right md:w-1/3 flex flex-col items-end justify-center">
                                                    <span className="text-4xl font-bold text-primary">{Math.round((item.score / (item.attempted || 1)) * 100)}%</span>
                                                    <p className="text-sm text-muted-foreground">Accuracy</p>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        ({item.score}/{item.attempted} Correct)
                                                    </p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                    {!loading && aptitudeHistory.length === 0 && (
                                        <div className="text-center py-10 text-muted-foreground">No aptitude tests taken yet.</div>
                                    )}
                                </div>
                            </TabsContent>

                            {/* DSA TAB */}
                            <TabsContent value="dsa" className="mt-6">
                                <div className="grid gap-4">
                                    {loading ? <div className="text-center py-10">Loading...</div> : dsaHistory.map((item) => (
                                        <Card key={item.id} className="bg-card/50 border-white/5 hover:border-primary/20 transition-colors">
                                            <CardContent className="flex flex-col md:flex-row items-center justify-between p-6 gap-6">
                                                <div className="space-y-1 md:w-2/3">
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-semibold text-lg">{item.questionTitle}</p>
                                                        <span className={`text-[10px] px-2 py-0.5 rounded border ${item.difficulty === "Easy" ? "bg-green-500/10 text-green-500 border-green-500/20" :
                                                            item.difficulty === "Medium" ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" :
                                                                "bg-red-500/10 text-red-500 border-red-500/20"
                                                            }`}>
                                                            {item.difficulty}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">{item.date}</p>
                                                    <div className="flex items-center gap-2 mt-2">
                                                        {/* Difficulty Meter */}
                                                        <div className="flex gap-1">
                                                            {[1, 2, 3].map((level) => {
                                                                const difficultyLevel = item.difficulty === "Easy" ? 1 : item.difficulty === "Medium" ? 2 : 3;
                                                                const color = item.difficulty === "Easy" ? "bg-green-500" : item.difficulty === "Medium" ? "bg-yellow-500" : "bg-red-500";
                                                                return (
                                                                    <div
                                                                        key={level}
                                                                        className={`h-1.5 w-6 rounded-full ${level <= difficultyLevel ? color : "bg-white/10"}`}
                                                                    />
                                                                );
                                                            })}
                                                        </div>
                                                        <span className="text-xs text-muted-foreground">Complexity</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-end md:w-1/3">
                                                    {item.status === "Solved" ? (
                                                        <span className="flex items-center gap-1 text-green-500 bg-green-500/10 px-4 py-2 rounded-full text-base font-medium">
                                                            <CheckCircle2 className="w-5 h-5" /> Solved
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 text-yellow-500 bg-yellow-500/10 px-4 py-2 rounded-full text-base font-medium">
                                                            <Clock className="w-5 h-5" /> Attempted
                                                        </span>
                                                    )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                    {!loading && dsaHistory.length === 0 && (
                                        <div className="text-center py-10 text-muted-foreground">No DSA problems solved yet.</div>
                                    )}
                                </div>
                            </TabsContent>

                            {/* INTERVIEW TAB */}
                            <TabsContent value="interviews" className="mt-6">
                                <div className="grid gap-4">
                                    {loading ? <div className="text-center py-10">Loading...</div> : interviewHistory.map((item) => (
                                        <Card key={item.id} className="bg-card/50 border-white/5 hover:border-primary/20 transition-colors">
                                            <CardContent className="flex flex-col md:flex-row items-center justify-between p-6 gap-6">
                                                <div className="space-y-1 md:w-1/3">
                                                    <p className="font-semibold text-lg">{item.type} Interview</p>
                                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                        <span>{item.date}</span>
                                                        <span>•</span>
                                                        <span>{item.duration} duration</span>
                                                    </div>
                                                    <div className="mt-4 space-y-2">
                                                        <div className="flex justify-between text-sm">
                                                            <span className="text-muted-foreground">Communication:</span>
                                                            <span className="font-medium">{item.communicationScore}%</span>
                                                        </div>
                                                        <div className="flex justify-between text-sm">
                                                            <span className="text-muted-foreground">Technical:</span>
                                                            <span className="font-medium">{item.technicalScore}%</span>
                                                        </div>
                                                        <div className="flex justify-between text-sm">
                                                            <span className="text-muted-foreground">Problem Solving:</span>
                                                            <span className="font-medium">{item.problemSolvingScore}%</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="h-[200px] w-full md:w-1/3 min-w-[200px]">
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                                                            { subject: 'Comm', A: item.communicationScore, fullMark: 100 },
                                                            { subject: 'Tech', A: item.technicalScore, fullMark: 100 },
                                                            { subject: 'Prob', A: item.problemSolvingScore, fullMark: 100 },
                                                            { subject: 'Conf', A: item.confidenceScore, fullMark: 100 },
                                                        ]}>
                                                            <PolarGrid stroke="rgba(255,255,255,0.2)" />
                                                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                                            <Radar
                                                                name="Skills"
                                                                dataKey="A"
                                                                stroke="#8b5cf6"
                                                                strokeWidth={2}
                                                                fill="#8b5cf6"
                                                                fillOpacity={0.4}
                                                            />
                                                        </RadarChart>
                                                    </ResponsiveContainer>
                                                </div>

                                                <div className="text-right md:w-1/3 flex flex-col items-end justify-center">
                                                    <div className={`text-4xl font-bold ${item.overallScore >= 70 ? "text-green-500" :
                                                        item.overallScore >= 50 ? "text-yellow-500" : "text-red-500"
                                                        }`}>
                                                        {item.overallScore}%
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">Overall Score</p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                    {!loading && interviewHistory.length === 0 && (
                                        <div className="text-center py-10 text-muted-foreground">No mock interviews completed yet.</div>
                                    )}
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    );
}

