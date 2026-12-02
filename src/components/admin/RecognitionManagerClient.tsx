"use client";

import { useCallback, useEffect, useState } from "react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import {
  canSetContentStatus,
  hasCapability,
  type AdminRole,
  type ContentStatus,
} from "@/lib/auth/permissions";

interface RecognitionRow {
  id: string;
  title: string;
  issuing_school_or_org: string;
  recognition_type:
    | "Certificate of Appreciation"
    | "Letter of Recognition"
    | "Award"
    | "Other";
  received_date: string;
  related_session_or_program: string | null;
  description: string;
  document_path: string | null;
  document_mime_type: string | null;
  display_order: number;
  status: ContentStatus;
}

const STATUS_OPTIONS: ContentStatus[] = [
  "draft",
  "pending_review",
  "published",
  "archived",
];

export function RecognitionManagerClient({ adminRole }: { adminRole: AdminRole }) {
  const [items, setItems] = useState<RecognitionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [issuingSchoolOrOrg, setIssuingSchoolOrOrg] = useState("");
  const [recognitionType, setRecognitionType] = useState<
    "Certificate of Appreciation" | "Letter of Recognition" | "Award" | "Other"
  >("Certificate of Appreciation");
  const [receivedDate, setReceivedDate] = useState("");
  const [relatedSessionOrProgram, setRelatedSessionOrProgram] = useState("");
  const [description, setDescription] = useState("");
  const [documentPath, setDocumentPath] = useState<string | null>(null);
  const [documentMimeType, setDocumentMimeType] = useState<string | null>(null);
  const [status, setStatus] = useState<ContentStatus>("draft");

  const canArchive = hasCapability(adminRole, "archive_or_delete_content");

  const loadRecognitions = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/recognition");
      const data = await res.json();
      if (!res.ok) setError(data.error || "Unable to load school recognitions.");
      else setItems(data.items ?? []);
    } catch {
      setError("Network error while loading recognitions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/recognition")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) setError(data.error || "Unable to load school recognitions.");
        else setItems(data.items ?? []);
      })
      .catch(() => {
        if (active) setError("Network error while loading recognitions.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setIssuingSchoolOrOrg("");
    setRecognitionType("Certificate of Appreciation");
    setReceivedDate("");
    setRelatedSessionOrProgram("");
    setDescription("");
    setDocumentPath(null);
    setDocumentMimeType(null);
    setStatus("draft");
  }

  function startEdit(row: RecognitionRow) {
    setEditingId(row.id);
    setTitle(row.title);
    setIssuingSchoolOrOrg(row.issuing_school_or_org);
    setRecognitionType(row.recognition_type);
    setReceivedDate(row.received_date);
    setRelatedSessionOrProgram(row.related_session_or_program ?? "");
    setDescription(row.description);
    setDocumentPath(row.document_path);
    setDocumentMimeType(row.document_mime_type);
    setStatus(row.status);
    setError(null);
    setNotice(null);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/admin/recognition", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          title,
          issuingSchoolOrOrg,
          recognitionType,
          receivedDate,
          relatedSessionOrProgram: relatedSessionOrProgram || null,
          description,
          documentPath,
          documentMimeType,
          displayOrder: 1,
          status,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save school recognition.");
      } else {
        setNotice(
          editingId ? "Recognition entry updated." : "School recognition saved."
        );
        resetForm();
        await loadRecognitions();
      }
    } catch {
      setError("Network error while saving recognition.");
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(id: string) {
    const res = await fetch(`/api/admin/recognition?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setNotice("Recognition entry archived.");
      await loadRecognitions();
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">
              {editingId ? "Edit Recognition" : "Post School Recognition"}
            </h2>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                + New entry
              </button>
            ) : null}
          </div>

          {error ? <StateNotice variant="error" title="Error" description={error} /> : null}
          {notice ? <StateNotice variant="info" title="Saved" description={notice} /> : null}

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Recognition Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Certificate of Appreciation — Mekelle High School"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Issuing School or Institution *
            </label>
            <input
              type="text"
              required
              value={issuingSchoolOrOrg}
              onChange={(e) => setIssuingSchoolOrOrg(e.target.value)}
              placeholder="High school or education office name"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Type *
              </label>
              <select
                value={recognitionType}
                onChange={(e) =>
                  setRecognitionType(
                    e.target.value as RecognitionRow["recognition_type"]
                  )
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Certificate of Appreciation">
                  Certificate of Appreciation
                </option>
                <option value="Letter of Recognition">Letter of Recognition</option>
                <option value="Award">Award</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Date Received *
              </label>
              <input
                type="date"
                required
                value={receivedDate}
                onChange={(e) => setReceivedDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Related Session / Free Service (Optional)
            </label>
            <input
              type="text"
              value={relatedSessionOrProgram}
              onChange={(e) => setRelatedSessionOrProgram(e.target.value)}
              placeholder="e.g. Grade 9–12 AI Literacy Session"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Summary / Description *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the recognition received for our free school service..."
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <FileUploadField
            label="Certificate Photo or PDF"
            bucket="public-media"
            folder="recognitions"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            currentPath={documentPath}
            onUploaded={(path, name) => {
              setDocumentPath(path);
              setDocumentMimeType(
                name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg"
              );
            }}
          />

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Publication Workflow Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ContentStatus)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              {STATUS_OPTIONS.map((opt) => {
                const allowed = canSetContentStatus(adminRole, opt);
                return (
                  <option key={opt} value={opt} disabled={!allowed}>
                    {opt.replace("_", " ")} {!allowed ? "(Admin/Founder only)" : ""}
                  </option>
                );
              })}
            </select>
          </div>

          <Button type="submit" variant="primary" size="md" className="w-full">
            {saving
              ? "Saving..."
              : editingId
                ? "Update Recognition"
                : "Save Recognition"}
          </Button>
        </form>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-navy-900">
            School Recognitions ({items.length})
          </h2>

          <div className="mt-4 space-y-3">
            {loading ? (
              <StateNotice
                variant="loading"
                title="Loading school recognitions..."
                description="Fetching records from Supabase."
              />
            ) : items.length === 0 ? (
              <StateNotice
                variant="empty"
                title="No school recognitions posted yet"
                description="Upload certificates of appreciation and letters received from partner schools here."
              />
            ) : (
              items.map((row) => (
                <div
                  key={row.id}
                  className="flex flex-col justify-between gap-3 rounded-md border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          row.status === "published"
                            ? "teal"
                            : row.status === "pending_review"
                              ? "amber"
                              : "neutral"
                        }
                      >
                        {row.status}
                      </Badge>
                      <Badge variant="neutral">{row.recognition_type}</Badge>
                      <span className="font-semibold text-navy-900">{row.title}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {row.issuing_school_or_org} · Received {row.received_date}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(row)}
                      className="rounded border border-slate-300 px-3 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    {canArchive && row.status !== "archived" ? (
                      <button
                        type="button"
                        onClick={() => void handleArchive(row.id)}
                        className="rounded border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        Archive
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
