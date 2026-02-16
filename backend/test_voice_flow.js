const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testVoiceFlow() {
  try {
    console.log("1. Starting Voice Session (Mira)...");
    const startResponse = await axios.post(`${API_URL}/voice/start`, {
      type: 'Behavioral',
      role: 'Customer Support',
      company: 'Amazon',
      categories: ['Communication', 'Empathy']
    });

    console.log("Start Response:", startResponse.data);
    if (!startResponse.data.success) throw new Error("Failed to start session");

    // 2. Chat with Mira
    console.log("\n2. Chatting with Mira...");
    const chatResponse = await axios.post(`${API_URL}/voice/chat`, {
      message: "I am ready to help customers.",
      history: [],
      context: {
        role: 'Customer Support',
        company: 'Amazon',
        categories: ['Communication', 'Empathy']
      }
    });

    console.log("Chat Response:", chatResponse.data);
    if (!chatResponse.data.success) throw new Error("Failed to chat");

    console.log("\nVOICE AGENT TEST PASSED ✅");

  } catch (error) {
    console.error("\nVOICE AGENT TEST FAILED ❌");
    console.error(error.message);
    if (error.response) {
      console.error("Data:", error.response.data);
    }
  }
}

testVoiceFlow();
