const express = require('express');
const router = express.Router();
const interviewController = require('../controllers/interviewController');

const verifyToken = require('../middleware/authMiddleware');

router.get('/', verifyToken, interviewController.getInterviews);
router.get('/aptitude', verifyToken, interviewController.getAptitudeResults);
router.get('/dsa', verifyToken, interviewController.getDSAResults);
router.post('/', verifyToken, interviewController.saveInterview);
router.post('/start', verifyToken, interviewController.startInterviewSession);
router.post('/process-answer', verifyToken, interviewController.processInterviewAnswer);

module.exports = router;

