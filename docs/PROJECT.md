# FoodRescue (NGO Near Me) — Project & Viva Quick-Reference Guide

> **Purpose:** Read this once to understand how the project is built, how files are organized, how to run it, and how to answer common viva questions ("What does this file do?", "How does auth work?", "How is the flow structured?").

---

## 1. What the Project Does (30-Second Pitch)
**FoodRescue** connects **Hotels, Restaurants, and Guest Donors** who have surplus cooked food with **Verified NGOs** and **Volunteers** so edible food is rescued instead of wasted.

- **Roles:** `hotel`, `guest` (community donor), `ngo`, `volunteer`, `admin`, `public`
- **Core Rescue Flow:**
  1. **Hotel / Guest** posts a surplus food listing (title, diet, portions, pickup deadline).
  2. **NGO** claims the listing.
  3. **Hotel / Guest** chooses a delivery mode:
     - **Self-Delivery** (recommended when the NGO is nearby; awards bonus leaderboard points; hotel marks **Delivered** directly).
     - **Assign Volunteer** (creates an open pickup request on the Volunteer dashboard; Volunteer accepts → marks **Picked Up** → marks **Delivered**).
  4. Both **Hotel** and **NGO** see a live progress bar (`ListingProgressBar.tsx`) updating across stages (`Posted → Claimed → On the Way → Collected → Completed`).
  5. Completed rescues update **Scores & Tiers** (`seed`, `sprout`, `canopy`, `forest`) on the **Leaderboard**.

---

## 2. Tech Stack & Deployment Architecture

| Layer | Technology | Hosting |
|---|---|---|
| **Frontend** | Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Leaflet.js | **Vercel** |
| **Backend** | Spring Boot 3.3.4, Java 21, Spring Data JPA, Spring Security, Flyway, WebSockets | **Render** (Docker) |
| **Database & Auth** | PostgreSQL + Supabase Auth (JWT) | **Supabase** (IPv4 Session Pooler) |

**How they talk:**
- Browser loads the Next.js app from **Vercel**.
- User logs in via **Supabase Auth**, which issues a **JWT access token**.
- Frontend sends requests to the **Spring Boot API on Render** with `Authorization: Bearer <JWT>` (and also syncs/queries Supabase tables).
- Spring Boot validates the JWT using `SupabaseJwtFilter` + `SupabaseJwtService`, runs business logic in `@Service` classes, and persists to Supabase PostgreSQL via JPA repositories.

---

## 3. Project Structure & "What Does This File Do?"

### Root
- `backend/` — Spring Boot Maven project (`pom.xml`, `Dockerfile`, `src/`)
- `frontend/` — Next.js 14 App Router project (`package.json`, `src/`)
- `docs/` — PRD, TRD, App Flow, UI/UX, Backend Schema, Implementation Plan, and this guide.

---

### Backend (`backend/src/main/java/com/foodrescue/`)

