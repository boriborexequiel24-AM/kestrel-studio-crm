// The Kestrel Studio mark: a K whose upper arm is swept back as a teal wing, on an ink tile.
// The same drawing is app/icon.svg and the landing page's .kmark.
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#18181B" />
      <rect x="7" y="7" width="4" height="18" rx="1" fill="#F7F6F2" />
      <path d="M11 17.2 23.6 6.6l1.8 2.6L12.6 19.6z" fill="#5EEAD4" />
      <path d="M13.2 16.6 23.8 25h-4.6l-8.2-6.6z" fill="#F7F6F2" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[16px] leading-tight font-semibold tracking-[-0.01em] whitespace-nowrap">Kestrel Studio</span>
    </span>
  );
}
