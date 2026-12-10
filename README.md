# ThinkPad: an "Eat That Frog" planner

A full-stack MERN planner built around Brian Tracy's *Eat That Frog!* method, with a Pomodoro timer tied to your daily tasks.

## How it maps to the book

| Level | Page | What you do |
|-------|------|-------------|
| Year | `/year` | Write down goals and *why* they matter ("set the table"). Month tiles show each month's goals. |
| Month | `/month` | Break year goals into monthly targets; calendar shows each day's frog and progress. |
| Week | `/week` | Set weekly goals linked to a month goal; see all 7 days at a glance. |
| Today | `/` | Plan the day in advance with the **ABCDE method**: A must do, B should do, C nice to do, D delegate, E eliminate. Tasks are numbered A-1, A-2... **A-1 is your frog**: it's pinned at the top with a one-click "start a pomodoro". |

Tasks can be linked to a week, month or year goal, and each goal shows progress from its tasks. Unfinished A/B/C tasks can be carried over from yesterday in one click.

## Pomodoro timer

- Focus / short break / long break (every 4th), durations configurable.
- Link a session to a task (or start it straight from a task row or the frog banner).
- Completed sessions are saved and increment the task's 🍅 count vs. its estimate.
- The timer survives page refreshes and navigation, shows the countdown in the tab title, plays a sound and sends a browser notification when done.

## Using it

- **Add fast:** press `N` anywhere on Today, type, pick A–E, press Enter.
- **Rank by dragging:** drag a task's handle within a priority to reorder it, or onto another priority to re-rank it. Keyboard dragging works too.
- **Edit anything:** click a task to change its title, notes, day, priority, estimate or goal. Deletes can be undone from the toast.
- Light and dark themes (follows your system, toggle in the top bar), mobile bottom navigation, and per-day quick-add on the Week page.

## API

`/api/auth` (register, login, logout, me), then, for signed-in users only: `/api/goals`, `/api/tasks` (plus `POST /api/tasks/carry-over`), `/api/pomodoros` and `/api/notes`.

## Accounts

Anyone can sign up (email and password). Every goal, task, note and pomodoro belongs to one user and is only ever visible to them. The session is a signed JWT in an HttpOnly cookie. Data that existed before accounts were added is claimed by the first account created.

**Forgotten password:** there is no self-service reset. An admin runs this from `backend/` with `MONGO_URI` pointing at the database to change:

```bash
npm run reset-password -- someone@example.com            # generates a password and prints it
npm run reset-password -- someone@example.com --prompt   # type one yourself (hidden input)
```

The password is never a command-line argument (no shell history), and a reset signs the user out everywhere.

## Rate limiting

Upstash Redis sliding window: 120 requests per 60 s **per signed-in user**; login and register are limited to 10 requests per minute per IP, and a given email is locked for 15 minutes after 5 wrong passwords (successful logins don't count and clear the counter). If Upstash is unreachable the app keeps working (fails open).

## Tech Stack

### Backend
- **Node.js** & **Express.js** - Server and API
- **MongoDB** with **Mongoose** - Database and ODM
- **Upstash Redis** - Distributed rate limiting
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

### Frontend
- **React 19** - UI library
- **React Router** - Client-side routing
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **DaisyUI** - Tailwind CSS component library
- **Axios** - HTTP client
- **Lucide React** - Icon library
- **React Hot Toast** - Notification system

## Project Structure

```
ThinkPad/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js              # MongoDB connection
│   │   │   └── upstash.js         # Upstash rate limiter config
│   │   ├── controllers/
│   │   │   └── notesControllers.js # Note CRUD operations
│   │   ├── middleware/
│   │   │   └── rateLimiter.js     # Rate limiting middleware
│   │   ├── models/
│   │   │   └── Note.js            # Note schema
│   │   ├── routes/
│   │   │   └── notesRoutes.js     # API routes
│   │   └── server.js              # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── NoteCard.jsx
│   │   │   ├── NotesNotFound.jsx
│   │   │   └── RateLimitedUI.jsx
│   │   ├── lib/
│   │   │   ├── axios.js           # Axios instance
│   │   │   └── utils.js
│   │   ├── pages/
│   │   │   ├── CreatePage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   └── NoteDetailPage.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
└── package.json
```

## Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (local or Atlas)
- **Upstash Redis** account
- **npm** or **yarn**

## Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Server
PORT=5001
NODE_ENV=development

# MongoDB
MONGO_URI=your_mongodb_connection_string

# Upstash Redis
UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token

# Email (optional: without SMTP_HOST, verification is off)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
MAIL_FROM=ThinkPad <no-reply@yourdomain.com>
APP_URL=https://your-app.onrender.com

# Auth: a long random string (required in production)
JWT_SECRET=generate_with_openssl_rand_hex_32
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ThinkPad
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Create a `.env` file in the `backend/` directory
   - Add your MongoDB and Upstash credentials

4. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

5. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

## Development

### Run Backend Server
```bash
cd backend
npm run dev
```
Server will start on `http://localhost:5001`

### Run Frontend Dev Server
```bash
cd frontend
npm run dev
```
Frontend will start on `http://localhost:5173`

## Production Deployment

### Build for Production
```bash
npm run build
```
This will:
1. Install all dependencies
2. Build the frontend for production
3. Output static files to `frontend/dist`

### Start Production Server
```bash
npm start
```
The server will serve the frontend and API from the same port (default: 5001)

## API Endpoints

| Method | Endpoint      | Description           |
|--------|---------------|-----------------------|
| GET    | `/api/notes`  | Get all notes         |
| GET    | `/api/notes/:id` | Get note by ID     |
| POST   | `/api/notes`  | Create a new note     |
| PUT    | `/api/notes/:id` | Update note by ID  |
| DELETE | `/api/notes/:id` | Delete note by ID  |

## Rate Limiting

The application implements rate limiting using Upstash Redis:
- **Limit**: 120 requests per 60 seconds per signed-in user; 10 per minute per IP on login and register, plus 5 failed logins per 15 minutes per email
- **Algorithm**: Sliding window

When rate limit is exceeded, users will see a friendly rate-limited UI.

## Database Schema

### Note Model
```javascript
{
  title: String (required),
  content: String (required),
  createdAt: Date (auto-generated),
  updatedAt: Date (auto-generated)
}
```

## Features in Detail

### Note Management
- View all notes on the homepage with card-based layout
- Create new notes with title and content
- View individual note details
- Edit existing notes
- Delete notes with confirmation

### User Interface
- Dark gradient background with vibrant accents
- Responsive navigation bar
- Toast notifications for user actions
- Loading states and error handling
- Empty state when no notes exist

## Scripts

### Root Level
- `npm run build` - Build for production
- `npm start` - Start production server

### Backend
- `npm start` - Start server
- `npm run dev` - Start server with nodemon (auto-reload)

### Frontend
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

ISC

## Support

For support, please open an issue in the repository.


