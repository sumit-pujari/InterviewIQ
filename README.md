# 🎯 MockMate AI — Your AI interview practice partner.

An end-to-end AI-powered mock interview platform built with **React 19**, **Node.js/Express**, **MongoDB**, and **OpenAI GPT-4o-mini** through the **OpenRouter API**.

The platform helps candidates prepare for technical and HR interviews through resume-based question generation, interactive voice and avatar interviews, AI answer scoring, performance reports, and interview history.

---

## ✨ Features

- **📄 Smart Resume Analysis:** Upload a PDF resume for AI-assisted analysis of skills, experience, and projects.
- **🎯 Dynamic Question Generation:** Generate tailored interview questions based on the candidate profile and resume.
- **🗣️ Interactive Voice & Avatar Interview:** Browser text-to-speech, speech recognition, avatar video interaction, and a timer create a realistic interview flow.
- **📊 AI Evaluation Engine:** Score responses for confidence, communication, and correctness, with concise feedback.
- **📈 Analytics Dashboard:** Review question-wise performance, reports, trends, and interview history using interactive charts and progress indicators.
- **🔐 Secure Authentication:** Google sign-in through Firebase with JWT sessions stored in HTTP-only cookies.
- **💳 Credit & Payment System:** Manage interview credits and purchase them through Razorpay.

---

## 🛠️ Tech Stack

### Frontend

| Component | Technology |
| :-- | :-- |
| **Framework** | React 19 with Vite |
| **State Management** | Redux Toolkit, React Redux |
| **Styling & UI** | Tailwind CSS v4, React Icons |
| **Animations** | Motion |
| **Data Visualization** | Recharts, `@alptugidin/react-circular-progress-bar` |
| **Reports** | jsPDF, jsPDF AutoTable, html2canvas-pro |
| **Voice APIs** | Web Speech API (`SpeechRecognition`, `SpeechSynthesis`) |
| **Authentication** | Firebase SDK with Google Auth Provider |

### Backend

| Component | Technology |
| :-- | :-- |
| **Runtime** | Node.js (ES Modules) |
| **Framework** | Express.js v5 |
| **Database & ODM** | MongoDB with Mongoose |
| **PDF Extraction** | `pdfjs-dist` |
| **File Uploads** | Multer |
| **AI Integration** | Axios with OpenRouter (`openai/gpt-4o-mini`) |
| **Payments** | Razorpay |
| **Security** | JSON Web Tokens, `cookie-parser` |

---

## 📁 Project Structure

```text
AI-interview-platform/
├── client/                       # React + Vite frontend
│   ├── public/                   # Public assets
│   ├── src/
│   │   ├── assets/               # Images and avatar videos
│   │   ├── components/           # Reusable UI and interview components
│   │   ├── pages/                # Application pages
│   │   ├── redux/                # Redux store and user state
│   │   ├── utils/                # Firebase configuration
│   │   ├── App.jsx               # Routes and app setup
│   │   └── main.jsx              # Application entry point
│   ├── package.json
│   └── vite.config.js
├── server/                       # Express backend
│   ├── config/                   # Database and JWT configuration
│   ├── controllers/              # Auth, interview, payment, and user logic
│   ├── middlewares/              # Authentication and file-upload middleware
│   ├── models/                   # Mongoose models
│   ├── routes/                   # API routes
│   ├── services/                 # OpenRouter and Razorpay services
│   ├── index.js                  # Server entry point
│   └── package.json
└──.gitignore
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or later
- MongoDB running locally or a MongoDB Atlas connection URI
- Firebase project with Google Authentication enabled
- OpenRouter API key
- Razorpay account and API keys

### 1. Clone the Repository

```bash
git clone https://github.com/sumit-pujari/InterviewIQ.git
cd InterviewIQ
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=8000
MONGO_URI=mongodb://localhost:27017/interview-platform
JWT_SECRET=your_jwt_secret_key
OPENROUTER_API_KEY=your_openrouter_api_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Start the server:

```bash
npm run dev
```

### 3. Frontend Setup

Open a second terminal:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

Start the Vite development server:

```bash
npm run dev
```

Open `http://localhost:5173`. The backend API runs at `http://localhost:8000`.

---

## 🛰️ Key API Endpoints

| Method | Endpoint | Description | Auth Required |
| :-- | :-- | :-- | :--: |
| `POST` | `/api/auth/google` | Google login or registration | No |
| `GET` | `/api/auth/logout` | Clears the authentication session | No |
| `GET` | `/api/user/current-user` | Gets the logged-in user profile and credits | Yes |
| `POST` | `/api/interview/resume` | Uploads and analyses a PDF resume | Yes |
| `POST` | `/api/interview/generate-questions` | Generates personalised interview questions | Yes |
| `POST` | `/api/interview/submit-answer` | Evaluates an answer and returns feedback and scores | Yes |
| `POST` | `/api/interview/finish` | Completes an interview and calculates final results | Yes |
| `GET` | `/api/interview/get-interview` | Retrieves the user's interview history | Yes |
| `GET` | `/api/interview/report/:id` | Fetches the full report for one interview | Yes |
| `POST` | `/api/payment/order` | Creates a Razorpay payment order | Yes |
| `POST` | `/api/payment/verify` | Verifies a Razorpay payment | Yes |

---

## 📜 License

This project is licensed under the ISC License.

## 👤 Author

Developed by **Sumit Pujari** ([@sumitpujari](https://github.com/sumit-pujari)).

---

>
