# Streamify — Frontend

> A modern, responsive image management web app built with **React 19**, **Vite**, and **Tailwind CSS v4** — featuring secure authentication, drag-and-drop uploads, and real-time storage tracking.

[![React](https://img.shields.io/badge/React-v19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-v7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Zustand](https://img.shields.io/badge/Zustand-v5-FF6B35?style=flat-square)](https://zustand-demo.pmnd.rs)
[![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)](LICENSE)

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Pages & Components](#pages--components)
- [State Management](#state-management)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Screenshots](#screenshots)

---

## Overview

Streamify's frontend is a fully responsive single-page application that provides a polished image management experience. It communicates with the Streamify backend API using Axios with cookie-based JWT authentication, manages global state via Zustand, and gives users a clean dark-themed UI with real-time feedback on every action.

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 19.x | UI framework |
| Vite | 7.x | Build tool + dev server |
| Tailwind CSS | 4.x | Utility-first styling |
| Zustand | 5.x | Global state management |
| Axios | 1.x | HTTP client |
| React Router DOM | 7.x | Client-side routing |
| React Dropzone | 15.x | Drag-and-drop file input |
| React Hot Toast | 2.x | Toast notifications |
| Lucide React | 0.5x | Icon library |

---

## Features

### Authentication
- Secure register and login with form validation
- JWT access/refresh token flow — tokens stored in `httpOnly` cookies
- Auto session restore on page reload
- Protected routes — unauthenticated users redirected to `/login`
- Logout clears all tokens and session state

### Image Management
- Upload single or multiple images (drag & drop or click to browse)
- Supported formats: **JPG, PNG, GIF, WebP, SVG**
- Per-file 5MB limit enforced on both client and server
- Up to 10 files per upload batch
- Two-stage upload progress: server upload (real %) → Cloudinary processing (indeterminate)
- Search files by name (client-side, instant)
- Select all / deselect all
- Bulk delete with professional confirmation modal

### Image Details
- Click any image to open a detail modal showing:
  - File name, extension badge, MIME type
  - File size (auto-formatted: B / KB / MB)
  - Upload date and time
  - Full-size preview link

### Storage Tracking
- Live storage bar in the navbar showing used / total (5MB)
- Percentage indicator turns red when usage exceeds 80%
- Storage updates **instantly** after every upload or delete — no page refresh needed
- Storage recalculated from DB on Dashboard mount to prevent drift

### UX & Polish
- Fully responsive — works on mobile, tablet, and desktop
- Dark theme throughout
- Per-file loading overlay with spinner during delete
- Professional confirmation dialog before any delete action
- Skeleton loading grid while files are fetching
- Empty state with call-to-action

### Profile
- Update username
- Upload / change avatar (image only, 5MB limit)
- Change password (invalidates all other sessions)
- Delete account with double confirmation (typed "DELETE" required)

---

## Project Structure

```
frontend/
├── public/
│   └── _redirects              # SPA fallback for Netlify
│
├── src/
│   ├── api/
│   │   └── axios.js            # Axios instance (baseURL, withCredentials)
│   │
│   ├── components/
│   │   ├── ConfirmModal.jsx    # Professional delete confirmation dialog
│   │   ├── FileCard.jsx        # Image card with detail modal + delete overlay
│   │   ├── Navbar.jsx          # Top nav with live storage bar + user menu
│   │   ├── ProtectedRoute.jsx  # Auth guard wrapper component
│   │   └── UploadModal.jsx     # Drag-and-drop upload modal with progress
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx       # Main image grid with search, select, paginate
│   │   ├── Login.jsx           # Login form
│   │   ├── Profile.jsx         # Profile settings (avatar, username, password)
│   │   └── Register.jsx        # Registration form
│   │
│   ├── store/
│   │   └── authStore.js        # Zustand store (user, loading, auth actions)
│   │
│   ├── App.jsx                 # Router setup + session restore on mount
│   ├── main.jsx                # React DOM entry point
│   └── index.css               # Tailwind CSS v4 import
│
├── vercel.json                 # Vercel SPA rewrite config
├── vite.config.js              # Vite + Tailwind plugin + dev proxy
├── .env                        # Local environment variables
├── .gitignore
└── package.json
```

---

## Pages & Components

### Pages

| Page | Route | Auth Required | Description |
|------|-------|---------------|-------------|
| Login | `/login` | No | Email + password login |
| Register | `/register` | No | Create new account |
| Dashboard | `/dashboard` | Yes | Image gallery, upload, delete |
| Profile | `/profile` | Yes | Account settings |

### Key Components

#### `ProtectedRoute`
Wraps routes that require authentication. Shows a spinner while the initial session check is in progress, then redirects unauthenticated users to `/login`.

#### `Navbar`
Sticky top navigation with the Streamify logo, a reactive `StorageBar` component that re-renders whenever `storageUsed` changes in the Zustand store, the user avatar, and logout.

#### `FileCard`
Displays an image thumbnail with:
- Extension badge (top-right)
- Checkbox for bulk selection (top-left)
- Hover overlay with View and Delete buttons
- A spinning "Deleting…" overlay while the API call is in flight
- Click opens `FileDetailModal` with full file metadata

#### `UploadModal`
Full-screen modal with:
- React Dropzone drag-and-drop zone
- File list with individual remove buttons
- Two-stage honest progress: real percentage bar (browser → server) then indeterminate pulse (server → Cloudinary)
- Storage updated instantly from the API response on success

#### `ConfirmModal`
Reusable confirmation dialog with red accent bar, warning icon, contextual message (single vs bulk), Cancel and Delete buttons.

---

## State Management

Global state is managed by a single **Zustand** store (`authStore`):

```js
{
  user:            Object | null,   // full user object including storageUsed
  loading:         Boolean,         // true only during initial session check
  isAuthenticated: Boolean,

  setUser(user),          // called after login/register
  fetchMe(),              // re-fetches /auth/me (used on mount + after profile update)
  updateStorage(used, limit), // instant storage bar update from API response
  logout(),               // clears cookies + resets store
}
```

The `StorageBar` in `Navbar` subscribes to `state.user` directly, so it re-renders automatically whenever `updateStorage()` is called — no prop drilling required.

---

## Environment Variables

Create a `.env` file in the frontend root:

```env
# Development — points to local backend
# The Vite proxy in vite.config.js handles /api → localhost:5000
# so you can leave this unset for local dev

# Production — set to your deployed Railway backend URL
VITE_API_URL=https://your-backend.up.railway.app
```

> In development, leave `VITE_API_URL` unset. Vite's proxy handles `/api` requests automatically.

---

## Getting Started

### Prerequisites
- Node.js 18+
- Streamify backend running on `http://localhost:5000`

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/streamify-frontend.git
cd streamify-frontend

# 2. Install dependencies
npm install

# 3. Create environment file (optional for local dev)
echo "# Leave empty for local dev" > .env

# 4. Start development server
npm run dev
# → App runs at http://localhost:5173

# 5. Build for production
npm run build

# 6. Preview production build locally
npm run preview
```

### Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `vite` | Development server with HMR |
| `build` | `vite build` | Production build to `/dist` |
| `preview` | `vite preview` | Preview production build |
| `lint` | `eslint .` | Lint source files |

---

## Deployment

### Deploy to Vercel

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "initial"
git remote add origin https://github.com/yourusername/streamify-frontend.git
git push -u origin main
```

2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Framework: **Vite** (auto-detected)
4. Add environment variable:
   ```
   VITE_API_URL = https://your-backend.up.railway.app
   ```
5. Click **Deploy**

> `vercel.json` in the root handles SPA routing — direct URL access and page refreshes will always serve `index.html` correctly.

---

## Screenshots

### Dashboard
Clean image grid with search, bulk selection, and storage indicator in the navbar.

### Upload Modal
Drag-and-drop interface with real-time upload progress across two stages.

### Image Detail
Click any image to view full metadata — name, extension, size, type, and upload date.

### Confirm Delete
Professional confirmation dialog with clear destructive action warning.

### Profile Settings
Manage avatar, username, password, and account deletion in one place.

---

## Author

**Zohaib** — [GitHub](https://github.com/Iamzohaibali) · [LinkedIn](https://www.linkedin.com/in/zohaib-ahmad-ali-dev/)

---

> Part of the **Streamify** full-stack MERN project — [View Backend →](https://github.com/Iamzohaibali/streamify-backend)