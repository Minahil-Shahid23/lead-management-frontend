# Lead Management System (LMS) — Frontend
 
A modern, responsive Next.js frontend for a CRM-style lead management system, built with TypeScript and connected to a Node.js/Express/PostgreSQL backend via REST APIs.
 
## Tech Stack
 
- **Framework:** Next.js — React framework (better performance, SEO friendly)
- **Language:** TypeScript
- **State Management:** Zustand — a simpler alternative to Redux
- **Data Fetching & Caching:** TanStack Query (React Query) — for API data fetching and caching
- **Styling:** Tailwind CSS
- **UI Components:** Headless UI — accessible, unstyled components (dropdowns, modals, etc.)
## Project Structure
 
```
  app/               # Next.js App Router pages
  components/        # Reusable UI components
  hooks/             # Custom React hooks
  lib/               # Utility functions, API client setup
  store/             # Zustand state management stores
  types/             # TypeScript types/interfaces
```
 
## Getting Started
 
### Before you start
 
Make sure you have:
 
- Node.js 20 or newer
- npm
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
 
 
### 3. Start the development server
 
```bash
npm run dev
```
 
The app will be available at [http://localhost:3001](http://localhost:3001) (or the port shown in your terminal).
  
## Scripts
 
- `npm run dev` — start the development server
- `npm run build` — build the app for production
- `npm run start` — run the production build
- `npm run lint` — lint and auto-fix code
- `npm run format` — format the codebase
## API Integration
 
This frontend communicates with the backend via REST APIs, all prefixed with `/api/v1`, using TanStack Query for fetching and caching data. Authenticated requests include a bearer token:
 
```
Authorization: Bearer <token>
```
 
Key API groups consumed:
 
- **Auth:** login, register
- **Users:** profile, user management (admin only)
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
## Notes
 
The project uses Zustand (`store/`) for lightweight state management and TanStack Query for data fetching/caching so the UI stays in sync with the backend. UI components are built with Headless UI on top of Tailwind CSS for accessible, consistent styling across the app.
