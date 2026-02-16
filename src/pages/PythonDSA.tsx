import { useState, useEffect } from "react";
import { Editor } from "@monaco-editor/react";
import { Button } from "@/components/ui/button";
import {
    Play,
    Send,
    RotateCcw,
    CheckCircle2,
    XCircle,
    Terminal,
    Cpu,
    Code2
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Python Backend
const API_URL = "http://localhost:8000";

export default function PythonDSA() {
    const [question, setQuestion] = useState<any>(null);
    const [code, setCode] = useState("");
    const [language, setLanguage] = useState("python");
    const [output, setOutput] = useState<any>(null);
    const [isRunning, setIsRunning] = useState(false);
    const [activeTab, setActiveTab] = useState("description");

    // Load Question on Mount
    useEffect(() => {
        fetchQuestion();
    }, []);

    const fetchQuestion = async () => {
        try {
            // Fetch random for now, or by ID
            const res = await axios.get(`${API_URL}/dsa/question`);
            if (res.data.success) {
                setQuestion(res.data.question);
                // Set default template
                setCode(getDefaultCode(language));
            }
        } catch (err) {
            console.error("Fetch Error:", err);
            toast.error("Failed to load question. Is Python backend running?");
        }
    };

    const getDefaultCode = (lang: string) => {
        if (lang === "python") return "# Write your solution here\n\ndef solve(arr):\n    return arr";
        if (lang === "cpp") return "// Write your solution here\n#include <iostream>\nusing namespace std;\n\nint main() {\n    // Read input and print output\n    return 0;\n}";
        if (lang === "javascript") return "// Write your solution here\nfunction solve(input) {\n    console.log(input);\n}";
        return "";
    };

    const handleRun = async () => {
        setIsRunning(true);
        setActiveTab("console");
        try {
            const res = await axios.post(`${API_URL}/dsa/run`, {
                language,
                code,
                test_cases: question?.test_cases || []
            });
            setOutput(res.data);
            if (!res.data.success) {
                toast.error("Execution Error");
            }
        } catch (err) {
            console.error("Run Error:", err);
            toast.error("Execution failed.");
            setOutput({ error: "Network or Server Error" });
        } finally {
            setIsRunning(false);
        }
    };

    const handleSubmit = async () => {
        setIsRunning(true);
        setActiveTab("console");
        try {
            const res = await axios.post(`${API_URL}/dsa/submit`, {
                question_id: question?.id,
                language,
                code
            });
            setOutput(res.data);
            if (res.data.score === 100) {
                toast.success("All Test Cases Passed! 🎉");
            } else {
                toast.warning(`Partial Success: ${res.data.passed}/${res.data.total}`);
            }
        } catch (err) {
            console.error("Submit Error:", err);
            toast.error("Submission failed.");
        } finally {
            setIsRunning(false);
        }
    };

    // --- UI Components ---

    const ResultCard = ({ result, index }: { result: any, index: number }) => (
        <div className={`p-4 rounded-lg border mb-4 ${result.passed ? "bg-green-500/10 border-green-500/30" : "bg-red-500/10 border-red-500/30"}`}>
            <div className="flex items-center gap-2 mb-2">
                {result.passed ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <XCircle className="w-5 h-5 text-red-500" />}
                <span className="font-semibold text-sm">Test Case {index + 1}</span>
                {result.time && <span className="text-xs text-muted-foreground ml-auto">{result.time}ms</span>}
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-mono mt-2">
                <div>
                    <span className="text-muted-foreground block mb-1">Input</span>
                    <div className="bg-black/30 p-2 rounded">{result.input}</div>
                </div>
                <div>
                    <span className="text-muted-foreground block mb-1">Expected</span>
                    <div className="bg-black/30 p-2 rounded">{result.expected}</div>
                </div>
            </div>

            {!result.passed && (
                <div className="mt-2">
                    <span className="text-red-400 text-xs block mb-1">Actual Output</span>
                    <div className="bg-red-950/30 p-2 rounded text-xs font-mono text-red-200">
                        {result.actual || result.error || "No output"}
                    </div>
                </div>
            )}
        </div>
    );

    if (!question) return <div className="p-20 text-center text-white">Loading Question... (Make sure Python backend :8000 is running)</div>;

    return (
        <div className="h-screen w-full bg-[#0f1117] text-white flex flex-col md:flex-row overflow-hidden">

            {/* Left Side: Question */}
            <div className="w-full md:w-1/3 border-r border-white/10 flex flex-col">
                <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#13161c]">
                    <h2 className="font-bold text-lg flex items-center gap-2">
                        <Code2 className="text-blue-500" />
                        DSA Practice
                    </h2>
                    <span className={`px-2 py-1 rounded text-xs font-mono uppercase bg-blue-500/20 text-blue-400`}>
                        {question.difficulty}
                    </span>
                </div>

                <div className="flex-grow overflow-y-auto p-6 space-y-6">
                    <div>
                        <h1 className="text-2xl font-bold mb-4">{question.title}</h1>
                        <div className="prose prose-invert max-w-none text-gray-300">
                            <p>{question.description}</p>
                        </div>
                    </div>

                    <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                        <h3 className="font-semibold mb-2 text-sm text-gray-400 uppercase tracking-wider">Constraints</h3>
                        <code className="text-xs font-mono text-gray-300 block whitespace-pre-wrap">
                            {question.constraints || "No specific constraints."}
                        </code>
                    </div>
                </div>
            </div>

            {/* Right Side: Editor & Console */}
            <div className="w-full md:w-2/3 flex flex-col bg-[#13161c]">

                {/* Toolbar */}
                <div className="h-14 border-b border-white/10 flex items-center justify-between px-4 bg-[#0f1117]">
                    <div className="flex items-center gap-4">
                        <Select value={language} onValueChange={(v) => { setLanguage(v); setCode(getDefaultCode(v)); }}>
                            <SelectTrigger className="w-[140px] h-8 bg-white/5 border-white/10 text-xs">
                                <SelectValue placeholder="Language" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="python">Python 3</SelectItem>
                                <SelectItem value="cpp">C++</SelectItem>
                                <SelectItem value="javascript">JavaScript</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={handleRun}
                            disabled={isRunning}
                            className="h-8 bg-white/5 hover:bg-white/10 text-white border border-white/10"
                        >
                            {isRunning ? <Cpu className="w-3 h-3 animate-spin mr-2" /> : <Play className="w-3 h-3 mr-2" />}
                            Run
                        </Button>
                        <Button
                            size="sm"
                            onClick={handleSubmit}
                            disabled={isRunning}
                            className="h-8 bg-green-600 hover:bg-green-700 text-white"
                        >
                            <Send className="w-3 h-3 mr-2" />
                            Submit
                        </Button>
                    </div>
                </div>

                {/* Editor Area */}
                <div className="flex-grow relative">
                    <Editor
                        height="100%"
                        defaultLanguage="python"
                        language={language}
                        theme="vs-dark"
                        value={code}
                        onChange={(val) => setCode(val || "")}
                        options={{
                            minimap: { enabled: false },
                            fontSize: 14,
                            padding: { top: 16 },
                            scrollBeyondLastLine: false,
                            fontFamily: "'JetBrains Mono', monospace",
                        }}
                    />
                </div>

                {/* Bottom Panel: Console */}
                <div className="h-1/3 border-t border-white/10 flex flex-col bg-[#0f1117]">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-grow flex flex-col">
                        <div className="flex items-center px-4 border-b border-white/10 bg-[#13161c]">
                            <TabsList className="bg-transparent h-10 p-0 gap-4">
                                <TabsTrigger
                                    value="description"
                                    className="data-[state=active]:border-b-2 data-[state=active]:border-blue-500 rounded-none h-full bg-transparent px-0"
                                >
                                    Test Cases
                                </TabsTrigger>
                                <TabsTrigger
                                    value="console"
                                    className="data-[state=active]:border-b-2 data-[state=active]:border-blue-500 rounded-none h-full bg-transparent px-0"
                                >
                                    Console
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        <div className="flex-grow overflow-y-auto p-4 bg-[#0f1117]">
                            <TabsContent value="description" className="m-0 h-full">
                                <div className="space-y-2">
                                    {(question?.test_cases || []).map((tc: any, i: number) => (
                                        <div key={i} className="p-3 rounded bg-white/5 border border-white/10 text-xs font-mono">
                                            <div className="mb-1"><span className="text-gray-500">Input:</span> {tc.input}</div>
                                            <div><span className="text-gray-500">Output:</span> {tc.output}</div>
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>

                            <TabsContent value="console" className="m-0 h-full">
                                {!output && <div className="h-full flex items-center justify-center text-gray-600 text-sm">Run code to see output</div>}

                                {output && output.error && (
                                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded text-red-300 font-mono text-sm whitespace-pre-wrap">
                                        {output.error}
                                    </div>
                                )}

                                {output && output.results && (
                                    <div className="space-y-4">
                                        {output.results.map((res: any, i: number) => (
                                            <ResultCard key={i} result={res} index={i} />
                                        ))}
                                        {output.score !== undefined && (
                                            <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center">
                                                <span className="text-sm font-bold">Final Score</span>
                                                <span className={`text-xl font-bold ${output.score === 100 ? "text-green-500" : "text-yellow-500"}`}>
                                                    {output.score}%
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </TabsContent>
                        </div>
                    </Tabs>
                </div>
            </div>

        </div>
    );
}
