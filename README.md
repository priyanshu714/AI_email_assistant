# MailMate AI — AI-Powered Email Assistant

**MailMate AI** is a full-stack MERN application that helps users generate, rewrite, and reply to emails using the **Groq API**, with JWT authentication and persistent MongoDB email history.

## Tech Stack

- **Frontend:** React.js (Vite), React Router, Zustand, Axios, Lucide Icons, `App.css`
- **Backend:** Node.js, Express.js, Groq SDK (`groq-sdk`)
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (`jsonwebtoken`) & `bcryptjs`

## Project Structure

```text
AI-Powered Email Assistant/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/groqService.js
│   ├── tests/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Prerequisites

- **Node.js** v18+ (tested on v23.6.1)
- **MongoDB** (local instance or MongoDB Atlas URI)
- **Groq API Key** (from [console.groq.com](https://console.groq.com))

## Setup & Installation

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` based on `backend/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mailmate-ai
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

### 2. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
```

Optionally create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/api/auth/me` | Protected | Get current user profile |
| `POST` | `/api/ai/generate` | Protected | Generate an email via Groq API |
| `POST` | `/api/ai/rewrite` | Protected | Rewrite an existing email via Groq API |
| `POST` | `/api/ai/reply` | Protected | Generate a reply to a received email |
| `GET` | `/api/history` | Protected | Fetch user's saved email history |
| `DELETE` | `/api/history/:id` | Protected | Delete a saved email history item |
| `GET` | `/api/health` | Public | API health check |

## Running Tests & Build

```bash
# Backend unit tests
cd backend
npm test

# Frontend production build
cd frontend
npm run build
```