| Folder / File | What It Does |
|---|---|
| `FoodRescueApplication.java` | Main Spring Boot entry point (`@SpringBootApplication`). |
| **Config (`config/`)** | |
| `SecurityConfig.java` | Configures Spring Security: stateless sessions, public vs protected endpoints, and registers `SupabaseJwtFilter`. |
| `CorsConfig.java` | Allows cross-origin requests from Vercel (`*.vercel.app`) and `localhost:3000`. |
| `GlobalExceptionHandler.java` | Catches exceptions globally (`@RestControllerAdvice`) and returns clean JSON `ApiResponse` errors. |
| `WebSocketConfig.java` | Configures STOMP/WebSocket endpoints for real-time updates. |
| `DataSeeder.java` | Optional startup seeding logic. |
| **Security (`security/`)** | |
| `SupabaseJwtFilter.java` | Intercepts every HTTP request once (`OncePerRequestFilter`), extracts the `Bearer` token, and sets Spring Security context. |
| `SupabaseJwtService.java` | Verifies Supabase JWT signature/claims using `SUPABASE_JWT_SECRET` and extracts user ID & role. |
| `UserPrincipal.java` | Custom principal object holding the authenticated user's `id`, `email`, and `role`. |
| **Controllers (`controller/`)** | REST endpoints (`@RestController`) that receive HTTP requests, validate DTOs, and call Services. |
| `AuthController.java` | Auth/session profile endpoints (`/api/auth/...`). |
| `ListingController.java` | Create, browse, filter, and cancel surplus food listings (`/api/listings`). |
| `PickupController.java` | Claim listing, choose delivery mode, volunteer accept, mark picked up / delivered (`/api/pickups`). |
| `HotelController.java`, `NgoController.java`, `VolunteerController.java` | Manage hotel, NGO, and volunteer profiles & approvals. |
| `ScoreController.java`, `BadgeController.java`, `CertificateController.java` | Leaderboard scores, SVG/JSON badges, and monthly impact certificates. |
| `AdminController.java`, `FlagController.java`, `TagController.java` | Admin moderation, anomaly flags, and feedback tags. |
| `NewsController.java`, `NotificationController.java`, `SocialController.java`, `LiveTrackingController.java` | Awareness news, notifications, kudos/follows, and live location pings. |
| **Services (`service/`)** | Business logic (`@Service`): `ListingService`, `PickupService`, `ScoringService`, `AuthService`, `MasterDataService`, `NotificationService`, `CertificateService`, `ScheduledJobsService`. |
| **Entities & Repositories (`entity/`, `repository/`)** | JPA `@Entity` classes mapped to PostgreSQL tables (`listings`, `pickups`, `hotels`, `ngos`, `volunteers`, `profiles`, `score_snapshots`, `flags`, `news_items`, etc.) and Spring Data `JpaRepository` interfaces. |
| **Database Migrations (`src/main/resources/db/migration/`)** | **Flyway** SQL scripts run automatically on startup:<br>• `V1__initial_schema.sql`: Core tables & indexes.<br>• `V2__delivery_flow_and_guest.sql`: `delivery_mode`, `volunteer_accepted`, `bonus_points`, and guest donor support.<br>• `V3__balanced_demo_listings.sql`: Balanced demo listings & completed pickups. |

---

### Frontend (`frontend/src/`)

| Folder / File | What It Does |
|---|---|
| **App Pages (`src/app/`)** | Next.js App Router pages: |
| `page.tsx` | Landing page with hero, quick CTAs, and live available surplus food cards. |
| `auth/page.tsx` | Sign In / Sign Up + 1-click Demo Login for all roles (`hotel`, `guest`, `ngo`, `volunteer`, `admin`); redirects `hotel`/`guest` to `/hotel/listings`. |
| `hotel/post/page.tsx` | Form for Hotels/Guests to post a new surplus food listing. |
| `hotel/listings/page.tsx` | Hotel/Guest **My Listings** dashboard: tracks listings, lets hotel choose **Self-Delivery** or **Assign Volunteer**, and mark **Delivered**. |
| `hotel/impact/page.tsx` & `hotel/[slug]/page.tsx` | Impact metrics, certificates, and public hotel profile page. |
| `ngo/feed/` & `ngo/pickups/page.tsx` | NGO feed to claim available food and track incoming pickups. |
| `ngo/map/page.tsx` | Interactive Pune map showing Hotels & NGOs with hover tooltips (score + listings). |
| `ngo/volunteers/page.tsx` | NGO volunteer roster management. |
| `volunteer/page.tsx` & `volunteer/active/page.tsx` | Volunteer dashboard to accept open delivery requests and update **Picked Up** / **Delivered**. |
| `profile/page.tsx` | Shared **My Profile** page for all logged-in roles to view/edit contact info and org details. |
| `leaderboard/page.tsx`, `news/page.tsx`, `admin/page.tsx` | City-wide rankings, food-waste news, and admin approval/flag controls. |
| **State & API (`src/lib/`)** | |
| `store.tsx` | Central React Context (`FoodRescueProvider` / `useFoodRescue()`) managing auth state, listings, pickups, scores, and action handlers. |
| `services/api.ts` & `services/springBootApi.ts` | API client layer calling Spring Boot endpoints + Supabase fallback. |
| `supabase/client.ts` & `supabase/server.ts` | Supabase JS client setup for browser and server components. |
| `seedData.ts` | Fallback demo data (Pune hotels, NGOs, listings, pickups, scores). |
| **Components (`src/components/`)** | |
| `auth/AuthGuard.tsx` | Protects role-specific routes; redirects unauthenticated users to `/auth`. |
| `layout/Navbar.tsx` | Top navigation bar displaying org name (for Hotels/NGOs), **My Profile**, **Sign In / Sign Out**. |
| `map/LeafletMap.tsx` & `LeafletMapInner.tsx` | Renders Leaflet map (client-only via `next/dynamic` with `ssr: false`) with Hotel & NGO markers and hover tooltips. |
| `ui/ListingProgressBar.tsx` | Visual step-by-step progress bar for each food rescue transaction. |

