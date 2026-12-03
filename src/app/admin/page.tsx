import Link from "next/link";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StateNotice } from "@/components/ui/StateNotice";
import { hasCapability } from "@/lib/auth/permissions";
import { requireAdminPage } from "@/lib/auth/requireAdmin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function AdminOverviewContent() {
  const admin = await requireAdminPage("view_dashboard");
  const supabase = await createSupabaseServerClient();

  const canSeePrivate = hasCapability(admin.role, "manage_registrations");

  const counts = {
    publishedPrograms: 0,
    eventsTotal: 0,
    announcementsTotal: 0,
    pendingReview: 0,
    teamCount: 0,
    registrationsPending: 0,
    schoolsCount: 0,
    recognitionsCount: 0,
    unreadMessages: 0,
  };

  if (supabase) {
    const emptyCount = Promise.resolve({ count: 0 });
    const [
      programsRes,
      eventsRes,
      announcementsRes,
      teamRes,
      recognitionsRes,
      regsRes,
      schoolsRes,
      msgRes,
    ] = await Promise.all([
      supabase.from("programs").select("status"),
      supabase.from("events").select("status"),
      supabase.from("announcements").select("status"),
      supabase.from("team_members").select("status"),
      supabase.from("school_recognitions").select("status"),
      canSeePrivate
        ? supabase
            .from("event_registrations")
            .select("id", { count: "exact", head: true })
            .eq("submission_status", "pending")
        : emptyCount,
      canSeePrivate
        ? supabase
            .from("schools_activity_records")
            .select("id", { count: "exact", head: true })
            .eq("is_archived", false)
        : emptyCount,
      canSeePrivate
        ? supabase
            .from("contact_messages")
            .select("id", { count: "exact", head: true })
            .eq("status", "new")
        : emptyCount,
    ]);

    const allStatuses = [
      ...(programsRes.data ?? []),
      ...(eventsRes.data ?? []),
      ...(announcementsRes.data ?? []),
      ...(teamRes.data ?? []),
      ...(recognitionsRes.data ?? []),
    ];

    counts.publishedPrograms = (programsRes.data ?? []).filter(
      (p) => p.status === "published"
    ).length;
    counts.eventsTotal = (eventsRes.data ?? []).length;
    counts.announcementsTotal = (announcementsRes.data ?? []).length;
    counts.teamCount = (teamRes.data ?? []).filter((t) => t.status !== "archived").length;
    counts.recognitionsCount = (recognitionsRes.data ?? []).filter(
      (r) => r.status === "published"
    ).length;
    counts.pendingReview = allStatuses.filter(
      (i) => i.status === "pending_review"
    ).length;

    if (canSeePrivate) {
      counts.registrationsPending = regsRes.count ?? 0;
      counts.schoolsCount = schoolsRes.count ?? 0;
      counts.unreadMessages = msgRes.count ?? 0;
    }
  }

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Dashboard Overview"
      description="Manage public website content, school sessions, student registrations, school recognitions, and verified reports."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Published Programs
          </p>
          <p className="mt-2 text-2xl font-bold text-navy-900">
            {counts.publishedPrograms}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Events (All Statuses)
          </p>
          <p className="mt-2 text-2xl font-bold text-navy-900">
            {counts.eventsTotal}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Pending Review Items
          </p>
          <p className="mt-2 text-2xl font-bold text-accent-700">
            {counts.pendingReview}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Team Slots Used (Max 5)
          </p>
          <p className="mt-2 text-2xl font-bold text-navy-900">
            {counts.teamCount} / 5
          </p>
        </div>
      </div>

      {canSeePrivate ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-teal-700/20 bg-white p-5">
            <p className="text-xs font-semibold text-teal-700 uppercase">
              Pending Registrations
            </p>
            <p className="mt-2 text-2xl font-bold text-navy-900">
              {counts.registrationsPending}
            </p>
          </div>
          <div className="rounded-lg border border-teal-700/20 bg-white p-5">
            <p className="text-xs font-semibold text-teal-700 uppercase">
              School Activity Records
            </p>
            <p className="mt-2 text-2xl font-bold text-navy-900">
              {counts.schoolsCount}
            </p>
          </div>
          <div className="rounded-lg border border-teal-700/20 bg-white p-5">
            <p className="text-xs font-semibold text-teal-700 uppercase">
              Published Recognitions
            </p>
            <p className="mt-2 text-2xl font-bold text-navy-900">
              {counts.recognitionsCount}
            </p>
          </div>
          <div className="rounded-lg border border-teal-700/20 bg-white p-5">
            <p className="text-xs font-semibold text-teal-700 uppercase">
              New Contact Messages
            </p>
            <p className="mt-2 text-2xl font-bold text-navy-900">
              {counts.unreadMessages}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <StateNotice
            variant="info"
            title="Content Editor Role Active"
            description="You can create and edit content drafts and submit items for Pending Review. Publishing, admin user management, certificates, and private student registrations are restricted to Administrators and the Founder."
          />
        </div>
      )}

      <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-navy-900">Quick Actions</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/admin/events"
            className="rounded-md bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800"
          >
            Manage Events
          </Link>
          <Link
            href="/admin/announcements"
            className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Create Announcement
          </Link>
          <Link
            href="/admin/team"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
          >
            Update Team Profiles
          </Link>
          {canSeePrivate ? (
            <Link
              href="/admin/registrations"
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
            >
              Review Student Registrations
            </Link>
          ) : null}
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice
            variant="loading"
            title="Loading admin overview..."
            description="Verifying session permissions."
          />
        </div>
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}
