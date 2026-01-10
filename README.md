# 🎯 Dantodo — Task & Project Management

A premium full-stack **MERN** project management app inspired by Trello. Features drag-and-drop Kanban boards, real-time card management, and a beautiful dark UI.

![Dantodo](./dantodo-preview.png)

## ✨ Features

- **Kanban Boards** — Create unlimited boards with custom colors
- **Drag & Drop** — Reorder lists and cards with smooth animations (`@hello-pangea/dnd`)
- **Card Detail Modal** — Inline editing, descriptions, checklists, comments, labels, due dates, priority, cover colors
- **Auth** — JWT-based authentication with persistent sessions via Zustand + localStorage
- **Starred Boards** — Star/unstar boards for quick access
- **Priority System** — Low / Medium / High / Urgent with color-coded badges
- **Due Dates** — Overdue detection with visual warnings
- **Settings** — Update profile name and avatar color

## 🛠️ Tech Stack

### Backend
| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Validation | express-validator |
| Security | helmet, cors |
| Logger | morgan |

### Frontend
| Layer | Technology |
|---|---|
| Build | Vite + React 18 + TypeScript |
| Routing | React Router v6 |
| State | Zustand (with persistence) |
| DnD | @hello-pangea/dnd |
| HTTP | Axios (with interceptors) |
| Dates | date-fns |
| Icons | Lucide React |
| Toasts | react-hot-toast |
| Fonts | Inter (Google Fonts) |

## 📁 Project Structure

```
dantodo/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── api/                # Axios service modules
│   │   │   ├── axios.ts        # Axios instance + interceptors
│   │   │   ├── auth.api.ts
│   │   │   ├── board.api.ts
│   │   │   ├── list.api.ts
│   │   │   └── card.api.ts
│   │   ├── components/
│   │   │   ├── board/          # Board-specific components
│   │   │   │   ├── ListColumn.tsx
│   │   │   │   └── AddListColumn.tsx
│   │   │   ├── card/
│   │   │   │   ├── CardItem.tsx
│   │   │   │   └── CardModal.tsx
│   │   │   ├── layout/
│   │   │   │   ├── AppLayout.tsx
│   │   │   │   └── Sidebar.tsx
│   │   │   ├── ui/
│   │   │   │   ├── Avatar.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   └── Dropdown.tsx
│   │   │   └── common/
│   │   │       └── ProtectedRoute.tsx
│   │   ├── hooks/              # Custom hooks
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── HomePage.tsx
│   │   │   ├── BoardPage.tsx   # DnD board view
│   │   │   └── SettingsPage.tsx
│   │   ├── store/              # Zustand stores
│   │   │   ├── auth.store.ts
│   │   │   ├── boards.store.ts
│   │   │   └── board.store.ts
│   │   ├── types/
│   │   │   └── index.ts        # All TypeScript types
│   │   └── utils/
│   └── index.html
│
└── server/                     # Express + MongoDB API
    └── src/
        ├── index.js            # App entry point
        ├── controllers/
        │   ├── auth.controller.js
        │   ├── board.controller.js
        │   ├── list.controller.js
        │   ├── card.controller.js
        │   └── label.controller.js
        ├── models/
        │   ├── user.model.js
        │   ├── board.model.js
        │   ├── list.model.js
        │   ├── card.model.js
        │   └── label.model.js
        ├── routes/
        │   ├── auth.routes.js
        │   ├── board.routes.js
        │   ├── list.routes.js
        │   ├── card.routes.js
        │   └── label.routes.js
        ├── middleware/
        │   ├── auth.middleware.js
        │   └── error.middleware.js
        └── utils/
            ├── helpers.js
            └── seeder.js
```

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or MongoDB Atlas)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd dantodo

# Install root dependencies (concurrently)
npm install

# Install server dependencies
cd server && npm install && cd ..

# Install client dependencies
cd client && npm install && cd ..
```

### Configuration

```bash
# Server env
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secret

# Client env (already set for local)
# client/.env is pre-configured for localhost
```

### Running

```bash
# Development (runs both client and server)
npm run dev

# Or separately:
npm run server   # API on http://localhost:5000
npm run client   # UI  on http://localhost:5173
```

### Seed Demo Data

```bash
cd server && npm run seed
# Creates demo account: demo@dantodo.com / password123
```

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/boards` | Get all boards |
| POST | `/api/boards` | Create board |
| GET | `/api/boards/:id` | Get board with lists |
| PATCH | `/api/boards/:id` | Update board |
| DELETE | `/api/boards/:id` | Delete board (cascade) |
| POST | `/api/lists` | Create list |
| PATCH | `/api/lists/reorder` | Reorder lists (DnD) |
| PATCH | `/api/lists/:id` | Update list |
| DELETE | `/api/lists/:id` | Delete list + cards |
| POST | `/api/cards` | Create card |
| PATCH | `/api/cards/move` | Move card (DnD) |
| PATCH | `/api/cards/:id` | Update card |
| DELETE | `/api/cards/:id` | Delete card |
| POST | `/api/cards/:id/comments` | Add comment |
| POST | `/api/cards/:id/checklist` | Add checklist item |
| PATCH | `/api/cards/:id/checklist/:itemId` | Toggle checklist item |

## 🎨 Design System

- **Dark theme** with `#0f1117` primary background
- **Brand color**: Indigo `#6366f1`
- **Typography**: Inter (Google Fonts)
- **Glassmorphism effects** on board header
- **Smooth transitions** on all interactive elements
- **Custom scrollbar** styling throughout

## 📝 License

MIT
