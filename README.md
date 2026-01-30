# 🧠 Smart Companion

> **AI-powered Executive Function Partner for Neurodiverse Individuals**

Smart Companion transforms overwhelming tasks into manageable "Micro-Wins" — tiny, non-intimidating steps that make getting things done feel achievable. Designed specifically for people with ADHD, Autism, Dyslexia, and anyone who experiences task paralysis.

![Smart Companion Banner](https://via.placeholder.com/800x400/0ea5e9/ffffff?text=Smart+Companion)

## ✨ Features

### 🎯 AI-Powered Task Decomposition
- Breaks down complex tasks into granular, actionable steps
- Personalized decomposition based on your neuro-profile
- Results in under 5 seconds to prevent distraction

### 🛡️ Privacy-First Architecture
- **Local-First Storage**: SQLite database stored on your device
- **Encryption-at-Rest**: All sensitive data encrypted before storage
- **PII Masking**: Personal information stripped before LLM processing

### 👁️ Neuro-Inclusive Design
- **Accessible Fonts**: Toggle between Default, OpenDyslexic, and Lexend
- **Single-Task View**: One step at a time to prevent overwhelm
- **High Contrast Mode**: Enhanced visibility option
- **Reduced Motion**: Option for motion-sensitive users

### 🎮 Gamification & Motivation
- Dopamine-boosting celebrations on task completion
- Points, streaks, and achievement badges
- Customizable celebration intensity

### 🎤 Multi-Modal Input
- Text input with smart suggestions
- Voice input support (Web Speech API)
- Context-aware decomposition

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion |
| **Backend** | Python 3.11, FastAPI, Pydantic |
| **Database** | SQLite (local-first) |
| **AI** | OpenAI GPT-4o-mini |
| **Encryption** | Fernet (cryptography library) |
| **Container** | Docker, Docker Compose |

## 📁 Project Structure

```
SmartCompanionForDyslexicPeople/
├── backend/
│   ├── app/
│   │   ├── database/        # SQLite connection & repositories
│   │   ├── models/          # Pydantic schemas
│   │   ├── routers/         # API endpoints
│   │   ├── services/        # Business logic
│   │   │   ├── safeguard.py # PII masking & encryption
│   │   │   └── task_decomposer.py # LLM integration
│   │   ├── config.py        # Settings management
│   │   └── main.py          # FastAPI app
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Route pages
│   │   ├── services/        # API client
│   │   ├── store/           # Zustand state management
│   │   └── types/           # TypeScript types
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- [OpenAI API Key](https://platform.openai.com/api-keys)

### 1. Clone & Configure

```bash
# Clone the repository
git clone https://github.com/yourusername/SmartCompanionForDyslexicPeople.git
cd SmartCompanionForDyslexicPeople

# Create environment file
cp .env.example .env

# Edit .env and add your OpenAI API key
# OPENAI_API_KEY=your_key_here
```

### 2. Run with Docker

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 🔧 Development Setup

### Backend (Python)

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run development server
uvicorn app.main:app --reload --port 8000
```

### Frontend (React)

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

## 📡 API Endpoints

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/tasks/decompose` | Decompose a task into micro-wins |
| `GET` | `/api/tasks/{task_id}` | Get a specific task |
| `PATCH` | `/api/tasks/{task_id}/steps/{step}/complete` | Mark step complete |
| `GET` | `/api/tasks/user/{user_id}/history` | Get user's task history |

### Profiles

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/profiles/` | Create a neuro-profile |
| `GET` | `/api/profiles/{profile_id}` | Get a profile |
| `PUT` | `/api/profiles/{profile_id}` | Update a profile |
| `DELETE` | `/api/profiles/{profile_id}` | Delete a profile |
| `GET` | `/api/profiles/presets/list` | Get preset templates |

### Example Request

```bash
curl -X POST http://localhost:8000/api/tasks/decompose \
  -H "Content-Type: application/json" \
  -d '{
    "task_description": "Clean my room",
    "context": "I have ADHD and get overwhelmed easily"
  }'
```

## 🔒 Security Features

### PII Masking
Before any data is sent to the OpenAI API, the SafeGuard layer:
1. Detects emails, phone numbers, addresses, names
2. Replaces them with anonymous placeholders
3. Restores original values only in encrypted local storage

### Encryption
- All task data encrypted with Fernet (AES-128-CBC)
- Encryption key derived from environment variable using PBKDF2
- Database file stored locally, never transmitted

## ♿ Accessibility Features

### Font Options
| Font | Best For |
|------|----------|
| **Default (Inter)** | General use |
| **OpenDyslexic** | Dyslexia - weighted letters prevent rotation |
| **Lexend** | Reading fluency - optimized letter spacing |

### Visual Accessibility
- High contrast mode for visual impairments
- Reduced motion option for vestibular disorders
- Focus indicators for keyboard navigation
- Screen reader compatible

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm run test
```

## 📊 Scoring Alignment (Neurathon 2026)

| Criteria | Implementation |
|----------|----------------|
| **Technical Execution (30%)** | FastAPI + React, <5s latency, SQLite encryption |
| **Neuro-Inclusive UX (25%)** | Font toggles, single-task view, celebrations |
| **AI Granularity (20%)** | GPT-4o-mini with profile-based prompts |
| **Privacy Standards** | PII masking, local-first, encryption-at-rest |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [OpenDyslexic](https://opendyslexic.org/) - Dyslexia-friendly font
- [Lexend](https://www.lexend.com/) - Variable font for reading
- [Neurathon 2026](https://neurathon.org) - Problem statement inspiration

---

<p align="center">
  Made with 💜 for the neurodiverse community
</p>
