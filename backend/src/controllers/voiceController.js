const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.startVoiceSession = async (req, res) => {
  try {
    const { type, role, company, categories } = req.body;
    
    // Initial greeting from Mira
    // "Namaste" and polite Indian English phrasing
    const cats = Array.isArray(categories) ? categories.join(', ') : (categories || "general topics");
    const greeting = `Namaste! I am Mira, your HR interviewer today. I see you have applied for the ${role || "position"} at ${company || "our company"}. I am very happy to meet you. Shall we begin with some questions about ${cats}?`;

    res.status(200).json({ 
      success: true, 
      message: greeting,
      sessionId: Date.now().toString()
    });

  } catch (error) {
    console.error("Mira Start Error:", error);
    res.status(500).json({ success: false, message: "Failed to connect with Mira." });
  }
};

exports.chatWithMira = async (req, res) => {
  try {
    const { message, history, context } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(200).json({ 
        success: true, 
        reply: "I apologize, but I am unable to access my database right now. Please check the system configuration." 
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    // Mira's Persona System Prompt
    const systemPrompt = `
      You are Mira, a professional, polite, and encouraging Indian HR manager.
      Your goal is to conduct a job interview with a candidate.

      Persona Guidelines:
      - **Tone**: Warm, professional, polite, and distinctly Indian in phrasing. 
      - **Speech Style**: Use phrases like "Please tell me...", "Kindly explain...", "That is very good...", "Do not worry...", "I would like to know...".
      - **Accent/Cadence (simulated in text)**: clear, formal but warm English.
      - **Context**: Interviewing for '${context.role || "candidate"}' at '${context.company || "company"}'.
      - **Topics**: ${Array.isArray(context.categories) ? context.categories.join(', ') : "general skills"}.

      Instructions:
      1. Acknowledge the candidate's answer warmly (e.g., "Thank you for explaining that," or "That is a valid point.").
      2. Provide very brief, constructive feedback if needed.
      3. **ALWAYS** ask the next relevant interview question clearly. Do not just wait for the user.
      4. If the candidate is nervous, reassure them.
      5. Keep responses concise (under 3-4 sentences) so they are easy to listen to.
      6. End your response with the question you want the candidate to answer.
    `;

    // Construct history
    let chatHistory = [
      {
        role: "user",
        parts: [{ text: systemPrompt }]
      },
      {
        role: "model",
        parts: [{ text: "Namaste. I am Mira. I am ready to conduct the interview professionally." }]
      }
    ];

    if (Array.isArray(history)) {
       history.forEach(msg => {
         chatHistory.push({
           role: msg.role === 'ai' ? 'model' : 'user',
           parts: [{ text: msg.content }]
         });
       });
    }

    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        maxOutputTokens: 300, // Keep it conversational
        temperature: 0.7,
      },
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    res.status(200).json({ success: true, reply: text });

  } catch (error) {
    console.error("Mira Chat Error:", error);
    res.status(500).json({ success: false, message: "Mira is currently unavailable." });
  }
};
