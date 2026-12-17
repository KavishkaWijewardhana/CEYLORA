# Ceylon Escape — Full-Stack Sri Lankan Tourism, Hotel Booking & Tour Guide Platform

**Ceylon Escape** is a full-stack MERN + Tailwind CSS tourism platform built to help local and international travelers discover Sri Lanka across all 9 provinces, explore 33+ curated destinations, reserve rooms at admin-verified hotels with atomic inventory protection, and hire licensed local tour guides.

---

## Technology Stack

- **Frontend:** React.js (Vite), JavaScript (ES6+), Tailwind CSS, React Router DOM, Axios, Lucide React, Framer Motion, React Hook Form, Recharts, React Hot Toast
- **Backend:** Node.js, Express.js, MongoDB & Mongoose, JWT Authentication (`jsonwebtoken`), `bcryptjs`, Multer, Cloudinary, Express Validator, Helmet, CORS, Cookie-parser, Express Rate Limit

---

## Project Architecture

```text
CEYLORA/
├── frontend/                  # React + Vite + Tailwind CSS client (code-split via React.lazy)
│   ├── public/
│   └── src/
│       ├── components/        # Reusable UI, cards, bookings, reviews & dashboard components
│       ├── context/           # AuthContext & NotificationContext
│       ├── hooks/             # useAuth hook
│       ├── layouts/           # Public, Tourist, Hotel, Guide & Admin layouts
│       ├── pages/             # Public, Auth, Tourist, Hotel, Guide & Admin portals
│       ├── routes/            # AppRoutes, ProtectedRoute, RoleBasedRoute
│       ├── services/          # Axios API modules
│       └── utils/             # Sri Lankan provinces, categories & formatters
├── backend/                   # Express + Mongoose REST API
│   ├── tests/                 # Automated integration & security tests (node --test)
│   └── src/
│       ├── config/            # MongoDB, Cloudinary & CORS configs
│       ├── controllers/       # MVC request handlers
│       ├── middleware/        # Auth, RBAC, rate limiting, Multer upload, validation, errors
│       ├── models/            # 13 Mongoose schemas
│       ├── routes/            # Express route definitions
│       ├── seeders/           # Realistic Sri Lankan tourism seed dataset
│       ├── services/          # Auth, atomic booking, review aggregation & notifications
│       ├── utils/             # ApiError, ApiResponse, asyncHandler, pagination, slugify
│       └── validators/        # Express-validator rules
└── docs/
    ├── API_DOCUMENTATION.md
    ├── DATABASE_SCHEMA.md
    ├── PROJECT_SETUP.md
    └── CeylonEscape.postman_collection.json
```

---

## Quick Start & Commands

### 1. Environment Configuration
```bash
# Backend
cd backend
cp .env.example .env
# Set MONGO_URI, JWT_SECRET, CLIENT_URL, and Cloudinary keys in backend/.env

# Frontend
cd ../frontend
cp .env.example .env
```

### 2. Install Dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 3. Seed Sri Lankan Sample Data
Ensure `MONGO_URI` in `backend/.env` points to your running MongoDB instance or MongoDB Atlas cluster, then run:
```bash
npm --prefix backend run seed
```

#### Seeded Sample Accounts (`Password123!` for all sample accounts)
- **Super Admin:** `admin@ceylonescape.lk`
- **Tourist:** `tourist1@ceylonescape.lk`
- **Hotel Owner:** `hotel1@ceylonescape.lk`
- **Tour Guide:** `guide1@ceylonescape.lk`

### 4. Run Development Servers
```bash
# Terminal 1 — Backend (http://localhost:5000)
npm --prefix backend run dev

# Terminal 2 — Frontend (http://localhost:5173)
npm --prefix frontend run dev
```

### 5. Run Tests & Production Build
```bash
# Backend integration & security tests
npm --prefix backend test

# Frontend production build
npm --prefix frontend run build
```

---

## Documentation
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Project Setup Guide](docs/PROJECT_SETUP.md)
- [Postman Collection](docs/CeylonEscape.postman_collection.json)
