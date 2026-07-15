export function BrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-primary lg:flex lg:w-1/2 lg:flex-col lg:justify-between lg:p-12">
      {/* subtle dot grid background */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(circle, #FFFFFF 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10">
        <span className="text-lg font-semibold tracking-tight text-white">
          LeadFlow <span className="text-accent">CRM</span>
        </span>
      </div>

      {/* Signature illustration: scattered leads converging into a pipeline */}
      <div className="relative z-10 flex flex-1 items-center justify-center py-12">
        <svg width="320" height="280" viewBox="0 0 320 280" fill="none">
          {/* scattered lead dots at top, converging lines */}
          <circle cx="40" cy="30" r="5" fill="#F59E0B" />
          <circle cx="90" cy="15" r="4" fill="#FFFFFF" opacity="0.6" />
          <circle cx="140" cy="35" r="5" fill="#F59E0B" opacity="0.8" />
          <circle cx="200" cy="18" r="4" fill="#FFFFFF" opacity="0.5" />
          <circle cx="250" cy="32" r="5" fill="#F59E0B" />
          <circle cx="280" cy="12" r="4" fill="#FFFFFF" opacity="0.6" />

          <path d="M40 35 L150 130" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.5" />
          <path d="M90 20 L150 130" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.5" />
          <path d="M140 40 L155 130" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.5" />
          <path d="M200 23 L165 130" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.5" />
          <path d="M250 37 L170 130" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.5" />
          <path d="M280 17 L170 130" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.5" />

          {/* funnel body */}
          <path
            d="M110 130 L210 130 L185 200 L135 200 Z"
            fill="#F59E0B"
            fillOpacity="0.15"
            stroke="#F59E0B"
            strokeWidth="2"
          />

          {/* pipe down to a single qualified lead */}
          <rect x="152" y="200" width="16" height="40" fill="#F59E0B" fillOpacity="0.15" stroke="#F59E0B" strokeWidth="2" />

          <circle cx="160" cy="258" r="10" fill="#F59E0B" />
          <circle cx="160" cy="258" r="16" stroke="#F59E0B" strokeWidth="1.5" strokeOpacity="0.4" />
        </svg>
      </div>

      <div className="relative z-10 max-w-sm">
        <p className="text-xl font-medium leading-snug text-white">
          Every lead, tracked. Every deal, closer.
        </p>
        <p className="mt-2 text-sm text-white/60">
          One place to manage leads, follow-ups, and your team.
        </p>
      </div>
    </div>
  );
}