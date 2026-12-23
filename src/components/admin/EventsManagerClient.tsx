"use client";

import { useCallback, useEffect, useState } from "react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import {
  canEditExistingContent,
  canSetContentStatus,
  hasCapability,
  type AdminRole,
  type EventStatus,
} from "@/lib/auth/permissions";
import { toLocalDateTimeInput } from "@/lib/dates";
import { readApiResponse } from "@/lib/api/response";

interface CustomFieldItem {
  id: string;
  label: string;
  type: "text" | "textarea" | "select";
  required: boolean;
  options?: string[];
}

interface EventRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  full_details: string;
  category: string;
  banner_image_path: string | null;
  event_date: string | null;
  start_time: string | null;
  end_time: string | null;
  venue: string;
  target_audience: string;
  registration_opens_at: string | null;
  registration_closes_at: string | null;
  capacity: number | null;
  registration_enabled: boolean;
  custom_fields: CustomFieldItem[];
  status: EventStatus;
}

const EVENT_STATUSES: EventStatus[] = [
  "draft",
  "pending_review",
  "published",
  "completed",
  "cancelled",
  "archived",
];

function slugify(value: string): string {
  const clean = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean.length >= 2 ? clean : `event-${Date.now().toString(36)}`;
}

export function EventsManagerClient({
  adminRole,
  initialEvents,
}: {
  adminRole: AdminRole;
  initialEvents?: EventRow[];
}) {
  const canPublish = hasCapability(adminRole, "publish_content");
  const canArchive = hasCapability(adminRole, "archive_or_delete_content");
  const defaultStatus: EventStatus = canPublish ? "published" : "draft";

  const [events, setEvents] = useState<EventRow[]>(initialEvents ?? []);
  const [loading, setLoading] = useState(initialEvents === undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("School Awareness Session");
  const [description, setDescription] = useState("");
  const [fullDetails, setFullDetails] = useState("");
  const [bannerImagePath, setBannerImagePath] = useState<string | null>(null);
  const [eventDate, setEventDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [venue, setVenue] = useState("Mekelle, Tigray");
  const [targetAudience, setTargetAudience] = useState("Grade 9–12 High-School Students");
  const [registrationOpensAt, setRegistrationOpensAt] = useState("");
  const [registrationClosesAt, setRegistrationClosesAt] = useState("");
  const [capacity, setCapacity] = useState("");
  const [registrationEnabled, setRegistrationEnabled] = useState(false);
  const [customFields, setCustomFields] = useState<CustomFieldItem[]>([]);
  const [status, setStatus] = useState<EventStatus>(defaultStatus);

  const loadEvents = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/content?entity=events");
      const data = await readApiResponse<{ error?: string; items?: EventRow[] }>(res);
      if (!res.ok) setError(data.error || "Unable to load events.");
      else setEvents(data.items ?? []);
    } catch {
      setError("Network error while loading events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialEvents !== undefined) return;
    let active = true;
    fetch("/api/admin/content?entity=events")
      .then((res) =>
        readApiResponse<{ error?: string; items?: EventRow[] }>(res).then((data) => ({
          ok: res.ok,
          data,
        }))
      )
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) setError(data.error || "Unable to load events.");
        else setEvents(data.items ?? []);
      })
      .catch(() => {
        if (active) setError("Network error while loading events.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialEvents]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory("School Awareness Session");
    setDescription("");
    setFullDetails("");
    setBannerImagePath(null);
    setEventDate("");
    setStartTime("");
    setEndTime("");
    setVenue("Mekelle, Tigray");
    setTargetAudience("Grade 9–12 High-School Students");
    setRegistrationOpensAt("");
    setRegistrationClosesAt("");
    setCapacity("");
    setRegistrationEnabled(false);
    setCustomFields([]);
    setStatus(defaultStatus);
  }

  function startEdit(row: EventRow) {
    setEditingId(row.id);
    setTitle(row.title);
    setSlug(row.slug);
    setCategory(row.category);
    setDescription(row.description);
    setFullDetails(row.full_details);
    setBannerImagePath(row.banner_image_path);
    setEventDate(row.event_date ?? "");
    setStartTime(row.start_time ?? "");
    setEndTime(row.end_time ?? "");
    setVenue(row.venue);
    setTargetAudience(row.target_audience);
    setRegistrationOpensAt(
      toLocalDateTimeInput(row.registration_opens_at)
    );
    setRegistrationClosesAt(
      toLocalDateTimeInput(row.registration_closes_at)
    );
    setCapacity(row.capacity ? String(row.capacity) : "");
    setRegistrationEnabled(Boolean(row.registration_enabled));
    setCustomFields(Array.isArray(row.custom_fields) ? row.custom_fields : []);
    setStatus(row.status);
    setError(null);
    setNotice(null);
  }

  function addCustomField() {
    setCustomFields((prev) => [
      ...prev,
      {
        id: `field_${crypto.randomUUID()}`.slice(0, 40),
        label: "",
        type: "text",
        required: false,
      },
    ]);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const payload = {
      ...(editingId ? { id: editingId } : {}),
      slug: slug || slugify(title),
      title,
      description,
      fullDetails,
      category,
      bannerImagePath,
      eventDate: eventDate || null,
      startTime: startTime || null,
      endTime: endTime || null,
      venue,
      targetAudience,
      registrationOpensAt: registrationOpensAt
        ? new Date(registrationOpensAt).toISOString()
        : null,
      registrationClosesAt: registrationClosesAt
        ? new Date(registrationClosesAt).toISOString()
        : null,
      capacity: capacity ? Number(capacity) : null,
      registrationEnabled,
      customFields: customFields.filter((f) => f.label.trim()),
      status,
    };

    try {
      const res = await fetch("/api/admin/content", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "events", data: payload }),
      });
      const data = await readApiResponse<{ error?: string }>(res);
      if (!res.ok) {
        setError(data.error || "Unable to save event.");
      } else {
        setNotice(editingId ? "Event updated." : "Event created.");
        resetForm();
        await loadEvents();
      }
    } catch {
      setError("Network error while saving event.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish(id: string) {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "events", quickStatus: { id, status: "published" } }),
      });
      const data = await readApiResponse<{ error?: string }>(res).catch(() => ({ error: undefined }));
      if (!res.ok) {
        setError(data.error || "Unable to publish event.");
        return;
      }
      setNotice("Event published to the website.");
      await loadEvents();
    } catch {
      setError("Network error while publishing event.");
    }
  }

  async function handleArchive(id: string) {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/content?entity=events&id=${id}`, {
        method: "DELETE",
      });
      const data = await readApiResponse<{ error?: string }>(res).catch(() => ({ error: undefined }));
      if (!res.ok) {
        setError(data.error || "Unable to archive event.");
        return;
      }
      setNotice("Event archived.");
      await loadEvents();
    } catch {
      setError("Network error while archiving event.");
    }
  }

  async function handlePermanentDelete(event: EventRow) {
    if (!window.confirm(`Permanently delete "${event.title}"? This cannot be undone. Events with registrations may be protected.`)) return;
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/content?entity=events&id=${event.id}&hard=true`,
        { method: "DELETE" }
      );
      const data = await readApiResponse<{ error?: string }>(res).catch(() => ({ error: undefined }));
      if (!res.ok) {
        setError(data.error || "Unable to permanently delete event.");
        return;
      }
      setNotice("Event permanently deleted.");
      await loadEvents();
    } catch {
      setError("Network error while deleting event.");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">
              {editingId ? "Edit Event" : "Create Event"}
            </h2>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                + New event
              </button>
            ) : null}
          </div>

          {error ? <StateNotice variant="error" title="Error" description={error} /> : null}
          {notice ? <StateNotice variant="info" title="Saved" description={notice} /> : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated-if-empty"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900">Category *</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Target Audience *</label>
              <input
                type="text"
                required
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">Short Description *</label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">Full Details *</label>
            <textarea
              required
              rows={4}
              value={fullDetails}
              onChange={(e) => setFullDetails(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-navy-900">Date</label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">Start Time</label>
              <input
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="09:00 AM"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">End Time</label>
              <input
                type="text"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                placeholder="10:30 AM"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">Venue / Location *</label>
            <input
              type="text"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <FileUploadField
            label="Banner Image"
            bucket="public-media"
            folder="events"
            accept="image/jpeg,image/png,image/webp"
            currentPath={bannerImagePath}
            onUploaded={(path) => setBannerImagePath(path)}
          />

          <div className="rounded-md border border-slate-200 bg-slate-50 p-4 space-y-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <input
                type="checkbox"
                checked={registrationEnabled}
                onChange={(e) => setRegistrationEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Enable Public Student Registration
            </label>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Opens At</label>
                <input
                  type="datetime-local"
                  value={registrationOpensAt}
                  onChange={(e) => setRegistrationOpensAt(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Closes At</label>
                <input
                  type="datetime-local"
                  value={registrationClosesAt}
                  onChange={(e) => setRegistrationClosesAt(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Capacity</label>
                <input
                  type="number"
                  min={1}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder="Optional"
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-navy-900">
                  Custom Registration Fields ({customFields.length})
                </span>
                <button
                  type="button"
                  onClick={addCustomField}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  + Add Field
                </button>
              </div>
              {customFields.map((field, idx) => (
                <div key={field.id} className="mt-2 grid gap-2 sm:grid-cols-4">
                  <input
                    type="text"
                    placeholder="Question label"
                    value={field.label}
                    onChange={(e) => {
                      const next = [...customFields];
                      next[idx] = { ...field, label: e.target.value };
                      setCustomFields(next);
                    }}
                    className="sm:col-span-2 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                  />
                  <select
                    value={field.type}
                    onChange={(e) => {
                      const next = [...customFields];
                      next[idx] = {
                        ...field,
                        type: e.target.value as "text" | "textarea" | "select",
                      };
                      setCustomFields(next);
                    }}
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                  >
                    <option value="text">Short text</option>
                    <option value="textarea">Long text</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setCustomFields(customFields.filter((_, i) => i !== idx))
                    }
                    className="rounded border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Event Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as EventStatus)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              {EVENT_STATUSES.map((opt) => {
                const allowed = canSetContentStatus(adminRole, opt);
                return (
                  <option key={opt} value={opt} disabled={!allowed}>
                    {opt.replace("_", " ")} {!allowed ? "(Admin/Founder only)" : ""}
                  </option>
                );
              })}
            </select>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={saving}
            className="w-full"
          >
            {saving ? "Saving..." : editingId ? "Update Event" : "Save Event"}
          </Button>
        </form>
      </div>

      <div className="lg:col-span-6">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-navy-900">
            All Events ({events.length})
          </h2>

          <div className="mt-4 space-y-3">
            {loading ? null : events.length === 0 ? (
              <StateNotice
                variant="empty"
                title="No events created yet"
                description="Create your first Mekelle school session using the form."
              />
            ) : (
              events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between gap-3 rounded-md border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          ev.status === "published"
                            ? "teal"
                            : ev.status === "pending_review"
                              ? "amber"
                              : "neutral"
                        }
                      >
                        {ev.status}
                      </Badge>
                      {ev.registration_enabled ? (
                        <Badge variant="amber">Registration On</Badge>
                      ) : null}
                      <span className="font-semibold text-navy-900">{ev.title}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {ev.event_date ?? "Date TBA"} · {ev.venue}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {canPublish && ev.status !== "published" ? (
                      <button
                        type="button"
                        onClick={() => void handlePublish(ev.id)}
                        className="rounded border border-teal-700/30 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                      >
                        Publish
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => startEdit(ev)}
                      disabled={!canEditExistingContent(adminRole, ev.status)}
                      className="rounded border border-slate-300 px-3 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Edit
                    </button>
                    {canArchive && ev.status !== "archived" ? (
                      <button
                        type="button"
                        onClick={() => void handleArchive(ev.id)}
                        className="rounded border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        Archive
                      </button>
                    ) : null}
                    {canArchive ? (
                      <button
                        type="button"
                        onClick={() => void handlePermanentDelete(ev)}
                        className="rounded border border-red-300 px-3 py-1 text-xs font-semibold text-red-800 hover:bg-red-50"
                      >
                        Delete permanently
                      </button>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
