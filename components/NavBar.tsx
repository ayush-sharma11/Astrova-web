"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Satellite, Compass, Newspaper, Orbit, Bookmark, Rocket } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/iss", label: "ISS Tracker", icon: Satellite },
  { href: "/explore", label: "Globe Explorer", icon: Compass },
  { href: "/news", label: "Space News", icon: Newspaper },
  { href: "/launches", label: "Launches", icon: Rocket },
  { href: "/solar", label: "Solar System", icon: Orbit },
  { href: "/saved", label: "Saved", icon: Bookmark },
] as const;

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 top-0 z-50 border-b-[0.5px] border-border bg-elevated/90 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4">
        <Link
          href="/"
          className="shrink-0 text-sm font-semibold tracking-[0.1em] text-text uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:tracking-[0.15em]"
        >
          Astrova
        </Link>
        <ul className="flex min-w-0 items-center gap-0 overflow-x-auto py-1 sm:gap-0.5 md:gap-1">
          {TABS.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  aria-label={label}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-full px-1.5 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:px-2 md:px-3 ${
                    active ? "bg-accent-dim text-accent" : "text-text-secondary hover:text-text"
                  }`}
                >
                  <Icon size={17} strokeWidth={2} className="shrink-0" aria-hidden="true" />
                  <span className="hidden md:inline">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
