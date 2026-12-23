
# TableVexa — Multi-Restaurant Booking Platform

Introducing TableVexa, a full-stack MERN web application that allows customers to discover restaurants, check table availability, and make online reservations.

The platform supports three user roles: **Customer, Restaurant Owner, and Admin**, each with dedicated dashboards and role-based functionalities.

## Features

### Customer
- Browse and search restaurants.
- Filter restaurants by city and cuisine.
- View restaurant details, menus, ratings, and reviews.
- Check table availability and book tables.
- Track and cancel reservations.
- Submit ratings and reviews.

### Restaurant Owner
- Add, update, and manage restaurants.
- Configure menus, time slots, and seating capacity.
- View incoming reservations.
- Confirm or reject bookings.

### Admin
- Monitor platform statistics.
- Review and approve restaurant listings.
- Access the administrative dashboard.

## Tech Stack

| Technology | Purpose |
|------------|---------|
| React.js | Frontend development |
| Vite | Frontend build tool |
| React Router | Client-side routing |
| Axios | API communication |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | Database management |
| JWT | Authentication and authorization |
| bcryptjs | Password hashing |

## System Architecture

```mermaid
flowchart LR
    A[User] --> B[React Frontend]
    B <-->|REST API| C[Node.js + Express]
    C <-->|Mongoose| D[(MongoDB Atlas)]
```

## Project Structure

```text
tablevexa/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
│
├── frontend/
│   ├── api/                 # Vercel serverless API (MongoDB, served at /api)
│   │   ├── index.js         # Express app exported as the Vercel Function
│   │   ├── seed.js          # Protected one-time admin setup endpoint
│   │   └── _lib/            # Shared models, controllers, routes, middleware
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json
│   ├── vite.config.js
│   └── index.html
│
└── README.md
```

## Getting Started

Follow the steps below to run TableVexa on your local machine.

### 1. Prerequisites

Make sure the following tools are installed:

- [Node.js](https://nodejs.org/)
- npm
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/)
- [MongoDB Atlas](https://cloud.mongodb.com/) account

### 2. Clone the Repository

```bash
git clone https://github.com/farhanmugdho/Multi-Restuarant-Booking-Platform.git tablevexa
cd tablevexa
code .
```

### 3. Install Backend Dependencies

Open a terminal in VS Code:

```bash
cd backend
npm install
```

### 4. Set Up MongoDB Atlas

1. Create a free MongoDB Atlas account.
2. Create a new project named `TableVexa`.
3. Create a Free M0 cluster.
4. Create a database user with a username and password.
5. Add your current IP address under Network Access.
6. Click Connect and select Drivers and Client Libraries.
7. Select JavaScript and Node.js Driver.
8. Copy the MongoDB connection string.

### 5. Configure Backend Environment Variables

Create a `.env` file inside the backend directory.

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
code .env
```

For Linux or macOS:

```bash
cp .env.example .env
```

Add the following configuration:

```env
PORT=5000
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_JWT_SECRET
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@quickdine.com
ADMIN_PASSWORD=YOUR_ADMIN_PASSWORD
DEFAULT_COMMISSION=10
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
MAIL_FROM=TableVexa <no-reply@tablevexa.local>
```

Replace the placeholders with your actual credentials.

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`.

### 6. Initialize the Admin Account

Run the seed command once to create the initial administrator account.

```bash
npm run seed
```

Review `seed.js` before running it against an existing database.

### 7. Start the Backend Server

```bash
npm start
```

Expected output:

```text
MongoDB connected
Server running on port 5000
```

Backend URL:

http://localhost:5000

Test the REST API:

http://localhost:5000/api/restaurants

Keep the backend terminal running.

### 8. Install Frontend Dependencies

Open a new terminal from the project root.

```bash
cd frontend
npm install
```

### 9. Configure Frontend Environment Variables

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
code .env
```

For Linux or macOS:

```bash
cp .env.example .env
```

Add the following line to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Save the file.

### 10. Start the Frontend

```bash
npm run dev
```

Expected output:

```text
VITE ready

Local: http://localhost:5173/
```

### 11. Open the Application

Visit the following URL in your browser:

**http://localhost:5173/**

Both frontend and backend servers must remain running.

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| REST API | http://localhost:5000/api |
| Database | MongoDB Atlas |

## Deploy to Vercel (frontend + API in one project)

The deployed app uses the `frontend/` directory as the Vercel project root. The
Express/MongoDB backend also lives there, under `frontend/api/`, so the API is
available on the **same domain at `/api`** — no separate server is required.

1. In Vercel, open the project settings and confirm the **Root Directory is
   `frontend`**.
2. Add these **Environment Variables** to the Vercel project:

   | Variable | Value |
   |----------|-------|
   | `MONGO_URI` | MongoDB Atlas connection string |
   | `JWT_SECRET` | Long random string |
   | `CLIENT_URL` | `https://multi-restaurant-booking-platform-rho.vercel.app` |
   | `ADMIN_EMAIL` | Admin login email |
   | `ADMIN_PASSWORD` | Admin login password |
   | `SETUP_SECRET` | Random secret used once to create the admin |
   | `VITE_API_URL` | Leave empty (defaults to `/api`) |

3. Push to `main` (Vercel redeploys automatically).
4. Create the admin account once by visiting:
   `https://<your-app>.vercel.app/api/seed?secret=<SETUP_SECRET>`
   (or send it locally with `backend/seed.js` using the same `MONGO_URI`).
5. Verify the API with `https://<your-app>.vercel.app/api/health`.

`frontend/vercel.json` routes every `/api/*` request to the serverless function
and keeps all other paths serving the React SPA.

## Application Workflow

1. Register as a restaurant owner.
2. Add a restaurant from the Owner Dashboard.
3. Log in as an admin and approve the restaurant.
4. Register or log in as a customer.
5. Browse restaurants and check table availability.
6. Make a table reservation.
7. Confirm or reject the booking as a restaurant owner.
8. Track booking status and submit reviews as a customer.

## Security

- JWT-based authentication.
- Role-based access control.
- Password hashing using bcryptjs.
- Environment variables for sensitive credentials.

Never commit `.env` files, database passwords, or JWT secrets to GitHub.



GitHub: [farhanmugdho](https://github.com/farhanmugdho)
