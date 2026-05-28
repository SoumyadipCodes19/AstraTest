# AstraTest — AI Assessment Creator

An intelligent full-stack application that empowers teachers to create structured question papers using AI. Built with a modern dark-themed UI, real-time WebSocket updates, and robust background job processing.

![Tech Stack](https://img.shields.io/badge/Next.js-14-black?logo=next.js) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript) ![Express](https://img.shields.io/badge/Express-4-green?logo=express) ![MongoDB](https://img.shields.io/badge/MongoDB-7-green?logo=mongodb) ![Redis](https://img.shields.io/badge/Redis-7-red?logo=redis)

---

## 🏗️ Architecture Overview

```
┌─────────────────────┐     WebSocket      ┌─────────────────────┐
│                     │◄──────────────────► │                     │
│   Next.js Frontend  │                     │  Express Backend    │
│   (Port 3000)       │────── REST API ────►│  (Port 5000)        │
│                     │                     │                     │
│  ┌───────────────┐  │                     │  ┌───────────────┐  │
│  │  Zustand      │  │                     │  │  Controllers  │  │
│  │  State Mgmt   │  │                     │  │  & Routes     │  │
│  └───────────────┘  │                     │  └───────┬───────┘  │
│  ┌───────────────┐  │                     │          │          │
│  │  WebSocket    │  │                     │  ┌───────▼───────┐  │
│  │  Client       │  │                     │  │   BullMQ      │  │
│  └───────────────┘  │                     │  │   Job Queue   │  │
└─────────────────────┘                     │  └───────┬───────┘  │
                                            │          │          │
                                            │  ┌───────▼───────┐  │
                                            │  │   Worker       │  │
                                            │  │   (Gemini AI)  │  │
                                            │  └───────┬───────┘  │
                                            │          │          │
                                            │  ┌───────▼───────┐  │
                                            │  │  MongoDB +    │  │
                                            │  │  Redis Cache  │  │
                                            │  └───────────────┘  │
                                            └─────────────────────┘
```

### Data Flow

1. **Teacher** fills the assignment creation form (title, subject, question types, etc.)
2. **Frontend** sends a `POST /api/assignments` request to the backend
3. **Backend** stores the assignment in MongoDB and enqueues a job in BullMQ
4. **BullMQ Worker** picks up the job:
   - Constructs a structured prompt from the assignment config
   - Sends it to **Google Gemini AI**
   - Parses the JSON response into structured sections & questions
   - Stores the generated paper in MongoDB
   - Caches the result in Redis (1-hour TTL)
5. **WebSocket** broadcasts real-time progress events to the connected frontend
6. **Frontend** automatically navigates to the paper view
7. **Teacher** views the structured question paper and can download it as PDF

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 14, TypeScript | React framework with App Router |
| **State Management** | Zustand | Lightweight, hooks-based state |
| **Styling** | Vanilla CSS + CSS Modules | Dark theme, glassmorphism, animations |
| **Backend** | Express.js, TypeScript | REST API server |
| **Database** | MongoDB + Mongoose | Persistent data storage |
| **Cache** | Redis + ioredis | Response caching, job state |
| **Job Queue** | BullMQ | Background job processing |
| **Real-time** | WebSocket (ws) | Live generation progress |
| **AI** | Google Gemini 2.0 Flash | Question paper generation |
| **PDF Export** | jsPDF + html2canvas | Client-side PDF generation |

---

## 📋 Prerequisites

- **Node.js** ≥ 18.x
- **MongoDB** ≥ 6.x (running locally or via Docker)
- **Redis** ≥ 7.x (running locally or via Docker)
- **Google Gemini API Key** ([Get one here](https://aistudio.google.com/apikey))

---

## 🚀 Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/SoumyadipCodes19/CHRONA.git
cd "AstraTest"
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create environment file
cp .env.example .env

# Edit .env and add your Gemini API key
# GEMINI_API_KEY=your_key_here
```

### 3. Start Infrastructure

Make sure MongoDB and Redis are running:

```bash
# MongoDB (if installed locally)
mongod

# Redis (if installed locally)
redis-server

# OR use Docker:
docker run -d -p 27017:27017 --name astratest-mongo mongo:7
docker run -d -p 6379:6379 --name astratest-redis redis:7
```

### 4. Start Backend

```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

### 5. Frontend Setup

```bash
cd frontend
npm install
npm run dev
# App starts on http://localhost:3000
```

### 6. Open the App

Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📡 API Documentation

### Assignments

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/assignments` | Create a new assignment (multipart/form-data) |
| `GET` | `/api/assignments` | List all assignments |
| `GET` | `/api/assignments/:id` | Get assignment by ID |
| `POST` | `/api/assignments/:id/regenerate` | Re-trigger question generation |

### Papers

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/papers/:id` | Get generated paper by ID |
| `GET` | `/api/papers/by-assignment/:assignmentId` | Get paper by assignment ID |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Server health check |

### WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `subscribe` | Client → Server | Subscribe to assignment updates |
| `generation_started` | Server → Client | Generation job has started |
| `generation_progress` | Server → Client | Progress update with step info |
| `generation_complete` | Server → Client | Generation finished, includes paper ID |
| `generation_failed` | Server → Client | Generation failed with error |

---

## 🎨 Design Approach

- **Dark Theme**: Deep backgrounds (#0A0A0F) with purple accent (#7C3AED)
- **Glassmorphism**: Cards with subtle backdrop blur and transparency
- **Micro-animations**: Hover effects, page transitions, loading shimmers
- **Paper View**: White paper element on dark background — mimics real exam paper
- **Responsive**: Full mobile support with collapsible sidebar
- **Typography**: Inter font family with careful hierarchy

---

## 📂 Project Structure

```
├── frontend/                    # Next.js 14 + TypeScript
│   ├── src/
│   │   ├── app/                 # Pages (App Router)
│   │   ├── components/          # React components
│   │   │   ├── layout/          # Sidebar, Header, MainLayout
│   │   │   ├── create/          # Assignment form components
│   │   │   ├── paper/           # Paper view components
│   │   │   └── ui/              # Reusable UI primitives
│   │   ├── store/               # Zustand stores
│   │   ├── hooks/               # Custom React hooks
│   │   ├── lib/                 # API client, WebSocket, PDF export
│   │   └── types/               # TypeScript type definitions
│   └── package.json
│
├── backend/                     # Express + TypeScript
│   ├── src/
│   │   ├── config/              # Database, Redis, env config
│   │   ├── models/              # Mongoose schemas
│   │   ├── routes/              # API route definitions
│   │   ├── controllers/         # Request handlers
│   │   ├── services/            # AI, prompt builder, parser
│   │   ├── queues/              # BullMQ queue definitions
│   │   ├── workers/             # Background job processors
│   │   ├── websocket/           # WebSocket handler
│   │   ├── middleware/          # Error handling, validation
│   │   └── types/               # TypeScript type definitions
│   └── package.json
│
└── README.md
```

---

## ✨ Key Features

- ✅ **Assignment Creation** — Full form with validation (title, subject, question types, marks, etc.)
- ✅ **AI Question Generation** — Structured prompts to Google Gemini for quality output
- ✅ **Real-time Updates** — WebSocket-powered generation progress
- ✅ **Structured Output** — Questions organized into sections with difficulty badges
- ✅ **PDF Export** — Download the question paper as a formatted PDF
- ✅ **Regeneration** — Re-generate papers with a single click
- ✅ **Caching** — Redis caching for fast paper retrieval
- ✅ **Background Processing** — BullMQ job queue for non-blocking generation
- ✅ **File Upload** — Optional PDF/text upload for context-aware generation
- ✅ **Responsive Design** — Works on desktop, tablet, and mobile

---

## 📝 License

MIT
