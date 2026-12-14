export function Footer() {
  return (
    <footer className="mt-10 border-t border-armor-300 bg-white/70">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-1 px-4 py-5 text-xs text-ink-500 sm:flex-row">
        <span>
          © {new Date().getFullYear()} purqr — Generate QR codes in PNG, SVG, and PDF
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400">
          Design · Preview · Export
        </span>
      </div>
    </footer>
  );
}
