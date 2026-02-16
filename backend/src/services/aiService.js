const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({ model: "gemini-pro" });

exports.startInterview = async (type, role, company, pastQuestions = []) => {
  const prompt = `You are a Senior Technical Interviewer at ${company || "a top tech company"}.
Profile: Professional, insightful, and conversational. You don't just ask questions; you engage in a dialogue.
Candidate Role: ${role}
Interview Type: ${type}

Constraints:
- You must NOT ask any of the following questions (or very similar variations):
${pastQuestions.map(q => `- ${q}`).join('\n')}

Your Goal: Start the interview with a relevant, open-ended question that sets the tone.
- If Technical: Start with a core concept or a practical scenario.
- If Behavioral: Start with a "Tell me about a time..." or introduction.

Return ONLY the question text. No "Question 1" prefixes.`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error("AI Start Interview Error:", error);
    return "Let's get started. Could you briefly introduce yourself and highlight your key technical experiences?"; // Fallback
  }
};

exports.processAnswer = async (currentQuestion, userAnswer, history, type, role, company, pastQuestions = []) => {
  // history is an array of { question, answer, feedback }
  
  const analysisPrompt = `You are a strict, Senior Technical Interviewer for a ${role} role at ${company || "a top tech company"}.
Current Question: "${currentQuestion}"
Candidate Answer: "${userAnswer}"

Task: Analyze the answer critically based on the following RUBRIC. Do NOT be lenient.
1. Feedback: concise, constructive, and specific to the answer.
2. Scoring (0-100):
   - Technical Accuracy (Knowledge):
     * 90-100: Deep understanding, correct terminology, comprehensive.
     * 75-89: Correct but lacks depth or minor details missing.
     * 60-74: Generally correct but vague or surface-level.
     * <60: Incorrect, irrelevant, or "I don't know".
   - Communication:
     * 90-100: Clear structure (STAR method for behavioral), concise, stays on topic.
     * 70-89: Understandable but slightly rambling or unstructured.
     * <70: Hard to follow, rambling, or minimal response.
   - Confidence:
     * 90-100: Assertive, no hedging, clear delivery.
     * 70-89: Some "ums/uhs" or slight hesitation ("I think...").
     * <70: Frequent fillers, uncertainty, or nervous repetition.
   - Problem Solving:
     * 90-100: Logical approach, considers edge cases/trade-offs.
     * <70: Jumps to solution without analysis, or memorized answer.

Return JSON ONLY:
{
  "feedback": "string",
  "technicalScore": number,
  "communicationScore": number,
  "confidenceScore": number,
  "problemSolvingScore": number
}`;

  const nextQuestionPrompt = `You are a Senior Technical Interviewer ($role).
History: ${JSON.stringify(history)}
Last Q: "${currentQuestion}"
Last A: "${userAnswer}"

Constraints:
- You must NOT ask any of the following questions (or very similar variations):
${pastQuestions.map(q => `- ${q}`).join('\n')}

Task: Generate the NEXT question.
1. Contextual Transition: Start by briefly acknowledging the candidate's last point (e.g., "That's a great point about scalability. Moving on...", or "I see you mentioned React. How strictly do you...").
2. Adaptive Flow:
   - If previous answer was weak: Ask a simpler follow-up or clarify.
   - If strong: Challenge them with a deeper scenario or edge case.
3. Content: Must be relevant to ${role}, ${company || "tech industry"}, and specifically the current interview topic/category: ${type}.
4. Diversity: Mix conceptual, practical, and list-based questions.
5. NO Repetition.

Return ONLY the question text.`;

  try {
    // Parallelize requests for speed
    const [analysisResult, nextQuestionResult] = await Promise.all([
      model.generateContent(analysisPrompt),
      model.generateContent(nextQuestionPrompt)
    ]);

    const analysisText = analysisResult.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    const analysis = JSON.parse(analysisText);
    
    const nextQuestion = nextQuestionResult.response.text().trim();

    return {
      feedback: analysis.feedback,
      ratings: {
        technical: analysis.technicalScore,
        communication: analysis.communicationScore,
        confidence: analysis.confidenceScore,
        problemSolving: analysis.problemSolvingScore || 0
      },
      nextQuestion: nextQuestion
    };
  } catch (error) {
    console.error("AI Process Answer Error:", error);
    // Fallback
    return {
      feedback: "Thank you for your response. That was clear.",
      ratings: { technical: 80, communication: 80, confidence: 80, problemSolving: 75 },
      nextQuestion: "Can you elaborate on your experience with this?"
    };
  }
};

exports.generateDSATestCases = async (title, description, code, language) => {
  const prompt = `You are a Senior Technical Interviewer & QA Engineer.
Problem Title: ${title}
Problem Description: ${description}
User Solution (${language}):
${code}

Task: Generate 3-5 diverse test cases to verify the correctness of the user's solution.
Include:
1. Basic case (happy path).
2. Edge case (min/max values, empty inputs, etc.).
3. Complex case (large input or tricky logic).

Return JSON ONLY in this format:
[
  { "input": [arg1, arg2], "expected": expectedValue },
  ...
]

Rules:
- "input" must be an array of arguments to pass to the function.
- "expected" must be the correct return value.
- Ensure format matches the language's syntax/types (e.g. valid Python/JS objects).
- Do not include explanation, just valid JSON.
`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Generate Test Cases Error:", error);
    return []; // Return empty on error
  }
};
