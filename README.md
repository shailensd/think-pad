# ThinkPad: an "Eat That Frog" planner

A full-stack MERN planner built around Brian Tracy's *Eat That Frog!* method, with a Pomodoro timer tied to your daily tasks. Every person signs up for their own private planner and notes.

## How it maps to the book

| Level | Page | What you do |
|-------|------|-------------|
| Year | `/year` | Write down goals and *why* they matter ("set the table"). Month tiles show each month's goals. |
| Month | `/month` | Break year goals into monthly targets; the calendar shows each day's frog and progress. |
| Week | `/week` | Set weekly goals linked to a month goal; see all 7 days at a glance. |
| Today | `/` | Plan the day in advance with the **ABCDE method**: A must do, B should do, C nice to do, D delegate, E eliminate. Tasks are numbered A-1, A-2... **A-1 is your frog**: it's pinned at the top with a one-click "start a pomodoro". |
| Notes | `/notes` | Free-form thoughts. Pick lines from a note to send to the planner as tasks. |

Tasks can be linked to a week, month or year goal, and each goal shows progress from its tasks. Unfinished A/B/C tasks can be carried over from yesterday in one click.

## Pomodoro timer

- Focus / short break / long break (every 4th), durations configurable.
- Link a session to a task, or start it straight from a task row or the frog banner.
- Completed sessions are saved and add to the task's 🍅 count versus its estimate.
- The timer survives page refreshes and navigation, shows the countdown in the tab title, and plays a sound and sends a browser notification when done.

## Using it

- **Add fast:** press `N` on Today, type, pick A to E, press Enter.
- **Rank by dragging:** drag a task's handle within a priority to reorder it, or onto another priority to re-rank it. Keyboard dragging works too.
- **Edit anything:** click a task to change its title, notes, day, priority, estimate or goal. Deletes can be undone from the toast.
- **Notes to tasks:** open a note and choose *Send to planner*. Its lines are listed with bullets and `- [ ]` stripped; tick the ones that are tasks, edit them if needed, pick a priority and day, and each becomes its own task. The note is never changed.
- Light and dark themes (follows your system, toggle in the top bar), mobile bottom navigation, and a per-day quick-add on the Week page.

## Accounts and privacy

