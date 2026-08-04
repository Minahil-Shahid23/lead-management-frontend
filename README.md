# Lead Management System (LMS) — Frontend
 
A modern, responsive Next.js frontend for a CRM-style lead management system, built with TypeScript and connected to a Node.js/Express/PostgreSQL backend via REST APIs.
 
## Tech Stack
 
- Framework: Next.js 16 (App Router, Turbopack)
- Language: TypeScript
- State Management: Zustand — auth state (user, session)
- Data Fetching & Caching: TanStack Query (React Query) + Axios
- Styling: Tailwind CSS v4
- UI Components: Headless UI — accessible, unstyled components (dropdowns, modals, etc.)
## Features
 
- OTP-based registration, login, and password reset flows
- First-run Admin Setup Wizard
- 7-step guided Onboarding wizard (Organization, Payment, Team Invite, Leads, Complete)
- Role-based dashboards for ADMIN and SALES_AGENT
- Lead management: list, search, filter, pagination, status updates, assignment
- Lead detail view with activity timeline
- Public lead-capture form (no login required) per organization
- Team invitations (Admin-only)
- Organization Settings (business info, working hours, team, billing)
- AI-powered knowledge base search (RAG) for semantic FAQ/service lookup
## Project Structure
 
```text
app/
  (auth)/            # Route group: login, forgot-password, reset-password, verify-otp, verify-reset (shared layout)
  accept-invite/      # Invitation acceptance flow
  setup/               # First-run admin setup wizard
  onboarding/
    (steps)/           # Organization, payment, team-invite, working-hours, complete-setup
    success/
  dashboard/           # Role-based dashboard (stats, activity, team performance)
  leads/               # Leads list + [id] detail page
  public-form/
    [organizationId]/  # Public, unauthenticated lead-capture form
  invite/              # Admin: send team invitations
  settings/            # Organization settings (business, hours, team, billing)
  layout.tsx
  page.tsx             # Root redirect (dashboard or login)
components/
  auth/                # BrandPanel (shared auth/onboarding illustration panel)
  layout/              # Sidebar, SidebarLayout
  leads/                # LeadForm, LeadDialog, LeadDetailsCard, LeadActivityTimeline, ImportLeadDialog, DeleteLeadDialog
  onboarding/           # BusinessForm, HoursForm, PaymentForm
  settings/             # BusinessInfoForm, WorkingHoursForm, TeamInviteForm, BillingForm
  ui/                   # Button, Input, Select, OtpInput, PhoneInput, Alert, LoadingSpinner
  providers.tsx          # React Query provider
hooks/
  leads/                # useLeads, useCreateLead, useUpdateLead, useDeleteLead, useAgents, useLeadActivity, useImportLeads
  onboarding/           # useBusinessOnboarding, useWorkingHours, useTeamInvite, usePayment, useCompleteSetup
  useAuth.ts, useLogin.ts, useLogout.ts, useResendOtp.ts
lib/                    # Axios instance (401 interceptor), QueryClient, onboarding step config
services/               # API service functions per feature (auth, lead, onboarding, dashboard, settings)
store/                  # Zustand auth store
types/                  # Shared TypeScript types/interfaces
proxy.ts                # Route-level proxy (Next.js 16 middleware replacement)
```
 
## Getting Started
 
### Before you start
 
Make sure you have:
 
- Node.js 20 or newer
- npm
- The backend running locally (see backend README) at `http://localhost:3000`
### 1. Install dependencies
 
```bash
git clone https://github.com/Minahil-Shahid23/lead-management-frontend.git
cd lead-management-frontend
npm install
```
 
### 2. Configure environment variables
 
```bash
cp .env.example .env.local
```
 
Point `NEXT_PUBLIC_API_URL` (or equivalent) at your backend, e.g. `http://localhost:3000/api/v1`.
 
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
 
0. **Setup Wizard** (`/setup`) — on first run, when no admin exists, the first user creates the admin account via `/auth/setup`. Email is auto-verified; OTP is sent for confirmation before continuing.
1. **Login** (`/login`) — email + password. POST `/auth/login` sends an OTP, redirects to `/verify-otp?userId=...&purpose=login`.
2. **Verify OTP** (`/verify-otp`) — 6-digit code (auto-advance + paste support). POST `/auth/verify-login`. On success, session is established and the user lands on `/dashboard`.
3. **Forgot Password** (`/forgot-password`) → **Verify Reset** (`/verify-reset`) → **Reset Password** (`/reset-password`) — OTP-based reset flow using a short-lived reset token.
4. **Logout** — revokes the session server-side and redirects to `/login`.
5. **Session Restore** — on page load, the app calls `/users/me` to restore the session (including `organizationId`) without requiring re-login.
### Invitation Onboarding (Admin-Invited Users)
 
