<div align="center">

# 🎯 Dantodo

### Premium Task & Project Management — MERN Kanban Board

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![License](https://img.shields.io/badge/License-MIT-6366f1?style=for-the-badge)](./LICENSE)

*A full-stack Kanban board inspired by Trello — built with a premium dark UI, smooth drag-and-drop, JWT auth, and real-time card management.*

</div>

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshot-login.png" alt="Login Page" width="100%" />
      <br/><sub><b>🔐 Login Page</b> — Dark glassmorphism auth card</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshot-home.png" alt="Dashboard / Home" width="100%" />
      <br/><sub><b>🏠 Dashboard</b> — Board grid with sidebar navigation</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshot-board.png" alt="Kanban Board" width="100%" />
      <br/><sub><b>📋 Kanban Board</b> — Drag & drop lists and cards</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshot-card-modal.png" alt="Card Detail Modal" width="100%" />
      <br/><sub><b>🗂 Card Modal</b> — Checklist, priority, due date, cover colors</sub>
    </td>
  </tr>
</table>

---

## ✨ Features

| Feature | Details |
|---|---|
| **Kanban Boards** | Create unlimited boards with custom accent colors |
| **Drag & Drop** | Reorder lists and cards with smooth animations via `@hello-pangea/dnd` |
| **Card Detail Modal** | Inline title/description editing, checklists with progress bar, comments, due dates, priority, and cover colors |
| **JWT Authentication** | Register / Login / Logout with persistent sessions via Zustand + localStorage |
| **Starred Boards** | Star/unstar any board for quick sidebar access |
| **Priority System** | Low · Medium · High · Urgent — color-coded badges per card |
| **Due Dates** | Overdue detection with visual warning indicators |
| **Labels** | Color-coded labels per board, attachable to any card |
| **Board Member Roles** | `admin` · `member` · `viewer` role system per board |
| **Settings** | Update profile name and avatar color |

---

## 🛠️ Tech Stack

### Backend (`/server`)
| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js 4 |
| Database | MongoDB 8 + Mongoose 8 |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` |
| Validation | `express-validator` |
| Security | `helmet`, `cors` |
| Logger | `morgan` |
| Dev | `nodemon`, `mongodb-memory-server` |

### Frontend (`/client`)
| Layer | Technology |
|---|---|
| Build tool | Vite 5 |
| UI | React 18 + TypeScript |
| Routing | React Router v6 |
| State | Zustand (with `persist` middleware) |
| Drag & Drop | `@hello-pangea/dnd` |
| HTTP | Axios (with request/response interceptors) |
| Dates | `date-fns` |
| Icons | `lucide-react` |
| Toasts | `react-hot-toast` |
| Fonts | Inter — Google Fonts |

---

## 📁 Project Structure

```
dantodo/
├── package.json                # Root — runs client + server concurrently
│
├── client/                     # React + Vite frontend
│   └── src/
│       ├── api/                # Axios service modules
│       │   ├── axios.ts        # Axios instance + JWT interceptors
│       │   ├── auth.api.ts
│       │   ├── board.api.ts
│       │   ├── list.api.ts
│       │   └── card.api.ts
│       ├── components/
│       │   ├── board/
│       │   │   ├── ListColumn.tsx      # Draggable list column
│       │   │   └── AddListColumn.tsx   # Inline new-list form
│       │   ├── card/
│       │   │   ├── CardItem.tsx        # Draggable card tile
│       │   │   └── CardModal.tsx       # Full card detail modal
│       │   ├── layout/
│       │   │   ├── AppLayout.tsx       # Shell with sidebar + outlet
│       │   │   └── Sidebar.tsx         # Board nav + user menu
│       │   ├── ui/
│       │   │   ├── Avatar.tsx
│       │   │   ├── Modal.tsx
│       │   │   └── Dropdown.tsx
│       │   └── common/
│       │       └── ProtectedRoute.tsx
│       ├── pages/
│       │   ├── LoginPage.tsx
│       │   ├── RegisterPage.tsx
│       │   ├── HomePage.tsx            # Board grid dashboard
│       │   ├── BoardPage.tsx           # DnD kanban view
│       │   └── SettingsPage.tsx
│       ├── store/                      # Zustand state
│       │   ├── auth.store.ts
│       │   ├── boards.store.ts
│       │   └── board.store.ts
│       ├── types/
│       │   └── index.ts                # All shared TypeScript types
│       └── index.css                   # Full design system (CSS variables + components)
│
└── server/                     # Express + MongoDB API
    └── src/
        ├── index.js             # App entry point
        ├── dev-server.js        # In-memory MongoDB dev server (no install needed)
        ├── controllers/
        │   ├── auth.controller.js
        │   ├── board.controller.js
        │   ├── list.controller.js
        │   ├── card.controller.js
        │   └── label.controller.js
        ├── models/
        │   ├── user.model.js
        │   ├── board.model.js    # members[].role: admin | member | viewer
        │   ├── list.model.js
        │   ├── card.model.js     # checklist, comments, labels, priority, dueDate
        │   └── label.model.js
        ├── routes/
        │   ├── auth.routes.js
        │   ├── board.routes.js
        │   ├── list.routes.js
        │   ├── card.routes.js
        │   └── label.routes.js
        ├── middleware/
        │   ├── auth.middleware.js    # JWT verify + req.user
        │   └── error.middleware.js   # Global error + 404 handler
        └── utils/
            ├── helpers.js
            └── seeder.js             # Seed demo user, board, lists, cards
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+
- **MongoDB** — local install **or** use the built-in in-memory server (see below)

### 1. Clone & Install

```bash
git clone <repo-url>
cd dantodo

# Install everything in one command
npm run install:all
```

### 2. Configure Environment

```bash
# Copy the example env file
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
NODE_ENV=development
PORT=5001
MONGODB_URI=mongodb://localhost:27017/dantodo
JWT_SECRET=your_super_secret_key_change_in_production
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
```

### 3. Start MongoDB

**Option A — Local MongoDB (recommended, data persists)**

```bash
# Install via Homebrew (macOS)
brew tap mongodb/brew
brew install mongodb-community

# Start as a background service (auto-starts on reboot)
brew services start mongodb-community

# Verify
mongosh --eval "db.adminCommand('ping')"
```

**Option B — No-install in-memory server (quick demo)**

Instead of `npm run dev`, run:
```bash
cd server && node src/dev-server.js
```
This uses `mongodb-memory-server` — no MongoDB installation required. Data is lost on restart but includes pre-seeded demo data automatically.

### 4. Seed Demo Data

```bash
cd server && npm run seed
```

Creates:
```
📧  demo@dantodo.com
🔑  password123
```

### 5. Run in Development

```bash
# From the project root — starts both server and client
npm run dev
```

| Service | URL |
|---|---|
| API | http://localhost:5001 |
| App | http://localhost:5173 |
| Health check | http://localhost:5001/api/health |

---

## 📜 Available Scripts

### Root
| Command | Description |
|---|---|
| `npm run dev` | Start client + server concurrently |
| `npm run server` | Start server only (nodemon) |
| `npm run client` | Start client only (Vite) |
| `npm run install:all` | Install dependencies for root, server, and client |

### Server (`cd server`)
| Command | Description |
|---|---|
| `npm run dev` | nodemon — watch + restart on change |
| `npm start` | Production start (`node src/index.js`) |
| `npm run seed` | Seed demo data into MongoDB |
| `node src/dev-server.js` | Start with in-memory MongoDB (no install needed) |

### Client (`cd client`)
| Command | Description |
|---|---|
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |

---

## 📡 API Reference

All endpoints require `Authorization: Bearer <token>` except `/api/auth/register` and `/api/auth/login`.

### Auth
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login — returns JWT |
| `GET` | `/api/auth/me` | Get current user |
| `PATCH` | `/api/auth/me` | Update profile (name, color) |

### Boards
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/boards` | List all boards for current user |
| `POST` | `/api/boards` | Create a new board |
| `GET` | `/api/boards/:id` | Get board with populated lists & cards |
| `PATCH` | `/api/boards/:id` | Update board (title, description, background) |
| `PATCH` | `/api/boards/:id/star` | Toggle starred status |
| `DELETE` | `/api/boards/:id` | Delete board + all lists + all cards (cascade) |

### Lists
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/lists` | Create a new list on a board |
| `PATCH` | `/api/lists/reorder` | Reorder lists (drag & drop) |
| `PATCH` | `/api/lists/:id` | Update list title |
| `DELETE` | `/api/lists/:id` | Delete list + its cards |

### Cards
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/cards` | Create a card in a list |
| `GET` | `/api/cards/:id` | Get single card (fully populated) |
| `PATCH` | `/api/cards/:id` | Update card fields |
| `PATCH` | `/api/cards/move` | Move card between lists (drag & drop) |
| `DELETE` | `/api/cards/:id` | Delete card |
| `POST` | `/api/cards/:id/comments` | Add a comment |
| `POST` | `/api/cards/:id/checklist` | Add a checklist item |
| `PATCH` | `/api/cards/:id/checklist/:itemId` | Toggle checklist item completion |

### Labels
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/labels/board/:boardId` | Get all labels for a board |
| `POST` | `/api/labels` | Create a label |
| `DELETE` | `/api/labels/:id` | Delete a label |

---

## 🗃️ Database — Direct Access (mongosh)

```bash
# Connect to the dantodo database
mongosh dantodo
```

**Useful queries:**

```js
// List all boards with member roles
db.boards.find({}, { title: 1, members: 1 }).pretty()

// Change a member's role on a board
db.boards.updateOne(
  { "members.user": ObjectId("USER_ID") },
  { $set: { "members.$.role": "admin" } }   // "admin" | "member" | "viewer"
)

// Find all cards with urgent priority
db.cards.find({ priority: "urgent" }, { title: 1, priority: 1 })

// Find overdue cards
db.cards.find({ dueDate: { $lt: new Date() } }, { title: 1, dueDate: 1 })

// List all users
db.users.find({}, { name: 1, email: 1, color: 1 })
```

---

## 🎨 Design System

- **Dark theme** — `#0f1117` primary background
- **Brand color** — Indigo `#6366f1`
- **Typography** — Inter (Google Fonts), `-webkit-font-smoothing: antialiased`
- **Glassmorphism** — `backdrop-filter: blur` on board header
- **Micro-animations** — hover lifts, drag rotation, smooth transitions on all interactive elements
- **CSS custom properties** — full design token system in `index.css` (colors, shadows, radii, transitions)
- **Scrolling** — Native trackpad horizontal swipe + mouse wheel `Shift` modifier to scroll the Kanban board

---

## 🔐 Security Notes

- Passwords hashed with `bcrypt` (12 salt rounds)
- JWT tokens expire after 30 days (configurable via `JWT_EXPIRE`)
- `helmet` sets secure HTTP headers
- `cors` restricts allowed origins to `CLIENT_URL`
- All board routes verify board ownership or membership before allowing mutations

---

## 📝 License

MIT
