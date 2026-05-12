# TradingPick Web — Robo-Advisor PoC

A Korean stock investment robo-advisor with streaming AI analysis, community-driven trading strategies, and a pluggable provider architecture. Built as a demo for potential employers.

## Architecture

```
┌─────────────────────────┐     ┌────────────────────────────────────┐
│  Next.js 14 (Vercel)    │────▶│  FastAPI Backend (Railway)          │
│                         │ SSE │  ├── /api/portfolio                 │
│  ● Portfolio dashboard  │◀────│  ├── /api/screener (ARQ job queue)  │
│  ● Screener + progress  │     │  ├── /api/chat/stream (SSE)         │
│  ● Streaming AI chat    │     │  ├── /api/strategies (CRUD+votes)   │
│  ● Strategy hub         │     │  └── /api/charts (Plotly JSON)      │
│  ● Settings panel       │     └────────────┬───────────────────────┘
└─────────────────────────┘                  │
                                ┌────────────┼────────────────┐
                         ┌──────▼──────┐ ┌──▼──────┐ ┌──────▼──────┐
                         │  SQLite DB  │ │  Redis  │ │ LLM Provider │
                         │  (SQLAlch.) │ │  (ARQ)  │ │ Anthropic /  │
                         └─────────────┘ └─────────┘ │ Bedrock /    │
                                                      │ OpenRouter   │
                                                      └──────────────┘
```

## Quick Start (Docker)

```bash
cp .env.example .env
# Fill in ANTHROPIC_API_KEY (minimum required)

docker compose up
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API docs: http://localhost:8000/docs

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, react-plotly.js |
| Backend | FastAPI, SQLAlchemy, Alembic, ARQ (async job queue) |
| Queue | Redis + ARQ worker (handles 5+ min screener jobs) |
| Database | SQLite (dev) → PostgreSQL (prod, 1-line change) |
| Auth | NextAuth.js (GitHub OAuth + email/password) |
| AI | Pluggable: Anthropic direct, AWS Bedrock, OpenRouter |
| Data | Pluggable: yfinance + KRX, or Mock (offline demo) |
| Deploy | Vercel (frontend) + Railway (backend + Redis) |

## Pluggable LLM Providers

Switch via `LLM_PROVIDER` env var — no code changes:

```bash
LLM_PROVIDER=anthropic    # Default (Claude Sonnet 4.6)
LLM_PROVIDER=bedrock      # AWS Bedrock (enterprise demo)
LLM_PROVIDER=openrouter   # Multi-model (Gemini, GPT-4o, etc.)
```

The pipeline tasks (screener filtering, DART disclosures) always use OpenRouter's Gemini Flash for cost efficiency.

## Strategy System

Users can:
1. **Browse** community-submitted strategies sorted by upvotes
2. **Fork** any preset or community strategy to customize
3. **Build** custom strategies via a parameter editor (lookback, volume multiplier, sector bias, etc.)
4. **Use** any strategy — the screener runs with those exact parameters

Strategy params are JSON (no code execution) — safe, versioned, and forkable.

## Screener Architecture

The KOSPI screener scans ~835 stocks via KRX + yfinance. This takes 5+ minutes — too slow for a synchronous API call. Solution:

1. `POST /api/screener/run` → submits ARQ job, returns `job_id` immediately
2. ARQ worker runs the scan in a separate process
3. Client subscribes to `GET /api/screener/progress/{job_id}` (SSE stream)
4. Progress bar updates every 2s; results appear when `done_flag=true`

## Seeding Existing Data

Drop your `trading_log.csv` at `./data/trading_log.csv` before starting. The backend seeds it into the DB on first startup.

## Deployment

### Railway (backend)
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

Set env vars in Railway dashboard (copy from `.env.example`).

### Vercel (frontend)
```bash
npm install -g vercel
cd frontend && vercel
```

Set `NEXT_PUBLIC_API_URL` to your Railway backend URL.

## Demo Checklist

- [ ] `docker compose up` → all 4 services healthy
- [ ] Portfolio dashboard loads with live prices
- [ ] Run screener → progress bar streams → results table populates
- [ ] Browse Community Hub → upvote a strategy → use it → re-run screener with new params
- [ ] Fork a preset → edit params → save → appears in "Mine" filter
- [ ] Send chat message → response streams token by token
- [ ] Settings page shows active provider; switch via env var
# robo-poc
