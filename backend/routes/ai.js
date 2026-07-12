const express = require('express');
const router = express.Router();
const { analyzeSymptoms, chatWithAI } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.post('/analyze-symptoms', protect, analyzeSymptoms);
router.post('/chat', protect, chatWithAI);

module.exports = router;
