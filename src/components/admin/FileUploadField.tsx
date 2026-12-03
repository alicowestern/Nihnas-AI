"use client";

import { useState } from "react";
import { readApiResponse } from "@/lib/api/response";

interface FileUploadFieldProps {
  label: string;
  bucket: "public-media" | "private-records";
  folder: string;
  accept?: string;
  currentPath?: string | null;
  onUploaded: (path: string, fileName: string) => void;
}

export function FileUploadField({
  label,
  bucket,
  folder,
  accept,
  currentPath,
  onUploaded,
}: FileUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    setStatusNote(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", bucket);
      formData.append("folder", folder);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await readApiResponse<{ error?: string; path: string }>(response);
      if (!response.ok) {
        setError(data.error || "Upload failed.");
      } else {
        setStatusNote(`Uploaded: ${file.name}`);
        onUploaded(data.path, file.name);
      }
    } catch {
      setError("Network error during upload.");
    } finally {
      event.target.value = "";
      setUploading(false);
    }
  }

  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
      <label className="block text-xs font-semibold text-navy-900">
        {label}{" "}
        <span className="font-normal text-slate-500">
          ({bucket === "private-records" ? "Private bucket" : "Public media"}, max 10 MB)
        </span>
      </label>
      <input
        type="file"
        accept={accept}
        disabled={uploading}
        onChange={handleFileChange}
        className="mt-2 block w-full text-xs text-slate-700 file:mr-3 file:rounded file:border-0 file:bg-navy-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-navy-800"
      />
      {uploading ? (
        <p className="mt-1.5 text-xs text-teal-700">Uploading file...</p>
      ) : null}
      {error ? <p className="mt-1.5 text-xs text-red-700">{error}</p> : null}
      {statusNote ? (
        <p className="mt-1.5 text-xs text-teal-800">{statusNote}</p>
      ) : null}
      {currentPath ? (
        <p className="mt-1 truncate font-mono text-[11px] text-slate-500">
          Stored path: {currentPath}
        </p>
      ) : null}
    </div>
  );
}
