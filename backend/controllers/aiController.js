const pool = require('../config/db');
const {
  generateLifestyleExplanation,
  generateActionPlan,
  generatePrediction,
  generateMonthlyReport,
  generateChatResponse
} = require('../utils/geminiService');

// Get AI lifestyle explanation
const getLifestyleExplanation = async (req, res) => {
  const userId = req.user.id;

  try {
    // Get latest emission data
    const emissionResult = await pool.query(
      `SELECT * FROM carbon_emissions 
       WHERE user_id = $1 
       ORDER BY created_at DESC LIMIT 1`,
      [userId]
    );

    if (emissionResult.rows.length === 0) {
      return res.status(404).json({ message: 'No emission data found. Please log some activities first.' });
    }

    const emissionData = emissionResult.rows[0];

    // Get monthly stats
    const statsResult = await pool.query(
      `SELECT 
        SUM(total_emission) as monthly_total,
        AVG(total_emission) as daily_average
       FROM carbon_emissions
       WHERE user_id = $1 AND date >= CURRENT_DATE - INTERVAL '30 days'`,
      [userId]
    );

    const userStats = {
      monthly_total: parseFloat(statsResult.rows[0].monthly_total || 0).toFixed(2),
      daily_average: parseFloat(statsResult.rows[0].daily_average || 0).toFixed(2)
    };

    const explanation = await generateLifestyleExplanation(emissionData, userStats);

    // Save insight
    await pool.query(
      'INSERT INTO ai_insights (user_id, insight_type, content) VALUES ($1, $2, $3)',
      [userId, 'lifestyle_explanation', explanation]
    );

    res.json({ explanation });
  } catch (error) {
    console.error('Lifestyle explanation error:', error);
    res.status(500).json({ message: 'Error generating explanation.' });
  }
};

// Get AI action plan
const getActionPlan = async (req, res) => {
  const userId = req.user.id;

  try {
    // Get recent activities pattern
    const activitiesResult = await pool.query(
      `SELECT 
        MODE() WITHIN GROUP (ORDER BY transport_mode) as main_transport,
        AVG(electricity_kwh) as avg_electricity,
        MODE() WITHIN GROUP (ORDER BY diet_type) as diet_type
       FROM activities
       WHERE user_id = $1 AND date >= CURRENT_DATE - INTERVAL '30 days'`,
      [userId]
    );

    // Get emission breakdown
    const emissionResult = await pool.query(
      `SELECT 
        AVG(transport_emission) as avg_transport,
        AVG(electricity_emission) as avg_electricity,
        AVG(food_emission) as avg_food,
        AVG(waste_emission) as avg_waste
       FROM carbon_emissions
       WHERE user_id = $1 AND date >= CURRENT_DATE - INTERVAL '30 days'`,
      [userId]
    );

    const activities = activitiesResult.rows[0];
    const emissions = emissionResult.rows[0];

    // Find highest emission source
    const sources = {
      transport: parseFloat(emissions.avg_transport || 0),
      electricity: parseFloat(emissions.avg_electricity || 0),
      food: parseFloat(emissions.avg_food || 0),
      waste: parseFloat(emissions.avg_waste || 0)
    };
    const highestSource = Object.keys(sources).reduce((a, b) => sources[a] > sources[b] ? a : b);

    const actionPlan = await generateActionPlan(
      { ...activities, avg_electricity: parseFloat(activities.avg_electricity || 0).toFixed(2) },
      { highest_source: highestSource }
    );

    // Save insight
    await pool.query(
      'INSERT INTO ai_insights (user_id, insight_type, content) VALUES ($1, $2, $3)',
      [userId, 'action_plan', actionPlan]
    );

    res.json({ actionPlan });
  } catch (error) {
    console.error('Action plan error:', error);
    res.status(500).json({ message: 'Error generating action plan.' });
  }
};

// Get climate prediction
const getPrediction = async (req, res) => {
  const userId = req.user.id;

  try {
    const monthlyResult = await pool.query(
      `SELECT 
        EXTRACT(MONTH FROM date) as month,
        EXTRACT(YEAR FROM date) as year,
        SUM(total_emission) as monthly_total,
        AVG(total_emission) as daily_average
       FROM carbon_emissions
       WHERE user_id = $1 AND date >= CURRENT_DATE - INTERVAL '3 months'
       GROUP BY EXTRACT(MONTH FROM date), EXTRACT(YEAR FROM date)
       ORDER BY year ASC, month ASC`,
      [userId]
    );

    const currentAvgResult = await pool.query(
      `SELECT AVG(total_emission) as current_avg
       FROM carbon_emissions
       WHERE user_id = $1 AND date >= CURRENT_DATE - INTERVAL '30 days'`,
      [userId]
    );

    const monthlyData = {
      monthly_breakdown: monthlyResult.rows,
      current_avg: parseFloat(currentAvgResult.rows[0].current_avg || 0).toFixed(2)
    };

    const prediction = await generatePrediction(monthlyData);

    await pool.query(
      'INSERT INTO ai_insights (user_id, insight_type, content) VALUES ($1, $2, $3)',
      [userId, 'prediction', prediction]
    );

    res.json({ prediction });
  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({ message: 'Error generating prediction.' });
  }
};

