const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ✅ Use stable model
function getModel() {
  return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
}

// ✅ Delay function (avoid rate limit)
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ✅ Safe wrapper for AI calls
async function safeGenerate(prompt) {
  try {
    const model = getModel();

    await delay(1000); // prevent spam

    const result = await model.generateContent(prompt);
    return result.response.text();

  } catch (error) {
    console.log("Gemini Error:", error.message);

    // 🔥 fallback response
    return "⚠️ AI service is busy now. Based on your data, try reducing vehicle usage, save electricity, and follow eco-friendly habits to lower your carbon footprint.";
  }
}

/**
 * 🌍 Lifestyle Explanation
 */
async function generateLifestyleExplanation(emissionData, userStats) {

  const prompt = `
You are CarbonWise AI.

Transport: ${emissionData.transport_emission} kg
Electricity: ${emissionData.electricity_emission} kg
Food: ${emissionData.food_emission} kg
Waste: ${emissionData.waste_emission} kg
Total: ${emissionData.total_emission} kg

Monthly: ${userStats.monthly_total}
Daily Avg: ${userStats.daily_average}

Explain simply, find biggest source, compare, motivate user.
`;

  return await safeGenerate(prompt);
}

/**
 * 🌱 Action Plan
 */
async function generateActionPlan(userActivities, emissionSummary) {

  const prompt = `
Create 7 day eco plan.

Transport: ${userActivities.main_transport}
Electricity: ${userActivities.avg_electricity}
Diet: ${userActivities.diet_type}

Highest source: ${emissionSummary.highest_source}

Give simple daily actions + quick wins + CO2 reduction.
`;

  return await safeGenerate(prompt);
}

/**
 * 📊 Prediction
 */
async function generatePrediction(monthlyData) {

  const prompt = `
Monthly data:
${JSON.stringify(monthlyData)}

Predict yearly emission.
Tell how to reduce.
Give % improvement needed.
`;

  return await safeGenerate(prompt);
}

/**
 * 📅 Monthly Report
 */
async function generateMonthlyReport(userId, month, year, reportData) {

  const prompt = `...`;

  try {
    const model = getModel();
    const result = await model.generateContent(prompt);
    return result.response.text();

  } catch (error) {

    console.log("AI Error:", error.message);

    // 🔥 SMART FALLBACK REPORT
    return `
📊 Monthly Summary
Your total emission this month is ${reportData.total_emission} kg CO₂, with an average of ${reportData.daily_average} kg per day.

🔍 Key Findings
• Highest emission source: ${reportData.transport_emission > reportData.electricity_emission ? "Transport" : "Electricity"}
• Your energy usage is contributing significantly to your carbon footprint
• Small changes can reduce your emissions quickly

🌟 What You Did Well
• You are actively tracking your carbon footprint
• Awareness is the first step towards sustainability

⚠️ Areas for Improvement
• Reduce transport emissions by using public transport
• Optimize electricity usage by switching off unused devices

🎯 Goals for Next Month
• Reduce transport usage by 20%
• Reduce electricity consumption by 15%
• Adopt at least 2 eco-friendly habits

🌱 Environmental Impact
Your emissions are roughly equivalent to driving several hundred kilometers or cutting multiple trees worth of CO₂.

Keep improving and stay eco-friendly 🌍
`;
  }
}

/**
 * 💬 Chatbot
 */
async function generateChatResponse(userMessage, userContext) {

  const prompt = `
You are CarbonWise AI.

User emission: ${userContext.recent_emission}
Sources: ${userContext.main_sources}

Question: ${userMessage}

Give simple practical advice.
`;

  return await safeGenerate(prompt);
}

module.exports = {
  generateLifestyleExplanation,
  generateActionPlan,
  generatePrediction,
  generateMonthlyReport,
  generateChatResponse
};