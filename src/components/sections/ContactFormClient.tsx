"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import { readApiResponse } from "@/lib/api/response";

interface FormErrors {
  senderName?: string;
  contactInfo?: string;
  message?: string;
}

export function ContactFormClient() {
  const [senderName, setSenderName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [organization, setOrganization] = useState("");
  const [inquiryType, setInquiryType] = useState("school-session");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (!senderName.trim()) {
      nextErrors.senderName = "Please enter your full name.";
    }
    if (!contactInfo.trim()) {
      nextErrors.contactInfo = "Please provide an email address or phone number.";
    }
    if (message.trim().length < 10) {
      nextErrors.message = "Please share a brief message (at least 10 characters).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setServerError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          contactInfo,
          organization,
          inquiryType,
          message,
          honeypot,
        }),
      });
      const data = await readApiResponse<{ error?: string; message?: string }>(res);
      if (!res.ok) {
        setServerError(data.error || "Unable to send your message right now.");
      } else {
        setSentMessage(data.message ?? "Your message has been received.");
        setSenderName("");
        setContactInfo("");
        setOrganization("");
        setMessage("");
      }
    } catch {
      setServerError("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sentMessage) {
    return (
      <div className="space-y-4">
        <StateNotice variant="info" title="Message Sent" description={sentMessage} />
        <Button type="button" variant="outline" onClick={() => setSentMessage(null)}>
          Send Another Inquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-hp">Leave empty</label>
        <input
          id="contact-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {serverError ? (
        <StateNotice variant="error" title="Could Not Send Message" description={serverError} />
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-medium text-navy-900"
          >
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            aria-invalid={Boolean(errors.senderName)}
            placeholder="Your full name"
            className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
          />
          {errors.senderName ? (
            <p className="mt-1 text-xs text-red-700">{errors.senderName}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-info"
            className="block text-sm font-medium text-navy-900"
          >
            Email or Phone <span className="text-red-600">*</span>
          </label>
          <input
            id="contact-info"
            type="text"
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            aria-invalid={Boolean(errors.contactInfo)}
            placeholder="name@school.org or +251..."
            className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
          />
          {errors.contactInfo ? (
            <p className="mt-1 text-xs text-red-700">{errors.contactInfo}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-school"
            className="block text-sm font-medium text-navy-900"
          >
            School or Organization
          </label>
          <input
            id="contact-school"
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="High school or organization name"
            className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-type"
            className="block text-sm font-medium text-navy-900"
          >
            Inquiry Type
          </label>
          <select
            id="contact-type"
            value={inquiryType}
            onChange={(e) => setInquiryType(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
          >
            <option value="school-session">Request a Free School Session</option>
            <option value="partnership">Partnership Inquiry</option>
            <option value="resources">Educational Resources</option>
            <option value="general">General Question</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-sm font-medium text-navy-900"
        >
          Message <span className="text-red-600">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(errors.message)}
          placeholder="Share your school location, student grade level, or collaboration idea..."
          className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
        />
        {errors.message ? (
          <p className="mt-1 text-xs text-red-700">{errors.message}</p>
        ) : null}
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={submitting}>
        {submitting ? "Sending..." : "Send Inquiry"}
      </Button>
    </form>
  );
}
