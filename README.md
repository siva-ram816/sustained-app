# SustainEd - Sustainable Living Learning Platform

A professional full-stack web app for student sustainability education.

## What is included

- **Frontend**: React + Vite + TypeScript + Tailwind
- **Backend**: Node.js + Express + TypeScript
- **Database**: **MySQL** with Prisma ORM (works with **MySQL Workbench** locally and **Railway MySQL** in production)
- **Core features**:
  - User auth (register/login)
  - Lessons with interactive quizzes
  - Sustainability projects with progress tracking
  - Resource library
  - Admin dashboard for content/resource management + engagement tracking

## Project structure

- `frontend/` - Vite React app
- `backend/` - Express API + Prisma schema/seed

## Local development

### 0) Install MySQL Server

- Install [MySQL Community Server](https://dev.mysql.com/downloads/mysql/) (or use XAMPP/WAMP that includes MySQL).
- Start the MySQL service.
- Create an empty database:

```sql
CREATE DATABASE sustained CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 1) Backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and set `DATABASE_URL` to match your MySQL user, password, host, port, and database name, for example:

```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/sustained"
```

Then:

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Backend runs on `http://localhost:8080`.

### 2) Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

---

## View the database in MySQL Workbench (for faculty demos)

1. Open **MySQL Workbench** → **+** next to **MySQL Connections**.
2. Connection name: `SustainEd local`
3. **Hostname**: `127.0.0.1` | **Port**: `3306` | **Username**: same as in `DATABASE_URL` (often `root`)
4. **Password**: **Store in Keychain** / **Store in Vault** → enter your MySQL password → **Test Connection** → **OK**.
5. Double-click the connection → you should see schema **`sustained`**.
6. Expand **Tables**: `User`, `Lesson`, `Project`, `Resource`, `LessonProgress`, `ProjectProgress`, `EngagementLog`.

You can run `SELECT * FROM User;` or browse rows in the GUI while the app is running.

---

## Open the project in VS Code / Eclipse (for faculty demos)

- **VS Code / Cursor (recommended for running the app)**  
  - **File → Open Folder** → choose the repo root `full stack review 2`.  
  - Open two terminals: `cd backend && npm run dev` and `cd frontend && npm run dev`.  
  - Show the browser: `http://localhost:5173` and API health: `http://localhost:8080/health`.

- **Eclipse**  
  - This project is **Node.js + TypeScript**, not Java. Eclipse does not run it like a Java web app.  
  - You can still **File → Open Projects from File System** (or import as a **General** project) to **show source files** to faculty.  
  - For **running** the app, use the terminal steps above or stick with VS Code.

---

## Railway deployment (GitHub + Railway + MySQL)

Deploy as **2 Railway services** + **1 MySQL database**:

1. **MySQL** – In Railway: **New** → **Database** → **MySQL**. Copy `DATABASE_URL` from the MySQL service variables.
2. **Backend** – Deploy from GitHub, **Root Directory** `backend`. Use the same build/start commands below. Set `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
3. **Frontend** – Second service from the same repo, **Root Directory** `frontend`. Set `VITE_API_URL=https://<your-backend-public-url>/api`.

### Backend Railway settings

- **Root Directory**: `backend`
- **Build Command**: `npm install && npm run prisma:generate && npm run build`
- **Start Command**: `npm run prisma:migrate:deploy && npm start`

Variables:

- `DATABASE_URL` → from Railway **MySQL** (not Postgres)
- `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` as before

After first successful deploy, run **once** (Railway shell / one-off command):

```bash
npm run prisma:seed
```

### Frontend Railway settings

- **Root Directory**: `frontend`
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm run preview`
- `VITE_API_URL=https://<your-backend-domain>/api`

---

## GitHub

Push this folder to a GitHub repository, then in Railway choose **Deploy from GitHub** and select that repo for both services (different root directories as above).

---

## Admin access

Use `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your env, then open `/admin` in the frontend.

## Production notes

- Use a strong `JWT_SECRET` and strong admin password.
- Restrict CORS to your frontend domain when you are ready for production hardening.
- MySQL **8.0+** recommended (JSON columns and modern defaults).
