// Emission factors (kg CO2 per unit)
const EMISSION_FACTORS = {
  transport: {
    car: 0.21,        // kg CO2 per km
    bus: 0.089,       // kg CO2 per km
    train: 0.041,     // kg CO2 per km
    bike: 0,          // zero emission
    walk: 0,          // zero emission
    flight: 0.255,    // kg CO2 per km (economy)
    motorcycle: 0.113 // kg CO2 per km
  },
  electricity: 0.82,  // kg CO2 per kWh (India grid average)
  food: {
    meat_heavy: 7.19,    // kg CO2 per day
    meat_medium: 5.63,   // kg CO2 per day
    vegetarian: 3.81,    // kg CO2 per day
    vegan: 2.89          // kg CO2 per day
  },
  waste: {
    landfill: 0.5,       // kg CO2 per kg waste
    recycled: 0.1        // kg CO2 per kg waste (recycling still has some emissions)
  }
};

/**
 * Calculate carbon emissions from a single activity entry
 */
function calculateEmissions(activityData) {
  const {
    transport_mode,
    transport_distance = 0,
    electricity_kwh = 0,
    diet_type,
    food_waste_kg = 0,
    waste_kg = 0,
    recycled = false
  } = activityData;

  // Transport emission
  const transportFactor = EMISSION_FACTORS.transport[transport_mode] || 0;
  const transportEmission = parseFloat(transport_distance) * transportFactor;

  // Electricity emission
  const electricityEmission = parseFloat(electricity_kwh) * EMISSION_FACTORS.electricity;

  // Food emission
  const foodFactor = EMISSION_FACTORS.food[diet_type] || EMISSION_FACTORS.food.meat_medium;
  const foodEmission = foodFactor + (parseFloat(food_waste_kg) * 1.9);

  // Waste emission
  const wasteFactor = recycled ? EMISSION_FACTORS.waste.recycled : EMISSION_FACTORS.waste.landfill;
  const wasteEmission = parseFloat(waste_kg) * wasteFactor;

  const totalEmission = transportEmission + electricityEmission + foodEmission + wasteEmission;

  return {
    transport_emission: parseFloat(transportEmission.toFixed(4)),
    electricity_emission: parseFloat(electricityEmission.toFixed(4)),
    food_emission: parseFloat(foodEmission.toFixed(4)),
    waste_emission: parseFloat(wasteEmission.toFixed(4)),
    total_emission: parseFloat(totalEmission.toFixed(4))
  };
}

/**
 * Get emission category label
 */
function getEmissionCategory(dailyEmission) {
  if (dailyEmission < 5) return { label: 'Low', color: '#22c55e', emoji: '🌿' };
  if (dailyEmission < 10) return { label: 'Moderate', color: '#f59e0b', emoji: '⚠️' };
  if (dailyEmission < 20) return { label: 'High', color: '#f97316', emoji: '🔥' };
  return { label: 'Very High', color: '#ef4444', emoji: '🚨' };
}

/**
 * Compare to global/Indian average
 */
function compareToAverage(totalKgCO2) {
  const globalDailyAverage = 13.15;  // kg CO2 per day (world average ~4.8 tons/year)
  const indiaDailyAverage = 5.48;    // kg CO2 per day (India avg ~2 tons/year)

  return {
    vs_global: ((totalKgCO2 - globalDailyAverage) / globalDailyAverage * 100).toFixed(1),
    vs_india: ((totalKgCO2 - indiaDailyAverage) / indiaDailyAverage * 100).toFixed(1),
    global_average: globalDailyAverage,
    india_average: indiaDailyAverage
  };
}

module.exports = {
  calculateEmissions,
  getEmissionCategory,
  compareToAverage,
  EMISSION_FACTORS
};
