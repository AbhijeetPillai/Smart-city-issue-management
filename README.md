# Smart City Issue Reporting System

A full-stack web application that allows citizens to report civic issues and enables authorities to manage, track, and resolve them efficiently. Built with modern, scalable, and highly aesthetic technologies.

## 🚀 Tech Stack
- **Frontend**: React (Vite) + Tailwind CSS (v3) + Zustand + React Router. Map interface built on Leaflet.js (`react-leaflet`).
- **Backend**: Node.js + Express.js + Rate Limiting. Priority algorithms and duplication detection (Jaccard + Haversine).
- **Database + Auth**: Supabase (PostgreSQL, Realtime, Row Level Security).
- **Deployment**: Vercel (Frontend), Render/Railway (Backend).

---

## 🏗 Directory Structure
- `/frontend`: The Vite React application. Runs on Port `5173`.
- `/backend`: The Express server API. Runs on Port `5000`.
- `/supabase`: Contains the database definitions, constraints, RLS policies, and mocking data inside `schema.sql` and `seed.sql`.

---

## 🛠 Local Setup Instructions

### 1. Database Setup (Supabase)
1. Go to [Supabase](https://supabase.com/) and create a new project.
2. Go to the SQL Editor in your Supabase dashboard.
3. Copy the contents of `supabase/schema.sql` and `supabase/seed.sql` and run them.
4. Go to **Project Settings -> API** and copy the `Project URL` and `anon public key` (for frontend) and `service_role key` (for backend).

### 2. Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   npm install
   ```
2. Create a `.env` file in the root of the `backend` directory:
   ```env
   PORT=5000
   SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
   SUPABASE_SERVICE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
   ```
3. Start the backend server:
   ```bash
   npm run dev
   # or
   node server.js
   ```

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   npm install
   ```
2. Create a `.env` file in the root of the `frontend` directory:
   ```env
   VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
   VITE_BACKEND_URL=http://localhost:5000/api
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

---

## 📜 API Documentation

### **GET `/api/issues`**
Retrieves all reported issues, sorted by newest. Includes category relations.

### **POST `/api/issues`**
Reports a new issue. Contains duplicate detection and priority scoring logic.
**Body:**
```json
{
  "title": "Broken street light",
  "description": "The lamp post at the corner is flickering constantly.",
  "category_id": "uuid-here",
  "lat": 40.7128,
  "lng": -74.0060,
  "priority": "Low",
  "media_url": "optional-link"
}
```

### **PATCH `/api/issues/:id/status`**
Admin endpoint to update the issue. Triggered automatically on the Kanban dashboard.
**Body:**
```json
{
  "status": "In Progress"
}
```

### **POST `/api/issues/:id/upvote`**
Adds an upvote to an existing issue, tracked by IP footprint to prevent basic abuse.

---

## 🌍 Deployment Steps

### Frontend (Vercel / Netlify)
1. Ensure your `.env` variables are correctly set in the deployment setting platform using your production API backend URL instead of `localhost`.
2. Set build command to `npm run build` and output directory to `dist`.

### Backend (Render / Railway)
1. Deploy the `backend` folder as a Node.js web service.
2. On Render, set the build command to `npm install` and start command to `node server.js`.
3. Add the `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` environment variables.
