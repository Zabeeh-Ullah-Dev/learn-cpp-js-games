# Axiom Code (CodeVerse)

An interactive **C++ and JavaScript** learning platform featuring structured Programming Fundamentals, Object-Oriented Programming (OOP), **200 unique Data Structures & Algorithms (DSA)** problems, interactive 2D/3D algorithm visualizers, playable coding games, and a full-stack Express + MongoDB/local-JSON account & progress sync backend.

## Live Demo

**Live demo:** https://learn-cpp-js-games.vercel.app

> Note: the live deployment is the frontend in guest mode. The Express/MongoDB backend is not deployed there yet, so sign-in and account progress sync are not live; guest learning, games, and in-browser code practice work.

---

## Features

- **Structured Curriculum**:
  - **Programming Fundamentals**: Interactive lessons, quizzes, and live code examples in C++ and JavaScript.
  - **Object-Oriented Programming**: Core OOP concepts and system blueprints.
  - **200 DSA Problems**: Organized across 14 topics (Complexity, Arrays, Strings, Searching & Sorting, Linked Lists, Stacks & Queues, Recursion, Hashing, Trees, Heaps, Graphs, Greedy, Dynamic Programming, and Advanced).
- **In-Browser Code Execution**:
  - Live JavaScript sandbox with loop-guard protection and test case verification.
  - Simulated C++ interpreter supporting `cout`, `vector`, pointers, and classes.
  - Monaco Editor integration in the dedicated problem workspace.
- **Interactive Algorithm Visualizers**:
  - Step-by-step 2D & 3D visualizations (Sorting, Binary Search, BST, Linked Lists, Stacks, Queues, Dijkstra, BFS/DFS with React Flow, 0/1 Knapsack DP, N-Queens Backtracking).
- **Playable Coding Games**:
  - 3D Racer & Runner coding challenges powered by Three.js / React Three Fiber.
- **Progress Tracking & Auth**:
  - Daily challenges, XP, streaks, achievement badges, strengths/weaknesses analytics, and account sync via Express REST API (MongoDB when `MONGODB_URI` is set, or atomic local `.data/` JSON storage out of the box).

---

## Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Framer Motion, React Router v7, Zustand, Monaco Editor, Three.js (`@react-three/fiber`, `@react-three/drei`), React Flow (`@xyflow/react`), Recharts, Lucide Icons
- **Backend**: Node.js, Express 5, Mongoose (optional MongoDB persistence), `dotenv`, `crypto` (`scrypt` password hashing + HMAC-SHA256 Bearer tokens)
- **Testing & Linting**: Node built-in test runner (`node --test`) and custom `esbuild` + Node syntax/secret linter

---

## Project Structure

```text
.
├── backend/
│   ├── config/          # Environment loading & server configuration
│   ├── controllers/     # Auth & account HTTP handlers
│   ├── db/              # MongoDB + confined local JSON repository
│   ├── middleware/      # Auth, rate limiting, security headers, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Modular Express API routers (/api/auth, /api/account)
│   ├── services/        # Password hashing, token signing/revocation, input sanitization
│   └── server.js        # Express + Vite dev middleware / production static server
├── frontend/
│   ├── public/          # Static public assets
│   ├── src/
│   │   ├── components/  # Domain-organized UI components (3d, analytics, common, dsa, editor, games, home, layout, learning, problems, profile, ui)
│   │   ├── data/        # Curriculum, lessons, creator info, and 200 DSA problems
│   │   ├── dsa/         # Graph traversal & algorithm visualizer engines
│   │   ├── engine/      # In-browser JS runner & C++ interpreter
│   │   ├── games/       # Coding game challenges & 3D simulation utilities
│   │   ├── hooks/       # Custom React hooks
│   │   ├── pages/       # Route views (Home, Learn, Fundamentals, OOP, DSA, Visualizer, Workspace, Daily, Dashboard, Profile, Auth)
│   │   ├── services/    # Frontend API client
│   │   ├── store/       # Zustand stores (learning progress & auth state)
│   │   ├── styles/      # Tailwind CSS & custom design tokens/animations
│   │   └── utils/       # Code executor, streak/badge/filter helpers, WebGL utilities
│   ├── index.html
│   └── vite.config.js
├── scripts/
│   ├── lint.js          # Syntax, TypeScript-remnant, and secret-leak checks
│   └── test-loader.js   # Test module loader
├── .env.example         # Environment variable template
└── package.json
```

---

## Environment Setup

1. Copy `.env.example` to `.env` (already ignored by Git):
   ```bash
   cp .env.example .env
   ```
2. Configure the variables in `.env`:
   - `PORT`: Server port (default `3000`)
   - `NODE_ENV`: `development` or `production`
   - `SESSION_SECRET`: Strong random secret (at least 16 characters) for signing session tokens
   - `MONGODB_URI`: Optional MongoDB connection string; leave blank to use local `.data/codeverse-accounts.json`
   - `DISABLE_HMR`: Optional (`true` to disable Vite HMR)

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (Express API + Vite HMR on http://localhost:3000)
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Express backend + Vite dev middleware on `PORT` |
| `npm run build` | Builds the frontend production bundle into `dist/` |
| `npm start` | Runs the Express server (`NODE_ENV=production` serves `dist/`) |
| `npm run preview` | Previews the built frontend via Vite |
| `npm run lint` | Validates backend/frontend syntax and checks for leaked secrets |
| `npm test` | Runs the full unit & curriculum test suite |

---

## API Overview

- `GET /api/health` — Server health & active storage mode (`mongodb` or `local-file`)
- `POST /api/auth/signup` — Create a new account
- `POST /api/auth/signin` — Authenticate and receive a Bearer token
- `POST /api/auth/signout` — Revoke the current Bearer token
- `GET /api/account/me` — Fetch authenticated user profile & learning data
- `PATCH /api/account/profile` — Update user profile settings
- `PUT /api/account/sync` — Sync learning progress snapshot