---

## 4. How to Run Locally

### Prerequisites
- Java 21, Maven (`./mvnw`), Node.js 18+, and a Supabase PostgreSQL database.

### 1) Backend (`backend/`)
Create `backend/.env` (gitignored) with:
```env
SPRING_DATASOURCE_URL=jdbc:postgresql://<supabase-pooler-host>:5432/postgres?sslmode=require
SPRING_DATASOURCE_USERNAME=<db-user>
SPRING_DATASOURCE_PASSWORD=<db-password>
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<anon-key>
SUPABASE_JWT_SECRET=<jwt-secret>
```
Run:
```bash
cd backend
./mvnw spring-boot:run
```
Backend starts on `http://localhost:8080` (Flyway runs `V1`–`V3` automatically).

### 2) Frontend (`frontend/`)
Create `frontend/.env.local` (gitignored) with:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
NEXT_PUBLIC_API_URL=http://localhost:8080
```
Run:
```bash
cd frontend
npm install
npm run dev
```
Frontend starts on `http://localhost:3000`.

---

## 5. Common Viva Questions & Answers

**Q1: Why did you use Spring Boot for the backend and Next.js for the frontend?**
> Separation of concerns: Next.js handles fast React UI rendering and routing on Vercel, while Spring Boot provides a strongly-typed Java 21 REST API with JPA, Flyway schema migrations, and Spring Security on Render.

**Q2: How does authentication work between Next.js, Supabase, and Spring Boot?**
> Users authenticate on the frontend via Supabase Auth, which returns a signed JWT. Every API request to Spring Boot sends `Authorization: Bearer <token>`. `SupabaseJwtFilter` intercepts the request, `SupabaseJwtService` verifies the JWT using `SUPABASE_JWT_SECRET`, and sets the `UserPrincipal` in Spring Security's `SecurityContext`.

**Q3: What is Flyway and why is it used here?**
> Flyway versions and applies SQL schema migrations (`V1`, `V2`, `V3` in `db/migration/`) automatically when Spring Boot starts, ensuring local, Supabase, and Render environments stay in sync without manual SQL runs.

**Q4: Why are there two map files (`LeafletMap.tsx` and `LeafletMapInner.tsx`)?**
> Leaflet accesses browser-only globals like `window` and `document`. In Next.js, server-side rendering would crash if Leaflet were imported directly. `LeafletMap.tsx` uses `next/dynamic(..., { ssr: false })` to load `LeafletMapInner.tsx` only in the browser.

**Q5: How do you prevent unauthenticated users from posting or claiming food?**
> On the frontend, protected pages are wrapped in `<AuthGuard>`, which redirects unauthenticated or unauthorized roles to `/auth`. On the backend, `SecurityConfig` and `SupabaseJwtFilter` enforce JWT validation on protected `/api/**` endpoints.

**Q6: How does the delivery flow work after an NGO claims a listing?**
> The hotel sees the NGO's claim in `/hotel/listings` and picks either **Self-Delivery** (adds bonus points and lets the hotel mark **Delivered** directly) or **Assign Volunteer** (opens the pickup on `/volunteer` for a volunteer to accept, pick up, and deliver). Both sides see live status changes via `ListingProgressBar.tsx`.

**Q7: Why did you use the Supabase IPv4 Session Pooler URL instead of the direct `db.*.supabase.co` host on Render?**
> Render's free runtime network often cannot reach IPv6-only direct database hosts (`UnknownHostException` / `Network unreachable`). Supabase's Session Pooler (`aws-0-ap-south-1.pooler.supabase.com:5432`) supports IPv4 and works reliably from Render.

**Q8: How is the project deployed?**
> Monorepo on GitHub (`main` branch): **Vercel** builds `frontend/` automatically on push, **Render** builds `backend/Dockerfile` automatically on push, and **Supabase** hosts the PostgreSQL database and Auth service.
