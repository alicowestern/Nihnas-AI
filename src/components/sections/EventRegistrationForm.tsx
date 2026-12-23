"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import type { CustomEventField } from "@/lib/data/publicQueries";
import { readApiResponse } from "@/lib/api/response";

interface EventRegistrationFormProps {
  eventId: string;
  eventTitle: string;
  customFields: CustomEventField[];
}

export function EventRegistrationForm({
  eventId,
  eventTitle,
  customFields,
}: EventRegistrationFormProps) {
  const [studentFullName, setStudentFullName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("Grade 9");
  const [schoolName, setSchoolName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [parentGuardianContact, setParentGuardianContact] = useState("");
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    submissionStatus: string;
    message: string;
  } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          studentFullName,
          gradeLevel,
          schoolName,
          contactEmail,
          contactPhone,
          parentGuardianContact,
          consentConfirmed,
          customAnswers,
          honeypot,
        }),
      });

      const data = await readApiResponse<{
        error?: string;
        referenceId: string;
        submissionStatus: string;
        message: string;
      }>(response);
      if (!response.ok) {
        setErrorMessage(data.error || "Registration could not be completed.");
      } else {
        setConfirmation({
          referenceId: data.referenceId,
          submissionStatus: data.submissionStatus,
          message: data.message,
        });
      }
    } catch {
      setErrorMessage("Network error while submitting registration. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div className="space-y-4">
        <StateNotice
          variant="info"
          title={`Registration Recorded (${confirmation.submissionStatus.toUpperCase()})`}
          description={`${confirmation.message} Reference code: ${confirmation.referenceId}. Please keep this reference for school coordination.`}
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="reg-website">Leave blank</label>
        <input
          id="reg-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <p className="text-xs leading-relaxed text-slate-600">
        Registering for <span className="font-semibold text-navy-900">{eventTitle}</span>.
        We collect only the minimum information required for educational session coordination.
      </p>

      {errorMessage ? (
        <StateNotice variant="error" title="Unable to Register" description={errorMessage} />
      ) : null}

      <div>
        <label htmlFor="reg-name" className="block text-sm font-medium text-navy-900">
          Student Full Name <span className="text-red-600">*</span>
        </label>
        <input
          id="reg-name"
          type="text"
          required
          value={studentFullName}
          onChange={(e) => setStudentFullName(e.target.value)}
          placeholder="Full name"
          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="reg-grade" className="block text-sm font-medium text-navy-900">
            Grade / Role <span className="text-red-600">*</span>
          </label>
          <select
            id="reg-grade"
            value={gradeLevel}
            onChange={(e) => setGradeLevel(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
          >
            <option value="Grade 9">Grade 9</option>
            <option value="Grade 10">Grade 10</option>
            <option value="Grade 11">Grade 11</option>
            <option value="Grade 12">Grade 12</option>
            <option value="Teacher / Educator">Teacher / Educator</option>
          </select>
        </div>

        <div>
          <label htmlFor="reg-school" className="block text-sm font-medium text-navy-900">
            School Name <span className="text-red-600">*</span>
          </label>
          <input
            id="reg-school"
            type="text"
            required
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            placeholder="High school name"
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="reg-phone" className="block text-sm font-medium text-navy-900">
            Phone Number
          </label>
          <input
            id="reg-phone"
            type="tel"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+251..."
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-sm font-medium text-navy-900">
            Email (Optional)
          </label>
          <input
            id="reg-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="student@example.org"
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="reg-guardian" className="block text-sm font-medium text-navy-900">
          Parent / Guardian or School Teacher Contact (Recommended for Minors)
        </label>
        <input
          id="reg-guardian"
          type="text"
          value={parentGuardianContact}
          onChange={(e) => setParentGuardianContact(e.target.value)}
          placeholder="Parent, guardian, or teacher name & phone"
          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
        />
      </div>

      {customFields.map((field) => (
        <div key={field.id}>
          <label
            htmlFor={`custom-${field.id}`}
            className="block text-sm font-medium text-navy-900"
          >
            {field.label}
            {field.required ? <span className="text-red-600"> *</span> : null}
          </label>
          {field.type === "textarea" ? (
            <textarea
              id={`custom-${field.id}`}
              required={field.required}
              rows={2}
              value={customAnswers[field.id] ?? ""}
              onChange={(e) =>
                setCustomAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
              }
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          ) : field.type === "select" && field.options?.length ? (
            <select
              id={`custom-${field.id}`}
              required={field.required}
              value={customAnswers[field.id] ?? ""}
              onChange={(e) =>
                setCustomAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
              }
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
            >
              <option value="">Select an option...</option>
              {field.options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : (
            <input
              id={`custom-${field.id}`}
              type="text"
              required={field.required}
              value={customAnswers[field.id] ?? ""}
              onChange={(e) =>
                setCustomAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
              }
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          )}
        </div>
      ))}

      <div className="rounded-md border border-slate-200 bg-white p-3.5">
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700">
          <input
            type="checkbox"
            checked={consentConfirmed}
            onChange={(e) => setConsentConfirmed(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
          />
          <span>
            I confirm participation in this free educational session. If I am under 18,
            my parent or guardian has reviewed this registration. I agree that these
            details will be used by authorized Nihnas AI coordinators to organize the
            session. Read our{" "}
            <Link href="/privacy" className="brand-link font-semibold underline">
              Privacy &amp; Student Data notice
            </Link>
            .
          </span>
        </label>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={submitting}
        className="w-full"
      >
        {submitting ? "Submitting Registration..." : "Submit Free Registration"}
      </Button>
    </form>
  );
}