- Anyone can sign up with a name, email and password. Passwords are hashed with bcrypt.
- Every goal, task, note and timer session belongs to one user and is only ever visible to them. Links between records (a task's goal, a goal's parent, a session's task) must belong to the same user.
- The session is a signed JWT in an HttpOnly, SameSite=Lax cookie (Secure in production), valid for 30 days. Logging out clears it and the saved timer.
- Data that existed before accounts were added is claimed by the first account created.
- **Email verification (optional).** If `SMTP_HOST` is set, new accounts must confirm their email through a single-use link (valid 24 h, stored only as a hash) before they can use the planner. Without `SMTP_HOST`, accounts are verified automatically so nobody gets locked out. For local testing, `MAIL_LOG=1` prints emails to the server console.
- **Forgotten password.** There is no self-service reset. An admin runs this from `backend/` with `MONGO_URI` pointing at the database to change:

  ```bash
  npm run reset-password -- someone@example.com            # generates a password and prints it
  npm run reset-password -- someone@example.com --prompt   # type one yourself (hidden input)
  ```

  The password is never a command-line argument (no shell history), and a reset signs that user out everywhere.

## Rate limiting

Upstash Redis, sliding window:

| What | Limit |
|------|-------|
| Signed-in API requests | 120 per minute per user |
| Login, register, verify, resend | 10 requests per minute per IP |
| Wrong passwords | 5 per 15 minutes per email (successful logins don't count and clear the counter) |

The IP comes from `CF-Connecting-IP` (Render sits behind Cloudflare), falling back to `req.ip`. If Upstash is unreachable the app keeps working (it fails open) and logs the error.

## API

All routes are under `/api`. Everything except `/api/auth/*` needs a login.

| Route | Purpose |
|-------|---------|
| `POST /auth/register`, `/auth/login`, `/auth/logout`, `GET /auth/me` | Accounts and session |
| `POST /auth/verify`, `/auth/resend` | Email verification (when mail is configured) |
| `GET/POST /goals`, `PUT/DELETE /goals/:id` | Year, month and week goals; the list includes task progress |
| `GET/POST /tasks`, `PUT/DELETE /tasks/:id` | Tasks; list by `?date=`, `?from=&to=` or `?goal=` |
| `POST /tasks/carry-over` | Move yesterday's unfinished A/B/C tasks to another day |
| `GET/POST /pomodoros` | Log and list timer sessions (`?from=&to=`) |
| `GET/POST /notes`, `GET/PUT/DELETE /notes/:id` | Notes |

## Tech stack

**Backend:** Node.js (ESM), Express 4, MongoDB with Mongoose 8, Upstash Redis (`@upstash/ratelimit`), bcryptjs, jsonwebtoken, cookie-parser, nodemailer.

**Frontend:** React 19, Vite 7, React Router 7, Tailwind CSS 3 with DaisyUI 4 (custom `frog-dark` and `frog-light` themes), dnd-kit (drag to rank), Axios, Lucide icons, React Hot Toast.

## Project structure

```
ThinkPad/
├── .github/workflows/ci.yml      # lint + build, backend syntax check
├── backend/
│   ├── scripts/reset-password.js # admin password reset
│   └── src/
│       ├── config/               # db.js, upstash.js (limiters)
│       ├── controllers/          # auth, goals, tasks, pomodoro, notes
│       ├── middleware/           # auth.js (session), rateLimiter.js
│       ├── models/               # User, Goal, Task, Pomodoro, Note
│       ├── routes/
│       ├── utils/                # http.js helpers, mailer.js
│       └── server.js
├── frontend/
│   └── src/
│       ├── components/           # TaskRow, QuickAdd, TimerPanel, GoalSection, SendToPlanner, ...
│       ├── context/              # AuthContext, TimerContext
│       ├── hooks/                # useGoals, useTheme
│       ├── lib/                  # axios, dates, goals, nav, noteLines
│       ├── pages/                # Today, Plan (week/month/year), Notes, Auth, Verify, ...
│       ├── App.jsx
│       └── main.jsx
└── package.json                  # build/start for deployment
```

## Data model

- **User:** name, email (unique), passwordHash, verified, password-reset and verification fields.
- **Goal:** `period` (year, month or week), `periodKey` (`2026`, `2026-12`, `2026-W50`), title, why, optional parent goal, status.
- **Task:** title, notes, `date` (local `YYYY-MM-DD`), `priority` A to E, `order` (A-1 is the frog), `estimate` and `pomodorosDone`, status, optional goal.
- **Pomodoro:** optional task, kind (focus, short, long), planned and actual seconds, completed, date, startedAt.
- **Note:** title, content.

Every collection except User also carries a required `user` reference.

## Prerequisites

- **Node.js** 20 or newer
- A **MongoDB** database (local or Atlas)
- An **Upstash Redis** database (for rate limiting)

## Environment variables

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

# Auth: a long random string. Required in production (the server won't start without it).
# Generate one with: openssl rand -hex 32
JWT_SECRET=your_long_random_secret

# Email (optional: without SMTP_HOST, verification is off)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
MAIL_FROM=ThinkPad <no-reply@yourdomain.com>
APP_URL=https://your-app.onrender.com
```

In development `JWT_SECRET` may be omitted, but logins then reset every time the server restarts. Note that some hosts (Render's free tier included) block outbound SMTP ports, so check that your provider works there before relying on email.

## Local development

```bash
git clone https://github.com/shailensd/think-pad.git
cd think-pad
npm install --prefix backend
npm install --prefix frontend
```

Run the two servers in separate terminals:

```bash
cd backend && npm run dev     # API on http://localhost:5001
cd frontend && npm run dev    # app on http://localhost:5173
```

Restart the Vite dev server after changing `tailwind.config.js`; theme changes aren't picked up live.

## Production

One Express server serves both the API and the built frontend:

```bash
npm run build   # installs both packages and builds frontend/dist
npm start       # serves the app and API on PORT (default 5001)
```

On Render, use those two commands as the build and start commands and set the environment variables above (at least `MONGO_URI`, `JWT_SECRET` and the two Upstash values). The first request after the free tier sleeps can take around 15 seconds.

## Scripts

| Where | Command | What it does |
|-------|---------|--------------|
| root | `npm run build` / `npm start` | Production build and start |
| backend | `npm run dev` | Server with nodemon |
| backend | `npm start` | Server |
| backend | `npm run reset-password -- <email> [--prompt]` | Admin password reset |
| frontend | `npm run dev` / `build` / `preview` | Vite dev server, build, preview of the build |
| frontend | `npm run lint` | ESLint |

## CI and branch protection

`.github/workflows/ci.yml` runs *Frontend lint and build* and *Backend install and syntax check* on every pull request. Both are required to merge into `main`, and `main` can't be force-pushed or deleted.

## Known limits

- No self-service password reset (see above) and no email change flow.
- Logins can't be revoked individually; a password reset invalidates every earlier login for that user.
- No automated test suite yet; changes are checked by CI lint, build and syntax checks plus manual testing.

## License

ISC
