'use client';

import { useState, useRef, useEffect, useMemo } from 'react';

interface Country {
  code: string;
  name: string;
  iso: string;
}

const COUNTRIES: Country[] = [
  { code: '+1', name: 'United States', iso: 'US' },
  { code: '+1', name: 'Canada', iso: 'CA' },
  { code: '+44', name: 'United Kingdom', iso: 'GB' },
  { code: '+61', name: 'Australia', iso: 'AU' },
  { code: '+64', name: 'New Zealand', iso: 'NZ' },
  { code: '+81', name: 'Japan', iso: 'JP' },
  { code: '+82', name: 'South Korea', iso: 'KR' },
  { code: '+86', name: 'China', iso: 'CN' },
  { code: '+91', name: 'India', iso: 'IN' },
  { code: '+92', name: 'Pakistan', iso: 'PK' },
  { code: '+93', name: 'Afghanistan', iso: 'AF' },
  { code: '+60', name: 'Malaysia', iso: 'MY' },
  { code: '+62', name: 'Indonesia', iso: 'ID' },
  { code: '+63', name: 'Philippines', iso: 'PH' },
  { code: '+65', name: 'Singapore', iso: 'SG' },
  { code: '+66', name: 'Thailand', iso: 'TH' },
  { code: '+84', name: 'Vietnam', iso: 'VN' },
  { code: '+90', name: 'Turkey', iso: 'TR' },
  { code: '+966', name: 'Saudi Arabia', iso: 'SA' },
  { code: '+971', name: 'United Arab Emirates', iso: 'AE' },
  { code: '+972', name: 'Israel', iso: 'IL' },
  { code: '+20', name: 'Egypt', iso: 'EG' },
  { code: '+27', name: 'South Africa', iso: 'ZA' },
  { code: '+234', name: 'Nigeria', iso: 'NG' },
  { code: '+254', name: 'Kenya', iso: 'KE' },
  { code: '+33', name: 'France', iso: 'FR' },
  { code: '+34', name: 'Spain', iso: 'ES' },
  { code: '+39', name: 'Italy', iso: 'IT' },
  { code: '+49', name: 'Germany', iso: 'DE' },
  { code: '+31', name: 'Netherlands', iso: 'NL' },
  { code: '+46', name: 'Sweden', iso: 'SE' },
  { code: '+47', name: 'Norway', iso: 'NO' },
  { code: '+48', name: 'Poland', iso: 'PL' },
  { code: '+351', name: 'Portugal', iso: 'PT' },
  { code: '+41', name: 'Switzerland', iso: 'CH' },
  { code: '+43', name: 'Austria', iso: 'AT' },
  { code: '+32', name: 'Belgium', iso: 'BE' },
  { code: '+45', name: 'Denmark', iso: 'DK' },
  { code: '+358', name: 'Finland', iso: 'FI' },
  { code: '+353', name: 'Ireland', iso: 'IE' },
  { code: '+52', name: 'Mexico', iso: 'MX' },
  { code: '+55', name: 'Brazil', iso: 'BR' },
  { code: '+56', name: 'Chile', iso: 'CL' },
  { code: '+57', name: 'Colombia', iso: 'CO' },
  { code: '+54', name: 'Argentina', iso: 'AR' },
  { code: '+7', name: 'Russia', iso: 'RU' },
];

const DEDUPED_COUNTRIES = COUNTRIES.filter(
  (item, index, self) => index === self.findIndex((c) => c.code === item.code && c.iso === item.iso),
);

interface PhoneInputProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
}

