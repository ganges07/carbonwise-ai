-- Create Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Activities table
CREATE TABLE IF NOT EXISTS activities (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  
  -- Transportation
  transport_mode VARCHAR(50),           -- car, bus, train, bike, walk, flight
  transport_distance DECIMAL(10,2) DEFAULT 0,  -- km
  
  -- Electricity
  electricity_kwh DECIMAL(10,2) DEFAULT 0,
  
  -- Food
  diet_type VARCHAR(50),                -- meat_heavy, meat_medium, vegetarian, vegan
  food_waste_kg DECIMAL(10,2) DEFAULT 0,
  
  -- Waste
  waste_kg DECIMAL(10,2) DEFAULT 0,
  recycled BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Carbon Emissions table
CREATE TABLE IF NOT EXISTS carbon_emissions (
  id SERIAL PRIMARY KEY,
  activity_id INTEGER REFERENCES activities(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  
  transport_emission DECIMAL(10,4) DEFAULT 0,
  electricity_emission DECIMAL(10,4) DEFAULT 0,
  food_emission DECIMAL(10,4) DEFAULT 0,
  waste_emission DECIMAL(10,4) DEFAULT 0,
  total_emission DECIMAL(10,4) DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create AI Insights table
CREATE TABLE IF NOT EXISTS ai_insights (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  insight_type VARCHAR(50) NOT NULL,   -- lifestyle_explanation, action_plan, prediction, report, chat
  content TEXT NOT NULL,
  month INTEGER,
  year INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_activities_user_id ON activities(user_id);
CREATE INDEX IF NOT EXISTS idx_activities_date ON activities(date);
CREATE INDEX IF NOT EXISTS idx_carbon_emissions_user_id ON carbon_emissions(user_id);
CREATE INDEX IF NOT EXISTS idx_carbon_emissions_date ON carbon_emissions(date);
CREATE INDEX IF NOT EXISTS idx_ai_insights_user_id ON ai_insights(user_id);
