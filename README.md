# 🌍 CarbonWise AI

A full-stack GenAI-powered climate impact platform built with React, Node.js, PostgreSQL and Gemini AI.

---

## 📁 Project Structure

```
carbonwise-ai/
├── backend/
│   ├── config/
│   │   ├── db.js                  # PostgreSQL connection
│   │   └── initDB.sql             # Database schema
│   ├── controllers/
│   │   ├── authController.js      # Register, login, profile
│   │   ├── activityController.js  # Log & fetch activities
│   │   └── aiController.js        # All Gemini AI features
│   ├── middleware/
│   │   └── auth.js                # JWT auth middleware
│   ├── routes/
│   │   ├── auth.js
│   │   ├── activities.js
│   │   └── ai.js
│   ├── utils/
│   │   ├── carbonCalculator.js    # Emission factor logic
│   │   └── geminiService.js       # Gemini API calls
│   ├── server.js                  # Express server entry
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── Auth/
        │   │   ├── Login.js
        │   │   ├── Register.js
        │   │   └── Auth.css
        │   ├── Dashboard/
        │   │   ├── Dashboard.js
        │   │   ├── StatsCards.js
        │   │   ├── EmissionChart.js
        │   │   ├── RecentActivities.js
        │   │   └── Dashboard.css
        │   ├── Tracker/
        │   │   ├── ActivityTracker.js
        │   │   └── Tracker.css
        │   ├── AI/
        │   │   ├── AIAdvisor.js
        │   │   └── AIAdvisor.css
        │   └── Layout/
        │       ├── Navbar.js
        │       └── Navbar.css
        ├── context/
        │   └── AuthContext.js
        ├── pages/
        │   └── Reports.js
        ├── styles/
        │   └── global.css
        ├── App.js
        └── index.js
```

---

## ⚙️ Setup Instructions

### 1. Clone & Navigate

```bash
git clone <repo-url>
cd carbonwise-ai
```

---

### 2. Setup PostgreSQL Database

```sql
-- Create database
CREATE DATABASE carbonwise_db;

-- Connect and run schema
\c carbonwise_db
\i backend/config/initDB.sql
```

---

### 3. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
DATABASE_URL=postgresql://your_user:your_password@localhost:5432/carbonwise_db
JWT_SECRET=your_super_secret_key_here
GEMINI_API_KEY=your_gemini_api_key_here
FRONTEND_URL=http://localhost:3000
```

Get Gemini API key from: https://makersuite.google.com/app/apikey

Start backend:
```bash
npm run dev
```

---

### 4. Frontend Setup

```bash
cd ../frontend
npm install
npm start
```

App runs at: http://localhost:3000

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/profile | Get profile (auth required) |

### Activities
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/activities | Log new activity |
| GET | /api/activities | Get all activities |
| GET | /api/activities/summary | Get emission summary |
| DELETE | /api/activities/:id | Delete activity |

### AI (all require auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/ai/explanation | AI lifestyle explanation |
| GET | /api/ai/action-plan | 7-day eco action plan |
| GET | /api/ai/prediction | Climate impact prediction |
| GET | /api/ai/monthly-report | Monthly AI report |
| POST | /api/ai/chat | Chat with AI advisor |
| GET | /api/ai/insights | Get saved insights |

---

## 🛠️ Technology Stack

- **Frontend**: React.js, Chart.js, React Router, Axios
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **AI**: Google Gemini API
- **Auth**: JWT + bcrypt

---

## 🎨 Features

- ✅ User registration and login with JWT
- ✅ Daily activity tracker (transport, electricity, food, waste)
- ✅ Real-time carbon emission calculation
- ✅ Interactive dashboards with Chart.js
- ✅ AI-powered sustainability chatbot
- ✅ AI lifestyle impact explanation
- ✅ AI personalized 7-day eco action plan
- ✅ AI climate impact predictions
- ✅ AI monthly climate reports
- ✅ Emission trend analysis
- ✅ Responsive dark green design
