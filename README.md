# QuickDine — Multi-Restaurant Booking Platform

QuickDine is a full-stack MERN (MongoDB, Express, React, Node.js) web application for discovering restaurants and booking tables online. It supports three roles — **customer**, **restaurant owner**, and **admin** — with role-based dashboards and workflows.

## Features

- **Restaurant discovery**: Browse approved restaurants with search and filters by name, city, and cuisine.
- **Restaurant details**: View description, address, menu, time slots, ratings, and reviews.
- **Real-time availability**: Check available tables for a selected date and time slot before booking.
- **Table booking**: Customers can book tables (with guest count and notes) and track/cancel their bookings.
- **Reviews & ratings**: Customers can leave a rating and review for a restaurant.
- **Owner dashboard**: Owners can add/manage their restaurants, view incoming bookings, and confirm or reject them.
- **Admin dashboard**: Admins can review platform stats and approve restaurants before they go live.
- **Authentication**: JWT-based sign up / login with role-based access control.

## Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React 18, Vite, React Router, Axios |
| Backend    | Node.js, Express |
| Database   | MongoDB (Mongoose) |
| Auth       | JSON Web Tokens (JWT), bcryptjs |
| Deployment | Vercel (frontend) + Render (backend) + MongoDB Atlas (database) |

## Repository Structure

```
.
├── backend/                 # Express API server
│   ├── config/              # Database connection
│   ├── controllers/         # Route handlers (auth, restaurants, bookings, admin)
│   ├── middleware/          # Auth & error-handling middleware
│   ├── models/              # Mongoose models (User, Restaurant, Booking, Review)
│   ├── routes/              # API route definitions
│   ├── .env.example         # Backend environment variable template
│   ├── package.json
│   ├── seed.js              # Seeds the initial admin account
│   └── server.js            # App entry point
├── frontend/                # React (Vite) client
│   ├── src/
│   │   ├── components/      # Reusable UI components (Navbar, RestaurantCard, etc.)
│   │   ├── context/         # Auth context
│   │   ├── pages/           # App pages (Home, Details, Login, Dashboards, etc.)
│   │   ├── api.js           # Axios instance & API helper
│   │   ├── App.jsx          # Routes
│   │   └── main.jsx         # Entry point
│   ├── .env.example         # Frontend environment variable template
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- A MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone the repository

```bash
git clone https://github.com/farhanmugdho/Multi-Restuarant-Booking-Platform.git
cd Multi-Restuarant-Booking-Platform
```

### 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` with your values:

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/quickdine
JWT_SECRET=change_this_to_a_long_random_string
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@quickdine.com
ADMIN_PASSWORD=admin123
```

Seed the admin account and start the server:

```bash
npm run seed      # creates the admin account (run once)
npm run dev       # starts the API at http://localhost:5000
```

### 3. Set up the frontend

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env   # optional for local dev (defaults to /api proxy)
npm run dev            # starts the app at http://localhost:5173
```

> For local development, the frontend can proxy `/api` to the backend. For production, set `VITE_API_URL` to your deployed API URL (e.g. `https://your-api.onrender.com/api`).

## Usage (End-to-End Flow)

1. **Register as an owner** → open the Owner dashboard → add a restaurant.
2. **Log in as admin** (using the credentials from `.env`) → approve the restaurant.
3. **Register as a customer** → browse restaurants → open a restaurant → pick a date, time, and guest count → book a table.
4. **Log back in as the owner** → go to Bookings → confirm or reject the booking.
5. **As a customer**, view your bookings under "My Bookings" and leave a review for the restaurant.

## API Overview

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/restaurants` | Public | List restaurants (`?q=&city=&cuisine=`) |
| GET | `/api/restaurants/filters` | Public | Get available city/cuisine filter options |
| GET | `/api/restaurants/:id` | Public | Get restaurant details |
| GET | `/api/restaurants/:id/availability?date=` | Public | Check slot availability for a date |
| GET | `/api/restaurants/mine` | Owner | List the owner's restaurants |
| POST | `/api/restaurants` | Owner | Create a restaurant |
| PUT | `/api/restaurants/:id` | Owner | Update a restaurant |
| DELETE | `/api/restaurants/:id` | Owner | Delete a restaurant |
| POST | `/api/restaurants/:id/reviews` | Customer | Add a review |
| POST | `/api/bookings` | Customer | Create a booking |
| GET | `/api/bookings/my` | Customer | List my bookings |
| GET | `/api/bookings/owner` | Owner | List bookings for my restaurants |
| PATCH | `/api/bookings/:id/status` | Customer/Owner | Cancel (customer) or confirm/reject (owner) |
| GET | `/api/admin/stats` | Admin | Platform statistics |
| PATCH | `/api/admin/restaurants/:id/approve` | Admin | Approve a restaurant |

## Data Models (Summary)

- **User**: `name`, `email`, `password` (hashed), `role` (`customer` | `owner` | `admin`)
- **Restaurant**: owner, name, description, cuisine, city, address, phone, image, timeSlots, totalTables, seatsPerTable, menu, `isApproved`, rating, numReviews
- **Booking**: user, restaurant, date (`YYYY-MM-DD`), timeSlot, guests, tablesUsed, note, status (`pending` | `confirmed` | `cancelled` | `rejected`)
- **Review**: user, restaurant, rating (1–5), comment (one review per user per restaurant)

## Deployment

### Database (MongoDB Atlas)
1. Create a cluster and a database user.
2. Whitelist your deployment IPs (or `0.0.0.0/0` for testing).
3. Copy the connection string into `MONGO_URI`.

### Backend (Render)
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `PORT` (optional)

### Frontend (Vercel)
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://<your-api>.onrender.com/api`

Add a `vercel.json` in `frontend/` to support client-side routing on refresh:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

## Scripts

**Backend** (`backend/`)
- `npm run dev` — start with nodemon (development)
- `npm start` — start with node (production)
- `npm run seed` — create the admin user from `.env`

**Frontend** (`frontend/`)
- `npm run dev` — start Vite dev server
- `npm run build` — production build
- `npm run preview` — preview production build

## Notes & Limitations

- This is a demo/learning project; harden security (rate limiting, input validation, HTTPS-only cookies, etc.) before real production use.
- Image uploads are handled as URLs (no file storage service integrated).
- Time slots and table counts are configured per restaurant; availability is computed from existing non-cancelled/rejected bookings.

## License

No license file is included in this repository. Add a license if you plan to distribute or open-source the project.
