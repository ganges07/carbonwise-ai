const pool = require('../config/db');
const { calculateEmissions, getEmissionCategory, compareToAverage } = require('../utils/carbonCalculator');

// Log a new activity
const logActivity = async (req, res) => {
  const userId = req.user.id;
  const {
    date,
    transport_mode,
    transport_distance,
    electricity_kwh,
    diet_type,
    food_waste_kg,
    waste_kg,
    recycled
  } = req.body;

  try {
    // Insert activity
    const activityResult = await pool.query(
      `INSERT INTO activities 
        (user_id, date, transport_mode, transport_distance, electricity_kwh, diet_type, food_waste_kg, waste_kg, recycled)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [userId, date || new Date(), transport_mode, transport_distance || 0,
       electricity_kwh || 0, diet_type, food_waste_kg || 0, waste_kg || 0, recycled || false]
    );

    const activity = activityResult.rows[0];

    // Calculate emissions
    const emissions = calculateEmissions({
      transport_mode,
      transport_distance,
      electricity_kwh,
      diet_type,
      food_waste_kg,
      waste_kg,
      recycled
    });

    // Store emission record
    await pool.query(
      `INSERT INTO carbon_emissions 
        (activity_id, user_id, date, transport_emission, electricity_emission, food_emission, waste_emission, total_emission)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [activity.id, userId, activity.date,
       emissions.transport_emission, emissions.electricity_emission,
       emissions.food_emission, emissions.waste_emission, emissions.total_emission]
    );

    const category = getEmissionCategory(emissions.total_emission);
    const comparison = compareToAverage(emissions.total_emission);

    res.status(201).json({
      message: 'Activity logged successfully!',
      activity,
      emissions,
      category,
      comparison
    });
  } catch (error) {
    console.error('Log activity error:', error);
    res.status(500).json({ message: 'Error logging activity.' });
  }
};

// Get user activities
const getActivities = async (req, res) => {
  const userId = req.user.id;
  const { limit = 30, offset = 0 } = req.query;

  try {
    const result = await pool.query(
      `SELECT a.*, ce.transport_emission, ce.electricity_emission, 
              ce.food_emission, ce.waste_emission, ce.total_emission
       FROM activities a
       LEFT JOIN carbon_emissions ce ON a.id = ce.activity_id
       WHERE a.user_id = $1
       ORDER BY a.date DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    res.json({ activities: result.rows });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ message: 'Error fetching activities.' });
  }
};

// Get emission summary (for dashboard)
const getEmissionSummary = async (req, res) => {
  const userId = req.user.id;
  const { period = '30' } = req.query; // days

  try {
    // Total and breakdown for period
    const summaryResult = await pool.query(
      `SELECT 
        SUM(transport_emission) as transport_total,
        SUM(electricity_emission) as electricity_total,
        SUM(food_emission) as food_total,
        SUM(waste_emission) as waste_total,
        SUM(total_emission) as grand_total,
        AVG(total_emission) as daily_average,
        COUNT(*) as days_tracked
       FROM carbon_emissions
       WHERE user_id = $1 AND date >= CURRENT_DATE - INTERVAL '${parseInt(period)} days'`,
      [userId]
    );

    // Daily trend for chart
    const trendResult = await pool.query(
      `SELECT date, SUM(total_emission) as daily_total
       FROM carbon_emissions
       WHERE user_id = $1 AND date >= CURRENT_DATE - INTERVAL '${parseInt(period)} days'
       GROUP BY date
       ORDER BY date ASC`,
      [userId]
    );

    // Monthly comparison
    const monthlyResult = await pool.query(
      `SELECT 
        EXTRACT(MONTH FROM date) as month,
        EXTRACT(YEAR FROM date) as year,
        SUM(total_emission) as monthly_total
       FROM carbon_emissions
       WHERE user_id = $1 AND date >= CURRENT_DATE - INTERVAL '6 months'
       GROUP BY EXTRACT(MONTH FROM date), EXTRACT(YEAR FROM date)
       ORDER BY year ASC, month ASC`,
      [userId]
    );

    const summary = summaryResult.rows[0];
    const category = getEmissionCategory(parseFloat(summary.daily_average) || 0);
    const comparison = compareToAverage(parseFloat(summary.daily_average) || 0);

    res.json({
      summary,
      category,
      comparison,
      trend: trendResult.rows,
      monthly: monthlyResult.rows
    });
  } catch (error) {
    console.error('Get emission summary error:', error);
    res.status(500).json({ message: 'Error fetching emission summary.' });
  }
};

// Delete an activity
const deleteActivity = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM activities WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Activity not found.' });
    }

    res.json({ message: 'Activity deleted successfully.' });
  } catch (error) {
    console.error('Delete activity error:', error);
    res.status(500).json({ message: 'Error deleting activity.' });
  }
};

module.exports = { logActivity, getActivities, getEmissionSummary, deleteActivity };
