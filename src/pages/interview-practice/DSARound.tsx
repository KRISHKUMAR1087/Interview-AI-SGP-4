import { useState, useEffect } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft, Play, Terminal, Code2, CheckCircle2, XCircle, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { dsaQuestions, Question } from "@/data/dsaQuestions";
import { useExamSecurity } from "@/hooks/useExamSecurity";
import { ExamSecurityBanner } from "@/components/ExamSecurityBanner";

/* -------------------- CODE SNIPPETS -------------------- */
const languageSnippets: Record<string, string> = {
  javascript: `function solution() {
  // Write your solution here
}`,
  python: `class Solution:
    def solution(self):
        # Write your solution here
        pass`,
  java: `class Solution {
    public void solution() {
        // Write your solution here
    }
}`,
  cpp: `class Solution {
public:
    void solution() {
        // Write your solution here
    }
};`,
  c: `void solution() {
    // Write your solution here
}`,
};

const getSnippetForProblem = (title: string, lang: string) => {
  const name = title.split(".")[1]?.trim().replace(/\s+/g, "") || "Solution";
  const fn = name.charAt(0).toLowerCase() + name.slice(1);

  switch (lang) {
    case "python":
      return `class Solution:
    def ${fn}(self):
        # Write your solution here
        pass`;
    case "java":
      return `class Solution {
    public void ${fn}() {
        // Write your solution here
    }
}`;
    case "cpp":
      return `class Solution {
public:
    void ${fn}() {
        // Write your solution here
    }
};`;
    case "c":
      return `void ${fn}() {
    // Write your solution here
}`;
    default:
      return `function ${fn}() {
  // Write your solution here
}`;
  }
};

/* -------------------- COMPONENT -------------------- */

