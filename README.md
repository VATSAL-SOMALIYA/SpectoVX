# WebMorph — Interfaces That Reconfigure Around User Intent

WebMorph is an AI-driven adaptive enterprise operations platform that dynamically restructures its entire UI, component hierarchy, information density, and navigation around natural language user intent, urgency, screen size, and persisted interaction history.

---

## Key Features

- **20-Widget Enterprise Operations Dashboard**: Total/Successful/Failed/Pending KPIs, Success Rate, Revenue Overview, Volume & Failure Trend graphs, API Latency, Geographic & Payment Method distributions, Server Status, Error Distribution, Performance Analytics, Risk Indicators, Live Activity Feed, Alerts, and Interactive Transactions Table.
- **AI Intent Command Centre (`Cmd/Ctrl + K`)**: Natural language command bar powered by **Google Gemini API** (with extensible provider architecture for OpenAI and an automatic **rule-based fallback engine** if no API key is configured).
- **Validated Component Registry & Dynamic Prioritization**: Every AI-generated workspace configuration is strictly validated against an allowed registry (`componentRegistry.js`), scored by relevance, and split into **Primary Focus** and **"Other relevant information"** zones.
- **5+ Distinct Adaptive Scenarios**:
  1. `"Investigate today's failed transactions."` → Failed Transactions Table, Root Cause Analysis, Related Events, Resolution Centre.
  2. `"Analyze revenue performance this week."` → Revenue KPIs, Weekly Comparison, Payment Methods, Top Regions, Revenue Anomalies.
  3. `"Show critical system alerts and system health."` → System Health 3D Core, Server Status, API Latency, Error Distribution, Critical Alerts Panel.
  4. `"Find and resolve pending transactions."` → Pending Queue sorted by SLA duration & priority, Retry & Resolution controls.
  5. `"Give me a compact overview."` → High-signal executive KPIs, critical alerts, recent activity, minimal navigation.
- **3D Intelligence Core**: Lightweight interactive Three.js / React Three Fiber neural core that shifts visual energy and color palette based on active intent.
- **Persistent Personalization Loop (MongoDB)**: Post-adaptation feedback (`Yes, this works`, `Show more details`, `Make it simpler`, `Not what I wanted`) updates component priority boosts and density preferences in MongoDB across page reloads.
- **Real-Time Telemetry**: Socket.IO streams live simulated transactions and system events, plus interactive demo Retry and Mark Resolved actions.

---

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, Three.js / React Three Fiber, Recharts, Lucide React, React Router, Socket.IO Client, Axios.
- **Backend**: Node.js, Express.js, Mongoose (MongoDB), Socket.IO.
- **AI / Intent Engine**: Google Gemini REST API (`gemini-2.5-flash`) + OpenAI-compatible provider + deterministic Rule-Based Fallback Engine.

---

## Architecture

```text
client/
  src/
    components/
      adaptive/      # AdaptiveWorkspaceCanvas, WidgetRenderer, SpecializedModules
      ai/            # AICommandBar
      charts/        # Recharts analytics & diagnostic visualizations
      dashboard/     # KPIs & system operations widgets
      feedback/      # AdaptationFeedbackBar
      navigation/    # Adaptive Sidebar & TopBar
      three/         # AdaptiveCore3D (Three.js / R3F neural visualization)
      transactions/  # Interactive TransactionTableWidget (all, failed, pending)
      ui/            # Skeletons, Toasts, Transaction/Report/Confirm Modals
    context/         # WebMorphContext (global state, Socket.IO, adaptation lifecycle)
    hooks/           # useDeviceContext (desktop/tablet/mobile adaptation)
    layouts/         # MainLayout
    pages/           # 8 full route views
    services/        # Axios API client
    utils/           # Formatters & badge styles

server/
  config/            # MongoDB connection
  controllers/       # Transactions, Analytics, Events, Intent & Personalization
  middleware/        # Error handling
  models/            # Transaction, SystemEvent, InteractionHistory, Feedback, UserPreference
  routes/            # Express REST endpoints
  seed/              # Demo data generator & CLI seeder
  services/
    adaptationEngine/      # componentRegistry & prioritization engine
    intentEngine/          # Gemini/OpenAI LLM provider + rule-based fallback
    personalizationEngine/ # MongoDB feedback & weight learning
    liveSimulator.js       # Socket.IO real-time demo stream
```

---

## Installation & Running Locally

### Prerequisites
- Node.js 18+ (tested on Node v24.5.0)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or set `MONGODB_URI` in `.env`)

### 1. Configure Environment Variables
Copy `.env.example` to `.env` (already pre-configured for local development):
```bash
cp .env.example .env
```

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Backend Express port | `5000` |
| `CLIENT_URL` | Frontend Vite origin for CORS | `http://localhost:5173` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/webmorph` |
| `LLM_PROVIDER` | `gemini`, `openai`, or `rule-based` | `gemini` |
| `GEMINI_API_KEY` | Optional Google Gemini API key (falls back cleanly if blank) | `""` |
| `GEMINI_MODEL` | Gemini model ID | `gemini-2.5-flash` |
| `LIVE_SIMULATION_INTERVAL_MS` | Interval for simulated Socket.IO events | `6500` |

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Seed Demo Data (optional — server also auto-seeds on first boot)
```bash
npm run seed
```

### 4. Start Both Backend & Frontend
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api/health

---

## API Documentation

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service & LLM provider status |
| `GET` | `/api/transactions` | Filterable transactions (`range`, `status`, `gateway`, `search`) |
| `GET` | `/api/transactions/failed` | Failed transactions |
| `GET` | `/api/transactions/pending` | Pending transactions sorted by wait time |
| `POST` | `/api/transactions/:id/retry` | Simulate demo payment retry |
| `PATCH` | `/api/transactions/:id/resolve` | Mark failed/pending transaction resolved |
| `GET` | `/api/analytics/overview` | Aggregated metrics & series for all 20 widgets |
| `GET` | `/api/analytics/revenue` | Revenue trends, regions, and anomalies |
| `GET` | `/api/analytics/failures` | Root-cause failure distribution & AI summary |
| `GET` | `/api/events` | System events & alerts |
| `PATCH` | `/api/events/:id/acknowledge` | Acknowledge alert |
| `POST` | `/api/events/escalate` | Escalate incident |
| `POST` | `/api/events/report` | Generate AI incident report |
| `POST` | `/api/intent/analyze` | Analyze natural language intent |
| `POST` | `/api/workspace/adapt` | Generate prioritized adaptive workspace JSON |
| `POST` | `/api/feedback` | Submit user feedback & update personalization weights |
| `GET` | `/api/personalization` | Retrieve learned preferences, history, and feedback |
| `POST` | `/api/personalization/reset` | Reset learned personalization weights |
