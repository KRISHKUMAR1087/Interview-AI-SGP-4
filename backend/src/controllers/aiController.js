const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.chatWithAI = async (req, res) => {
  try {
    const { message, previousHistory } = req.body; // Expecting { message: "content", role: "user" }[]
    
    // Check for API key
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY not found in environment variables.");
      // Fallback for when key is missing provided by user instruction context
      return res.status(200).json({ 
        success: true, 
        reply: "I'm currently unable to access my brain (API Key missing). Please add GEMINI_API_KEY to the backend .env file." 
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    // Construct chat history for context
    // previousHistory should be an array of { role: "user" | "model", parts: [{ text: "..." }] }
    // We'll trust the frontend to send it in a compatible format, or map it here.
    // Simple verification/mapping:
    let history = [];
    if (Array.isArray(previousHistory)) {
        history = previousHistory.map(msg => ({
            role: msg.role === 'ai' || msg.role === 'model' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        }));
    }

    const chat = model.startChat({
      history: history,
      generationConfig: {
        maxOutputTokens: 1000,
      },
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    res.status(200).json({ success: true, reply: text });

  } catch (error) {
    console.error("AI Chat Error:", error);
    res.status(500).json({ success: false, message: "Failed to get AI response." });
  }
};
