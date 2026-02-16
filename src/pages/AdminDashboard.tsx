import { useEffect, useState } from "react";
import { Navbar } from "@/components/landing/Navbar";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea"; // Assuming we have this component
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { UserPlus, Trash2, Shield, ShieldOff, Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell
} from "recharts";
import { ScrollArea } from "@/components/ui/scroll-area";

interface UserData {
    id: string;
    name: string;
    email: string;
    role: string;
    created_at: string;
    aptitude: {
        maxScore: number;
        attempts: number;
    };
    dsaSolved: number;
    interviews: {
        count: number;
        avgScore: number;
    };
}

interface CourseData {
    id: string;
    title: string;
    category: string;
    difficulty: string;
    image_url: string;
    description: string;
    created_at: string;
}

interface UserDetails extends UserData {
    stats: {
        aptitude: any[];
        dsa: any[];
        interviews: any[];
    };
}

export default function AdminDashboard() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [courses, setCourses] = useState<CourseData[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    // Create Admin State
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newAdminName, setNewAdminName] = useState("");
    const [newAdminEmail, setNewAdminEmail] = useState("");
    const [newAdminPassword, setNewAdminPassword] = useState("");
    const [createLoading, setCreateLoading] = useState(false);

    // Create Course State
    const [isCreateCourseOpen, setIsCreateCourseOpen] = useState(false);
    const [newCourse, setNewCourse] = useState<{
        title: string;
        category: string;
        difficulty: string;
        image_url: string;
        video_url: string;
        description: string;
        pdf: File | null;
    }>({
        title: "",
        category: "Development",
        difficulty: "Beginner",
        image_url: "",
        video_url: "",
        description: "",
        pdf: null
    });
    const [courseLoading, setCourseLoading] = useState(false);

    // User Details State
    const [selectedUser, setSelectedUser] = useState<UserDetails | null>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);

    // --- Questions Management ---
    const [qType, setQType] = useState("dsa");
    const [newDSA, setNewDSA] = useState({
        title: "", description: "", difficulty: "Easy", constraints: "",
        test_cases: '[]', hidden_test_cases: '[]'
    });
    const [newInterviewQ, setNewInterviewQ] = useState({
        question: "", role: "Software Engineer", category: "Technical", difficulty: "Medium"
    });

    const handleCreateDSA = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch("http://localhost:8000/admin/dsa/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...newDSA,
                    test_cases: JSON.parse(newDSA.test_cases),
                    hidden_test_cases: JSON.parse(newDSA.hidden_test_cases)
                })
            });
            if (res.ok) {
                toast({ title: "Success", description: "DSA Question Added" });
                setNewDSA({ title: "", description: "", difficulty: "Easy", constraints: "", test_cases: '[]', hidden_test_cases: '[]' });
            } else throw new Error("Failed");
        } catch (err) {
            toast({ variant: "destructive", title: "Error", description: "Failed to add DSA Question. Check JSON format." });
        }
    };

    const handleCreateInterviewQ = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch("http://localhost:8000/admin/question-bank/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newInterviewQ)
            });
            if (res.ok) {
                toast({ title: "Success", description: "Question Added" });
                setNewInterviewQ({ ...newInterviewQ, question: "" });
            } else throw new Error("Failed");
        } catch (err) {
            toast({ variant: "destructive", title: "Error", description: "Failed to add Question" });
        }
    };

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch("http://localhost:5000/api/admin/dashboard-data", {
                headers: {
                    "x-auth-token": token || "",
                },
            });

            if (!response.ok) {
                throw new Error("Failed to fetch admin data");
            }

            const data = await response.json();
            setUsers(data.users);
        } catch (error) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Could not load dashboard data.",
            });
        }
    };

    const fetchCourses = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch("http://localhost:5000/api/courses/all", {
                headers: {
                    "x-auth-token": token || "",
                },
            });

            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") === -1) {
                const text = await response.text();
                console.error("Expected JSON but got:", text);
                throw new Error("Server returned non-JSON response. Check console for details.");
            }

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || "Failed to fetch courses");
            }

            const data = await response.json();
            setCourses(data.data || []);
        } catch (error: any) {
            console.error("Error fetching courses:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Could not load courses. " + error.message,
            });
        }
    };

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            await Promise.all([fetchDashboardData(), fetchCourses()]);
            setLoading(false);
        };
        init();
    }, []);

    const handleCreateAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateLoading(true);

        try {
            const token = localStorage.getItem("token");
            const response = await fetch("http://localhost:5000/api/admin/create-admin", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-auth-token": token || "",
                },
                body: JSON.stringify({
                    name: newAdminName,
                    email: newAdminEmail,
                    password: newAdminPassword,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to create admin");
            }

            toast({
                title: "Success",
                description: "New admin user created successfully.",
            });

            setIsCreateOpen(false);
            setNewAdminName("");
            setNewAdminEmail("");
            setNewAdminPassword("");
            fetchDashboardData();

        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message,
            });
        } finally {
            setCreateLoading(false);
        }
    };

    const handleCreateCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        setCourseLoading(true);

        try {
            const token = localStorage.getItem("token");
            const formData = new FormData();
            formData.append('title', newCourse.title);
            formData.append('description', newCourse.description);
            formData.append('category', newCourse.category);
            formData.append('difficulty', newCourse.difficulty);
            formData.append('image_url', newCourse.image_url);
            formData.append('video_url', newCourse.video_url);
            if (newCourse.pdf) {
                formData.append('pdf', newCourse.pdf);
            }

            const response = await fetch("http://localhost:5000/api/courses/create", {
                method: "POST",
                headers: {
                    "x-auth-token": token || "",
                },
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to create course");
            }

            toast({
                title: "Success",
                description: "New course created successfully.",
            });

            setIsCreateCourseOpen(false);
            setNewCourse({
                title: "",
                category: "Development",
                difficulty: "Beginner",
                image_url: "",
                video_url: "",
                description: "",
                pdf: null
            });
            fetchCourses();

        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message,
            });
        } finally {
            setCourseLoading(false);
        }
    };

    const handleDeleteUser = async (userId: string) => {
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
                method: "DELETE",
                headers: {
                    "x-auth-token": token || "",
                },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete user");
            }

            toast({
                title: "Success",
                description: "User deleted successfully.",
            });

            fetchDashboardData();
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message,
            });
        }
    };

    const handleUpdateRole = async (userId: string, currentRole: string) => {
        const newRole = currentRole === "admin" ? "user" : "admin";
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`http://localhost:5000/api/admin/users/${userId}/role`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "x-auth-token": token || "",
                },
                body: JSON.stringify({ role: newRole }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update role");
            }

            toast({
                title: "Success",
                description: `User role updated to ${newRole}.`,
            });

            fetchDashboardData();
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message,
            });
        }
    };


    const handleViewDetails = async (userId: string) => {
        setIsDetailsOpen(true);
        setDetailsLoading(true);
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`http://localhost:5000/api/admin/users/${userId}/details`, {
                headers: {
                    "x-auth-token": token || "",
                },
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || "Failed to fetch user details");
            }

            const data = await response.json();
            setSelectedUser({ ...data.user, stats: data.stats });
        } catch (error: any) {
            console.error("Fetch User Details Error:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Could not load user details.",
            });
            setIsDetailsOpen(false);
        } finally {
            setDetailsLoading(false);
        }
    };

    const handleDeleteCourse = async (courseId: string) => {
        if (!confirm("Are you sure you want to delete this course?")) return;
        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`http://localhost:5000/api/courses/${courseId}`, {
                method: "DELETE",
                headers: {
                    "x-auth-token": token || "",
                },
            });

            if (!response.ok) {
                throw new Error("Failed to delete course");
            }

            toast({
                title: "Success",
                description: "Course deleted successfully.",
            });
            fetchCourses();
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message,
            });
        }
    };


    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="container mx-auto px-4 pt-24 pb-12">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="font-display text-4xl font-bold">Admin Panel</h1>
                        <p className="text-muted-foreground mt-2">Manage users and view platform insights.</p>
                    </div>
                </div>

                <Tabs defaultValue="users" className="space-y-6">
                    <TabsList>
                        <TabsTrigger value="users">Users</TabsTrigger>
                        <TabsTrigger value="courses">Courses</TabsTrigger>
                        <TabsTrigger value="questions">Questions Bank</TabsTrigger>
                    </TabsList>

                    <TabsContent value="users">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>User Management</CardTitle>
                                    <CardDescription>View all registered users and their performance stats.</CardDescription>
                                </div>
                                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                                    <DialogTrigger asChild>
                                        <Button>
                                            <UserPlus className="mr-2 h-4 w-4" />
                                            Add Admin
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[425px]">
                                        <DialogHeader>
                                            <DialogTitle>Create Admin User</DialogTitle>
                                            <DialogDescription>
                                                Add a new administrator to the platform. They will have full access.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <form onSubmit={handleCreateAdmin}>
                                            <div className="grid gap-4 py-4">
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="name" className="text-right">
                                                        Name
                                                    </Label>
                                                    <Input
                                                        id="name"
                                                        value={newAdminName}
                                                        onChange={(e) => setNewAdminName(e.target.value)}
                                                        className="col-span-3"
                                                        required
                                                    />
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="email" className="text-right">
                                                        Email
                                                    </Label>
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        value={newAdminEmail}
                                                        onChange={(e) => setNewAdminEmail(e.target.value)}
                                                        className="col-span-3"
                                                        required
                                                    />
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="password" className="text-right">
                                                        Password
                                                    </Label>
                                                    <Input
                                                        id="password"
                                                        type="password"
                                                        value={newAdminPassword}
                                                        onChange={(e) => setNewAdminPassword(e.target.value)}
                                                        className="col-span-3"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <Button type="submit" disabled={createLoading}>
                                                    {createLoading ? "Creating..." : "Create Admin"}
                                                </Button>
                                            </DialogFooter>
                                        </form>
                                    </DialogContent>
                                </Dialog>
                            </CardHeader>
                            <CardContent>
                                {loading ? (
                                    <p>Loading users...</p>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Email</TableHead>
                                                <TableHead>Role</TableHead>
                                                <TableHead>Joined</TableHead>
                                                <TableHead>Aptitude (High Score)</TableHead>
                                                <TableHead>DSA Solved</TableHead>
                                                <TableHead>Interviews</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {users.map((user) => (
                                                <TableRow key={user.id}>
                                                    <TableCell className="font-medium">{user.name}</TableCell>
                                                    <TableCell>{user.email}</TableCell>
                                                    <TableCell>
                                                        <span className={`px-2 py-1 rounded-full text-xs ${user.role === 'admin' ? 'bg-primary/20 text-primary' : 'bg-secondary text-secondary-foreground'}`}>
                                                            {user.role || 'user'}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell>
                                                    <TableCell>
                                                        {user.aptitude.attempts > 0 ? `${user.aptitude.maxScore}%` : '-'}
                                                    </TableCell>
                                                    <TableCell>{user.dsaSolved}</TableCell>
                                                    <TableCell>
                                                        {user.interviews?.count > 0 ? `${user.interviews.count} (Avg: ${user.interviews.avgScore}%)` : '-'}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleViewDetails(user.id)}
                                                            >
                                                                View Details
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => handleUpdateRole(user.id, user.role)}
                                                                title={user.role === 'admin' ? "Demote to User" : "Promote to Admin"}
                                                            >
                                                                {user.role === 'admin' ?
                                                                    <ShieldOff className="h-4 w-4 text-muted-foreground" /> :
                                                                    <Shield className="h-4 w-4 text-muted-foreground" />
                                                                }
                                                            </Button>

                                                            <AlertDialog>
                                                                <AlertDialogTrigger asChild>
                                                                    <Button variant="ghost" size="icon" className="hover:text-destructive">
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </Button>
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent>
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            This action cannot be undone. This will permanently delete the user account
                                                                            and remove their data from our servers.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                        <AlertDialogAction onClick={() => handleDeleteUser(user.id)} className="bg-destructive hover:bg-destructive/90">
                                                                            Delete
                                                                        </AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}
                            </CardContent>
                        </Card>

                        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                            <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                                <DialogHeader>
                                    <DialogTitle>User Details</DialogTitle>
                                    <DialogDescription>Detailed performance analytics for {selectedUser?.name}</DialogDescription>
                                </DialogHeader>

                                {detailsLoading ? (
                                    <div className="flex items-center justify-center p-12">Loading details...</div>
                                ) : selectedUser ? (
                                    <ScrollArea className="flex-1 pr-4">
                                        <div className="space-y-8 p-1">
                                            {/* User Info Grid */}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg bg-muted/20">
                                                <div>
                                                    <p className="text-sm font-medium text-muted-foreground">Email</p>
                                                    <p>{selectedUser.email}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-muted-foreground">Role</p>
                                                    <p className="capitalize">{selectedUser.role}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-muted-foreground">Joined</p>
                                                    <p>{new Date(selectedUser.created_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>

                                            <Tabs defaultValue="aptitude" className="w-full">
                                                <TabsList className="grid w-full grid-cols-3 mb-4">
                                                    <TabsTrigger value="aptitude">Aptitude</TabsTrigger>
                                                    <TabsTrigger value="dsa">DSA Stats</TabsTrigger>
                                                    <TabsTrigger value="interviews">AI Interviews</TabsTrigger>
                                                </TabsList>

                                                <TabsContent value="aptitude">
                                                    <Card>
                                                        <CardHeader>
                                                            <CardTitle className="text-lg">Aptitude Progress</CardTitle>
                                                        </CardHeader>
                                                        <CardContent className="h-[300px]">
                                                            {selectedUser.stats.aptitude.length > 0 ? (
                                                                <ResponsiveContainer width="100%" height="100%">
                                                                    <LineChart data={[...selectedUser.stats.aptitude].reverse()}>
                                                                        <CartesianGrid strokeDasharray="3 3" />
                                                                        <XAxis dataKey="created_at" tickFormatter={(val) => new Date(val).toLocaleDateString()} />
                                                                        <YAxis domain={[0, 100]} />
                                                                        <Tooltip labelFormatter={(val) => new Date(val).toLocaleString()} />
                                                                        <Legend />
                                                                        <Line type="monotone" dataKey="score" stroke="#8884d8" name="Score (%)" />
                                                                    </LineChart>
                                                                </ResponsiveContainer>
                                                            ) : (
                                                                <div className="flex items-center justify-center h-full text-muted-foreground">No aptitude tests taken yet.</div>
                                                            )}
                                                        </CardContent>
                                                    </Card>
                                                </TabsContent>

                                                <TabsContent value="dsa">
                                                    <Card>
                                                        <CardHeader>
                                                            <CardTitle className="text-lg">DSA Problem Solving</CardTitle>
                                                        </CardHeader>
                                                        <CardContent className="h-[300px]">
                                                            {selectedUser.stats.dsa.length > 0 ? (
                                                                <ResponsiveContainer width="100%" height="100%">
                                                                    <BarChart data={Object.entries(selectedUser.stats.dsa.reduce((acc: any, curr: any) => {
                                                                        acc[curr.difficulty || 'Unknown'] = (acc[curr.difficulty || 'Unknown'] || 0) + 1;
                                                                        return acc;
                                                                    }, {})).map(([name, value]) => ({ name, value }))}>
                                                                        <CartesianGrid strokeDasharray="3 3" />
                                                                        <XAxis dataKey="name" />
                                                                        <YAxis allowDecimals={false} />
                                                                        <Tooltip />
                                                                        <Legend />
                                                                        <Bar dataKey="value" fill="#82ca9d" name="Problems Solved" />
                                                                    </BarChart>
                                                                </ResponsiveContainer>
                                                            ) : (
                                                                <div className="flex items-center justify-center h-full text-muted-foreground">No problems solved yet.</div>
                                                            )}
                                                        </CardContent>
                                                    </Card>
                                                </TabsContent>

                                                <TabsContent value="interviews">
                                                    <Card>
                                                        <CardHeader>
                                                            <CardTitle className="text-lg">AI Mock Interviews</CardTitle>
                                                        </CardHeader>
                                                        <CardContent className="h-[300px]">
                                                            {selectedUser.stats.interviews.length > 0 ? (
                                                                <ResponsiveContainer width="100%" height="100%">
                                                                    <BarChart data={[...selectedUser.stats.interviews].reverse()}>
                                                                        <CartesianGrid strokeDasharray="3 3" />
                                                                        <XAxis dataKey="created_at" tickFormatter={(val) => new Date(val).toLocaleDateString()} />
                                                                        <YAxis domain={[0, 100]} />
                                                                        <Tooltip labelFormatter={(val) => new Date(val).toLocaleString()} />
                                                                        <Legend />
                                                                        <Bar dataKey="overall_score" fill="#ffc658" name="Overall Score" />
                                                                        <Bar dataKey="communication_score" fill="#ff8042" name="Communication" />
                                                                        <Bar dataKey="technical_score" fill="#0088fe" name="Technical" />
                                                                    </BarChart>
                                                                </ResponsiveContainer>
                                                            ) : (
                                                                <div className="flex items-center justify-center h-full text-muted-foreground">No interviews completed yet.</div>
                                                            )}
                                                        </CardContent>
                                                    </Card>
                                                </TabsContent>
                                            </Tabs>
                                        </div>
                                    </ScrollArea>
                                ) : (
                                    <div className="flex items-center justify-center p-12 text-muted-foreground">Select a user to view details</div>
                                )}
                            </DialogContent>
                        </Dialog>
                    </TabsContent>

                    <TabsContent value="courses">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Course Overview</CardTitle>
                                    <CardDescription>Manage available courses.</CardDescription>
                                </div>

                                <Dialog open={isCreateCourseOpen} onOpenChange={setIsCreateCourseOpen}>
                                    <DialogTrigger asChild>
                                        <Button>
                                            <Plus className="mr-2 h-4 w-4" />
                                            Add Course
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[550px]">
                                        <DialogHeader>
                                            <DialogTitle>Add New Course</DialogTitle>
                                            <DialogDescription>
                                                Create a new learning path for students.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <form onSubmit={handleCreateCourse}>
                                            <div className="grid gap-4 py-4">
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="title" className="text-right">Title</Label>
                                                    <Input
                                                        id="title"
                                                        value={newCourse.title}
                                                        onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                                                        className="col-span-3"
                                                        required
                                                    />
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="description" className="text-right">Description</Label>
                                                    <Textarea
                                                        id="description"
                                                        value={newCourse.description}
                                                        onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                                                        className="col-span-3"
                                                    />
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="category" className="text-right">Category</Label>
                                                    <div className="col-span-3">
                                                        <select
                                                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                            value={newCourse.category}
                                                            onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                                                        >
                                                            <option value="Development">Development</option>
                                                            <option value="System Design">System Design</option>
                                                            <option value="AI & ML">AI & ML</option>
                                                            <option value="Soft Skills">Soft Skills</option>
                                                            <option value="Design">Design</option>
                                                        </select>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="difficulty" className="text-right">Difficulty</Label>
                                                    <div className="col-span-3">
                                                        <select
                                                            className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                            value={newCourse.difficulty}
                                                            onChange={(e) => setNewCourse({ ...newCourse, difficulty: e.target.value })}
                                                        >
                                                            <option value="Beginner">Beginner</option>
                                                            <option value="Intermediate">Intermediate</option>
                                                            <option value="Advanced">Advanced</option>
                                                        </select>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="image_url" className="text-right">Image URL</Label>
                                                    <Input
                                                        id="image_url"
                                                        value={newCourse.image_url}
                                                        onChange={(e) => setNewCourse({ ...newCourse, image_url: e.target.value })}
                                                        className="col-span-3"
                                                        placeholder="https://..."
                                                    />
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="video_url" className="text-right">Video URL</Label>
                                                    <Input
                                                        id="video_url"
                                                        value={newCourse.video_url}
                                                        onChange={(e) => setNewCourse({ ...newCourse, video_url: e.target.value })}
                                                        className="col-span-3"
                                                        placeholder="YouTube or other link"
                                                    />
                                                </div>
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="pdf" className="text-right">Course PDF</Label>
                                                    <Input
                                                        id="pdf"
                                                        type="file"
                                                        accept="application/pdf"
                                                        onChange={(e) => setNewCourse({ ...newCourse, pdf: e.target.files ? e.target.files[0] : null })}
                                                        className="col-span-3 cursor-pointer"
                                                    />
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <Button type="submit" disabled={courseLoading}>
                                                    {courseLoading ? "Creating..." : "Create Course"}
                                                </Button>
                                            </DialogFooter>
                                        </form>
                                    </DialogContent>
                                </Dialog>
                            </CardHeader>
                            <CardContent>
                                {loading && courses.length === 0 ? (
                                    <p>Loading courses...</p>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Course Title</TableHead>
                                                <TableHead>Category</TableHead>
                                                <TableHead>Difficulty</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {courses.map((course) => (
                                                <TableRow key={course.id}>
                                                    <TableCell className="font-medium">{course.title}</TableCell>
                                                    <TableCell>{course.category}</TableCell>
                                                    <TableCell>{course.difficulty}</TableCell>
                                                    <TableCell>
                                                        <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 rounded-full text-xs">
                                                            Active
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="hover:text-destructive"
                                                            onClick={() => handleDeleteCourse(course.id)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="questions">
                        <Card>
                            <CardHeader>
                                <CardTitle>Question Bank Management</CardTitle>
                                <CardDescription>Add new questions for DSA and AI Interview rounds.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Tabs defaultValue="dsa" className="w-full">
                                    <TabsList className="grid w-full grid-cols-2 mb-4">
                                        <TabsTrigger value="dsa">DSA Question</TabsTrigger>
                                        <TabsTrigger value="interview">Interview Question</TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="dsa">
                                        <form onSubmit={handleCreateDSA} className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label>Title</Label>
                                                    <Input value={newDSA.title} onChange={e => setNewDSA({ ...newDSA, title: e.target.value })} required />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Difficulty</Label>
                                                    <Select value={newDSA.difficulty} onValueChange={v => setNewDSA({ ...newDSA, difficulty: v })}>
                                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Easy">Easy</SelectItem>
                                                            <SelectItem value="Medium">Medium</SelectItem>
                                                            <SelectItem value="Hard">Hard</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Description</Label>
                                                <Textarea value={newDSA.description} onChange={e => setNewDSA({ ...newDSA, description: e.target.value })} required />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Constraints</Label>
                                                <Input value={newDSA.constraints} onChange={e => setNewDSA({ ...newDSA, constraints: e.target.value })} />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label>Test Cases (JSON List)</Label>
                                                    <Textarea value={newDSA.test_cases} onChange={e => setNewDSA({ ...newDSA, test_cases: e.target.value })} placeholder='[{"input": "1 2", "output": "3"}]' required />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Hidden Test Cases (JSON List)</Label>
                                                    <Textarea value={newDSA.hidden_test_cases} onChange={e => setNewDSA({ ...newDSA, hidden_test_cases: e.target.value })} placeholder='[{"input": "3 4", "output": "7"}]' required />
                                                </div>
                                            </div>
                                            <Button type="submit">Add DSA Question</Button>
                                        </form>
                                    </TabsContent>

                                    <TabsContent value="interview">
                                        <form onSubmit={handleCreateInterviewQ} className="space-y-4">
                                            <div className="space-y-2">
                                                <Label>Question Text</Label>
                                                <Textarea value={newInterviewQ.question} onChange={e => setNewInterviewQ({ ...newInterviewQ, question: e.target.value })} required />
                                            </div>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="space-y-2">
                                                    <Label>Role</Label>
                                                    <Select value={newInterviewQ.role} onValueChange={v => setNewInterviewQ({ ...newInterviewQ, role: v })}>
                                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Software Engineer">Software Engineer</SelectItem>
                                                            <SelectItem value="Frontend Developer">Frontend Developer</SelectItem>
                                                            <SelectItem value="Backend Developer">Backend Developer</SelectItem>
                                                            <SelectItem value="Full Stack Developer">Full Stack Developer</SelectItem>
                                                            <SelectItem value="Data Scientist">Data Scientist</SelectItem>
                                                            <SelectItem value="Product Manager">Product Manager</SelectItem>
                                                            <SelectItem value="UX Designer">UX Designer</SelectItem>
                                                            <SelectItem value="DevOps Engineer">DevOps Engineer</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Category</Label>
                                                    <Select value={newInterviewQ.category} onValueChange={v => setNewInterviewQ({ ...newInterviewQ, category: v })}>
                                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Technical">Technical</SelectItem>
                                                            <SelectItem value="Behavioral">Behavioral</SelectItem>
                                                            <SelectItem value="Case Study">Case Study</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Difficulty</Label>
                                                    <Select value={newInterviewQ.difficulty} onValueChange={v => setNewInterviewQ({ ...newInterviewQ, difficulty: v })}>
                                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Easy">Easy</SelectItem>
                                                            <SelectItem value="Medium">Medium</SelectItem>
                                                            <SelectItem value="Hard">Hard</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <Button type="submit">Add Interview Question</Button>
                                        </form>
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
