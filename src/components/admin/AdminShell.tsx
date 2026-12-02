"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BrandLogoMark } from "@/components/layout/LogoPlaceholder";
import { Badge } from "@/components/ui/Badge";
import { ROLE_LABELS, hasCapability, type AdminRole } from "@/lib/auth/permissions";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  adminRole: AdminRole;
  title: string;
  description?: string;
  children: ReactNode;
}

interface AdminNavLink {
  label: string;
  href: string;
  visible: (role: AdminRole) => boolean;
}

const ADMIN_NAV_LINKS: AdminNavLink[] = [
  { label: "Overview", href: "/admin", visible: () => true },
  { label: "Website Pages", href: "/admin/pages", visible: () => true },
  { label: "Programs", href: "/admin/programs", visible: () => true },
  { label: "Events", href: "/admin/events", visible: () => true },
  { label: "Announcements", href: "/admin/announcements", visible: () => true },
  {
    label: "Registrations",
    href: "/admin/registrations",
    visible: (r) => hasCapability(r, "manage_registrations"),
  },
  { label: "Team Profiles", href: "/admin/team", visible: () => true },
  { label: "School Recognition", href: "/admin/recognition", visible: () => true },
  { label: "Resources", href: "/admin/resources", visible: () => true },
  { label: "Gallery", href: "/admin/gallery", visible: () => true },
  {
    label: "Schools & Activity",
    href: "/admin/schools",
    visible: (r) => hasCapability(r, "manage_schools_reports"),
  },
  {
    label: "Reports & Impact",
    href: "/admin/reports",
    visible: (r) => hasCapability(r, "manage_schools_reports"),
  },
  { label: "Users & Settings", href: "/admin/settings", visible: () => true },
  {
    label: "Audit Log",
    href: "/admin/audit",
    visible: (r) => hasCapability(r, "view_audit_logs"),
  },
];

export function AdminShell({
  adminName,
  adminEmail,
  adminRole,
  title,
  description,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleLinks = ADMIN_NAV_LINKS.filter((link) => link.visible(adminRole));

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden"
        />
      ) : null}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col overflow-y-auto border-r border-navy-800 bg-navy-900 text-slate-200 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/admin" className="flex items-center gap-2.5 text-base font-bold text-white">
            <BrandLogoMark alt="ንሕናስ AI official logo" sizeClass="h-9 w-9" />
            <span>ንሕናስ AI · Admin</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-slate-300 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>

        <div className="border-b border-white/10 px-5 py-4">
          <p className="truncate text-sm font-semibold text-white">{adminName}</p>
          <p className="truncate text-xs text-slate-300">{adminEmail}</p>
          <div className="mt-2">
            <Badge variant="teal">{ROLE_LABELS[adminRole]}</Badge>
          </div>
        </div>

        <nav aria-label="Admin sections" className="flex-1 space-y-1 p-3">
          {visibleLinks.map((link) => {
            const active =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setSidebarOpen(false)}
                className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-teal-700 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-white/10 p-4 space-y-2">
          <Link
            href="/"
            className="block rounded-md border border-white/20 px-3 py-2 text-center text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            View Public Website →
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full rounded-md bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-navy-900 lg:hidden"
            >
              Menu
            </button>
            <div>
              <h1 className="text-lg font-bold text-navy-900 sm:text-xl">
                {title}
              </h1>
            </div>
          </div>
          <span className="hidden text-xs text-slate-500 sm:inline">
            Workflow: Draft → Pending Review → Published
          </span>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          {description ? (
            <p className="mb-6 max-w-3xl text-sm text-slate-600">{description}</p>
          ) : null}
          {children}
        </div>
      </div>
    </div>
  );
}
