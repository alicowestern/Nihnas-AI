"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import {
  allPublicNavItems,
  primaryNavItems,
  secondaryNavItems,
} from "@/data/siteContent";
import { LogoPlaceholder } from "./LogoPlaceholder";

interface HeaderProps {
  logoUrl?: string | null;
  orgName?: string;
}

export function Header({ logoUrl, orgName }: HeaderProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  const isRouteActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const isSecondaryActive = secondaryNavItems.some((item) =>
    isRouteActive(item.href)
  );

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMoreMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <Container>
        <div className="flex h-18 items-center justify-between gap-4">
          <LogoPlaceholder variant="light" logoUrl={logoUrl} orgName={orgName} />

          <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
            {primaryNavItems.map((item) => {
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "text-accent-700 underline decoration-2 decoration-accent-500 underline-offset-8"
                      : "text-slate-700 hover:text-accent-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="relative" ref={moreRef}>
              <button
                type="button"
                aria-expanded={moreMenuOpen}
                aria-haspopup="menu"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap transition-colors ${
                  isSecondaryActive
                    ? "text-accent-700 underline decoration-2 decoration-accent-500 underline-offset-8"
                    : "text-slate-700 hover:text-accent-700"
                }`}
              >
                <span>Explore</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className={`h-4 w-4 transition-transform ${
                    moreMenuOpen ? "rotate-180" : ""
                  }`}
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {moreMenuOpen ? (
                <div
                  role="menu"
                  aria-label="Additional pages"
                  className="absolute right-0 mt-3 w-52 rounded-md border border-slate-200 bg-white py-1.5 shadow-lg"
                >
                  {secondaryNavItems.map((item) => {
                    const active = isRouteActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        onClick={() => setMoreMenuOpen(false)}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          active
                            ? "bg-accent-50 font-semibold text-accent-700"
                            : "text-slate-700 hover:bg-accent-50 hover:text-accent-700"
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </nav>

          <div className="hidden lg:flex lg:items-center lg:gap-3">
            <Button href="/partnerships" variant="primary" size="md">
              Partner With Us
            </Button>
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center rounded-md border border-slate-200 p-2 text-navy-900 hover:bg-slate-100 lg:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-5 w-5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-5 w-5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </Container>

      {mobileMenuOpen ? (
        <div
          id="mobile-navigation"
          className="border-t border-slate-200 bg-white lg:hidden"
        >
          <Container className="py-4">
            <nav aria-label="Mobile" className="grid gap-1 sm:grid-cols-2">
              {allPublicNavItems.map((item) => {
                const active = isRouteActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-accent-50 text-accent-700"
                        : "text-slate-700 hover:bg-accent-50 hover:text-accent-700"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <Button
                href="/partnerships"
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => setMobileMenuOpen(false)}
              >
                Partner With Us
              </Button>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
