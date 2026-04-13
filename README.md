# AGI Multi-Agent Startup Builder

> AI-powered startup incubator that generates comprehensive business plans using multi-agent collaboration.

![Python](https://img.shields.io/badge/Python-3.11-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-CDN-blue)
![Docker](https://img.shields.io/badge/Docker-Compose-blue)

---

## Features

- **Multi-Agent AI System** — Manager, Planner, Executor, Critic agents collaborate
- **5 Specialized Skills** — Market Research, Product Vision, Tech Architecture, Marketing Strategy, Financial Projections
- **Real-time Progress** — WebSocket streaming with live agent activity feed
- **Startup Viability Score** — AI-powered scoring (0-100) with breakdown
- **Interactive Charts** — Revenue projections, customer growth, budget allocation
- **Dark SaaS Dashboard** — Glassmorphism design with animations
- **Multi-Provider LLM** — Groq → Gemini → OpenRouter fallback chain
- **Web Search Integration** — Tavily + SerpAPI for market intelligence

---

## Architecture

```
START → Idea Analyzer → Planner → Skill Router → Parallel Skills → Critic → Report → END
                                         │
                               ┌─────────┼─────────┐
                               │         │         │
                           Market    Product    Tech
                           Research  Generator  Architecture
                               │         │         │
                           Marketing  Finance
                           Strategy   Projection
```

---

## Quick Start

### Option 1: Docker (Recommended)

```bash
# 1. Clone and configure
cp .env.example .env
# Edit .env with your API keys

# 2. Start all services
docker-compose up --build

# 3. Open the app
# Frontend: http://localhost:3000
# API Docs: http://localhost:8000/docs
```

### Option 2: Local Development

```bash
# 1. Backend
cd backend
pip install -r requirements.txt
cp ../.env.example ../.env  # Edit with your API keys
python main.py

# 2. Frontend (separate terminal)
# Open frontend/index.html in your browser
# Or use a simple HTTP server:
cd frontend
python -m http.server 3000
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/generate-startup` | Start a new startup analysis |
| `GET` | `/api/startup-report/{id}` | Get completed report |
| `GET` | `/api/startup-analytics/{id}` | Get chart data |
| `GET` | `/api/startups` | List all startups |
| `WS` | `/api/ws/{id}` | Real-time progress stream |

---

## Project Structure

```
├── backend/
│   ├── agents/          # AI agents (Manager, Planner, Executor, Critic)
│   ├── skills/          # Specialized skills (Market, Product, Tech, Marketing, Finance)
│   ├── graph/           # LangGraph workflow
│   ├── api/             # FastAPI routes
│   ├── services/        # LLM, Search, Cache services
│   ├── database/        # SQLAlchemy models
│   ├── utils/           # Logger
│   └── main.py          # App entry point
├── frontend/
│   ├── index.html       # Landing page
│   ├── dashboard.html   # Results dashboard
│   ├── css/             # Styles + animations
│   ├── js/              # App logic, agents, charts
│   └── components/      # UI components
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Configuration

At minimum, set **one LLM API key** in your `.env` file:

| Key | Provider | Purpose |
|-----|----------|---------|
| `GROQ_API_KEY` | Groq | Fast reasoning (primary) |
| `GEMINI_API_KEY` | Google | Planning & creative |
| `OPENROUTER_API_KEY` | OpenRouter | Fallback LLM |
| `TOGETHER_API_KEY` | Together AI | Fallback LLM |
| `TAVILY_API_KEY` | Tavily | Web search for market research |
| `SERPAPI_API_KEY` | SerpAPI | Backup web search |

---

## Tech Stack

- **Backend:** Python, FastAPI, SQLAlchemy, LangGraph
- **Frontend:** HTML5, CSS3, TailwindCSS, Chart.js, JavaScript
- **Database:** PostgreSQL (Docker) / SQLite (local)
- **Cache:** Redis (Docker) / In-memory (local)
- **Deployment:** Docker, Docker Compose, Nginx

---

## License

MIT
"# Multi-Agent-AI-Startup-Builder-Agentic-AI-System-" 
