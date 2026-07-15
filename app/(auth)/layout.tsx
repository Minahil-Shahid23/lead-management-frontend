// export default function AuthLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   return (
//     <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12">
//       <div className="w-full max-w-md space-y-6 rounded-xl bg-surface p-8 shadow-lg">
//         <div className="text-center">
//           <h1 className="text-2xl font-bold text-text">LeadFlow CRM</h1>
//           <p className="mt-1 text-sm text-text-muted">
//             Lead Management System
//           </p>
//         </div>
//         {children}
//       </div>
//     </div>
//   );
// }

import { BrandPanel } from "@/components/auth/BrandPanel";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <BrandPanel />

      <div className="flex w-full flex-col justify-center px-4 py-12 lg:w-1/2">
        {/* mobile-only brand mark, since BrandPanel is hidden below lg */}
        <div className="mb-8 text-center lg:hidden">
          <span className="text-lg font-semibold tracking-tight text-primary">
            LeadFlow <span className="text-accent-hover">CRM</span>
          </span>
        </div>

        <div className="mx-auto w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
