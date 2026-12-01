"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";

interface VerificationResponse {
  found: boolean;
  valid: boolean;
  certificateNumber: string;
  certificateTitle?: string;
  recipientName?: string;
  programOrEvent?: string;
  issueDate?: string;
  statusLabel: string;
  publicFileUrl?: string | null;
}

export function CertificateVerifier() {
  const [certificateCode, setCertificateCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<VerificationResponse | null>(null);

  async function handleVerify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = certificateCode.trim().toUpperCase();
    setErrorMessage(null);
    setResult(null);

    if (trimmed.length < 6) {
      setErrorMessage(
        "Please enter a valid Certificate ID (at least 6 characters, letters/numbers/hyphens)."
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/certificates/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ certificateNumber: trimmed }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || "Unable to verify certificate right now.");
      } else {
        setResult(data as VerificationResponse);
      }
    } catch {
      setErrorMessage("Network error while checking certificate registry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 sm:p-8">
      <h2 className="text-xl font-bold text-navy-900">Verify a Certificate</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Enter a unique Certificate ID to verify authenticity. For student privacy,
        only minimum verification details are returned and certificate files remain
        private unless explicitly marked public by an administrator.
      </p>

      <form onSubmit={handleVerify} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="certificate-id"
            className="block text-sm font-medium text-navy-900"
          >
            Certificate ID
          </label>
          <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
            <input
              id="certificate-id"
              name="certificateId"
              type="text"
              value={certificateCode}
              onChange={(e) => setCertificateCode(e.target.value)}
              placeholder="e.g. NIHNAS-2026-0001"
              className="flex-1 rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 uppercase placeholder:normal-case focus:border-teal-700 focus:outline-none"
            />
            <Button type="submit" variant="primary" size="md" className="sm:w-auto">
              {loading ? "Verifying..." : "Verify Certificate"}
            </Button>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Example format: <code className="font-mono">NIHNAS-2026-0001</code>
          </p>
        </div>
      </form>

      <div className="mt-6">
        {loading ? (
          <StateNotice
            variant="loading"
            title="Checking certificate registry..."
            description="Looking up certificate number securely."
          />
        ) : null}

        {errorMessage ? (
          <StateNotice
            variant="error"
            title="Verification Notice"
            description={errorMessage}
          />
        ) : null}

        {result && (!result.found || !result.valid) ? (
          <StateNotice
            variant="error"
            title={`Certificate ${result.statusLabel}`}
            description={`No active, valid certificate matching "${result.certificateNumber}" was found.`}
          />
        ) : null}

        {result && result.found && result.valid ? (
          <div className="rounded-lg border border-teal-700/25 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="teal">Valid Certificate</Badge>
              <span className="font-mono text-xs text-slate-500">
                {result.certificateNumber}
              </span>
            </div>

            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">
                  Recipient Name
                </dt>
                <dd className="mt-0.5 font-semibold text-navy-900">
                  {result.recipientName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">
                  Certificate Title
                </dt>
                <dd className="mt-0.5 font-medium text-navy-900">
                  {result.certificateTitle}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">
                  Program / Event
                </dt>
                <dd className="mt-0.5 text-slate-700">{result.programOrEvent}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">
                  Issue Date
                </dt>
                <dd className="mt-0.5 text-slate-700">{result.issueDate}</dd>
              </div>
            </dl>

            {result.publicFileUrl ? (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <a
                  href={result.publicFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-teal-700 hover:underline"
                >
                  View Public Certificate File →
                </a>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
