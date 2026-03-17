const express = require('express');
const router = express.Router();
const { logActivity, getActivities, getEmissionSummary, deleteActivity } = require('../controllers/activityController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware); // Protect all routes

router.post('/', logActivity);
router.get('/', getActivities);
router.get('/summary', getEmissionSummary);
router.delete('/:id', deleteActivity);

module.exports = router;
