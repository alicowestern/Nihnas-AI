"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import { describeCustomAnswers } from "@/lib/content/customAnswers";
import { readApiResponse } from "@/lib/api/response";

interface RegistrationRow {
  id: string;
  event_id: string;
  student_full_name: string;
  grade_level: string;
  school_name: string;
  contact_email: string | null;
  contact_phone: string | null;
  parent_guardian_contact: string | null;
  submission_status: "pending" | "approved" | "rejected" | "waitlisted";
  reviewer_notes: string | null;
  created_at: string;
  custom_answers: unknown;
  events: { title?: string; slug?: string; custom_fields?: unknown } | null;
}

function CustomAnswers({ answers }: { answers: { label: string; answer: string }[] }) {
  if (answers.length === 0) return null;
  return (
    <dl className="mt-2 space-y-1 text-xs text-slate-600">
      {answers.map((item, index) => (
        <div key={index}>
          <dt className="inline font-semibold text-navy-900">{item.label}: </dt>
          <dd className="inline whitespace-pre-line">{item.answer}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RegistrationsManagerClient({
  initialItems,
}: {
  initialItems?: RegistrationRow[];
} = {}) {
  const [items, setItems] = useState<RegistrationRow[]>(initialItems ?? []);
  const [loading, setLoading] = useState(initialItems === undefined);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const isFirstRender = useRef(true);

  const loadRegistrations = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (query.trim()) params.set("q", query.trim());

    try {
      const res = await fetch(`/api/admin/registrations?${params.toString()}`);
      const data = await readApiResponse<{ error?: string; items?: RegistrationRow[] }>(res);
      if (!res.ok) setError(data.error || "Failed to load registrations.");
      else setItems(data.items ?? []);
    } catch {
      setError("Network error while loading registrations.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, query]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (initialItems !== undefined) {
        return;
      }
    }
    let active = true;
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (query.trim()) params.set("q", query.trim());

    fetch(`/api/admin/registrations?${params.toString()}`)
      .then((res) =>
        readApiResponse<{ error?: string; items?: RegistrationRow[] }>(res).then((data) => ({
          ok: res.ok,
          data,
        }))
      )
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) setError(data.error || "Failed to load registrations.");
        else setItems(data.items ?? []);
      })
      .catch(() => {
        if (active) setError("Network error while loading registrations.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialItems, statusFilter, query]);

  async function updateStatus(
    id: string,
    submissionStatus: "pending" | "approved" | "rejected" | "waitlisted"
  ) {
    setError(null);
    try {
      const res = await fetch("/api/admin/registrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, submissionStatus }),
      });
      const data = await readApiResponse<{ error?: string }>(res).catch(() => ({ error: undefined }));
      if (!res.ok) {
        setError(data.error || "Unable to update registration status.");
        return;
      }
      await loadRegistrations();
    } catch {
      setError("Network error while updating registration status.");
    }
  }

  const csvUrl = `/api/admin/registrations?format=csv&status=${encodeURIComponent(
    statusFilter
  )}&q=${encodeURIComponent(query.trim())}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="waitlisted">Waitlisted</option>
            <option value="rejected">Rejected</option>
          </select>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student or school..."
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <Button href={csvUrl} variant="secondary" size="md">
          Export CSV
        </Button>
      </div>

      {error ? <StateNotice variant="error" title="Error" description={error} /> : null}

      {loading ? null : items.length === 0 ? (
        <StateNotice
          variant="empty"
          title="No matching registration submissions"
          description="Student registrations submitted for enabled events will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((row) => (
            <div
              key={row.id}
              className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5 lg:flex-row lg:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      row.submission_status === "approved"
                        ? "teal"
                        : row.submission_status === "rejected"
                          ? "neutral"
                          : "amber"
                    }
                  >
                    {row.submission_status}
                  </Badge>
                  <span className="font-bold text-navy-900">
                    {row.student_full_name}
                  </span>
                  <span className="text-xs text-slate-500">
                    {row.grade_level} · {row.school_name}
                  </span>
                </div>

                <p className="mt-1 text-xs font-medium text-teal-800">
                  Event: {row.events?.title ?? row.event_id}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Contact: {row.contact_phone || row.contact_email || "None"} ·
                  Parent/Guardian: {row.parent_guardian_contact || "Not provided"}
                </p>
                <CustomAnswers
                  answers={describeCustomAnswers(row.events?.custom_fields, row.custom_answers)}
                />
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void updateStatus(row.id, "approved")}
                  className="rounded bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => void updateStatus(row.id, "waitlisted")}
                  className="rounded border border-amber-600/40 bg-accent-50 px-3 py-1.5 text-xs font-semibold text-accent-700 hover:bg-amber-100"
                >
                  Waitlist
                </button>
                <button
                  type="button"
                  onClick={() => void updateStatus(row.id, "rejected")}
                  className="rounded border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
