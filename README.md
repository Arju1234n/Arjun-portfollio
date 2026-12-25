# Arjun Gond — 3D Full-Stack Developer Portfolio

A production-ready, immersive 3D personal portfolio monorepo for **Arjun Gond** (Software Engineering, Generative AI, AI Agents & Cloud Technologies).

![Next.js](https://img.shields.io/badge/Next.js-15%2F16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?logo=three.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-green?logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?logo=mongodb)
![Cloudinary](https://img.shields.io/badge/Cloudinary-Media-3448C5?logo=cloudinary)

## 🌐 Live Project URLs

| Service | Live URL | Platform | Description |
|---------|----------|----------|-------------|
| **Portfolio Frontend** | https://arjun-portfollio-frontend-virid.vercel.app/ | Vercel | Interactive 3D portfolio website |
| **Admin CMS** | https://arjun-portfollio.vercel.app/ | Vercel | Protected dashboard for portfolio & media management |
| **Backend API** | https://arjun-portfollio.onrender.com/api/v1 | Render | Express + TypeScript REST API |
| **API Health** | https://arjun-portfollio.onrender.com/health | Render | Live database & service health endpoint |
| **API Docs (Swagger)** | https://arjun-portfollio.onrender.com/api/docs | Render | Interactive OpenAPI documentation |
| **Resume PDF Stream** | https://arjun-portfollio.onrender.com/api/v1/resume/file | Render | Always serves the active uploaded resume PDF |

## 📋 Overview

Three independent applications inside one npm workspace monorepo (`https://github.com/Arju1234n/Arjun-portfollio`):

- **Frontend (`frontend/`)**: Next.js 15 + React Three Fiber 3D portfolio featuring interactive WebGL scenes (Hero Reactor, Holographic Projects Stage, 3D Skill Constellation), Lenis smooth scroll, and reduced-motion fallbacks.
- **Backend (`backend/`)**: Express.js + TypeScript REST API (`/api/v1`) powered by MongoDB Atlas/Mongoose, JWT access/refresh token rotation, Zod validation, idempotent Cloudinary media management, and Swagger docs.
- **Admin (`admin/`)**: Next.js 16 protected CMS dashboard for managing Projects, Profile, Skills, Experience, Education, Certifications, Resume PDFs, Messages, and Site Settings.

## ✨ Features

### Frontend
- 3D WebGL Hero Reactor, Holographic Projects Stage, and Depth-Projected 3D Skills Constellation
- Dynamic content fed directly from the production Render API & MongoDB Atlas
- Full project directory, case-study detail pages, and interactive contact portal
- Keyboard Command Palette (`Cmd+K` / `Ctrl+K`) and responsive desktop-to-mobile HUD layout
- Live Resume Preview & one-click Download Resume pointing to the latest active PDF

### Backend & Cloudinary Media Management
- JWT authentication with refresh token rotation (`RefreshToken` store + cross-origin cookie/token support)
- **Idempotent Cloudinary uploads** organized under `portfolio/projects/`, `portfolio/resume/`, and `portfolio/profile/`
  - Stores `secure_url` and `public_id` in MongoDB (`Project`, `Resume`, `Profile`)
  - Edits to project text/settings never re-upload unchanged images or resumes
  - Image replacement uploads first, persists to MongoDB, then cleans up old assets (with rollback on DB/batch errors)
  - Canonical resume PDF uploads overwrite `portfolio/resume/arjun-gond-resume.pdf` (`overwrite: true`, `invalidate: true`)
  - Public `GET /api/v1/resume/file` endpoint reliably streams the latest active PDF with signed fallback support
- Helmet security headers, strict CORS allowlists, rate limiting, and Zod validation

### Admin Panel
- Protected dashboard for Projects, Profile & Avatar, Skills, Experience, Education, Resume & Credentials, Messages, and Settings
- Live image previews, upload progress bars, file type/size validation, and duplicate-submit protection
- Drag-and-drop project/skill/experience reordering, publish/draft controls, and featured toggles

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | Next.js 15, React 19, TypeScript, Tailwind CSS v4, Three.js / React Three Fiber |
| **Backend** | Node.js, Express.js, TypeScript, MongoDB Atlas, Mongoose, JWT, Zod, Multer, Cloudinary |
| **Admin** | Next.js 16, React 19, TanStack React Query, Axios, Zustand, dnd-kit |
| **Deployment** | Vercel (`https://arjun-portfollio-frontend-virid.vercel.app/`, `https://arjun-portfollio.vercel.app/`), Render (`https://arjun-portfollio.onrender.com/`) |

## 📂 Project Structure

```
Arjun-portfollio/
├── frontend/          # Next.js 15 3D portfolio website (Vercel)
├── backend/           # Express + TypeScript REST API (Render)
├── admin/             # Next.js 16 Admin CMS (Vercel)
├── package.json       # Root workspace scripts
└── README.md          # Project documentation
```

## 🚀 Setup & Production Configuration

### Prerequisites

- Node.js 20+
- MongoDB Atlas cluster
- Cloudinary account (for persistent project images, profile avatar, and resume PDF)

### Installation

```bash
git clone https://github.com/Arju1234n/Arjun-portfollio.git
cd Arjun-portfollio
npm install
```

### Environment Variables

**Backend** (`backend/.env` locally or Render Environment Variables):
```env
PORT=4000
NODE_ENV=production
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/arjunos?retryWrites=true&w=majority
JWT_ACCESS_SECRET=<random-32+-char-secret>
JWT_REFRESH_SECRET=<random-32+-char-secret>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
ADMIN_NAME=Arjun Gond
ADMIN_EMAIL=<your-admin-email>
ADMIN_PASSWORD=<strong-admin-password>
FRONTEND_URL=https://arjun-portfollio-frontend-virid.vercel.app
ADMIN_URL=https://arjun-portfollio.vercel.app
CORS_ORIGINS=https://arjun-portfollio-frontend-virid.vercel.app,https://arjun-portfollio.vercel.app
CLOUDINARY_CLOUD_NAME=<your-cloud-name>
CLOUDINARY_API_KEY=<your-api-key>
CLOUDINARY_API_SECRET=<your-api-secret>
```

**Frontend** (`frontend` Vercel Environment Variables):
```env
NEXT_PUBLIC_API_URL=https://arjun-portfollio.onrender.com
API_URL=https://arjun-portfollio.onrender.com
```

**Admin** (`admin` Vercel Environment Variables):
```env
NEXT_PUBLIC_API_URL=https://arjun-portfollio.onrender.com/api/v1
NEXT_PUBLIC_FRONTEND_URL=https://arjun-portfollio-frontend-virid.vercel.app
```

### Seed Initial Database Data
```bash
npm run seed -w backend
```

## 🔐 Admin Access

Sign in at https://arjun-portfollio.vercel.app/login using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in your backend environment variables (you can rotate your password anytime under **Admin → Profile**).

## 📚 Sub-Project Documentation

- [Backend Documentation](./backend/README.md)
- [Frontend Documentation](./frontend/README.md)
- [Admin Panel Documentation](./admin/README.md)

## 🔄 Data Flow

```
Admin CMS (https://arjun-portfollio.vercel.app)
        ↓  (Auth + Content / Media Uploads)
Backend API (https://arjun-portfollio.onrender.com/api/v1)
        ↓                        ↓
  MongoDB Atlas             Cloudinary CDN
        ↓                        ↓
Portfolio Frontend (https://arjun-portfollio-frontend-virid.vercel.app)
```

## 📦 Workspace Scripts

```bash
# Build & Verify
npm run build:all
npm run type-check -w backend && npm run build -w backend && npm test -w backend
npm run typecheck -w frontend && npm run lint -w frontend && npm run build -w frontend
npm run lint -w admin && npm run build -w admin
```

## 🚢 Deployment Notes

### Backend on Render (`backend/`)
- **Root Directory:** `backend`
- **Build Command:** `npm install --include=dev && npm run build`
- **Start Command:** `npm start`
- **Live Health Check:** `https://arjun-portfollio.onrender.com/health`

### Frontend & Admin on Vercel
- **Frontend Project:** Root Directory `frontend` → deployed at https://arjun-portfollio-frontend-virid.vercel.app/
- **Admin Project:** Root Directory `admin` → deployed at https://arjun-portfollio.vercel.app/

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 👤 Author

**Arjun Gond**
- Portfolio: https://arjun-portfollio-frontend-virid.vercel.app/
- GitHub: [@Arju1234n](https://github.com/Arju1234n)
- LinkedIn: [arjun-k-35990b21b](https://www.linkedin.com/in/arjun-k-35990b21b/)
- Email: kumararjun5230@gmail.com

---

⭐ **Star this repo** if you find it helpful!
