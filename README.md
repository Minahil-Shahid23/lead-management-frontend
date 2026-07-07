# Lead Management System (LMS) — Frontend
 
A modern, responsive Next.js frontend for a CRM-style lead management system, built with TypeScript and connected to a Node.js/Express/PostgreSQL backend via REST APIs.
 
## Tech Stack
 
- **Framework:** Next.js 16 — React framework (App Router, no src/ directory)
- **Language:** TypeScript
- **State Management:** Zustand — auth state (tokens, user) stored in-memory
- **Data Fetching & Caching:** TanStack Query (React Query) + Axios — for API data fetching and caching
- **Styling:** Tailwind CSS v4
- **UI Components:** Headless UI — accessible, unstyled components (dropdowns, modals, etc.)
## Project Structure
 
```
  app/               # Next.js App Router pages
    (auth)/          # Route group: login, register, verify-otp (shared layout)
    dashboard/       # Protected dashboard page
  components/        # Reusable UI components
    ui/              # Button, Input, OtpInput, Alert, LoadingSpinner
  hooks/             # Custom React hooks (useAuth, mutations)
  lib/               # Axios instance with 401 interceptor, QueryClient
  services/          # API service functions per endpoint
  store/             # Zustand auth store
  types/             # TypeScript types/interfaces
  proxy.ts           # Route-level proxy (Next.js 16 middleware replacement)
```
 
## Getting Started
 
### Before you start
 
Make sure you have:
 
- Node.js 20 or newer
- npm
### 1. Install dependencies
 
```bash
git clone https://github.com/Shakir2005-s/lead-management-system.git
cd lead-management-system/frontend
npm install
```
 
### 2. Configure environment variables
 
```bash
cp .env.example .env.local
```
 
 
### 3. Start the development server
 
```bash
npm run dev -- -p 3001
```
 