const DSARound = () => {
  const navigate = useNavigate();

  // State
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | null>(null);
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(languageSnippets.javascript);
  const [output, setOutput] = useState<string | null>(null);
  const [submissionResults, setSubmissionResults] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("description");
  const [isRunning, setIsRunning] = useState(false);
  const [violationCount, setViolationCount] = useState(0);
  const [examStarted, setExamStarted] = useState(false);

  // Initialize exam security
  const { getViolationCount, resetViolationCount } = useExamSecurity({
    enabled: examStarted && selectedQuestionId !== null,
    onSecurityViolation: (violationType) => {
      setViolationCount(prev => prev + 1);
      console.warn(`DSA Exam Security Violation: ${violationType}`);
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

  // Derived
  const currentQuestionIdx = selectedQuestionId
    ? dsaQuestions.findIndex(q => q.id === selectedQuestionId)
    : -1;

  const problem = currentQuestionIdx !== -1 ? dsaQuestions[currentQuestionIdx] : null;

  /* -------- Handlers -------- */

  const handleSelectQuestion = (question: Question) => {
    setSelectedQuestionId(question.id);
    setCode(getSnippetForProblem(question.title, language));
    setOutput(null);
    setSubmissionResults(null);
    setActiveTab("description");
    if (!examStarted) {
      setExamStarted(true);
      resetViolationCount();
    }
  };

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    if (problem) {
      setCode(getSnippetForProblem(problem.title, lang));
    }
  };

  const handleNext = () => {
    if (currentQuestionIdx < dsaQuestions.length - 1) {
      const nextQ = dsaQuestions[currentQuestionIdx + 1];
      handleSelectQuestion(nextQ);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIdx > 0) {
      const prevQ = dsaQuestions[currentQuestionIdx - 1];
      handleSelectQuestion(prevQ);
    }
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput("Compiling and Running...");

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error("Please login to run code");
        setIsRunning(false);
        return;
      }

      const response = await fetch('http://localhost:5000/api/compiler/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({
          language: language,
          source: code,
          testCases: problem?.testCases // Include test cases to trigger backend runner
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Execution failed");
      }

      // Display Output
      // Display Output
      if (data.testResults) {
        // Test Case Mode
        const { results, passed, total } = data.testResults;
        const resultString = results.map((r: any, i: number) => {
          return `Test Case ${i + 1}: ${r.passed ? "✅ PASS" : "❌ FAIL"}\n` +
            `Input: ${JSON.stringify(r.input)}\n` +
            `Expected: ${JSON.stringify(r.expected)}\n` +
            `Actual: ${JSON.stringify(r.actual)}\n` +
            (r.error ? `Error: ${r.error}\n` : "") +
            "-------------------";
        }).join("\n");

        setOutput(`Results: ${passed}/${total} Passed\n\n${resultString}`);

        if (passed === total) {
          toast.success(`All ${total} Test Cases Passed!`);
        } else {
          toast.error(`${total - passed} Test Cases Failed`);
        }

      } else {
        // Standard Run Mode
        const runResult = data.output;
        let displayOutput = "";

        if (runResult.stderr) {
          displayOutput += `⚠️ Error:\n${runResult.stderr}\n\n`;
        }

        if (runResult.stdout) {
          displayOutput += `✅ Output:\n${runResult.stdout}`;
        } else if (!runResult.stderr) {
          displayOutput += "✅ Program ran successfully (No output)";
        }

        setOutput(displayOutput);
        toast.success("Run Complete");
      }

    } catch (error: any) {
      console.error(error);
      setOutput(`❌ Execution Error: ${error.message}`);
      toast.error("Failed to run code");
    } finally {
      setIsRunning(false);
    }
  };

  const handleAIRun = async () => {
    setIsRunning(true);
    setOutput("AI is generating test cases for your code...");

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error("Please login to run code");
        setIsRunning(false);
        return;
      }

      // Step 1: Generate Test Cases via AI
      const aiResponse = await fetch('http://localhost:5000/api/dsa/generate-tests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({
          title: problem?.title,
          description: problem?.description,
          code: code,
          language: language
        })
      });

      const aiData = await aiResponse.json();
      if (!aiResponse.ok || !aiData.success) {
        throw new Error(aiData.message || "Failed to generate test cases");
      }

      setOutput("Test cases generated! Running code...");

      // Step 2: Run Code against AI Test Cases
      const response = await fetch('http://localhost:5000/api/compiler/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({
          language: language,
          source: code,
          testCases: aiData.testCases
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Execution failed");
      }

      // Display AI Test Results
      if (data.testResults) {
        const { results, passed, total } = data.testResults;
        const resultString = results.map((r: any, i: number) => {
          return `AI Test Case ${i + 1}: ${r.passed ? "✅ PASS" : "❌ FAIL"}\n` +
            `Input: ${JSON.stringify(r.input)}\n` +
            `Expected: ${JSON.stringify(r.expected)}\n` +
            `Actual: ${JSON.stringify(r.actual)}\n` +
            (r.error ? `Error: ${r.error}\n` : "") +
            "-------------------";
        }).join("\n");

        setOutput(`AI Test Results: ${passed}/${total} Passed\n\n${resultString}`);

        if (passed === total) {
          toast.success("All AI Test Cases Passed!");
        } else {
          toast.error(`${total - passed} AI Test Cases Failed`);
        }
      } else {
        setOutput(data.output.stdout || data.output.stderr || "No output");
      }

    } catch (error: any) {
      console.error(error);
      setOutput(`❌ AI Run Error: ${error.message}`);
      toast.error("Failed to run AI tests");
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    setIsRunning(true);
    // Switch to solution tab immediately to show loading state if desired, 
    // but better to wait for results or show loading in the tab.
    setActiveTab("solution");

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error("Please login to submit code");
        setIsRunning(false);
        return;
      }

      const response = await fetch('http://localhost:5000/api/compiler/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({
          language: language,
          source: code,
          testCases: problem?.testCases
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Submission failed");
      }

      if (data.testResults) {
        setSubmissionResults(data.testResults);
        if (data.testResults.passed === data.testResults.total) {
          toast.success("Correct Answer! Saving result...");
        } else {
          toast.error("Wrong Answer");
        }

        // Save Result to Database
        try {
          await fetch('http://localhost:5000/api/interviews', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-auth-token': token
            },
            body: JSON.stringify({
              type: 'dsa',
              data: {
                problemId: problem?.id,
                problemTitle: problem?.title,
                difficulty: problem?.difficulty,
                status: data.testResults.passed === data.testResults.total ? 'Solved' : 'Attempted',
                code: code,
                language: language
              }
            })
          });
          toast.success("Progress Saved");
        } catch (saveError) {
          console.error("Failed to save progress:", saveError);
          toast.error("Failed to save progress");
        }
      } else {
        // Fallback if no test cases defined or error
        setSubmissionResults({ error: "No test results returned. Check console output." });
        setOutput(data.output.stdout || data.output.stderr);
      }

    } catch (error: any) {
      toast.error("Submission Failed");
      setSubmissionResults({ error: error.message });
    } finally {
      setIsRunning(false);
    }
  };

  /* -------------------- UI -------------------- */

  // VIEW: Question List
  if (!problem) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24 pb-12">
          <Button
            variant="ghost"
            className="mb-8"
            onClick={() => navigate("/interview-practice")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Practice
          </Button>

          <div className="text-center max-w-2xl mx-auto mb-16">
            <h1 className="text-4xl font-display font-bold mb-4 gradient-text">
              DSA Challenge
            </h1>
            <p className="text-muted-foreground text-lg">
              Master Data Structures & Algorithms with our curated list of 50 problems.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-7xl mx-auto">
            {dsaQuestions.map((q) => (
              <Card
                key={q.id}
                className="bg-card/50 hover:bg-card/80 transition-all cursor-pointer border-white/5 hover:border-primary/50 group"
                onClick={() => handleSelectQuestion(q)}
              >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full border ${q.difficulty === "Easy" ? "bg-green-500/10 text-green-500 border-green-500/20" :
                    q.difficulty === "Medium" ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" :
                      "bg-red-500/10 text-red-500 border-red-500/20"
                    }`}>
                    {q.difficulty}
                  </span>
                  <Code2 className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-lg mb-2 line-clamp-1" title={q.title}>
                    {q.title}
                  </CardTitle>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // VIEW: Question Detail (Coding Environment)
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <div className="container mx-auto px-4 pt-20 pb-6 flex-1">
        {/* SECURITY BANNER */}
        <ExamSecurityBanner
          title="DSA Challenge - Security Active"
          showCamera={false}
          showViolationCount={true}
          violationCount={violationCount}
        />

        {/* HEADER */}
        <div className="flex items-center justify-between mb-4 mt-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedQuestionId(null)}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to List
            </Button>

            <h1 className="text-xl font-bold line-clamp-1">{problem.title}</h1>
            <span className={`px-2 py-0.5 text-xs rounded border ${problem.difficulty === "Easy" ? "bg-green-500/10 text-green-500 border-green-500/20" :
              problem.difficulty === "Medium" ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" :
                "bg-red-500/10 text-red-500 border-red-500/20"
              }`}>
              {problem.difficulty}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestionIdx === 0}
            >
              Previous
            </Button>

            <span className="text-sm">
              {currentQuestionIdx + 1} / {dsaQuestions.length}
            </span>

            <Button
              size="sm"
              variant="outline"
              onClick={handleNext}
              disabled={currentQuestionIdx === dsaQuestions.length - 1}
            >
              Next
            </Button>
          </div>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-180px)]">
          {/* LEFT */}
          <Card className="border-white/10 h-full flex flex-col overflow-hidden">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col h-full">
              <TabsList className="m-4 shrink-0 w-fit">
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="solution">Solution</TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="flex-1 overflow-hidden mt-0 h-full p-0">
                <div className="h-full overflow-y-auto px-6 pb-6 custom-scrollbar">
                  <p className="whitespace-pre-line text-muted-foreground mb-6">
                    {problem.description}
                  </p>

                  <div className="space-y-4">
                    {problem.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="p-4 rounded bg-secondary/30 border border-white/5"
                      >
                        <p className="font-semibold mb-2">
                          Example {i + 1}
                        </p>
                        <div className="space-y-1">
                          <p className="text-sm font-mono">
                            <span className="text-muted-foreground select-none">Input: </span>
                            {ex.input}
                          </p>
                          <p className="text-sm font-mono">
                            <span className="text-muted-foreground select-none">Output: </span>
                            {ex.output}
                          </p>
                        </div>
                        {ex.explanation && (
                          <p className="text-sm mt-2 text-muted-foreground">
                            Explanation: {ex.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {problem.constraints && (
                    <div className="mt-8">
                      <h3 className="font-semibold mb-2">Constraints:</h3>
                      <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                        {problem.constraints.map((c, i) => (
                          <li key={i} className="font-mono">{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="solution" className="flex-1 overflow-hidden mt-0 h-full p-0">
                <ScrollArea className="h-full px-6 pb-6">
                  {!submissionResults ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-10 text-center">
                      <p className="mb-2">Run your code to check against test cases.</p>
                      <p>Click "Submit" to see full results here.</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {submissionResults.error ? (
                        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                          <h3 className="font-bold mb-2">Error</h3>
                          <pre className="whitespace-pre-wrap text-sm">{submissionResults.error}</pre>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold">Submission Result</h3>
                            <div className={`px-4 py-2 rounded-full font-bold ${submissionResults.passed === submissionResults.total
                              ? "bg-green-500/20 text-green-500"
                              : "bg-red-500/20 text-red-500"
                              }`}>
                              {submissionResults.passed === submissionResults.total ? "Accepted" : "Wrong Answer"}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-secondary/20 p-4 rounded-lg text-center">
                              <div className="text-3xl font-bold">{submissionResults.passed} / {submissionResults.total}</div>
                              <div className="text-sm text-muted-foreground">Test Cases Passed</div>
                            </div>
                            <div className="bg-secondary/20 p-4 rounded-lg text-center">
                              <div className="text-3xl font-bold text-primary">{Math.round((submissionResults.passed / submissionResults.total) * 100)}%</div>
                              <div className="text-sm text-muted-foreground">Score</div>
                            </div>
                          </div>

                          <div className="space-y-4">
                            {submissionResults.results.map((r: any, i: number) => (
                              <div key={i} className={`p-4 rounded-lg border ${r.passed ? "bg-green-500/5 border-green-500/20" : "bg-red-500/5 border-red-500/20"
                                }`}>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-semibold">Test Case {i + 1}</span>
                                  {r.passed ? (
                                    <span className="text-green-500 text-sm flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Pass</span>
                                  ) : (
                                    <span className="text-red-500 text-sm flex items-center gap-1"><XCircle className="w-3 h-3" /> Fail</span>
                                  )}
                                </div>
                                <div className="space-y-2 text-sm font-mono">
                                  <div>
                                    <span className="text-muted-foreground">Input:</span> <span className="text-foreground">{JSON.stringify(r.input)}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Expected:</span> <span className="text-foreground">{JSON.stringify(r.expected)}</span>
                                  </div>
                                  {!r.passed && (
                                    <div>
                                      <span className="text-muted-foreground">Actual:</span> <span className="text-red-400">{JSON.stringify(r.actual)}</span>
                                    </div>
                                  )}
                                  {r.error && (
                                    <div className="text-red-400 mt-2">Error: {r.error}</div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </Card>

          {/* RIGHT */}
          <div className="flex flex-col gap-4 h-full">
            <Card className="flex-1 border-white/10 flex flex-col overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between py-3 shrink-0 bg-secondary/20">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  Code Editor
                </div>

                <Select value={language} onValueChange={handleLanguageChange}>
                  <SelectTrigger className="w-[150px] h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="javascript">JavaScript</SelectItem>
                    <SelectItem value="python">Python</SelectItem>
                    <SelectItem value="java">Java</SelectItem>
                    <SelectItem value="cpp">C++</SelectItem>
                    <SelectItem value="c">C</SelectItem>
                  </SelectContent>
                </Select>
              </CardHeader>

              <div className="flex-1 relative">
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="absolute inset-0 w-full h-full bg-[#1e1e1e] text-gray-300 font-mono p-4 resize-none outline-none"
                  spellCheck={false}
                />
              </div>
            </Card>

            <Card className="border-white/10 shrink-0">
              <CardHeader className="flex flex-row items-center justify-between py-2 px-4 bg-secondary/20">
                <span className="text-sm font-medium">Console</span>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={handleRunCode}
                    disabled={isRunning}
                    className="h-8"
                  >
                    <Play className="w-3 h-3 mr-2" />
                    Run
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSubmit}
                    disabled={isRunning}
                    className="h-8 bg-green-600 hover:bg-green-700 text-white"
                  >
                    Submit
                  </Button>
                </div>
              </CardHeader>

              <div className="p-4 font-mono text-sm h-[150px] overflow-y-auto bg-black/20">
                {output ? (
                  <pre className="whitespace-pre-wrap">{output}</pre>
                ) : (
                  <span className="text-muted-foreground">Run your code to see output...</span>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DSARound;
