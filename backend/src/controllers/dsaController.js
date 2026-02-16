const aiService = require('../services/aiService');

exports.generateTests = async (req, res) => {
  const { title, description, code, language } = req.body;

  if (!title || !code) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }

  try {
    const testCases = await aiService.generateDSATestCases(title, description, code, language);
    res.json({ success: true, testCases });
  } catch (error) {
    console.error("Controller Error:", error);
    res.status(500).json({ success: false, message: "Failed to generate tests" });
  }
};