The app will be available at [http://localhost:3001](http://localhost:3001). Port 3000 is reserved for the backend Express server.
  
## Scripts
 
- `npm run dev` — start the development server
- `npm run build` — build the app for production
- `npm run start` — run the production build
- `npm run lint` — lint and auto-fix code
- `npm run format` — format the codebase
## Auth Flow (as built)
  
The authentication system uses a two-step OTP-based flow for both registration and login:

0. **Setup Wizard** (`/setup`) — On first run, when no admin exists, the app redirects to `/setup`. The first user creates the admin account with a single POST to `/auth/setup`. No OTP required for setup (email is automatically verified). After setup, all future visits go through normal login.
  
1. **Register** (`/register`) — user enters fullName, email, and password. POST to `/auth/register`. On success, redirects to `/verify-otp?userId=...&purpose=register`.
2. **Verify Email** (`/verify-otp`) — user enters 6-digit OTP (auto-advance + paste support). POST to `/auth/verify-email`. On success, tokens are stored in-memory (Zustand) and the user lands on `/dashboard`.
3. **Login** (`/login`) — user enters email and password. POST to `/auth/login`. On success, redirects to `/verify-otp?userId=...&purpose=login`.
4. **Verify Login OTP** (`/verify-otp`) — same UI, POST to `/auth/verify-login`. On success, tokens stored, redirected to `/dashboard`.
5. **Dashboard** (`/dashboard`) — protected page showing user profile (name, email, role) with a working logout button.
6. **Logout** — POST to `/auth/logout` (Authorization header + refreshToken in body). Clears in-memory state and sessionStorage, redirects to `/login`.
7. **Token Refresh** — Axios response interceptor catches 401 errors, silently calls `/auth/refresh` with the stored refresh token, retries the original request once, and redirects to `/login` if refresh fails.
8. **Session Restore** — On page load, the app reads the refresh token from sessionStorage, calls `/auth/refresh` to obtain new tokens, then fetches the user profile via `/users/me` to restore the session without requiring re-login.

Access tokens are kept in-memory (Zustand). Refresh tokens are stored in sessionStorage (survives page refresh within the browser session, cleared when the tab closes).

### Invitation Onboarding (Admin-Invited Users)

ADMIN users can invite new users via the `/invite` page. The invitation flow:

1. **Admin creates invitation** — POST to `/invitations` with target email and role.
2. **Invited user receives email** — contains a link to `/accept-invite?token=...`.
3. **Accept invitation** (`/accept-invite`) — user enters fullName and password. POST to `/invitations/accept` with the token from the URL. Creates the account with `isEmailVerified=true` (token proves email ownership). No OTP required.
4. **Sign in** — user proceeds to `/login` and uses their email + chosen password.

### Auth Endpoints (base: `http://localhost:3000/api/v1`)
  
| Endpoint | Method | Purpose | Auth |
|---|---|---|---|
| `/auth/setup-status` | GET | Check if setup is complete | Public |
| `/auth/setup` | POST | Create first admin account | Public (first run only) |
| `/auth/register` | POST | Create account | Public |
| `/auth/verify-email` | POST | Verify registration OTP | Public |
| `/auth/login` | POST | Login (sends OTP) | Public |
| `/auth/verify-login` | POST | Verify login OTP | Public |
| `/auth/refresh` | POST | Rotate tokens | Public |
| `/auth/logout` | POST | Revoke refresh token | Auth |
| `/auth/forgot-password` | POST | Request password reset OTP | Public |
| `/auth/verify-reset` | POST | Verify reset OTP | Public |
| `/auth/reset-password` | POST | Set new password | Public |
| `/users/me` | GET | Get current user profile | Auth |
| `/invitations/accept` | POST | Accept invitation | Public (token-based) |
| `/invitations/validate` | GET | Validate invitation token | Public |
 
## API Integration
 
This frontend communicates with the backend via REST APIs, all prefixed with `/api/v1`, using TanStack Query for fetching and caching data. Authenticated requests include a bearer token:
 
```
Authorization: Bearer <token>
```
 
Key API groups consumed:
  
- **Setup:** setup-status, setup (first-run admin creation)
- **Auth:** register, verify-email, login, verify-login, refresh, logout, forgot-password, verify-reset, reset-password
- **Invitations:** accept, validate (public); create, list, revoke (admin only)
- **Users:** profile (me), user management (admin only)
- **Leads:** CRUD, search, filter, pagination, activity log
See the [backend README](https://github.com/Shakir2005-s/lead-management-system) for full API documentation.
 
## Git Workflow for Contributors
 
Use the following branch naming pattern:
 
- `main` — stable branch
- `develop` — integration branch
- `feature/` — new feature work
- `bugfix/` — bug fixes
Example:
 
```bash
git checkout develop
git pull
git checkout -b feature/lead-dashboard
```
 
Commit messages should follow Conventional Commits, for example:
 
- `feat(dashboard): add lead status filter`
- `fix(auth): fix token refresh issue`
- `docs(readme): improve setup guide`
## RBAC (Role-Based Access Control)

Two roles exist. The UI adjusts available pages based on the user's role:

| Role | Pages | Description |
|---|---|---|
| ADMIN | Dashboard, Users, Leads, Invite | Full access to all features |
| SALES_AGENT | Dashboard, Leads (own only) | Can manage only their assigned leads |

Self-registration always creates SALES_AGENT. Only ADMIN users can create other ADMIN users (via the invitation system).

## Known Limitations

- **Forgot/Reset Password UI:** Backend endpoints (`/auth/forgot-password`, `/auth/verify-reset`, `/auth/reset-password`) exist but have no frontend screens yet. Users must rely on backend API directly or wait for future implementation.
- **Logout Verification:** The logout endpoint (`/auth/logout`) was verified via curl during development but the UI logout flow (which relies on the Axios interceptor and client-side state clearing) has not been independently tested against a fresh backend session in a browser. The client JS handles errors gracefully (clears state and redirects even on API failure).
- **Route Protection:** Auth guards are implemented client-side (via `useAuthGuard` and `useGuestGuard` hooks). The Next.js `proxy.ts` file exists but is a pass-through since tokens live in client-side memory. Full server-side route protection would require httpOnly cookies or a server-side session store.
- **No role selector on registration:** The backend ignores the client-supplied `role` field, so the register form intentionally omits a role selector to prevent self-assignment of ADMIN.
- **OTP delivery:** OTP codes are sent via email (Gmail SMTP). In development, codes can be read from the `otps` table in PostgreSQL.

## Notes
 
The project uses Zustand (`store/`) for lightweight state management and TanStack Query for data fetching/caching so the UI stays in sync with the backend. UI components are built with Headless UI on top of Tailwind CSS for accessible, consistent styling across the app.
