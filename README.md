
# QuickDine — Multi-Restaurant Booking Platform

![React](https://img.shields.io/badge/React_18-Frontend-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-REST_API-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Authentication-000000?logo=jsonwebtokens)
![Vercel](https://img.shields.io/badge/Vercel-Frontend-000000?logo=vercel)
![Render](https://img.shields.io/badge/Render-Backend-46E3B7?logo=render&logoColor=black)

## Project Overview

QuickDine is a full-stack MERN (MongoDB, Express, React, Node.js) web application for discovering restaurants and booking tables online.

The platform supports three different user roles:

- Customer
- Restaurant Owner
- Administrator

Each role has dedicated dashboards, permissions, and workflows designed to simplify restaurant discovery, reservations, restaurant management, and platform administration.

### Live Website

[QuickDine — Multi-Restaurant Booking Platform](https://multi-restaurant-booking-platform-rho.vercel.app/)

> The frontend is deployed on Vercel. The local backend and MongoDB Atlas connection are operational. Production backend integration is currently in progress.

---

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [MongoDB Atlas Configuration](#mongodb-atlas-configuration)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Usage](#usage)
- [API Overview](#api-overview)
- [Data Models](#data-models)
- [Deployment](#deployment)
- [Available Scripts](#available-scripts)
- [Troubleshooting](#troubleshooting)
- [Security](#security)
- [Development Status](#development-status)
- [Notes and Limitations](#notes-and-limitations)
- [Author](#author)
- [License](#license)

---

## Features

### Customer Features

- Browse approved restaurants.
- Search restaurants by name.
- Filter restaurants by city and cuisine.
- View restaurant details, addresses, descriptions, and menus.
- Check available tables for selected dates and time slots.
- Make table reservations.
- Specify guest counts and additional booking notes.
- Track booking status.
- Cancel existing reservations.
- Submit restaurant ratings and reviews.
- Manage bookings through a dedicated customer dashboard.

### Restaurant Owner Features

- Register as a restaurant owner.
- Access the owner dashboard.
- Add new restaurants.
- Update restaurant information.
- Manage restaurant menus.
- Configure restaurant time slots.
- Configure total tables and seating capacity.
- View incoming reservations.
- Confirm or reject bookings.
- Manage restaurant listings.

### Admin Features

- Access the administrative dashboard.
- Monitor platform statistics.
- Review newly registered restaurants.
- Approve restaurants before public listing.
- Manage restaurant approval workflows.
- Monitor platform activities.

### Authentication and Authorization

- JWT-based authentication.
- Secure password hashing using bcryptjs.
- Role-based access control.
- Protected API endpoints.
- Dedicated dashboards for different user roles.

---

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 |
| Build Tool | Vite |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Node.js |
| API Framework | Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password Hashing | bcryptjs |
| Version Control | Git and GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render (planned) |

---

## System Architecture

```mermaid
flowchart LR
    A[Customer] --> D[React Frontend]
    B[Restaurant Owner] --> D
    C[Administrator] --> D
    D <-->|REST API / JSON| E[Node.js and Express]
    E <-->|Mongoose ODM| F[(MongoDB Atlas)]
```

### Local Development Architecture

```text
User
  |
  v
React Frontend
http://localhost:5173
  |
  v
Express REST API
http://localhost:5000/api
  |
  v
MongoDB Atlas
Cloud Database
```

### Production Architecture

```mermaid
flowchart TD
    A[Users]
    A --> B[Vercel Frontend]
    B <-->|HTTPS REST API| C[Render Backend]
    C <-->|Mongoose| D[(MongoDB Atlas)]
```

| Environment | Frontend | Backend | Database |
|-------------|----------|---------|----------|
| Development | localhost:5173 | localhost:5000 | MongoDB Atlas |
| Production | Vercel | Render | MongoDB Atlas |

---

## Repository Structure

```text
quickdine/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── seed.js
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vercel.json
│   └── vite.config.js
│
└── README.md
```

> Local `.env` files and `node_modules` directories are excluded from the repository because they should not be committed to GitHub.

---

## Prerequisites

Before installing the project, ensure the following tools and services are available:

- [Node.js](https://nodejs.org/) — supported LTS version compatible with the project
- npm
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/)
- [MongoDB Atlas](https://cloud.mongodb.com/)
- [GitHub](https://github.com/)
- [Vercel](https://vercel.com/)
- [Render](https://render.com/)

Verify the installed versions:

```bash
node -v
npm -v
git --version
```

---

## Installation

### Step 1: Clone the Repository

```bash
git clone https://github.com/farhanmugdho/Multi-Restuarant-Booking-Platform.git quickdine
```

### Step 2: Navigate to the Project Directory

```bash
cd quickdine
```

### Step 3: Open the Project in VS Code

```bash
code .
```

The frontend and backend have separate `package.json` files. Therefore, dependencies must be installed separately.

Do not run `npm install` from the project root unless it contains a valid `package.json`.

---

## MongoDB Atlas Configuration

### Step 1: Create a MongoDB Atlas Account

Visit:

https://cloud.mongodb.com/

Create an account or sign in using an existing account.

### Step 2: Create a New Project

Create a project named:

```text
QuickDine
```

### Step 3: Create a Free Database Cluster

Configure the cluster using the following settings:

| Setting | Value |
|---------|-------|
| Project Name | QuickDine |
| Cluster Name | QuickDine |
| Cluster Tier | Free (M0) |
| Cloud Provider | AWS |
| Region | Mumbai or another available free region |
| Preload Sample Dataset | Disabled |
| Pricing | Free |

Select **Create Deployment**.

### Step 4: Configure Network Access

Navigate to:

```text
Security
  → Network Access
  → IP Access List
  → Add IP Address
  → Add Current IP Address
```

Confirm that the IP address is active.

If the public IP address changes, update the MongoDB Atlas IP access list.

### Step 5: Create a Database User

Create a new database user:

```text
Username: quickdine_user
Password: YOUR_SECURE_DATABASE_PASSWORD
```

Use a strong and unique password.

Grant only the database permissions required by the application.

### Step 6: Obtain the Connection String

Navigate to:

```text
Clusters
  → Connect
  → Drivers and Client Libraries
  → JavaScript
  → Node.js Driver
```

Copy the MongoDB connection string.

Example:

```text
mongodb+srv://quickdine_user:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/quickdine
```

Replace:

- `YOUR_PASSWORD` with the actual database password.
- `YOUR_CLUSTER` with the actual MongoDB cluster hostname.

Remove placeholder angle brackets and URL-encode reserved characters in the password when necessary.

Preserve any connection string query parameters provided by MongoDB Atlas.

---

## Backend Setup

### Step 1: Open the Backend Directory

From the project root:

```bash
cd backend
```

Alternatively, on Windows PowerShell:

```powershell
cd "C:\Users\smart pc\Desktop\quickdine\backend"
```

### Step 2: Verify package.json

For Windows PowerShell:

```powershell
Test-Path package.json
```

Expected output:

```text
True
```

### Step 3: Install Backend Dependencies

```bash
npm install
```

### Step 4: Create the Environment File

For Windows PowerShell:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

For macOS or Linux:

```bash
[ -f .env ] || cp .env.example .env
```

Open the environment file:

```bash
code .env
```

Do not overwrite an existing `.env` file containing valid credentials.

### Step 5: Configure Backend Environment Variables

Add the following configuration to `backend/.env`:

```env
PORT=5000

MONGO_URI=mongodb+srv://quickdine_user:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/quickdine

JWT_SECRET=YOUR_GENERATED_JWT_SECRET

CLIENT_URL=http://localhost:5173

ADMIN_EMAIL=admin@quickdine.com
ADMIN_PASSWORD=YOUR_SECURE_ADMIN_PASSWORD

DEFAULT_COMMISSION=10

# Optional email configuration
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
MAIL_FROM=QuickDine <no-reply@quickdine.local>
```

### Environment Variable Reference

| Variable | Description |
|----------|-------------|
| PORT | Backend server port |
| MONGO_URI | MongoDB database connection string |
| JWT_SECRET | Secret used to sign authentication tokens |
| CLIENT_URL | Allowed frontend origin |
| ADMIN_EMAIL | Initial administrator email |
| ADMIN_PASSWORD | Initial administrator password |
| DEFAULT_COMMISSION | Default commission configuration |
| SMTP_HOST | Optional email server hostname |
| SMTP_PORT | Optional email server port |
| SMTP_USER | Optional email username |
| SMTP_PASS | Optional email password |
| MAIL_FROM | Sender identity for email notifications |

### Step 6: Generate a Secure JWT Secret

Run the following command:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into:

```env
JWT_SECRET=YOUR_GENERATED_SECRET
```

### Step 7: MongoDB Connection Implementation

The database connection is handled by:

```text
backend/config/db.js
```

```javascript
import mongoose from 'mongoose';

export default async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB connected');
  } catch (err) {
    console.error(
      'MongoDB connection failed:',
      err.message
    );

    process.exit(1);
  }
}
```

The environment variables must be loaded before calling the database connection function.

### Step 8: Verify Available Scripts

```bash
npm run
```

### Step 9: Start the Backend Server

For regular startup:

```bash
npm start
```

For development mode:

```bash
npm run dev
```

Successful local startup output:

```text
> quickdine-backend@2.0.0 start
> node server.js

MongoDB connected
Server running on port 5000
```

The backend server is now available at:

```text
http://localhost:5000
```

API base URL:

```text
http://localhost:5000/api
```

### Step 10: Test the Backend API

Open the following endpoint in a browser:

```text
http://localhost:5000/api/restaurants
```

Alternatively, use PowerShell:

```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/restaurants"
```

A successful JSON response indicates that the endpoint is responding.

An empty restaurant list may indicate that no approved restaurants have been added to the database.

The `/api` base path may return a 404 response if no route is registered there.

### Step 11: Initialize the Admin Account

Open a separate terminal inside the backend directory.

Inspect `seed.js` before executing it.

```bash
npm run seed
```

The seed script is documented as initializing the administrator account using the configured environment variables.

> Review the seed script before running it on a database that already contains data. Do not assume that the script is safe to execute repeatedly.

Keep the backend server terminal running.

---

## Frontend Setup

### Step 1: Open a New Terminal

In Visual Studio Code, right-click the `frontend` folder and select:

```text
Open in Integrated Terminal
```

Alternatively, open a new terminal from the project root:

```bash
cd frontend
```

For Windows PowerShell:

```powershell
cd "C:\Users\smart pc\Desktop\quickdine\frontend"
```

### Step 2: Verify package.json

```powershell
Test-Path package.json
```

Expected output:

```text
True
```

### Step 3: Install Frontend Dependencies

```bash
npm install
```

### Step 4: Create the Frontend Environment File

For Windows PowerShell:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

For macOS or Linux:

```bash
[ -f .env ] || cp .env.example .env
```

Open the environment file:

```bash
code .env
```

### Step 5: Configure the Backend API URL

Add the following line to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Save the file.

This configuration connects the React frontend to the locally running Express backend.

The project may also support a Vite development proxy through `/api`, depending on the existing `vite.config.js` configuration.

### Step 6: Start the Frontend Server

```bash
npm run dev
```

Expected output:

```text
VITE ready

Local: http://localhost:5173/
```

### Step 7: Open the Application

Visit:

http://localhost:5173/

Both frontend and backend terminals must remain active during local development.

If Vite starts on a different port, update the backend `CLIENT_URL` to match and restart the backend.

### Local Server Configuration

| Terminal | Directory | Command | Port |
|----------|-----------|---------|------|
| Terminal 1 | backend | npm start | 5000 |
| Terminal 2 | frontend | npm run dev | 5173 |

---

## Usage

### End-to-End Application Workflow

1. Register as a restaurant owner.
2. Open the Owner Dashboard.
3. Add a new restaurant.
4. Log in as an administrator.
5. Approve the newly created restaurant.
6. Register or log in as a customer.
7. Browse available restaurants.
8. Select a restaurant.
9. Choose a reservation date and time slot.
10. Enter the number of guests.
11. Check table availability.
12. Submit the reservation.
13. Log in as the restaurant owner.
14. Confirm or reject the booking.
15. Log in as the customer.
16. View the booking status under My Bookings.
17. Submit a restaurant rating and review.

### Booking Lifecycle

```mermaid
flowchart TD
    A[Customer Creates Booking] --> B[Pending]
    B --> C[Confirmed]
    B --> D[Rejected]
    B --> E[Cancelled]
    C --> E
```

### Restaurant Approval Workflow

```mermaid
flowchart LR
    A[Owner Adds Restaurant] --> B[Pending Approval]
    B --> C[Admin Reviews Restaurant]
    C --> D[Approved]
    D --> E[Public Restaurant Listing]
```

---

## API Overview

### Authentication API

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |

### Restaurant API

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/restaurants` | Public | List restaurants |
| GET | `/api/restaurants/filters` | Public | Retrieve city and cuisine filters |
| GET | `/api/restaurants/:id` | Public | Retrieve restaurant details |
| GET | `/api/restaurants/:id/availability?date=` | Public | Check table availability |
| GET | `/api/restaurants/mine` | Owner | Retrieve owned restaurants |
| POST | `/api/restaurants` | Owner | Create a restaurant |
| PUT | `/api/restaurants/:id` | Owner | Update a restaurant |
| DELETE | `/api/restaurants/:id` | Owner | Delete a restaurant |
| POST | `/api/restaurants/:id/reviews` | Customer | Submit a restaurant review |

### Booking API

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/bookings` | Customer | Create a booking |
| GET | `/api/bookings/my` | Customer | Retrieve customer bookings |
| GET | `/api/bookings/owner` | Owner | Retrieve restaurant bookings |
| PATCH | `/api/bookings/:id/status` | Customer / Owner | Update booking status |

### Admin API

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/stats` | Admin | Retrieve platform statistics |
| PATCH | `/api/admin/restaurants/:id/approve` | Admin | Approve a restaurant |

### Restaurant Search Parameters

```text
GET /api/restaurants?q=&city=&cuisine=
```

| Parameter | Description |
|-----------|-------------|
| q | Restaurant name search |
| city | Filter restaurants by city |
| cuisine | Filter restaurants by cuisine |

### Authentication Header

Protected API endpoints require authentication.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

API routes are based on the original project documentation.

---

## Data Models

### User Model

| Field | Description |
|-------|-------------|
| name | User's name |
| email | User's email address |
| password | Hashed password |
| role | customer, owner, or admin |

### Restaurant Model

| Field | Description |
|-------|-------------|
| owner | Restaurant owner reference |
| name | Restaurant name |
| description | Restaurant description |
| cuisine | Cuisine category |
| city | Restaurant city |
| address | Restaurant address |
| phone | Contact number |
| image | Restaurant image URL |
| timeSlots | Available reservation time slots |
| totalTables | Total number of tables |
| seatsPerTable | Seating capacity per table |
| menu | Restaurant menu |
| isApproved | Admin approval status |
| rating | Average rating |
| numReviews | Number of reviews |

### Booking Model

| Field | Description |
|-------|-------------|
| user | Customer reference |
| restaurant | Restaurant reference |
| date | Reservation date (YYYY-MM-DD) |
| timeSlot | Selected reservation time |
| guests | Number of guests |
| tablesUsed | Number of tables reserved |
| note | Additional booking notes |
| status | Current booking status |

### Booking Status Values

```text
pending
confirmed
cancelled
rejected
```

### Review Model

| Field | Description |
|-------|-------------|
| user | Customer reference |
| restaurant | Restaurant reference |
| rating | Rating from 1 to 5 |
| comment | Customer review |

The original project documentation specifies one review per user per restaurant.

### Database Relationships

```mermaid
erDiagram
    USER ||--o{ RESTAURANT : owns
    USER ||--o{ BOOKING : creates
    USER ||--o{ REVIEW : writes
    RESTAURANT ||--o{ BOOKING : receives
    RESTAURANT ||--o{ REVIEW : receives
```

---

## Deployment

The production deployment architecture uses:

- Vercel for the React frontend.
- Render for the Express backend.
- MongoDB Atlas for the cloud database.
- GitHub for source code management.

The deployed Vercel frontend cannot use a developer's localhost backend as a shared public API.

The backend must be available through a public HTTPS endpoint.

---

### Phase 1: Prepare the GitHub Repository

Ensure that local secrets and generated dependencies are excluded from Git.

Add the following entries to the appropriate `.gitignore` files:

```gitignore
# Dependencies
node_modules/

# Environment variables
.env
.env.*
!.env.example

# Build output
dist/

# Logs
*.log
```

Check the repository status:

```bash
git status
```

Stage and commit only reviewed project files.

```bash
git add backend frontend README.md
git commit -m "Configure QuickDine backend and frontend"
git push origin main
```

> Before committing, verify that no database credentials, JWT secrets, or administrator passwords are staged. If credentials were previously committed, remove them from tracking and rotate them.

---

### Phase 2: Backend Deployment on Render

Visit:

https://dashboard.render.com/

#### Step 1: Create a Render Account

Sign up or log in using GitHub.

#### Step 2: Create a Web Service

Navigate to:

```text
New
  → Web Service
  → Connect GitHub Repository
```

Select:

```text
farhanmugdho/Multi-Restuarant-Booking-Platform
```

#### Step 3: Configure the Backend Service

| Setting | Value |
|---------|-------|
| Service Name | quickdine-backend |
| Runtime | Node.js |
| Branch | main |
| Root Directory | backend |
| Build Command | npm install |
| Start Command | npm start |
| Instance Type | Free, if available |

The branch must match the actual deployment branch.

#### Step 4: Configure Environment Variables

In the Render dashboard, add:

```env
NODE_ENV=production

MONGO_URI=YOUR_MONGODB_CONNECTION_STRING

JWT_SECRET=YOUR_SECURE_JWT_SECRET

CLIENT_URL=https://multi-restaurant-booking-platform-rho.vercel.app

ADMIN_EMAIL=YOUR_ADMIN_EMAIL

ADMIN_PASSWORD=YOUR_SECURE_ADMIN_PASSWORD

DEFAULT_COMMISSION=10
```

Optional SMTP variables can also be configured if email reminders are required.

Render provides the server port automatically. The backend must support an environment-based port.

Example:

```javascript
const PORT = process.env.PORT || 5000;
```

Ensure that the server listens on an externally reachable network interface.

#### Step 5: Deploy the Web Service

Select:

```text
Deploy Web Service
```

Check the deployment logs for successful database connection and server startup.

---

### Phase 3: Connect Render to MongoDB Atlas

The local IP access entry alone is insufficient for a cloud-hosted backend.

#### Step 1: Obtain Render Outbound IP Addresses

Locate the outbound IP addresses or ranges associated with the Render service.

#### Step 2: Configure MongoDB Network Access

Navigate to:

```text
MongoDB Atlas
  → Network Access
  → IP Access List
  → Add IP Address
```

Add the applicable Render outbound IP addresses or ranges.

Verify that the access entries are active.

Avoid allowing unrestricted database network access when restricted hosting IP ranges are available.

#### Step 3: Verify Database Connection

Redeploy the Render backend if necessary.

Check for:

```text
MongoDB connected
```

#### Step 4: Obtain the Backend URL

Render will provide a public service URL.

Example:

```text
https://quickdine-backend.onrender.com
```

Replace this example with the actual URL provided by Render.

#### Step 5: Test the Deployed API

Open:

```text
https://YOUR_BACKEND.onrender.com/api/restaurants
```

Verify that the endpoint returns a valid JSON response before connecting the Vercel frontend.

---

### Phase 4: Frontend Deployment on Vercel

Visit:

https://vercel.com/dashboard

#### Step 1: Import or Select the Project

Select the existing QuickDine project or import the GitHub repository.

#### Step 2: Configure the Build Settings

| Setting | Value |
|---------|-------|
| Framework Preset | Vite |
| Root Directory | frontend |
| Install Command | npm install |
| Build Command | npm run build |
| Output Directory | dist |

#### Step 3: Configure the Backend API URL

Navigate to:

```text
Project
  → Settings
  → Environment Variables
```

Add or update:

```env
VITE_API_URL=https://YOUR_BACKEND.onrender.com/api
```

Use the actual Render backend URL.

Do not use:

```env
VITE_API_URL=http://localhost:5000/api
```

for the publicly deployed frontend.

#### Step 4: Configure Client-Side Routing

Ensure the following file exists:

```text
frontend/vercel.json
```

Example configuration:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/"
    }
  ]
}
```

This configuration allows React Router to handle page refreshes and client-side navigation.

Review the existing configuration before replacing it.

This rewrite does not deploy or proxy the Express backend.

#### Step 5: Redeploy the Frontend

Navigate to:

```text
Deployments
  → Latest Deployment
  → Redeploy
```

Vite environment variables are included during the build process. Redeployment is required after changing `VITE_API_URL`.

#### Step 6: Verify the Live Application

Visit:

https://multi-restaurant-booking-platform-rho.vercel.app/

Test the following functionalities:

- Restaurant discovery
- Restaurant filtering
- User registration
- User login
- Customer dashboard
- Owner dashboard
- Admin dashboard
- Restaurant approval
- Table availability
- Table reservations
- Booking status updates
- Restaurant reviews

### Production Environment Configuration

| Service | Environment Variable | Value |
|---------|----------------------|-------|
| Render | MONGO_URI | MongoDB Atlas connection string |
| Render | JWT_SECRET | Secure JWT secret |
| Render | CLIENT_URL | Vercel frontend URL |
| Render | ADMIN_EMAIL | Administrator email |
| Render | ADMIN_PASSWORD | Secure administrator password |
| Vercel | VITE_API_URL | Render backend URL with `/api` |

### Deployment Cost

| Platform | Purpose | Target Cost |
|----------|---------|-------------|
| GitHub | Source code hosting | Free |
| Vercel | Frontend hosting | Free |
| Render | Backend hosting | Free |
| MongoDB Atlas | Database hosting | Free |
| Total | Complete application | $0 |

The free deployment configuration is subject to platform availability, usage limits, and hosting terms.

Free backend services may sleep during inactivity, causing longer initial response times.

---

## Available Scripts

### Backend Scripts

Run these commands from the `backend` directory.

| Command | Description |
|---------|-------------|
| `npm install` | Install backend dependencies |
| `npm start` | Start the production server |
| `npm run dev` | Start the development server using nodemon |
| `npm run seed` | Initialize the administrator account |
| `npm run` | Display available scripts |

### Frontend Scripts

Run these commands from the `frontend` directory.

| Command | Description |
|---------|-------------|
| `npm install` | Install frontend dependencies |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production build |
| `npm run preview` | Preview the production build |
| `npm run` | Display available scripts |

---

## Troubleshooting

### Error 1: npm ENOENT — package.json Not Found

Error:

```text
npm error code ENOENT

Could not read package.json
```

#### Cause

The npm command is being executed from a directory that does not contain `package.json`.

#### Solution

Navigate to the correct directory.

```powershell
cd backend
Test-Path package.json
npm install
```

Or:

```powershell
cd frontend
Test-Path package.json
npm install
```

Expected verification output:

```text
True
```

Do not create an unnecessary `package.json` in the project root.

---

### Error 2: MongoDB URI Is Undefined

Error:

```text
The uri parameter to openUri() must be a string,
got undefined.
```

#### Cause

The MongoDB connection string is missing or the environment file has not been loaded.

#### Solution

Create or configure:

```text
backend/.env
```

Add:

```env
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
```

Verify that the environment variable name matches:

```javascript
process.env.MONGO_URI
```

Save the environment file and restart the backend.

```bash
npm start
```

---

### Error 3: MongoDB Authentication Failed

Error:

```text
bad auth: authentication failed
```

#### Possible Causes

- Incorrect database username.
- Incorrect database password.
- Placeholder characters remain in the connection string.
- Reserved password characters are not URL-encoded.
- Insufficient database permissions.

#### Solution

Verify the database credentials through MongoDB Atlas.

Update the `MONGO_URI` environment variable and restart the backend.

---

### Error 4: MongoDB SSL/TLS Connection Error

Error:

```text
SSL routines:ssl3_read_bytes
tlsv1 alert internal error
SSL alert number 80
```

#### Possible Causes

- Public IP address is not allowed.
- Public IP address has changed.
- Network restrictions.
- TLS or driver compatibility issues.

#### Solution

Navigate to:

```text
MongoDB Atlas
  → Network Access
  → Add Current IP Address
```

Verify that the IP address is active.

Restart the backend:

```bash
npm start
```

If the problem persists, check the installed versions:

```bash
node -v
npm -v
npm list mongoose mongodb
```

Do not disable TLS certificate verification.

---

### Error 5: API Is Not Available

Error:

```text
API is not available.
Deploy the backend and set VITE_API_URL
to your backend /api URL.
```

#### Local Development Solution

Ensure the backend is running:

```bash
npm start
```

Configure the frontend environment:

```env
VITE_API_URL=http://localhost:5000/api
```

Restart the frontend:

```bash
npm run dev
```

#### Production Solution

Deploy the backend on Render and configure Vercel:

```env
VITE_API_URL=https://YOUR_BACKEND.onrender.com/api
```

Redeploy the Vercel frontend.

---

### Error 6: Vercel API Returns Page Not Found

#### Cause

The frontend's client-side routing configuration does not provide an Express API.

#### Solution

Use the public backend service URL.

Example:

```text
https://YOUR_BACKEND.onrender.com/api/restaurants
```

Verify the actual API endpoint before updating `VITE_API_URL`.

---

### Error 7: CORS Error

#### Cause

The backend does not allow requests from the frontend origin.

#### Local Configuration

```env
CLIENT_URL=http://localhost:5173
```

#### Production Configuration

```env
CLIENT_URL=https://multi-restaurant-booking-platform-rho.vercel.app
```

Restart or redeploy the backend after modifying the configuration.

---

### Error 8: Empty Restaurant List

#### Possible Causes

- No restaurant has been added.
- Restaurants are waiting for admin approval.
- Search filters do not match any restaurant.
- API requests are failing.

#### Solution

Follow the application workflow:

```text
Register Owner
  → Add Restaurant
  → Admin Approval
  → Public Restaurant Listing
```

Check the restaurant API response and browser network requests.

---

### Error 9: Port Already in Use

Error:

```text
EADDRINUSE
```

#### Cause

Another process is using the configured port.

#### Solution

Stop the duplicate server process or configure an alternative port.

Update the corresponding frontend API URL and backend CORS configuration when necessary.

---

### Error 10: npm Deprecated Package Warnings

Review the installed dependencies:

```bash
npm audit
```

Deprecated package warnings do not necessarily indicate an installation failure.

Avoid blindly running:

```bash
npm audit fix --force
```

Forced updates may introduce incompatible dependency versions.

---

### Useful Diagnostic Commands

```powershell
dir

Test-Path package.json

Test-Path .env

node -v

npm -v

npm run
```

Backend dependency diagnostics:

```bash
npm list mongoose mongodb
```

API connection diagnostics:

```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/restaurants"
```

---

## Security

The following security practices should be followed throughout development and deployment:

- Never commit `.env` files.
- Never publish MongoDB connection strings containing credentials.
- Use strong and unique database passwords.
- Use a securely generated JWT secret.
- Use secure administrator credentials.
- Rotate credentials that have appeared in screenshots or Git history.
- Restrict MongoDB network access.
- Apply the principle of least privilege.
- Keep TLS certificate verification enabled.
- Validate user input.
- Protect role-based API endpoints.
- Review dependency vulnerabilities.
- Add appropriate rate limiting before production use.
- Never place backend secrets inside Vite environment variables.
- Verify booking concurrency and prevent double reservations.

### Important Environment Variable Note

Frontend environment variables beginning with:

```text
VITE_
```

are exposed to the frontend application bundle.

Do not store database passwords, JWT secrets, or other private credentials inside frontend environment variables.

---

## Development Status

### Backend Development

- [x] Backend project structure configured
- [x] Backend dependencies installed
- [x] Backend environment file configured
- [x] MongoDB connection implementation verified
- [x] Backend server successfully started
- [x] Local backend running on port 5000

### Database Configuration

- [x] MongoDB Atlas account created
- [x] Free database cluster created
- [x] Database user configured
- [x] Local IP address configured
- [x] MongoDB connection string configured
- [x] MongoDB connection successfully established
- [x] SSL/TLS connection issue resolved

### Frontend Development

- [x] Frontend project structure configured
- [x] Frontend dependencies installed
- [ ] Frontend environment configuration verified
- [ ] Local frontend startup verified
- [ ] Frontend and backend integration tested
- [ ] Admin account initialization verified
- [ ] Complete booking workflow tested

### Production Deployment

- [x] GitHub repository created
- [x] Frontend deployed on Vercel
- [ ] Previously exposed credentials rotated
- [ ] Backend deployed on Render
- [ ] Render network access configured in MongoDB Atlas
- [ ] Production backend API tested
- [ ] Vercel API environment variable configured
- [ ] Frontend redeployed with production API URL
- [ ] Complete production application tested

---

## Notes and Limitations

- QuickDine is a demonstration and learning project.
- Additional security hardening is required before commercial production use.
- Restaurant images are handled through URLs.
- External image storage is not currently documented.
- Restaurant time slots and seating capacities are configured individually.
- Table availability is calculated using existing non-cancelled and non-rejected bookings.
- Production booking concurrency and double-booking prevention require verification.
- SMTP configuration is optional.
- Free hosting platforms may introduce cold starts and usage limitations.
- API routes, models, scripts, and frontend source structure are based on the original project documentation.
- Complete production functionality has not yet been independently verified.

---

## Future Improvements

- Online payment gateway integration
- Real-time booking notifications
- Advanced restaurant analytics
- Restaurant image upload and cloud storage
- Interactive restaurant location maps
- Restaurant recommendation system
- Advanced search and filtering
- Booking reminders
- Customer loyalty and rewards system
- Promotional offers and discount management
- Enhanced administrative controls
- Improved mobile responsiveness
- Automated testing and CI/CD pipelines

---

## Author

**Farhan Intesar Mugdho**

GitHub: [farhanmugdho](https://github.com/farhanmugdho)

Repository: [Multi-Restuarant-Booking-Platform](https://github.com/farhanmugdho/Multi-Restuarant-Booking-Platform)

Live Website: [QuickDine](https://multi-restaurant-booking-platform-rho.vercel.app/)

---

## Acknowledgements

- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [Node.js](https://nodejs.org/)
- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
- [Mongoose](https://mongoosejs.com/)
- [Axios](https://axios-http.com/)
- [React Router](https://reactrouter.com/)
- [Vercel](https://vercel.com/)
- [Render](https://render.com/)

---

## License

No license file is documented in the original repository.

An appropriate license should be added before distributing or open-sourcing the project.

---

<p align="center">
  <strong>QuickDine</strong>
  <br>
  Discover. Reserve. Dine.
</p>

<p align="center">
  Developed by Farhan Intesar Mugdho
</p>
