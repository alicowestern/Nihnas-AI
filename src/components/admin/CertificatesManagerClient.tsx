"use client";

import { useCallback, useEffect, useState } from "react";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";

interface CertificateRow {
  id: string;
  certificate_number: string;
  recipient_name: string;
  certificate_title: string;
  program_or_event: string;
  issue_date: string;
  file_path: string | null;
  is_file_public: boolean;
  is_revoked: boolean;
  status: string;
}

export function CertificatesManagerClient() {
  const [items, setItems] = useState<CertificateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [certificateNumber, setCertificateNumber] = useState("NIHNAS-2026-0001");
  const [recipientName, setRecipientName] = useState("");
  const [certificateTitle, setCertificateTitle] = useState(
    "Certificate of Participation — AI Literacy Session"
  );
  const [programOrEvent, setProgramOrEvent] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [filePath, setFilePath] = useState<string | null>(null);
  const [isFilePublic, setIsFilePublic] = useState(false);

  const loadCertificates = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/certificates");
      const data = await res.json();
      if (!res.ok) setError(data.error || "Unable to load certificates.");
      else setItems(data.items ?? []);
    } catch {
      setError("Network error while loading certificates.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/certificates")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) setError(data.error || "Unable to load certificates.");
        else setItems(data.items ?? []);
      })
      .catch(() => {
        if (active) setError("Network error while loading certificates.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleIssue(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateNumber,
          recipientName,
          certificateTitle,
          programOrEvent,
          issueDate,
          filePath,
          isFilePublic,
          isRevoked: false,
          status: "published",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to record certificate.");
      } else {
        setNotice(`Certificate ${data.item.certificate_number} saved.`);
        setRecipientName("");
        setProgramOrEvent("");
        setFilePath(null);
        await loadCertificates();
      }
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleRevoke(row: CertificateRow) {
    const res = await fetch("/api/admin/certificates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: row.id,
        certificateNumber: row.certificate_number,
        recipientName: row.recipient_name,
        certificateTitle: row.certificate_title,
        programOrEvent: row.program_or_event,
        issueDate: row.issue_date,
        filePath: row.file_path,
        isFilePublic: row.is_file_public,
        isRevoked: !row.is_revoked,
        status: row.status,
      }),
    });
    if (res.ok) await loadCertificates();
  }

  async function openPrivateFile(path: string) {
    const res = await fetch(
      `/api/admin/certificates?signed=${encodeURIComponent(path)}`
    );
    const data = await res.json();
    if (res.ok && data.signedUrl) {
      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form
          onSubmit={handleIssue}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          <h2 className="text-base font-bold text-navy-900">
            Record &amp; Upload Certificate
          </h2>

          {error ? <StateNotice variant="error" title="Error" description={error} /> : null}
          {notice ? <StateNotice variant="info" title="Saved" description={notice} /> : null}

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Unique Certificate Number *
            </label>
            <input
              type="text"
              required
              value={certificateNumber}
              onChange={(e) => setCertificateNumber(e.target.value.toUpperCase())}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm uppercase"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Recipient Full Name *
            </label>
            <input
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">
              Certificate Title *
            </label>
            <input
              type="text"
              required
              value={certificateTitle}
              onChange={(e) => setCertificateTitle(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Program / Event *
              </label>
              <input
                type="text"
                required
                value={programOrEvent}
                onChange={(e) => setProgramOrEvent(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900">
                Issue Date *
              </label>
              <input
                type="date"
                required
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <FileUploadField
            label="Certificate PDF / Image File"
            bucket="private-records"
            folder="certificates"
            accept="application/pdf,image/jpeg,image/png"
            currentPath={filePath}
            onUploaded={(path) => setFilePath(path)}
          />

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={isFilePublic}
              onChange={(e) => setIsFilePublic(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300"
            />
            Allow verified lookup visitors to open certificate file (off by default for privacy)
          </label>

          <Button type="submit" variant="primary" size="md" className="w-full">
            {saving ? "Saving..." : "Save Certificate Record"}
          </Button>
        </form>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-navy-900">
            Certificate Registry ({items.length})
          </h2>

          <div className="mt-4 space-y-3">
            {loading ? (
              <StateNotice
                variant="loading"
                title="Loading certificates..."
                description="Fetching registry."
              />
            ) : items.length === 0 ? (
              <StateNotice
                variant="empty"
                title="No certificates issued yet"
                description="Issued certificate metadata and private files appear here."
              />
            ) : (
              items.map((row) => (
                <div
                  key={row.id}
                  className="flex flex-col justify-between gap-3 rounded-md border border-slate-200 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={row.is_revoked ? "amber" : "teal"}>
                        {row.is_revoked ? "Revoked" : "Active"}
                      </Badge>
                      <span className="font-mono text-xs font-bold text-navy-900">
                        {row.certificate_number}
                      </span>
                      <span className="text-sm font-semibold text-navy-900">
                        {row.recipient_name}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {row.certificate_title} · {row.program_or_event} ({row.issue_date})
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {row.file_path ? (
                      <button
                        type="button"
                        onClick={() => void openPrivateFile(row.file_path!)}
                        className="rounded border border-slate-300 px-3 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                      >
                        View Private File
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => void toggleRevoke(row)}
                      className="rounded border border-amber-600/30 px-3 py-1 text-xs font-semibold text-accent-700 hover:bg-accent-50"
                    >
                      {row.is_revoked ? "Restore" : "Revoke"}
                    </button>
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
