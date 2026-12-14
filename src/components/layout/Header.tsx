export function Header() {
  return (
    <header className="border-b border-armor-300 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
        <div className="flex items-center gap-3">
          <svg
            width="34"
            height="34"
            viewBox="0 0 34 34"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="1" y="1" width="32" height="32" rx="4" fill="#0B1B3A" />
            <path d="M6 24 L14.5 9 H20 L11.5 24 Z" fill="#FFFFFF" />
            <path d="M15 25 L23.5 10 H27 L18.5 25 Z" fill="#1B4FD8" />
            <path d="M23.5 25 L29 16 V25 Z" fill="#D7263D" />
            <path d="M7.5 26 L10 22 L12.5 26 Z" fill="#F5C518" />
          </svg>
          <div className="flex flex-col leading-tight">
            <span className="text-xl font-bold tracking-tight text-ink">purqr</span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-500 sm:block">
              QR Code Generator
            </span>
          </div>
        </div>
        <div className="hidden items-center gap-2 rounded-sm border border-armor-300 bg-armor-50 px-2.5 py-1.5 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-sun" aria-hidden="true" />
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink-600">
            PNG · SVG · PDF
          </span>
        </div>
      </div>
      <div className="flex h-[3px] w-full" aria-hidden="true">
        <span className="h-full flex-1 bg-cobalt" />
        <span className="h-full w-16 bg-crimson sm:w-24" />
        <span className="h-full w-8 bg-sun sm:w-12" />
      </div>
    </header>
  );
}
