const db = require('../config/db');
const aiService = require('../services/aiService');

exports.startInterviewSession = async (req, res) => {
  try {
    const { type, role, company, categories } = req.body;
    // If 'categories' array is provided, use the first one. Otherwise fallback to 'type'.
    const initialCategory = (categories && categories.length > 0) ? categories[0] : type;
    
    console.log(`[startInterview] Starting new session: ${initialCategory}, ${role}, ${company}`);
    
    // Fetch past questions for this user/category to avoid repetition
    // Assuming req.user is populated by middleware (if auth is required)
    let pastQuestions = [];
    if (req.user && req.user.id) {
       const pastQResult = await db.query(
         'SELECT question_text FROM asked_questions WHERE user_id = $1 AND category = $2', 
         [req.user.id, initialCategory]
       );
       pastQuestions = pastQResult.rows.map(r => r.question_text);
    }

    const initialQuestion = await aiService.startInterview(initialCategory, role, company, pastQuestions);
    
    // Save this question to history immediately
    if (req.user && req.user.id) {
      await db.query(
        'INSERT INTO asked_questions (user_id, category, question_text) VALUES ($1, $2, $3)',
        [req.user.id, initialCategory, initialQuestion]
      );
    }
    
    res.status(200).json({ 
      success: true, 
      question: initialQuestion,
      sessionId: Date.now().toString() 
    });
  } catch (err) {
    console.error('Error starting interview:', err);
    res.status(500).json({ success: false, message: 'Failed to start interview' });
  }
};

exports.processInterviewAnswer = async (req, res) => {
  try {
    const { currentQuestion, userAnswer, history, type, role, company, nextCategory } = req.body;
    
    // If nextCategory is provided (from frontend logic), use it for the NEXT question generation.
    // Otherwise rely on 'type'.
    const targetCategory = nextCategory || type;

    console.log(`[processAnswer] Generating next question for category: ${targetCategory}`);

    let pastQuestions = [];
    if (req.user && req.user.id) {
       const pastQResult = await db.query(
         'SELECT question_text FROM asked_questions WHERE user_id = $1 AND category = $2', 
         [req.user.id, targetCategory]
       );
       pastQuestions = pastQResult.rows.map(r => r.question_text);
    }
    
    const result = await aiService.processAnswer(currentQuestion, userAnswer, history, targetCategory, role, company, pastQuestions);
    
    // Save the NEW question to history
    if (req.user && req.user.id && result.nextQuestion) {
      await db.query(
        'INSERT INTO asked_questions (user_id, category, question_text) VALUES ($1, $2, $3)',
        [req.user.id, targetCategory, result.nextQuestion]
      );
    }
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error('Error processing answer:', err);
    res.status(500).json({ success: false, message: 'Failed to process answer' });
  }
};

exports.getInterviews = async (req, res) => {
  try {
    console.log(`[getInterviews] Fetching for User ID: ${req.user.id}`);
    const { rows } = await db.query('SELECT * FROM interview_sessions WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
    console.log(`[getInterviews] Found ${rows.length} rows`);
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.getAptitudeResults = async (req, res) => {
  try {
    console.log(`[getAptitudeResults] Fetching for User ID: ${req.user.id}`);
    const { rows } = await db.query('SELECT * FROM aptitude_results WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
    console.log(`[getAptitudeResults] Found ${rows.length} rows`);
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.getDSAResults = async (req, res) => {
  try {
    console.log(`[getDSAResults] Fetching for User ID: ${req.user.id}`);
    const { rows } = await db.query('SELECT * FROM dsa_results WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
    console.log(`[getDSAResults] Found ${rows.length} rows`);
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

exports.saveInterview = async (req, res) => {
  const client = await db.connect();
  try {
    const { type, data } = req.body;
    const userId = req.user.id;
    console.log(`[saveInterview] Received Request: Type=${type}, User=${userId}`);
    console.log(`[saveInterview] Data payload:`, data);

    if (!type || !data) {
      console.error('[saveInterview] Missing type or data');
      return res.status(400).json({ success: false, message: 'Type and data are required' });
    }

    await client.query('BEGIN');

    let result;

    if (type === 'aptitude') {
      const { score, totalQuestions, percentage, difficulty, attempted } = data;
      console.log(`[saveInterview] Aptitude Data - Attempted: ${attempted}`);
      result = await client.query(
        'INSERT INTO aptitude_results (user_id, score, total_questions, percentage, difficulty, attempted) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [userId, score, totalQuestions, percentage, difficulty, attempted || 0]
      );
    } else if (type === 'dsa') {
      const { problemId, problemTitle, difficulty, status, code, language } = data;
      result = await client.query(
        'INSERT INTO dsa_results (user_id, problem_id, problem_title, difficulty, status, code_submitted, language) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [userId, problemId, problemTitle, difficulty, status, code, language]
      );
    } else if (type === 'ai_interview') {
      const { 
        interviewType, targetRole, targetCompany, 
        overallScore, communicationScore, technicalScore, problemSolvingScore, confidenceScore,
        durationSeconds, questionsAnswered, transcript, strengths, improvements, recommendation
      } = data;

      result = await client.query(
        `INSERT INTO interview_sessions (
          user_id, interview_type, target_role, target_company, 
          overall_score, communication_score, technical_score, problem_solving_score, confidence_score,
          duration_seconds, questions_answered, transcript, strengths, improvements, recommendation
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING *`,
        [
          userId, interviewType, targetRole, targetCompany,
          overallScore, communicationScore, technicalScore, problemSolvingScore, confidenceScore,
          durationSeconds, questionsAnswered, JSON.stringify(transcript), strengths, improvements, recommendation
        ]
      );
    } else {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Invalid interview type' });
    }

    await client.query('COMMIT');
    res.status(201).json({ success: true, message: 'Saved successfully', data: result.rows[0] });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error saving interview:', err);
    res.status(500).json({ success: false, message: 'Server Error: ' + err.message });
  } finally {
    client.release();
  }
};