ADMIN users invite new users via the `/invite` page:
 
1. Admin creates an invitation (email + role) — POST `/invitations`.
2. Invited user receives an email with a link to `/accept-invite?token=...`.
3. User sets their name and password — POST `/invitations/accept`. Account is created with `isEmailVerified=true`.
4. User signs in normally via `/login`.
## Onboarding Wizard
 
After Setup, Admins are guided through a multi-step wizard before reaching the dashboard:
 
1. **Organization** — business name, industry, size, location, timezone
2. **Working Hours** — weekly availability per day
3. **Team Invite** — optional, invite Sales Agents (skippable)
4. **Payment** — Stripe checkout or "Skip for now"
5. **Complete Setup** — finalizes onboarding and redirects to `/dashboard`
Progress is persisted server-side; refreshing or returning later resumes at the correct step.
 
## Leads
 
- **List** (`/leads`) — search by name/email, filter by status, paginated. Admins see all organization leads; Sales Agents see only leads assigned to them.
- **Assign** — Admins can assign any lead to a Sales Agent from a dropdown (agent list fetched via `/users?role=SALES_AGENT`).
- **Status** — inline status updates (New, Contacted, Converted, Lost) trigger an activity log entry.
- **Detail** (`/leads/[id]`) — full lead info plus an activity timeline.
- **Public Capture** (`/public-form/[organizationId]`) — unauthenticated form for customers to submit a lead directly into an organization's pipeline; rate-limited on the backend.
## Dashboard
 
Role-aware overview page:
 
- Total leads, status breakdown (bar chart)
- Team performance breakdown (Admin only)
- Recent activity feed
- Admin's shareable public lead-capture link with copy-to-clipboard
## Settings (Admin only)
 
- **Business Info** — edit organization details set during onboarding
- **Working Hours** — update weekly availability
- **Team** — send/manage invitations
- **Billing** — view/change subscription plan (Stripe)
- **Knowledge Base** — manage FAQs/services used for AI-powered semantic search (RAG) on the public lead form's assistant
## API Integration
 
This frontend communicates with the backend via REST APIs, all prefixed with `/api/v1`, using TanStack Query for fetching/caching and Axios for requests. Authenticated requests include a bearer token / session credential automatically via the Axios instance's interceptor, which also handles silent token refresh on 401 responses.
 
Key API groups consumed:
 
- **Setup:** setup-status, setup
- **Auth:** login, verify-login, refresh, logout, forgot-password, verify-reset, reset-password
- **Invitations:** create, list, revoke (admin); validate, accept (public)
- **Users:** profile (`me`), list agents (admin)
- **Onboarding:** get state, organization, working-hours, team, payment/skip, complete
- **Leads:** CRUD, search, filter, pagination, activity log, assignment
- **Public Leads:** capture (unauthenticated, rate-limited)
- **Dashboard:** aggregated stats
- **Settings:** organization, team invitations, billing, knowledge base (RAG)
See the [backend README](https://github.com/Shakir2005-s/lead-management-system) for full API documentation.
 
## RBAC (Role-Based Access Control)
 
Two roles exist. The UI adjusts available pages and actions based on the user's role:
 
| Role | Pages | Description |
|---|---|---|
| ADMIN | Dashboard, Leads (all), Invite, Settings | Full access: assign leads, manage team, manage organization, manage billing and knowledge base |
| SALES_AGENT | Dashboard, Leads (own only) | Can view and update only leads assigned to them |
 
Only ADMIN users can create other ADMIN users, via the invitation system.
 
## Git Workflow for Contributors
 
Use the following branch naming pattern:
 
- `main` — stable branch
- `feature/<feature-name>` — new feature work
- `bugfix/<issue-name>` — bug fixes
Example:
 
```bash
git checkout main
git pull
git checkout -b feature/lead-import
```
 
Commit messages should follow Conventional Commits, for example:
 
- `feat(leads): add lead assignment dropdown`
- `fix(auth): fix session restore losing organizationId`
- `docs(readme): document leads module`
## Known Limitations
 
- **Real-time updates:** lead/dashboard data refreshes via query invalidation after mutations, not via websockets — another user's changes won't appear until a refetch.
- **Knowledge Base (RAG):** retrieval and embedding generation are implemented; a full conversational chatbot UI is a planned next step.
- **Route protection:** guarded client-side via `useAuthGuard` / `useGuestGuard` hooks alongside `proxy.ts`.
## Notes
 
The project uses Zustand (`store/`) for lightweight auth state and TanStack Query for data fetching/caching so the UI stays in sync with the backend. UI components are built with Headless UI on top of Tailwind CSS for accessible, consistent styling across the app.
