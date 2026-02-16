
export interface AptitudeResult {
    id: string;
    score: number;
    totalQuestions: number;
    difficulty: "Beginner" | "Moderate" | "High";
    date: string;
}

export interface DSAProgress {
    id: string;
    questionTitle: string;
    difficulty: "Easy" | "Medium" | "Hard";
    status: "Solved" | "Attempted";
    date: string;
}

export interface InterviewSession {
    id: string;
    type: string;
    overallScore: number;
    date: string;
    duration?: string;
}

export const mockAptitudeHistory: AptitudeResult[] = [
    {
        id: "1",
        score: 42,
        totalQuestions: 50,
        difficulty: "Beginner",
        date: "2024-01-15",
    },
    {
        id: "2",
        score: 35,
        totalQuestions: 50,
        difficulty: "Moderate",
        date: "2024-01-20",
    },
];

export const mockDSAHistory: DSAProgress[] = [
    {
        id: "1",
        questionTitle: "Two Sum",
        difficulty: "Easy",
        status: "Solved",
        date: "2024-01-18",
    },
    {
        id: "2",
        questionTitle: "LRU Cache",
        difficulty: "Medium",
        status: "Attempted",
        date: "2024-01-22",
    },
    {
        id: "3",
        questionTitle: "Merge Intervals",
        difficulty: "Medium",
        status: "Solved",
        date: "2024-01-25",
    },
];

export const mockInterviewHistory: InterviewSession[] = [
    {
        id: "1",
        type: "React Developer",
        overallScore: 78,
        date: "2024-01-10",
        duration: "45m",
    },
    {
        id: "2",
        type: "Backend Engineer",
        overallScore: 65,
        date: "2024-01-28",
        duration: "50m",
    },
];
