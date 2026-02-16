const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testFlow() {
  try {
    // 1. Login
    console.log("Logging in...");
    // Assuming a test user exists or I should create one. 
    // I'll try with a likely existing user or sign up a new one
    const email = `test${Date.now()}@example.com`;
    const password = 'password123';
    
    // Config for axios to not throw on 4xx/5xx for better error logging
    const config = { validateStatus: () => true };

    let authResponse = await axios.post(`${API_URL}/auth/signup`, {
      name: 'Test User',
      email,
      password
    }, config);

    if (authResponse.status !== 201 && authResponse.status !== 200) {
        console.log("Signup failed, trying login...");
        authResponse = await axios.post(`${API_URL}/auth/login`, {
            email,
            password
        }, config);
    }

    if (authResponse.status !== 200 && authResponse.status !== 201) {
        console.error("Auth failed:", authResponse.data);
        return;
    }

    const token = authResponse.data.token;
    console.log("Logged in. Token received.");
    const headers = { 'x-auth-token': token };

    // 2. Start Interview
    console.log("Starting Interview...");
    const startResponse = await axios.post(`${API_URL}/interviews/start`, {
      type: 'Technical',
      role: 'Backend Developer',
      company: 'Google'
    }, { headers });

    console.log("Start Response:", startResponse.data);
    if (!startResponse.data.success) throw new Error("Failed to start session");

    const firstQuestion = startResponse.data.question;
    console.log("First Question:", firstQuestion);

    // 3. Process Answer
    console.log("Processing Answer...");
    const answerResponse = await axios.post(`${API_URL}/interviews/process-answer`, {
      currentQuestion: firstQuestion,
      userAnswer: "I have 5 years of experience with Node.js and Microservices.",
      history: [],
      type: 'Technical',
      role: 'Backend Developer',
      company: 'Google'
    }, { headers });

    console.log("Process Answer Response:", answerResponse.data);
    if (!answerResponse.data.success) throw new Error("Failed to process answer");

    console.log("Feedback:", answerResponse.data.data.feedback);
    console.log("Next Question:", answerResponse.data.data.nextQuestion);
    console.log("Ratings:", answerResponse.data.data.ratings);
    console.log("  - Technical:", answerResponse.data.data.ratings.technical);
    console.log("  - Communication:", answerResponse.data.data.ratings.communication);
    console.log("  - Confidence:", answerResponse.data.data.ratings.confidence);
    console.log("  - Problem Solving:", answerResponse.data.data.ratings.problemSolving);

    console.log("TEST PASSED SUCCESSFULLY");

  } catch (error) {
    console.error("TEST FAILED:", error.message);
    if (error.response) {
        console.error("Data:", error.response.data);
    }
  }
}

testFlow();
