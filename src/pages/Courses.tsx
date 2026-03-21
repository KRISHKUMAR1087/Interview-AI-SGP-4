import { useState, useEffect } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Search, BookOpen, Clock, Signal, Video, FileText, Download } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const CATEGORIES = ["All", "Development", "System Design", "Design", "AI & ML", "Soft Skills"];
const DIFFICULTIES = ["All", "Beginner", "Intermediate", "Advanced", "All Levels"];

interface Course {
    id: string;
    title: string;
    description: string;
    category: string;
    difficulty: string;
    image_url: string;
    video_url?: string;
    pdf_url?: string;
    created_at: string;
}

export default function Courses() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedDifficulty, setSelectedDifficulty] = useState("All");
    const { toast } = useToast();

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await fetch("http://localhost:5000/api/courses/all");
            if (!response.ok) throw new Error("Failed to fetch courses");
            const data = await response.json();
            setCourses(data.data || []);
        } catch (error) {
            console.error("Error fetching courses:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Could not load courses.",
            });
        } finally {
            setLoading(false);
        }
    };

    const filteredCourses = courses.filter((course) => {
        const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
        const matchesDifficulty = selectedDifficulty === "All" || course.difficulty === selectedDifficulty;
        return matchesSearch && matchesCategory && matchesDifficulty;
    });

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="container mx-auto px-4 pt-24 pb-12">
                {/* Header */}
                <div className="mb-8 space-y-4">
                    <h1 className="font-display text-4xl font-bold">Explore Courses</h1>
                    <p className="text-muted-foreground text-lg max-w-2xl">
                        Upgrade your skills with our curated interview preparation courses.
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Filters Sidebar */}
                    <div className="w-full lg:w-64 space-y-6 shrink-0">
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">Search</h3>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search courses..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">Category</h3>
                            <div className="flex flex-col gap-2">
                                {CATEGORIES.map((category) => (
                                    <Button
                                        key={category}
                                        variant={selectedCategory === category ? "secondary" : "ghost"}
                                        className="justify-start"
                                        onClick={() => setSelectedCategory(category)}
                                    >
                                        {category}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">Difficulty</h3>
                            <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select level" />
                                </SelectTrigger>
                                <SelectContent>
                                    {DIFFICULTIES.map((diff) => (
                                        <SelectItem key={diff} value={diff}>
                                            {diff}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Course Grid */}
                    <div className="flex-1">
                        {loading ? (
                            <div className="text-center py-12">Loading courses...</div>
                        ) : (
                            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {filteredCourses.map((course) => (
                                    <Card key={course.id} className="flex flex-col overflow-hidden hover:border-primary/50 transition-colors group h-full">
                                        <div className="relative h-48 overflow-hidden bg-muted">
                                            {course.image_url ? (
                                                <img
                                                    src={course.image_url}
                                                    alt={course.title}
                                                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                                    No Image
                                                </div>
                                            )}
                                            <Badge className="absolute top-4 right-4 z-20 bg-background/80 backdrop-blur-md text-foreground hover:bg-background/90">
                                                {course.category}
                                            </Badge>
                                        </div>
                                        <CardHeader>
                                            <CardTitle className="line-clamp-2">{course.title}</CardTitle>
                                            <CardDescription className="line-clamp-2">
                                                {course.description}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="mt-auto">
                                            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                                                <div className="flex items-center gap-1">
                                                    <Signal className="w-4 h-4" />
                                                    {course.difficulty}
                                                </div>
                                            </div>

                                            <div className="flex gap-2 mt-2">
                                                {course.video_url && (
                                                    <a href={course.video_url} target="_blank" rel="noopener noreferrer" className="flex-1">
                                                        <Button variant="outline" size="sm" className="w-full gap-2">
                                                            <Video className="w-3 h-3" />
                                                            Watch
                                                        </Button>
                                                    </a>
                                                )}
                                                {course.pdf_url && (
                                                    <a href={`http://localhost:5000/${course.pdf_url}`} target="_blank" rel="noopener noreferrer" className="flex-1">
                                                        <Button variant="outline" size="sm" className="w-full gap-2">
                                                            <Download className="w-3 h-3" />
                                                            PDF
                                                        </Button>
                                                    </a>
                                                )}
                                            </div>

                                        </CardContent>
                                        <CardFooter className="pt-0">
                                            <Button className="w-full gap-2 group-hover:bg-primary/90">
                                                <BookOpen className="w-4 h-4" />
                                                View Details
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        )}

                        {!loading && filteredCourses.length === 0 && (
                            <div className="text-center py-12">
                                <p className="text-muted-foreground text-lg">
                                    No courses found matching your criteria.
                                </p>
                                <Button
                                    variant="link"
                                    onClick={() => {
                                        setSearchQuery("");
                                        setSelectedCategory("All");
                                        setSelectedDifficulty("All");
                                    }}
                                >
                                    Clear all filters
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
