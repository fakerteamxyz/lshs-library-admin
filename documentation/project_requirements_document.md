# Project Requirements Document (PRD)

## 1. Project Overview

The **lshs-library-admin** project is a web-based administrative panel for a library system. It provides library staff with a secure interface to sign up, sign in, and access a central dashboard where they can view key metrics and manage library data. The first version focuses on user authentication and a dynamic overview dashboard powered by a static data source. This solves the core problem of lacking a dedicated, easy-to-use admin portal that aggregates library information in one place.

This interface is being built to streamline daily administrative tasks, improve data visibility, and enforce secure access control for staff members. Key objectives include:

- **Security**: Only authenticated administrators can enter the system.
- **Usability**: A clean, intuitive sign-in/sign-up flow and dashboard layout.
- **Performance**: Fast page loads (<2 seconds) and responsive UI on desktop and mobile.
- **Maintainability**: A clear file structure (Next.js App Router) and TypeScript for type safety.

Success will be measured by meeting these objectives, passing security checks, and delivering a stable MVP that library staff can use to authenticate and review library statistics.

---

## 2. In-Scope vs. Out-of-Scope

### In-Scope (Version 1)

- User sign-up page and form (email, password).
- User sign-in page and form (email, password).
- API routes under `/api/auth/route.ts` for handling sign-up and sign-in requests.
- Session management using JWT tokens or HttpOnly cookies.
- Dashboard page that fetches and displays data from a local `data.json` file.
- Global layout (`app/layout.tsx`) and page-specific layouts (`sign-in`, `sign-up`, `dashboard`).
- Global and theme CSS (`globals.css`, `theme.css`).
- Basic error handling (form validation, API error messages).
- Responsive design for common screen sizes.

### Out-of-Scope (Later Phases)

- Full CRUD (Create, Read, Update, Delete) operations for books, users, and loans.
- Database integration (PostgreSQL, MongoDB, etc.) and ORM setup.
- Role-based access control (beyond single admin role).
- Email verification, password reset flows.
- Reporting and export (CSV/PDF) features.
- Real-time updates or WebSocket integrations.
- Integration with third-party library management systems.

---

## 3. User Flow

When a new administrator arrives, they land on the **Sign Up** page (`/sign-up`). They enter their email and password, submit the form, and the frontend sends a POST request to `/api/auth/route.ts`. The server validates input, hashes the password, creates a new user record (future DB), and returns a session token via an HttpOnly cookie. Upon success, the user is redirected to the **Dashboard**.

If an existing user visits, they go to the **Sign In** page (`/sign-in`), fill out credentials, and submit. The credentials are posted to the same API route, which verifies them and returns a session token. On successful login, the user lands on the **Dashboard** (`/dashboard`). The dashboard layout features a left sidebar (navigation placeholder) and a main content area that reads from `data.json` and displays library metrics or lists. Users can log out, which clears the session cookie and reroutes them to the **Sign In** page.

---

## 4. Core Features

- **Authentication Module**
  - Sign-up form (email, password) with client-side validation.
  - Sign-in form (email, password) with client-side validation.
  - API endpoint `/api/auth/route.ts` for POST requests.
  - Secure password hashing (e.g., bcrypt) and session token issuance.
  - HttpOnly cookie or JWT storage for session management.

- **Dashboard Module**
  - Static `data.json` loader to simulate library stats.
  - Dashboard layout with sidebar and main content area.
  - Dynamic rendering of metrics (book count, user sign-ups, etc.).
  - Loading and error states for data fetch.

- **Global Layout & Styling**
  - `app/layout.tsx` for header, footer placeholders.
  - `globals.css` for base typography and spacing.
  - `theme.css` for color palette and design tokens.

- **Routing & Navigation**
  - File-based routing via Next.js App Router.
  - Route guards: redirect unauthenticated users to sign-in.

- **Error Handling & Feedback**
  - Inline form validation errors.
  - Toast or banner notifications for API errors/success.

---

## 5. Tech Stack & Tools

- **Framework**: Next.js 14+ (App Router) with file-based routing.
- **Language**: TypeScript & React.
- **API Layer**: Next.js API Routes (`/api/auth/route.ts`).
- **Styling**: Plain CSS (globals.css, theme.css). Option to migrate to CSS Modules or utility CSS later.
- **Authentication**: bcrypt or argon2 for hashing, JWT or HttpOnly cookies for sessions.
- **Environment**: Node.js v18+, supported on Vercel or similar hosting.
- **IDE & Plugins**: VSCode with ESLint, Prettier, TypeScript extensions.

---

## 6. Non-Functional Requirements

- **Performance**: 
  - First Contentful Paint (FCP) <1.5s on 3G.
  - API response time <200ms under normal load.
- **Security**: 
  - Enforce HTTPS; secure cookies (HttpOnly, Secure, SameSite).
  - Rate limit login attempts (e.g., 5 attempts per minute).
  - Sanitize and validate all inputs (use Zod or Yup).
  - Content Security Policy (CSP) headers.
- **Usability**: 
  - WCAG 2.1 AA accessibility standards.
  - Mobile-first responsive design.
- **Maintainability**: 
  - TypeScript strict mode enabled.
  - Organized folder structure.
- **Scalability**: 
  - Ready for database integration and additional API routes.

---

## 7. Constraints & Assumptions

- The project will run in a Next.js environment with Node.js v18+.
- No external database is configured yet; `data.json` is a placeholder.
- Future database and ORM configuration are out of scope for v1.
- Secure environment variables (`JWT_SECRET`, bcrypt salt) must be set by deployment.
- Assumes library staff will use modern browsers (Chrome, Firefox, Edge).

---

## 8. Known Issues & Potential Pitfalls

- **Static Data Placeholder**: Relying on `data.json` means no live updates. Mitigation: abstract data fetch behind a service layer so you can swap in real API later.
- **Authentication Hardening**: Without a database, user persistence is in memory or flat files—this won’t scale. Plan for a DB soon.
- **API Rate Limits**: Next.js API routes share resource limits. If auth traffic spikes, consider a dedicated auth microservice or serverless function tuning.
- **CORS & CSRF**: Although API routes live in the same origin, future cross-origin requests may need explicit CORS and CSRF tokens.

By following this PRD, the AI model or development team has all the clarity needed to implement the first version of **lshs-library-admin** without ambiguity. Subsequent technical docs (Tech Stack, Frontend Guidelines, Backend Structure) can be derived directly from these requirements.