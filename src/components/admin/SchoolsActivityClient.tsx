"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import { readApiResponse } from "@/lib/api/response";

interface SchoolRecordRow {
  id: string;
  school_name: string;
  city_or_zone: string;
  session_date: string;
  session_topic: string;
  target_grade_range: string;
  attendance_total: number;
  activity_report: string;
  pre_session_summary: { notes?: string } | null;
  post_session_summary: { notes?: string } | null;
  feedback_summary: string | null;
  is_archived: boolean;
}

export function SchoolsActivityClient({
  initialRecords,
}: {
  initialRecords?: SchoolRecordRow[];
} = {}) {
  const [records, setRecords] = useState<SchoolRecordRow[]>(initialRecords ?? []);
  const [loading, setLoading] = useState(initialRecords === undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [schoolName, setSchoolName] = useState("");
  const [cityOrZone, setCityOrZone] = useState("Mekelle");
  const [sessionDate, setSessionDate] = useState("");
  const [sessionTopic, setSessionTopic] = useState("");
  const [targetGradeRange, setTargetGradeRange] = useState("Grade 9–12");
  const [attendanceTotal, setAttendanceTotal] = useState(0);
  const [activityReport, setActivityReport] = useState("");
  const [preSessionSummary, setPreSessionSummary] = useState("");
  const [postSessionSummary, setPostSessionSummary] = useState("");
  const [feedbackSummary, setFeedbackSummary] = useState("");

  const loadRecords = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/schools-reports?view=schools");
      const data = await readApiResponse<{ error?: string; schools?: SchoolRecordRow[] }>(res);
      if (!res.ok) setError(data.error || "Failed to load records.");
      else setRecords(data.schools ?? []);
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialRecords !== undefined) return;
    let active = true;
    fetch("/api/admin/schools-reports?view=schools")
      .then((res) =>
        readApiResponse<{ error?: string; schools?: SchoolRecordRow[] }>(res).then((data) => ({
          ok: res.ok,
          data,
        }))
      )
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) setError(data.error || "Failed to load records.");
        else setRecords(data.schools ?? []);
      })
      .catch(() => {
        if (active) setError("Network error.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialRecords]);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/admin/schools-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "school_record",
          data: {
            schoolName,
            cityOrZone,
            sessionDate,
            sessionTopic,
            targetGradeRange,
            attendanceTotal: Number(attendanceTotal) || 0,
            activityReport,
            preSessionSummary,
            postSessionSummary,
            feedbackSummary,
            isArchived: false,
          },
        }),
      });
      const data = await readApiResponse<{ error?: string }>(res);
      if (!res.ok) {
        setError(data.error || "Unable to save school record.");
      } else {
        setNotice("School activity record logged.");
        setSchoolName("");
        setSessionTopic("");
        setAttendanceTotal(0);
        setActivityReport("");
        setPreSessionSummary("");
        setPostSessionSummary("");
        setFeedbackSummary("");
        await loadRecords();
      }
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleArchive(row: SchoolRecordRow) {
    setError(null);
    try {
      const res = await fetch("/api/admin/schools-reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "school_archive",
          id: row.id,
          isArchived: !row.is_archived,
        }),
      });
      const data = await readApiResponse<{ error?: string }>(res).catch(() => ({ error: undefined }));
      if (!res.ok) {
        setError(data.error || "Unable to update school record.");
        return;
      }
      await loadRecords();
    } catch {
      setError("Network error while updating school record.");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          <h2 className="text-base font-bold text-navy-900">
            Log School Visit / Session Record
          </h2>

          {error ? <StateNotice variant="error" title="Error" description={error} /> : null}
          {notice ? <StateNotice variant="info" title="Saved" description={notice} /> : null}

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              School Name *
            </label>
            <input
              type="text"
              required
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                City / Zone *
              </label>
              <input
                type="text"
                required
                value={cityOrZone}
                onChange={(e) => setCityOrZone(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Session Date *
              </label>
              <input
                type="date"
                required
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-navy-900">
                Session Topic *
              </label>
              <input
                type="text"
                required
                value={sessionTopic}
                onChange={(e) => setSessionTopic(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Attendance *
              </label>
              <input
                type="number"
                min={0}
                required
                value={attendanceTotal}
                onChange={(e) => setAttendanceTotal(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Target Grade Range
            </label>
            <input
              type="text"
              value={targetGradeRange}
              onChange={(e) => setTargetGradeRange(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Brief Activity Report *
            </label>
            <textarea
              required
              rows={3}
              value={activityReport}
              onChange={(e) => setActivityReport(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Pre-Session Questionnaire Summary
            </label>
            <textarea
              rows={2}
              value={preSessionSummary}
              onChange={(e) => setPreSessionSummary(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Post-Session Questionnaire Summary
            </label>
            <textarea
              rows={2}
              value={postSessionSummary}
              onChange={(e) => setPostSessionSummary(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Student / Teacher Feedback Summary
            </label>
            <textarea
              rows={2}
              value={feedbackSummary}
              onChange={(e) => setFeedbackSummary(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <Button type="submit" variant="primary" size="md" disabled={saving} className="w-full">
            {saving ? "Saving..." : "Record School Session"}
          </Button>
        </form>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-navy-900">
            Recorded Sessions ({records.length})
          </h2>

          <div className="mt-4 space-y-3">
            {loading ? null : records.length === 0 ? (
              <StateNotice
                variant="empty"
                title="No school session records yet"
                description="Log actual school visits, attendance counts, and pre/post feedback summaries here."
              />
            ) : (
              records.map((row) => (
                <div
                  key={row.id}
                  className="rounded-md border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={row.is_archived ? "neutral" : "teal"}>
                        {row.is_archived ? "Archived" : `${row.attendance_total} students`}
                      </Badge>
                      <span className="font-bold text-navy-900">{row.school_name}</span>
                      <span className="text-xs text-slate-500">
                        {row.city_or_zone} · {row.session_date}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleArchive(row)}
                      className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {row.is_archived ? "Restore" : "Archive"}
                    </button>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-teal-800">
                    {row.session_topic} ({row.target_grade_range})
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {row.activity_report}
                  </p>
                  {row.feedback_summary ? (
                    <p className="mt-2 text-xs text-slate-500">
                      Feedback: {row.feedback_summary}
                    </p>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
