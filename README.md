# FoodRescue Platform (Monorepo: Spring Boot + Next.js)

Full-stack **FoodRescue / NGO Near Me** surplus food redistribution platform in a single unified repository:

- **`backend/`** — Spring Boot 3.3 (Java 21) REST API, Spring Security (Supabase JWT), Hibernate Spatial, Flyway migrations, and `@Scheduled` background jobs.
- **`frontend/`** — Next.js 14 (TypeScript + Tailwind CSS) responsive web app with role-based dashboards (Hotel, Guest Donor, NGO, Volunteer, Public, Admin) and Leaflet maps.
- **`docs/`** — Spring Boot-adapted PRD, TRD, App Flow, UI/UX, Schema, Implementation Plan, and presentation decks.

---

## Run Locally (From This Directory)

### Terminal 1 — Backend (`http://localhost:8080`)
```bash
cd backend
export JAVA_HOME=/home/soham303/.jdks/jdk-21
export PATH=$JAVA_HOME/bin:$PATH
set -a && source .env && set +a
./mvnw spring-boot:run
```

### Terminal 2 — Frontend (`http://localhost:3000`)
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Deploy to Render & Vercel (From This Same Repo)

### 1. Render (Backend)
- Connect **`Soham303/NGO_Near_Me-Springboot-`** (`main` branch).
- **Root Directory:** `backend`
- **Runtime:** `Docker` (uses `backend/Dockerfile`)
- **Health Check Path:** `/actuator/health`
- Set env vars from `backend/.env.example`: `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_JWT_SECRET`, `CORS_ALLOWED_ORIGINS`.

### 2. Vercel (Frontend)
- Import **`Soham303/NGO_Near_Me-Springboot-`** (`main` branch).
- **Root Directory:** `frontend`
- **Framework Preset:** `Next.js`
- Set env vars from `frontend/.env.example`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SPRING_BOOT_URL` (`https://<your-render-url>/api`).
