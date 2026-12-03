"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import { readApiResponse } from "@/lib/api/response";

interface ReportsResponse {
  error?: string;
  summary: {
    schoolsReached: number;
    sessionsConducted: number;
    studentsReached: number;
    registrations: {
      total: number;
      pending: number;
      approved: number;
      waitlisted: number;
      rejected: number;
    };
    recognitionsReceived: number;
  };
  schools: Array<{
    id: string;
    school_name: string;
    session_date: string;
    feedback_summary: string | null;
    pre_session_summary: { notes?: string } | null;
    post_session_summary: { notes?: string } | null;
    is_archived: boolean;
  }>;
  impactMetrics: Array<{
    id: string;
    metric_key: string;
    label: string;
    recorded_value: string;
    target_value: string | null;
    notes: string | null;
    is_published: boolean;
  }>;
}

export function ReportsImpactClient({
  initialData,
}: {
  initialData?: ReportsResponse;
} = {}) {
  const [data, setData] = useState<ReportsResponse | null>(initialData ?? null);
  const [loading, setLoading] = useState(initialData === undefined);
  const [error, setError] = useState<string | null>(initialData?.error ?? null);

  const [metricKey, setMetricKey] = useState("");
  const [label, setLabel] = useState("");
  const [recordedValue, setRecordedValue] = useState("");
  const [targetValue, setTargetValue] = useState("");
  const [notes, setNotes] = useState("");
  const [isPublished, setIsPublished] = useState(false);

  const loadReports = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/schools-reports");
      const json = await readApiResponse<ReportsResponse>(res);
      if (!res.ok) setError(json.error || "Unable to load reports.");
      else setData(json);
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialData !== undefined) return;
    let active = true;
    fetch("/api/admin/schools-reports")
      .then((res) =>
        readApiResponse<ReportsResponse>(res).then((json) => ({ ok: res.ok, json }))
      )
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok) setError(json.error || "Unable to load reports.");
        else setData(json);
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
  }, [initialData]);

  async function handleAddMetric(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const slugged = label
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const res = await fetch("/api/admin/schools-reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "impact_metric",
        data: {
          metricKey:
            metricKey.trim() || (slugged.length >= 2 ? slugged : `metric-${Date.now().toString(36)}`),
          label,
          recordedValue,
          targetValue: targetValue || null,
          notes: notes || null,
          isPublished,
        },
      }),
    });
    const json = await readApiResponse<ReportsResponse>(res);
    if (!res.ok) {
      setError(json.error || "Failed to save verified metric.");
    } else {
      setMetricKey("");
      setLabel("");
      setRecordedValue("");
      setTargetValue("");
      setNotes("");
      await loadReports();
    }
  }

  async function toggleMetricPublish(id: string, current: boolean) {
    setError(null);
    try {
      const res = await fetch("/api/admin/schools-reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "impact_metric_toggle",
          id,
          isPublished: !current,
        }),
      });
      const json = await readApiResponse<ReportsResponse>(res).catch(() => ({ error: undefined }));
      if (!res.ok) {
        setError(json.error || "Unable to update metric visibility.");
        return;
      }
      await loadReports();
    } catch {
      setError("Network error while updating metric visibility.");
    }
  }

  if (loading) {
    return null;
  }

  if (data?.error) {
    return (
      <StateNotice
        variant="error"
        title="Unable to load verified reports"
        description={data.error}
      />
    );
  }

  if (!data) {
    return (
      <StateNotice variant="error" title="Error" description={error ?? "Unable to load reports."} />
    );
  }

  const feedbackEntries = data.schools.filter(
    (s) =>
      !s.is_archived &&
      (s.feedback_summary ||
        s.pre_session_summary?.notes ||
        s.post_session_summary?.notes)
  );

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Schools Reached (Recorded)
          </p>
          <p className="mt-2 text-2xl font-bold text-navy-900">
            {data.summary.schoolsReached}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Pilot target: 5 schools</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Sessions Conducted
          </p>
          <p className="mt-2 text-2xl font-bold text-navy-900">
            {data.summary.sessionsConducted}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Students Reached (Recorded)
          </p>
          <p className="mt-2 text-2xl font-bold text-navy-900">
            {data.summary.studentsReached}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Pilot target: 300–500</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            Registrations
          </p>
          <p className="mt-2 text-2xl font-bold text-navy-900">
            {data.summary.registrations.total}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Approved {data.summary.registrations.approved} · Pending{" "}
            {data.summary.registrations.pending}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            School Recognitions
          </p>
          <p className="mt-2 text-2xl font-bold text-navy-900">
            {data.summary.recognitionsReceived}
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <form
            onSubmit={handleAddMetric}
            className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
          >
            <h2 className="text-base font-bold text-navy-900">
              Publish Verified Public Impact Metric
            </h2>
            <p className="text-xs text-slate-600">
              Only explicitly verified metrics published here appear on the public
              website. Recorded values are kept strictly distinct from proposal targets.
            </p>
            {error ? <StateNotice variant="error" title="Error" description={error} /> : null}

            <div>
              <label className="block text-xs font-semibold text-navy-900">Label *</label>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Schools Reached in Mekelle"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Recorded Value *
                </label>
                <input
                  type="text"
                  required
                  value={recordedValue}
                  onChange={(e) => setRecordedValue(e.target.value)}
                  placeholder="e.g. 2 Schools"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900">
                  Proposal Target (Optional)
                </label>
                <input
                  type="text"
                  value={targetValue}
                  onChange={(e) => setTargetValue(e.target.value)}
                  placeholder="e.g. 5 Schools"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Publish on public website immediately
            </label>

            <Button type="submit" variant="primary" size="md" className="w-full">
              Save Verified Metric
            </Button>
          </form>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-navy-900">
              Verified Public Metrics ({data.impactMetrics.length})
            </h2>
            <div className="mt-4 space-y-3">
              {data.impactMetrics.length === 0 ? (
                <StateNotice
                  variant="empty"
                  title="No verified public impact metrics yet"
                  description="Add verified metrics once school sessions have been recorded."
                />
              ) : (
                data.impactMetrics.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-3 rounded-md border border-slate-200 p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={m.is_published ? "teal" : "neutral"}>
                          {m.is_published ? "Published" : "Hidden"}
                        </Badge>
                        <span className="font-semibold text-navy-900">{m.label}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Recorded: <strong>{m.recorded_value}</strong>
                        {m.target_value ? ` · Target: ${m.target_value}` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleMetricPublish(m.id, m.is_published)}
                      className="rounded border border-slate-300 px-3 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      {m.is_published ? "Unpublish" : "Publish"}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-navy-900">
              Recorded Pre/Post Learning &amp; Feedback Summaries
            </h2>
            <div className="mt-4 space-y-3">
              {feedbackEntries.length === 0 ? (
                <StateNotice
                  variant="empty"
                  title="No questionnaire or feedback data entered yet"
                  description="Pre-session and post-session feedback notes entered in Schools & Activity Records appear here."
                />
              ) : (
                feedbackEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-md border border-slate-200 p-4 text-xs"
                  >
                    <p className="font-bold text-navy-900">
                      {entry.school_name} ({entry.session_date})
                    </p>
                    {entry.pre_session_summary?.notes ? (
                      <p className="mt-1 text-slate-600">
                        <strong>Pre-session:</strong> {entry.pre_session_summary.notes}
                      </p>
                    ) : null}
                    {entry.post_session_summary?.notes ? (
                      <p className="mt-1 text-slate-600">
                        <strong>Post-session:</strong> {entry.post_session_summary.notes}
                      </p>
                    ) : null}
                    {entry.feedback_summary ? (
                      <p className="mt-1 text-slate-600">
                        <strong>Feedback:</strong> {entry.feedback_summary}
                      </p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
