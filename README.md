# Food2Fridge 🍳

**Your AI-Powered Smart Kitchen Assistant**

Scan your fridge, get instant recipe ideas, cook with a real-time AI assistant, and never let food go to waste again.

## Tech Stack

- **Frontend:** React 18 + Vite + Tailwind CSS + React Router v6
- **Backend:** Node.js + Express 5 + MongoDB (Mongoose)
- **AI:** OpenAI GPT-4o / GPT-4o Vision
- **Auth:** JWT + bcryptjs

## Features

- 📸 **AI Fridge Scanner** — Upload photos of your fridge, AI detects all ingredients
- 🧾 **Receipt Scanner** — Scan grocery bills to auto-track purchases & expiry
- 🍽️ **Smart Recipes** — Get AI recipe suggestions based on your ingredients
- 🤖 **Recipe Chat** — Ask follow-up questions about any recipe
- 🎥 **Recipe Videos** — Watch related cooking videos inline
- 🍳 **Live Cooking Assistant** — Step-by-step guidance with timers & AI photo checks
- ⏰ **Expiry Alerts** — Color-coded warnings for food about to expire
- 📅 **Weekly Meal Planner** — Auto-generate 7-day meal plans
- 💾 **Save Everything** — Save recipes, chats, and cooking sessions
- 📊 **Nutrition Info** — AI-estimated macros for every recipe

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- OpenAI API key

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

Backend `.env`:
```
PORT=5000
MONGO_DB_USERNAME=your_username
MONGO_DB_PASSWORD=your_password
MONGO_DB_ENDPOINT=your_cluster.mongodb.net
DATABASE_NAME=food2fridge
OPEN_API_KEY=sk-your-openai-key
JWT_SECRET=your_jwt_secret
JWT_EXPIRY=7d
```

Frontend `.env`:
```
VITE_API_URL=http://localhost:5000
```

## Folder Structure

```
├── backend/
│   ├── config/         (db.js)
│   ├── controllers/    (auth, fridge, bill, recipe, cooking, saves, expiry)
│   ├── middleware/      (verifyToken.js)
│   ├── models/         (User, SavedSession, FridgeInventory, BillScan)
│   ├── routes/         (auth, fridge, bill, recipe, cooking, saves, expiry)
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/        (axios instance)
│   │   ├── components/ (Navbar, AuthForm, ImageUploader, InventoryGrid, etc.)
│   │   ├── context/    (AuthContext, FridgeContext)
│   │   ├── pages/      (Landing, Login, Register, Dashboard, etc.)
│   │   └── App.jsx
│   ├── index.html
│   └── vite.config.js
└── README.md
```
