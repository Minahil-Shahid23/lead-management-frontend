export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-xl bg-surface p-8 shadow-lg">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text">LeadFlow CRM</h1>
          <p className="mt-1 text-sm text-text-muted">
            Lead Management System
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
