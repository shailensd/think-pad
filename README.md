# 🐸 ThinkPad: an "Eat That Frog" planner

**A full-stack productivity app that turns Brian Tracy's *Eat That Frog!* method into a working yearly, monthly, weekly and daily planner, with a Pomodoro timer wired into your daily tasks.**

[**Live demo**](https://think-pad-rq42.onrender.com/) · React 19 · Node/Express · MongoDB · Upstash Redis · JWT auth · deployed on Render

> The live demo runs on a free tier, so the first request after a quiet period can take around 15 seconds while the server wakes up. Sign-up is open and every account gets its own private data.

---

## Contents

1. [What it is](#what-it-is)
2. [Feature tour](#feature-tour)
3. [Architecture](#architecture)
4. [How it works](#how-it-works)
5. [Security](#security)
6. [Data model](#data-model)
7. [API reference](#api-reference)
8. [Project structure](#project-structure)
9. [Run it locally](#run-it-locally)
10. [Deployment](#deployment)
11. [Engineering decisions and trade-offs](#engineering-decisions-and-trade-offs)
12. [Quality: CI and branch protection](#quality-ci-and-branch-protection)
13. [Known limits and roadmap](#known-limits-and-roadmap)

---

## What it is

Most to-do apps are one flat list. *Eat That Frog!* argues for the opposite: decide what you want in the long run, then cascade it down until you know the single most valuable thing to do **today**, and do that first (the "frog").

ThinkPad implements that cascade end to end:

| Level | Page | What you do |
|-------|------|-------------|
| Year | `/year` | Write down goals and *why* they matter ("set the table"). Month tiles show each month's goals. |
| Month | `/month` | Break year goals into monthly targets; the calendar shows each day's frog and progress. |
| Week | `/week` | Set weekly goals linked to a month goal; see all 7 days at a glance. |
| Today | `/` | Plan the day with the **ABCDE method**: A must do, B should do, C nice to do, D delegate, E eliminate. Tasks are numbered A-1, A-2... and **A-1 is your frog**, pinned at the top with one-click "start a pomodoro". |
| Notes | `/notes` | Free-form thoughts, with a picker to turn selected lines into tasks. |

It started life as a simple notes CRUD app (the "N" in MERN) and was rebuilt into this planner, adding the planning model, the timer, a full UI redesign, accounts, rate limiting and CI.

## Feature tour

**Planning**
- Goals at three levels (year, month, week) that link to each other through a parent reference. Every goal shows live progress computed from the tasks attached to it.
- Daily tasks with ABCDE priority, a per-priority order (A-1 is the frog), a pomodoro estimate and an optional goal.
- **Drag to rank** (dnd-kit): reorder within a priority, or drop onto another priority to re-rank. Persisted immediately, keyboard-accessible.
- **Carry-over:** move yesterday's unfinished A/B/C tasks to today in one click.
- Quick add: press `N`, type, pick A to E, press Enter. Edit any field in a modal. Deletes are undoable from the toast.

**Pomodoro timer**
- Focus, short break and long break (every 4th), with configurable durations.
- Start it from a task row, the frog banner, or the timer panel, so every session is tied to the task you are working on.
- Finished sessions are logged to the backend and increment the task's 🍅 count against its estimate.
- Survives refreshes and navigation, counts down in the browser tab title, plays a sound and sends a notification when done. A floating mini timer follows you across pages.

**Notes to tasks**
- Open a note and choose *Send to planner*. Its lines appear with bullets, numbers and `- [ ]` stripped. Tick the ones that are tasks, edit if needed, choose a day and priority, and each becomes its own task. The note itself is never modified.

**Accounts**
- Email and password sign-up and login. Every record belongs to one user and is invisible to everyone else.
- Optional email verification, an admin password-reset tool, and layered rate limiting (details below).

**Interface**
- Custom light and dark DaisyUI themes (follows the system, remembers your choice, applied before first paint so there is no flash), mobile bottom navigation, skeleton loaders, a slow-server hint for cold starts, and reduced-motion support.

## Architecture

One repository, one deployable. A single Express process serves both the JSON API and the built React app, so there is no CORS in production and only one service to run.

```mermaid
flowchart LR
    subgraph Browser
        UI["React 19 SPA<br/>(Vite build)"]
        LS[("localStorage<br/>timer + theme")]
        UI --- LS
    end

    subgraph Render["Render web service (Node 20+)"]
        direction TB
        STATIC["express.static<br/>frontend/dist"]
        subgraph API["Express API  /api"]
            direction TB
            AUTHR["/api/auth<br/>IP rate limit"]
            GUARD["requireAuth →<br/>requireVerified →<br/>per-user rate limit"]
            ROUTES["goals · tasks ·<br/>pomodoros · notes"]
            GUARD --> ROUTES
        end
    end

    MONGO[("MongoDB Atlas<br/>users, goals, tasks,<br/>pomodoros, notes")]
    REDIS[("Upstash Redis<br/>rate-limit counters")]
    SMTP["SMTP provider<br/>(optional)"]

    UI -- "HTML, JS, CSS" --> STATIC
    UI -- "JSON + HttpOnly cookie" --> AUTHR
    UI -- "JSON + HttpOnly cookie" --> GUARD
    AUTHR --> MONGO
    ROUTES --> MONGO
    AUTHR -.-> REDIS
    GUARD -.-> REDIS
    AUTHR -.-> SMTP
```

Solid lines are required paths. Dotted lines are optional or fail-open: if Upstash or SMTP is unavailable, the app keeps working.

### Request lifecycle

What happens when a signed-in user adds a task:

```mermaid
sequenceDiagram
    participant B as Browser
    participant E as Express
    participant R as Upstash Redis
    participant M as MongoDB

    B->>E: POST /api/tasks (cookie: JWT)
    E->>E: cookie-parser, JSON body (100 kb cap)
    E->>E: requireAuth: verify JWT signature and expiry → req.userId
    E->>M: requireVerified: load user (verified? password changed after login?)
    E->>R: sliding window: 120 per minute for this user
    alt over the limit
        E-->>B: 429
    else allowed (or Redis unreachable: fail open)
        E->>M: check goal belongs to this user (ownsRef)
        E->>M: find last task of that priority → order = last + 1
        E->>M: create task with user = req.userId
        E-->>B: 201 + task
    end
```

### Frontend structure

```mermaid
flowchart TD
    MAIN["main.jsx"] --> AP["AuthProvider<br/>/auth/me on load"]
    AP --> TP["TimerProvider<br/>global timer state"]
    TP --> APP["App.jsx: route guard"]
    APP -- "not signed in" --> AUTHP["Login / Register"]
    APP -- "signed in, unverified" --> VP["Verify pending"]
    APP -- "signed in" --> LAY["Layout: TopBar, BottomNav, MiniTimer"]
    LAY --> PAGES["Today · Week · Month · Year · Notes"]
    PAGES --> HOOKS["useGoals, task state, api (axios)"]
```

## How it works

### Dates are strings on purpose
Every planner date is a local-time `YYYY-MM-DD` string, never a UTC timestamp. "Today" means the user's today, so there are no timezone off-by-one bugs, and days sort and range-query correctly as plain strings in MongoDB. Weeks are ISO weeks (Monday to Sunday) identified by the year of their Thursday, giving keys like `2026-W50`.

### Goals cascade by key, not by dates
A goal has a `period` (year, month or week) and a `periodKey` (`2026`, `2026-12`, `2026-W50`). A task on a given day can serve any active goal whose key matches that day's week, month or year. Goals can also point at a parent goal one level up, which is how the year view shows the month goals underneath it. Deleting a goal detaches its tasks and children instead of deleting them.

### Ordering: A-1 is the frog
Each task stores a `priority` and an `order` within that priority. New tasks are appended after the last one of the same priority that day. Dragging sends the new priority and order back with a `PUT`. The task with priority A and the lowest order is the frog.

### The timer survives anything
The timer is a global React context. Instead of counting ticks (which drift and stop in background tabs), a running timer stores an absolute `endsAt` timestamp and derives the remaining time from the clock, so it stays correct if the tab is throttled or the page reloads. State is persisted to `localStorage`, an idle timer left over from a previous day resets, and the tab title mirrors the countdown. When a focus session completes, the browser logs it with `POST /api/pomodoros`, and the server increments the task's `pomodorosDone`.

### Notes to tasks
`lib/noteLines.js` strips list markers (`-`, `*`, `•`, `1.`, `[ ]`, `[x]`) from each line of a note. The picker posts the ticked lines one after another so the created tasks keep the order they had in the note.

### Auth flow
1. `POST /api/auth/register` validates input, hashes the password with bcrypt, creates the user and sets a session cookie. If it is the very first account, it also claims any records created before accounts existed.
2. If SMTP is configured, it emails a single-use verification link. Until the link is opened, data routes answer `403 email_unverified` and the UI shows a "Check your email" screen.
3. Each API call carries the cookie. `requireAuth` verifies the JWT and sets `req.userId`; every controller then filters by that id.
4. `POST /api/auth/logout` clears the cookie, and the browser also clears the persisted timer so the next person on that device does not see your task name.

### Rate limiting
Three independent Upstash sliding-window limiters:

| What | Limit | Why |
|------|-------|-----|
| Signed-in API requests | 120 per minute **per user** | Fair usage that does not punish people sharing an IP |
| Login, register, verify, resend | 10 requests per minute **per IP** | Stops floods of sign-ups and guessing |
| Wrong passwords | 5 per 15 minutes **per email** | Caps guessing at about 480 a day per account |

Only **failed** logins count toward the email limit, so a correct login is never blocked and it clears the counter. The IP comes from `CF-Connecting-IP` (Render sits behind Cloudflare, where `req.ip` can be a rotating edge address), falling back to `req.ip`. All limiters **fail open**: a 1-second timeout and no client retries mean an Upstash outage costs nothing, instead of stalling or breaking every request.

## Security

| Concern | What the app does |
|---------|-------------------|
| Passwords | bcrypt (10 rounds), 8 to 72 characters (bcrypt's input limit). Only the hash is stored. |
| Session | Signed JWT, 30 days, in an `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookie. JavaScript cannot read it, which limits what an XSS bug can steal. |
| Secret handling | `JWT_SECRET` is required in production: the server refuses to start without it. |
| Data isolation | Every model has a required `user` reference and every query filters by it. A request for another user's id returns 404, identical to a missing record. |
| Reference checks | A task's goal, a goal's parent and a pomodoro's task must belong to the same user (`ownsRef`), so you cannot attach your data to someone else's. |
| Mass assignment | Controllers whitelist writable fields (`pick`), so clients cannot write `_id`, `user`, timestamps or `__v`. |
| Input validation | Ids are validated before they reach Mongoose (no CastError 500s), dates are pattern-checked, bodies are capped at 100 kb, schema validators run on updates. |
| User enumeration | Login returns the same message for a wrong password or an unknown email, and compares against a dummy hash so response time does not reveal which emails exist. |
| Email verification | 32 random bytes, only a SHA-256 **hash** stored, 24-hour expiry, single use. The link is confirmed with a POST so mail scanners that pre-open links cannot consume it. |
| Password reset | Admin script; sets `passwordChangedAt`, which invalidates every earlier login cookie. |
| Logout hygiene | Clears the cookie and the locally persisted timer. |

## Data model

```mermaid
erDiagram
    USER ||--o{ GOAL : owns
    USER ||--o{ TASK : owns
    USER ||--o{ POMODORO : owns
    USER ||--o{ NOTE : owns
    GOAL |o--o{ GOAL : "parent of"
    GOAL |o--o{ TASK : "served by"
    TASK |o--o{ POMODORO : "logged against"

    USER {
        string name
        string email UK
        string passwordHash
        boolean verified
        date passwordChangedAt
    }
    GOAL {
        string title
        string why
        enum period "year | month | week"
        string periodKey "2026, 2026-12, 2026-W50"
        enum status "active | done | dropped"
    }
    TASK {
        string title
        string date "YYYY-MM-DD, local"
        enum priority "A to E"
        number order "A-1 is the frog"
        number estimate
        number pomodorosDone
        enum status "todo | done"
    }
    POMODORO {
        enum kind "focus | short | long"
        number plannedSeconds
        number actualSeconds
        boolean completed
        string date
    }
    NOTE {
        string title
        string content
    }
```

`user`, `date`, `periodKey`, `goal` and `task` fields are indexed for the queries the UI makes (per-user, per-day and per-goal lookups).

## API reference

All routes are under `/api`. Everything except `/api/auth/*` requires a login, and unverified accounts get `403` when verification is enabled.

| Method and route | Purpose |
|------------------|---------|
| `POST /auth/register` | Create an account and start a session |
| `POST /auth/login` | Log in (per-IP and per-email limits) |
| `POST /auth/logout` | End the session |
| `GET /auth/me` | The current user, or 401 |
| `POST /auth/verify` | Confirm an email with the emailed token |
| `POST /auth/resend` | Send a new verification email (one a minute) |
| `GET /goals?period=&periodKey=` | List goals, each with `{ total, done }` task progress |
| `POST /goals`, `PUT /goals/:id`, `DELETE /goals/:id` | Create, update, delete (delete detaches tasks and children) |
| `GET /tasks?date=` or `?from=&to=` or `?goal=` | List tasks, sorted by date, priority, order |
| `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id` | Create (auto-ordered), update, delete |
| `POST /tasks/carry-over` | Move one day's unfinished A/B/C tasks to another day |
| `POST /pomodoros`, `GET /pomodoros?from=&to=` | Log a finished timer session, list sessions in a range |
| `GET /notes`, `GET /notes/:id`, `POST /notes`, `PUT /notes/:id`, `DELETE /notes/:id` | Notes CRUD |

Errors use plain JSON `{ "message": "..." }` with conventional status codes (400 validation, 401 not logged in, 403 unverified, 404 not found, 429 rate limited).

## Tech stack

| Layer | Choices |
|-------|---------|
| Frontend | React 19, Vite 7, React Router 7, Tailwind CSS 3 with DaisyUI 4 (custom `frog-dark` and `frog-light` themes), dnd-kit, Axios, Lucide icons, React Hot Toast, Inter variable font |
| Backend | Node.js (ESM), Express 4, Mongoose 8, bcryptjs, jsonwebtoken, cookie-parser, nodemailer |
| Data | MongoDB Atlas, Upstash Redis (REST) for rate limiting |
| Tooling | ESLint, GitHub Actions, Render |

## Project structure

```
ThinkPad/
├── .github/workflows/ci.yml        # lint + build, backend syntax check
├── backend/
│   ├── scripts/reset-password.js   # admin password reset
│   └── src/
│       ├── config/                 # db.js, upstash.js (three limiters)
│       ├── controllers/            # auth, goals, tasks, pomodoro, notes
│       ├── middleware/             # auth.js (session, verified), rateLimiter.js
│       ├── models/                 # User, Goal, Task, Pomodoro, Note
│       ├── routes/                 # one router per resource
│       ├── utils/                  # http.js (validateId, handle, pick, ownsRef), mailer.js
│       └── server.js               # wiring: middleware order, static hosting
├── frontend/
│   └── src/
│       ├── components/             # TaskRow, QuickAdd, TimerPanel, FrogCard, GoalSection, SendToPlanner, ...
│       ├── context/                # AuthContext, TimerContext (+ their hooks)
│       ├── hooks/                  # useGoals, useTheme
│       ├── lib/                    # axios, dates, goals, nav, noteLines
│       ├── pages/                  # Today, Plan (week/month/year), Notes, Auth, Verify, ...
│       ├── App.jsx                 # route guard
│       └── main.jsx
└── package.json                    # build and start for deployment
```

## Run it locally

**Prerequisites:** Node.js 20 or newer, a MongoDB database (local or free Atlas), and an Upstash Redis database (free tier) for rate limiting.

```bash
git clone https://github.com/shailensd/think-pad.git
cd think-pad
npm install --prefix backend
npm install --prefix frontend
```

Create `backend/.env`:

```env
# Server
PORT=5001
NODE_ENV=development

# MongoDB
MONGO_URI=your_mongodb_connection_string

# Upstash Redis (use the REST URL and REST token, not the redis:// string)
UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token

# Auth: a long random string. Required in production; optional in development
# (logins then reset whenever the server restarts). Generate with: openssl rand -hex 32
JWT_SECRET=your_long_random_secret

# Email (optional: without SMTP_HOST, verification is off and accounts are auto-verified)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
MAIL_FROM=ThinkPad <no-reply@yourdomain.com>
APP_URL=http://localhost:5173
# MAIL_LOG=1   # dev only: print emails to the server console instead of sending
```

Start both servers in separate terminals:

```bash
cd backend && npm run dev     # API on http://localhost:5001
cd frontend && npm run dev    # app on http://localhost:5173
```

Open http://localhost:5173 and create an account. In development the frontend talks to the API on port 5001 with credentials; in production it uses same-origin `/api`. Restart the Vite dev server after changing `tailwind.config.js`.

### Scripts

| Where | Command | What it does |
|-------|---------|--------------|
| root | `npm run build` | Install both packages and build `frontend/dist` |
| root | `npm start` | Start the production server |
| backend | `npm run dev` | Server with nodemon auto-reload |
| backend | `npm run reset-password -- <email> [--prompt]` | Admin password reset (random password, or hidden prompt) |
| frontend | `npm run dev` / `build` / `preview` | Vite dev server, production build, preview of the build |
| frontend | `npm run lint` | ESLint |

### Admin: password reset

There is no self-service reset yet. From `backend/`, with `MONGO_URI` pointing at the database to change:

```bash
npm run reset-password -- someone@example.com            # generates a password and prints it
npm run reset-password -- someone@example.com --prompt   # type one yourself (hidden input)
```

The password is never a command-line argument (so it stays out of shell history), and the reset signs that user out everywhere.

## Deployment

Hosted as a single Render web service; MongoDB Atlas and Upstash are managed services.

- **Build command:** `npm run build`
- **Start command:** `npm start`
- **Environment:** `MONGO_URI`, `JWT_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, plus the optional SMTP settings and `APP_URL`.
- In production Express serves `frontend/dist` and falls back to `index.html` for client-side routes, so deep links like `/week` work.

Render's free tier sleeps when idle, so the first request can take around 15 seconds. The UI shows a hint while it waits. Some hosts, Render's free tier included, block outbound SMTP ports, so use an email provider with an HTTP API if you enable verification there.

## Engineering decisions and trade-offs

| Decision | Why | Trade-off |
|----------|-----|-----------|
| One Express service for API and frontend | One deploy, no CORS, same-origin cookies, simplest to operate | Static files come from Node rather than a CDN, so cached assets are not as aggressive as they could be |
| JWT in an HttpOnly cookie, not `localStorage` | Not readable by injected scripts; works with `SameSite` for CSRF resistance | A token cannot be revoked individually; a password reset invalidates all older ones via `passwordChangedAt` |
| Stateless auth | No session store to run | Cannot list or end sessions server-side |
| Local-day strings for dates | No timezone bugs, sortable, easy range queries | Dates carry no time of day (not needed here) |
| Rate limits **fail open** | A Redis outage must not take the app down. Found in production: stale keys had made every request wait about 4.4 seconds on client retries, fixed with no retries and a 1 s timeout | While Redis is down, limits are not enforced |
| Per-user limit, plus IP and email limits only on credential endpoints | Fair to people behind a shared IP, strict where abuse happens | An attacker rotating IPs is still capped per email |
| Failed-login counting only | A correct password is never blocked | An attacker can still delay a victim's login by failing on their email for up to 15 minutes |
| Absolute `endsAt` timer | Accurate in throttled background tabs and across reloads | Timer state lives in the browser, not the server |
| bcryptjs (pure JS) | No native build step, so deploys are reliable | Slower than native bcrypt, irrelevant at this scale |
| Email verification optional | A missing mail config cannot lock people out of their own planner | Verification must be switched on deliberately |
| Ownership checks in every query | Isolation does not depend on the frontend behaving | Every new model must remember to carry `user` |

### Problems solved along the way

- **A 4.4-second delay on every request.** Traced to the Upstash client retrying with backoff against revoked keys, on every request including static files. Fixed by scoping the limiter to `/api`, disabling retries and adding a 1-second timeout.
- **Horizontal overflow on phones.** CSS grid children without `min-w-0` forced the page wider than the viewport; fixed with `minmax(0, 1fr)` and verified `scrollWidth == clientWidth` on every route.
- **Case-insensitive filesystem collision.** `TimerContext.jsx` and a helper named `timerContext.js` clash on macOS and broke the build; the helper became `timerState.js`.
- **Stale session after a password reset.** JWT times have second precision, so the comparison against `passwordChangedAt` uses whole seconds to avoid rejecting a login made right after a reset.

## Quality: CI and branch protection

Every change goes through a pull request. `.github/workflows/ci.yml` runs **Frontend lint and build** and **Backend install and syntax check**; both are required checks, and `main` cannot be force-pushed or deleted. Features were also exercised end to end against a throwaway database (including two-user isolation checks, rate-limit behavior and the password reset) and in a real browser at desktop and phone sizes.

## Known limits and roadmap

- **No automated test suite yet.** The next step is API tests (Jest or Vitest with an in-memory MongoDB) covering ownership isolation, the auth flow and the rate limiters.
- No self-service password reset or email-change flow (needs a transactional email provider with an HTTP API).
- No server-side session revocation, no two-factor authentication.
- Weekly and monthly review screens, recurring tasks and a stats page for completed pomodoros are natural next features.
- Hashed frontend assets are served with default cache headers; adding long-lived caching and compression would speed repeat visits.

## License

ISC
