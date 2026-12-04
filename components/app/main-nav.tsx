"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Building2, House, SquareKanban, Repeat } from "lucide-react";

const ITEMS = [
  { href: "/home", label: "Home", icon: House, also: [] },
  // A Deal opens over the Pipeline at its own route.
  { href: "/pipeline", label: "Pipeline", icon: SquareKanban, also: ["/deals"] },
  { href: "/companies", label: "Companies", icon: Building2, also: [] },
  { href: "/retainers", label: "Retainers", icon: Repeat, also: [] },
] as const;

function isUnder(pathname: string, base: string) {
  return pathname === base || pathname.startsWith(`${base}/`);
}

/** `vertical`: the sidebar's list, with an icon beside each name. */
type NavProps = { className?: string; vertical?: boolean };

// On dynamic routes the current path is only known at request time, so the
// nav first renders without a highlight and then marks the active item.
export function MainNav(props: NavProps) {
  return (
    <Suspense fallback={<NavList {...props} pathname={null} />}>
      <CurrentNav {...props} />
    </Suspense>
  );
}

function CurrentNav(props: NavProps) {
  return <NavList {...props} pathname={usePathname()} />;
}

function NavList({ className = "", vertical = false, pathname }: NavProps & { pathname: string | null }) {
  return (
    <nav aria-label="Main" className={className}>
      <ul className={`flex gap-1 text-[14px] font-medium ${vertical ? "flex-col" : "items-center"}`}>
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname !== null && [item.href, ...item.also].some((base) => isUnder(pathname, base));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-11 items-center gap-2.5 rounded-lg px-3 whitespace-nowrap transition-colors duration-150 ${
                  active ? "bg-tint font-semibold text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {vertical && <Icon className={`size-4 shrink-0 ${active ? "text-primary" : ""}`} aria-hidden />}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