// Generate monthly report
const getMonthlyReport = async (req, res) => {
  const userId = req.user.id;
  const { month, year } = req.query;

  const targetMonth = month || new Date().getMonth() + 1;
  const targetYear = year || new Date().getFullYear();

  try {
    // Current month data
    const currentResult = await pool.query(
      `SELECT 
        SUM(total_emission) as total_emission,
        AVG(total_emission) as daily_average,
        SUM(transport_emission) as transport_emission,
        SUM(electricity_emission) as electricity_emission,
        SUM(food_emission) as food_emission,
        SUM(waste_emission) as waste_emission
       FROM carbon_emissions
       WHERE user_id = $1 
         AND EXTRACT(MONTH FROM date) = $2 
         AND EXTRACT(YEAR FROM date) = $3`,
      [userId, targetMonth, targetYear]
    );

    // Previous month data
    const prevMonth = targetMonth === 1 ? 12 : targetMonth - 1;
    const prevYear = targetMonth === 1 ? targetYear - 1 : targetYear;

    const prevResult = await pool.query(
      `SELECT SUM(total_emission) as total_emission
       FROM carbon_emissions
       WHERE user_id = $1 
         AND EXTRACT(MONTH FROM date) = $2 
         AND EXTRACT(YEAR FROM date) = $3`,
      [userId, prevMonth, prevYear]
    );

    const current = currentResult.rows[0];
    const prevTotal = parseFloat(prevResult.rows[0]?.total_emission || 0);
    const currentTotal = parseFloat(current.total_emission || 0);

    const changePercent = prevTotal > 0
      ? (((currentTotal - prevTotal) / prevTotal) * 100).toFixed(1)
      : 0;

    const totalEmission = parseFloat(current.total_emission || 0);

    const reportData = {
      total_emission: currentTotal.toFixed(2),
      daily_average: parseFloat(current.daily_average || 0).toFixed(2),
      prev_month_emission: prevTotal.toFixed(2),
      change_percent: changePercent,
      transport_emission: parseFloat(current.transport_emission || 0).toFixed(2),
      electricity_emission: parseFloat(current.electricity_emission || 0).toFixed(2),
      food_emission: parseFloat(current.food_emission || 0).toFixed(2),
      waste_emission: parseFloat(current.waste_emission || 0).toFixed(2),
      transport_percent: totalEmission > 0 ? ((current.transport_emission / totalEmission) * 100).toFixed(1) : 0,
      electricity_percent: totalEmission > 0 ? ((current.electricity_emission / totalEmission) * 100).toFixed(1) : 0,
      food_percent: totalEmission > 0 ? ((current.food_emission / totalEmission) * 100).toFixed(1) : 0,
      waste_percent: totalEmission > 0 ? ((current.waste_emission / totalEmission) * 100).toFixed(1) : 0
    };

    const report = await generateMonthlyReport(userId, targetMonth, targetYear, reportData);

    await pool.query(
      'INSERT INTO ai_insights (user_id, insight_type, content, month, year) VALUES ($1, $2, $3, $4, $5)',
      [userId, 'report', report, targetMonth, targetYear]
    );

    res.json({ report, reportData });
  } catch (error) {
    console.error('Monthly report error:', error);
    res.status(500).json({ message: 'Error generating monthly report.' });
  }
};

// Chat with AI advisor
const chat = async (req, res) => {
  const userId = req.user.id;
  const { message } = req.body;

  if (!message || message.trim() === '') {
    return res.status(400).json({ message: 'Message cannot be empty.' });
  }

  try {
    // Get user context
    const contextResult = await pool.query(
      `SELECT 
        AVG(total_emission) as recent_emission,
        (SELECT transport_mode FROM activities WHERE user_id = $1 ORDER BY date DESC LIMIT 1) as last_transport,
        (SELECT diet_type FROM activities WHERE user_id = $1 ORDER BY date DESC LIMIT 1) as last_diet
       FROM carbon_emissions
       WHERE user_id = $1 AND date >= CURRENT_DATE - INTERVAL '7 days'`,
      [userId]
    );

    const context = {
      recent_emission: parseFloat(contextResult.rows[0]?.recent_emission || 0).toFixed(2),
      main_sources: `${contextResult.rows[0]?.last_transport || 'car'}, electricity, food`,
      progress: 'tracking regularly'
    };

    const response = await generateChatResponse(message, context);

    // Save chat to insights
    await pool.query(
      'INSERT INTO ai_insights (user_id, insight_type, content) VALUES ($1, $2, $3)',
      [userId, 'chat', `Q: ${message}\nA: ${response}`]
    );

    res.json({ response });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ message: 'Error generating chat response.' });
  }
};

// Get previous insights
const getInsights = async (req, res) => {
  const userId = req.user.id;
  const { type, limit = 10 } = req.query;

  try {
    let query = 'SELECT * FROM ai_insights WHERE user_id = $1';
    const params = [userId];

    if (type) {
      query += ' AND insight_type = $2';
      params.push(type);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1}`;
    params.push(limit);

    const result = await pool.query(query, params);
    res.json({ insights: result.rows });
  } catch (error) {
    console.error('Get insights error:', error);
    res.status(500).json({ message: 'Error fetching insights.' });
  }
};

module.exports = {
  getLifestyleExplanation,
  getActionPlan,
  getPrediction,
  getMonthlyReport,
  chat,
  getInsights
};