export default function PhoneInput({
  label,
  value,
  onChange,
  placeholder = 'Phone number',
  required,
  error,
}: PhoneInputProps) {
  const parts = value ? value.match(/^(\+\d+)(.*)$/) : null;
  const [selectedCode, setSelectedCode] = useState(parts ? parts[1] : '+1');
  const [localNumber, setLocalNumber] = useState(parts ? parts[2] : value || '');
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectedCountry = useMemo(
    () => DEDUPED_COUNTRIES.find((c) => c.code === selectedCode) || DEDUPED_COUNTRIES[0],
    [selectedCode],
  );

  const filtered = useMemo(() => {
    if (!search.trim()) return DEDUPED_COUNTRIES;
    const q = search.toLowerCase();
    return DEDUPED_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.iso.toLowerCase().includes(q) ||
        c.code.includes(q),
    );
  }, [search]);

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;
    function handleClick(e: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setSearch('');
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setSearch('');
      }
    }
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  // Auto-focus search when opened
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => searchRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  function handleCodeChange(code: string, iso: string) {
    setSelectedCode(code);
    onChange(code + localNumber);
    setIsOpen(false);
    setSearch('');
  }

  function handleNumberChange(num: string) {
    const cleaned = num.replace(/[^0-9]/g, '');
    setLocalNumber(cleaned);
    onChange(selectedCode + cleaned);
  }

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-text-secondary">
          {label}
          {required && <span className="text-error ml-0.5">*</span>}
        </label>
      )}

      <div className="flex gap-2">
        {/* Trigger + dropdown wrapper */}
        <div className="relative w-28 shrink-0 sm:w-32">
          {/* Trigger button */}
          <button
            ref={triggerRef}
            type="button"
            onClick={() => { setIsOpen(!isOpen); setSearch(''); }}
            className={`
              flex h-11 w-full items-center justify-between gap-1.5
              rounded-lg border bg-surface px-2.5 py-2 text-sm text-text
              transition-colors focus:outline-none focus:ring-2 focus:ring-primary-ring
              ${isOpen ? 'border-primary ring-2 ring-primary-ring' : 'border-border'}
            `}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
          >
            <span className="truncate">{selectedCountry.iso} +{selectedCountry.code.replace('+', '')}</span>
            <svg className={`h-4 w-4 shrink-0 text-text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </button>

          {/* Dropdown panel — no flexbox, panel scrolls as a unit with sticky search header */}
          {isOpen && (
            <>
              {/* Backdrop — viewport overlay for click-outside; pointer-events-none on desktop so trigger remains clickable */}
              <div className="fixed inset-0 z-[9998] bg-black/30 sm:pointer-events-none sm:bg-transparent" />

              {/* Panel: bottom-sheet on mobile (fixed, 50vh), floating below trigger on desktop (absolute, max-h-80) */}
              <div
                ref={panelRef}
                className={`
                  fixed z-[9999] bg-surface border border-border shadow-lg
                  bottom-0 left-0 right-0 h-[50vh] rounded-t-xl
                  sm:absolute sm:top-full sm:bottom-auto sm:left-0 sm:right-auto sm:mt-1 sm:w-full sm:max-h-80 sm:rounded-lg
                  overflow-hidden overflow-y-auto overscroll-contain
                `}
                role="listbox"
              >
                {/* Sticky header: drag handle (mobile) + search — stays pinned at top while list scrolls */}
                <div className="sticky top-0 z-10 bg-surface">
                  <div className="flex justify-center pt-2 sm:hidden">
                    <div className="h-1 w-8 rounded-full bg-border" />
                  </div>
                  <div className="p-2">
                    <div className="relative">
                      <svg className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                      </svg>
                      <input
                        ref={searchRef}
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search country or code..."
                        className="w-full rounded-lg border border-border bg-surface py-2 pl-8 pr-3 text-sm text-text placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-ring"
                      />
                    </div>
                  </div>
                </div>

                {/* Country list — no flex needed, lives inside the scrollable panel */}
                <div className="px-1 py-2">
                  {filtered.length === 0 ? (
                    <p className="px-3 py-4 text-center text-sm text-text-muted">No countries found</p>
                  ) : (
                    filtered.map((country) => {
                      const isSelected = country.code === selectedCode && country.iso === selectedCountry.iso;
                      return (
                        <button
                          key={`${country.iso}-${country.code}`}
                          type="button"
                          onClick={() => handleCodeChange(country.code, country.iso)}
                          className={`
                            flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm
                            transition-colors
                            ${isSelected ? 'bg-primary-light text-primary font-medium' : 'text-text hover:bg-border-light'}
                          `}
                          role="option"
                          aria-selected={isSelected}
                        >
                          <span className="w-8 shrink-0 text-xs font-medium text-text-muted">{country.iso}</span>
                          <span className="flex-1 truncate">{country.name}</span>
                          <span className="shrink-0 text-xs text-text-muted">{country.code}</span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Phone number input */}
        <input
          type="tel"
          value={localNumber}
          onChange={(e) => handleNumberChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          className="h-11 flex-1 min-w-0 rounded-lg border border-border px-3 py-2.5 text-sm text-text bg-surface focus:outline-none focus:ring-2 focus:ring-primary-ring"
        />
      </div>

      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  );
}
