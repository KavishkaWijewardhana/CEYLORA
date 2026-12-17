# Ceylon Escape — Project Setup & Environment Guide

## Prerequisites

- **Node.js:** v20+ (tested on v22.17.0)
- **npm:** v10+
- **MongoDB:** MongoDB Atlas cluster or local MongoDB Community Server (replica set recommended for multi-document transactions in Phase 5)
- **Cloudinary Account:** Required from Phase 4 onward for image uploads

---

## 1. Backend Setup (`/backend`)

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### Environment Variables (`backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Runtime mode | `development` |
| `MONGO_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/ceylon_escape` |
| `CLIENT_URL` | Frontend origin for CORS | `http://localhost:5173` |
| `JWT_SECRET` | Secret key for signing JWTs | `replace_with_strong_random_secret` |
| `JWT_EXPIRE` | JWT expiration window | `7d` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `your_api_key` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_api_secret` |

---

## 2. Frontend Setup (`/frontend`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Environment Variables (`frontend/.env`)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend REST API base URL | `http://localhost:5000/api` |

---

## 3. Verifying Phase 1

1. Start MongoDB (or configure `MONGO_URI` in `backend/.env`).
2. Start backend (`npm run dev` inside `backend/`) -> verify `GET http://localhost:5000/api/health`.
3. Start frontend (`npm run dev` inside `frontend/`) -> open `http://localhost:5173` to view the Phase 1 Workspace Status & API connectivity check.
