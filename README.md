# StudentPulse

**Student wellness telemetry** — a single-page dashboard for nutrition scans, campus environment (ESP32 sensors), stress sessions, activity, and profile. Built for hackathons and demos with **Supabase** as the backend and **Vite + React** on the frontend.

<p align="center">
  <a href="https://github.com/MohdOves/StudentPulse"><strong>Repository</strong></a>
  &nbsp;·&nbsp;
  <a href="https://student-pulse.vercel.app"><strong>Live app</strong></a>
</p>

---

## Links

| Resource | URL |
|----------|-----|
| **Source code** | [https://github.com/MohdOves/StudentPulse](https://github.com/MohdOves/StudentPulse) |
| **Clone (HTTPS)** | `https://github.com/MohdOves/StudentPulse.git` |
| **Production** | [https://student-pulse.vercel.app](https://student-pulse.vercel.app) *(requires working network / DNS to reach Vercel)* |

---

## What it does

- **Dashboard** — Mission overview: nutrition totals (from food scans), live environment card (`sensor_data`), stress snapshot (`study_sessions`), activity from `activity_logs`, 7-day charts, wellness score.
- **Nutrition** — Reads the **`food-table`** meal scans, macros, and recent history.
- **Environment** — Live **gas / temperature / humidity** from **`sensor_data`** with sparkline and Supabase Realtime on insert.
- **Stress** — Read-only charts and history from **`study_sessions`** (subject, score, level, timestamps).
- **Activity** — Integrates with fitness / activity data where configured.
- **Profile** — User profile backed by Supabase **`profiles`**.
- **Auth** — Email/password (and optional flows) via Supabase Auth; demo mode with `VITE_SKIP_AUTH=true`.
- **AI assistant shortcut** — In-app link to **[aimedi.tech](https://aimedi.tech)** for recommendations and expert guidance.

---

## Architecture

High-level: the **browser** talks only to **Supabase** (Postgres + Auth + Realtime). There is no custom Node API in the default path; optional **Edge Functions** in `supabase/functions/` can ingest webhooks or device payloads.

```mermaid
flowchart TB
  subgraph Client["Browser (React + Vite)"]
    UI[Pages and components]
    Router[React Router]
    SBClient["@supabase/supabase-js"]
    UI --> Router
    Router --> UI
    UI --> SBClient
  end

  subgraph Supabase["Supabase project"]
    Auth[GoTrue Auth]
    PG[(Postgres)]
    RT[Realtime]
    EF[Edge Functions optional]
    SBClient --> Auth
    SBClient --> PG
    SBClient --> RT
    EF --> PG
  end

  subgraph Devices["Edge devices optional"]
    ESP[ESP32 etc.]
    ESP --> EF
  end
```

### Data flow (read paths)

| Area | Primary table(s) | Notes |
|------|------------------|--------|
| Nutrition | `food-table` | Mapped via `mapFoodRowToMeal` |
| Environment | `sensor_data` | AQI-style index derived from `gas_raw` / `gas_delta` |
| Stress | `study_sessions` | Latest row on dashboard; history on Stress page |
| Activity | `activity_logs` | Scoped by `student_id` when logged in |
| Profile | `profiles` | Linked to `auth.users` |

### Frontend structure

```
studentpulse/
├── public/                 # Static assets (favicon, icons)
├── src/
│   ├── components/         # Layout, cards, gauges, AI launcher
│   │   └── gauges/         # Activity ring, semicircle, sweep gauges
│   ├── hooks/              # useAuth, useProfile, useCountUp
│   ├── lib/                # Supabase client, tables, mappers, wellness math
│   ├── pages/              # Route-level screens
│   ├── App.tsx             # Routes + protected layout wrapper
│   ├── main.tsx
│   └── index.css           # Theme tokens + Tailwind entry
├── supabase/
│   ├── migrations/         # SQL schema, RLS, triggers
│   └── functions/          # ingest-nutrition, ingest-sensor (optional)
├── index.html
├── vite.config.ts
├── vercel.json             # SPA fallback for client-side routes
├── package.json
└── README.md
```

### Routing

| Path | Page |
|------|------|
| `/` | Redirects to `/dashboard` |
| `/login`, `/signup` | Auth screens |
| `/dashboard` | Overview |
| `/nutrition` | Food scans |
| `/environment` | Sensor telemetry |
| `/stress` | Study / stress sessions |
| `/activity` | Activity |
| `/profile` | Profile |

Protected routes render inside **`AppLayoutShell`** (sidebar, header, mobile nav, AI assistant chip).

---

## Tech stack

| Layer | Choice |
|-------|--------|
| UI | React 19, TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`) |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Supabase (Postgres, Auth, Realtime) |
| Routing | React Router 7 |
| Deploy | Vercel (static `dist/` + `vercel.json` rewrites) |

---

## Getting started

### Prerequisites

- **Node.js** 20+ (LTS recommended)
- **npm**
- A **Supabase** project (URL + anon key)

### Install and run locally

```bash
git clone https://github.com/MohdOves/StudentPulse.git
cd StudentPulse
cp .env.example .env
# Edit .env — set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Build for production

```bash
npm run build
npm run preview   # optional: test dist/ locally
```

---

## Environment variables

Create **`.env`** in the project root (never commit real keys). See **`.env.example`** for the full list.

| Variable | Required | Purpose |
|----------|----------|---------|
| `VITE_SUPABASE_URL` | Yes | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | **Anon** public JWT (not `service_role`) |
| `VITE_SKIP_AUTH` | No | `true` = skip login for UI demos |
| `VITE_TABLE_*` | No | Override default table names if your DB differs |

On **Vercel**, add the same `VITE_*` variables under **Project → Settings → Environment Variables**, then redeploy.

---

## Supabase

- Apply SQL under **`supabase/migrations/`** to your project (CLI `supabase db push` or paste in the SQL editor).
- Enable **Realtime** on tables you want to live-update (e.g. `sensor_data`) via **Database → Replication**.
- Under **Authentication → URL Configuration**, add your local and production site URLs for redirects.

---

## Deploy (Vercel)

1. Push this repo to GitHub: [MohdOves/StudentPulse](https://github.com/MohdOves/StudentPulse).
2. **Vercel → New Project → Import** that repository.
3. Framework: **Vite**, output: **`dist`**, build: **`npm run build`**.
4. Set environment variables as above.
5. **`vercel.json`** already rewrites unknown paths to **`index.html`** so React Router works on refresh.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Typecheck + production bundle to `dist/` |
| `npm run preview` | Serve `dist/` locally |

---

## License

This project is licensed under the **MIT License** — see the [`LICENSE`](LICENSE) file in the repository.

---

<p align="center">
  Built with StudentPulse ·
  <a href="https://github.com/MohdOves/StudentPulse">GitHub</a>
</p>
