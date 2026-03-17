const express = require('express');
const router = express.Router();
const {
  getLifestyleExplanation,
  getActionPlan,
  getPrediction,
  getMonthlyReport,
  chat,
  getInsights
} = require('../controllers/aiController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware); // Protect all routes

router.get('/explanation', getLifestyleExplanation);
router.get('/action-plan', getActionPlan);
router.get('/prediction', getPrediction);
router.get('/monthly-report', getMonthlyReport);
router.post('/chat', chat);
router.get('/insights', getInsights);

module.exports = router;
