// "use client";

// import { useAuthGuard } from "@/hooks/useAuth";
// import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
// import { Sidebar } from "./Sidebar";

// export function SidebarLayout({ children }: { children: React.ReactNode }) {
//   const { isAuthenticated, isLoading } = useAuthGuard();

//   if (isLoading) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-bg">
//         <LoadingSpinner size="lg" />
//       </div>
//     );
//   }

//   if (!isAuthenticated) return null;

//   return (
//     <div className="flex min-h-screen bg-bg">
//       <Sidebar />
//       <main className="flex-1 ml-64 p-6 lg:p-8">
//         {children}
//       </main>
//     </div>
//   );
// }


"use client";

import { useState } from "react";
import { useAuthGuard } from "@/hooks/useAuth";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Sidebar } from "./Sidebar";

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthGuard();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 lg:hidden">
        <span className="text-lg font-bold tracking-tight text-text">
          LeadFlow <span className="text-accent-hover">CRM</span>
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-text-secondary hover:bg-border-light"
          aria-label="Open menu"
        >
          <MenuIcon className="h-6 w-6" />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-72 shadow-lg">
            <div className="flex justify-end px-3 pt-3">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-2 text-text-secondary hover:bg-border-light"
                aria-label="Close menu"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex">
        {/* Desktop fixed sidebar */}
        <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-border shadow-lg lg:block">
          <Sidebar />
        </aside>

        <main className="flex-1 p-4 sm:p-6 lg:ml-64 lg:p-8">{children}</main>
      </div>
    </div>
  );
}