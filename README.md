# Rent My Stuff – Item Rental & Sharing Platform

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) peer-to-peer item rental marketplace where registered users can list unused items for rent, search and filter items by category/location/price, calculate estimated rental charges, and manage complete rental request lifecycles with booking conflict prevention.

## Tech Stack

- **Frontend:** React.js (Vite), JavaScript, Bootstrap 5, React Router DOM, React Hooks, Axios, React Icons, React Toastify, `date-fns`
- **Backend:** Node.js, Express.js, REST API, `express-validator`, Multer, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Database:** MongoDB & Mongoose

## Project Structure

```text
├── client/                  # React frontend (Vite + Bootstrap 5)
│   ├── src/
│   │   ├── assets/          # Custom styles
│   │   ├── components/      # Reusable UI & route guard components
│   │   ├── context/         # AuthContext
│   │   ├── hooks/           # useAuth, useDebounce
│   │   ├── layouts/         # MainLayout, DashboardLayout
│   │   ├── pages/           # Public, User Dashboard, Admin, and Error pages
│   │   ├── services/        # Axios API client & endpoint services
│   │   └── utils/           # Constants, formatters, date calculations
│   └── .env.example
├── server/                  # Express backend & Mongoose models
│   ├── config/              # env, MongoDB connection, Multer image config
│   ├── controllers/         # Auth, User, Item, Rental, Admin, Contact, Health
│   ├── middleware/          # JWT auth, role authorization, validation, errors
│   ├── models/              # User, Item, RentalRequest, Contact schemas
│   ├── routes/              # REST API routes
│   ├── services/            # Rental workflow & conflict prevention logic
│   ├── tests/               # Integration tests (node --test + supertest)
│   ├── uploads/             # Uploaded images & local sample category SVGs
│   ├── utils/               # ApiError, asyncHandler, dateUtils, seedData
│   ├── app.js
│   ├── server.js
│   ├── seed.js
│   └── .env.example
└── README.md
```

## Setup & Installation

### 1. Prerequisites
- **Node.js** v18+ (tested on Node v24.11.0)
- **MongoDB** (Local MongoDB Community Server on `mongodb://127.0.0.1:27017/rent_my_stuff_platform` or a MongoDB Atlas connection string)
  > Note: For local development/testing when a local `mongod` service is not installed, `USE_MEMORY_DB_FALLBACK=true` in `server/.env` allows the backend to automatically spin up an ephemeral in-memory MongoDB instance and seed sample records. Set `USE_MEMORY_DB_FALLBACK=false` and configure `MONGO_URI` in `server/.env` for persistent storage.

### 2. Environment Configuration

Copy the example environment files and configure your values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

`server/.env` variables:
- `PORT=5000`
- `NODE_ENV=development`
- `MONGO_URI=mongodb://127.0.0.1:27017/rent_my_stuff_platform`
- `JWT_SECRET=your_secret_key`
- `JWT_EXPIRE=7d`
- `CLIENT_URL=http://localhost:5173`
- `MAX_FILE_SIZE_MB=5`
- `USE_MEMORY_DB_FALLBACK=false` (set `true` only for ephemeral dev without local `mongod`)
- `ADMIN_EMAIL=admin@rentmystuff.local`
- `ADMIN_PASSWORD=ChangeMeAdmin123!`

### 3. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 4. Seed Sample Data (Optional)

Inserts 3 sample users, 1 admin account, 20 items across all 9 categories, and sample rental requests without duplicating data on repeated runs:

```bash
cd server
npm run seed
# To reset and re-seed from scratch:
node seed.js --force
```

#### Development-Only Test Accounts (Created by `seed.js`)
- **Member 1:** `aarav@rentmystuff.local` / `Password@123`
- **Member 2:** `priya@rentmystuff.local` / `Password@123`
- **Member 3:** `rohan@rentmystuff.local` / `Password@123`
- **Admin:** Configured via `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`

### 5. Run the Application

Start Backend (`http://localhost:5000`):
```bash
cd server
npm run dev
```

Start Frontend (`http://localhost:5173`):
```bash
cd client
npm run dev
```

## Running Automated Backend Tests

```bash
cd server
npm test
```

The integration test suite (`server/tests/api.test.js`) covers health checks, user registration/login, duplicate email prevention, JWT protection, profile updates, multi-image Multer upload & file type rejection, backend search/filtering/sorting, contact privacy gating, rental cost calculation, booking conflict prevention, rental lifecycle (`Pending` → `Accepted` → `Rented` → `Completed`), cancellation/rejection, admin moderation, and contact form submission.
