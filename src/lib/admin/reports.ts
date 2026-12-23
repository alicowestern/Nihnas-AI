import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchAllRows } from "@/lib/supabase/fetchAllRows";

export const EMPTY_REPORT_SUMMARY = {
  schoolsReached: 0,
  sessionsConducted: 0,
  studentsReached: 0,
  registrations: { total: 0, pending: 0, approved: 0, waitlisted: 0, rejected: 0 },
  recognitionsReceived: 0,
};

/** Loads school records, impact metrics, and totals that are not capped by the row limit. */
export async function loadSchoolsAndReports(supabase: SupabaseClient) {
  const countRegistrations = (status: string) =>
    supabase
      .from("event_registrations")
      .select("id", { count: "exact", head: true })
      .eq("submission_status", status);

  const [schoolsRes, metricsRes, pending, approved, waitlisted, rejected, recognitions] =
    await Promise.all([
      fetchAllRows((from, to) =>
        supabase
          .from("schools_activity_records")
          .select("*")
          .order("session_date", { ascending: false })
          .order("id")
          .range(from, to)
      ),
      supabase.from("impact_metrics").select("*").order("created_at", { ascending: true }),
      countRegistrations("pending"),
      countRegistrations("approved"),
      countRegistrations("waitlisted"),
      countRegistrations("rejected"),
      supabase
        .from("school_recognitions")
        .select("id", { count: "exact", head: true })
        .eq("status", "published"),
    ]);

  const queryError = [
    schoolsRes, metricsRes, pending, approved, waitlisted, rejected, recognitions,
  ].find((result) => result.error)?.error;
  if (queryError) {
    return {
      schools: [],
      impactMetrics: [],
      summary: EMPTY_REPORT_SUMMARY,
      error: queryError.message || "Unable to load report totals.",
    };
  }

  const schools = schoolsRes.data ?? [];
  const activeSchools = schools.filter((s) => !s.is_archived);
  const counts = {
    pending: pending.count ?? 0,
    approved: approved.count ?? 0,
    waitlisted: waitlisted.count ?? 0,
    rejected: rejected.count ?? 0,
  };

  return {
    schools,
    impactMetrics: metricsRes.data ?? [],
    summary: {
      schoolsReached: new Set(activeSchools.map((s) => s.school_name.trim().toLowerCase())).size,
      sessionsConducted: activeSchools.length,
      studentsReached: activeSchools.reduce(
        (sum, s) => sum + (Number(s.attendance_total) || 0),
        0
      ),
      registrations: {
        total: counts.pending + counts.approved + counts.waitlisted + counts.rejected,
        ...counts,
      },
      recognitionsReceived: recognitions.count ?? 0,
    },
  };
}
