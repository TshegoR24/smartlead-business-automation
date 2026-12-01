"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import { SERVICES, leadSchema, type FieldErrors } from "@/lib/validation";

type Status = "idle" | "submitting" | "success" | "error";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60 aria-[invalid=true]:border-red-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500";

function Field({
  id,
  label,
  required,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
        {required ? (
          <span className="text-red-600" aria-hidden="true">
            {" "}
            *
          </span>
        ) : (
          <span className="font-normal text-slate-400"> (optional)</span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const submitting = status === "submitting";
  const first = (key: keyof FieldErrors) => errors[key]?.[0];
  const a11y = (key: keyof FieldErrors) => ({
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = new FormData(event.currentTarget);
    const values = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      company: String(form.get("company") ?? ""),
      service_interest: String(form.get("service_interest") ?? ""),
      message: String(form.get("message") ?? ""),
      consent: form.get("consent") === "on",
    };

    // Same schema the server uses: instant feedback, no round trip.
    const checked = leadSchema.safeParse(values);
    if (!checked.success) {
      setErrors(z.flattenError(checked.error).fieldErrors as FieldErrors);
      setFormError(null);
      setStatus("idle");
      return;
    }

    setErrors({});
    setFormError(null);
    setStatus("submitting");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // "hp_check" is the honeypot field. Humans never see it, so it stays empty.
        // (Deliberately not named "website"/"url": browsers autofill those.)
        body: JSON.stringify({ ...values, hp_check: String(form.get("hp_check") ?? "") }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        errors?: FieldErrors;
      } | null;

      if (response.ok && data?.ok) {
        setStatus("success");
        return;
      }
      if (response.status === 400 && data?.errors) {
        setErrors(data.errors);
      }
      setFormError(data?.message ?? "Something went wrong. Please try again.");
      setStatus("error");
    } catch {
      setFormError("We couldn't reach the server. Check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900 dark:bg-emerald-950/40"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-emerald-900 dark:text-emerald-100">Thanks, we got your enquiry</h3>
        <p className="mt-2 text-sm text-emerald-800 dark:text-emerald-200">
          We will be in touch shortly. If it does not arrive in your inbox, check your spam folder.
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setErrors({});
          }}
          className="mt-6 text-sm font-medium text-emerald-900 underline underline-offset-4 dark:text-emerald-100"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" aria-busy={submitting}>
      {/* Honeypot: hidden from people and assistive tech, tempting to bots.
          The name avoids words browsers autofill (website, url, phone, address). */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="hp_check">Leave this field empty</label>
        <input
          id="hp_check"
          name="hp_check"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          data-lpignore="true"
          data-1p-ignore="true"
          data-form-type="other"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Full name" required error={first("name")}>
          <input id="name" name="name" type="text" autoComplete="name" disabled={submitting} className={inputClass} {...a11y("name")} />
        </Field>
        <Field id="email" label="Email" required error={first("email")}>
          <input id="email" name="email" type="email" autoComplete="email" disabled={submitting} className={inputClass} {...a11y("email")} />
        </Field>
        <Field id="phone" label="Phone" error={first("phone")}>
          <input id="phone" name="phone" type="tel" autoComplete="tel" disabled={submitting} className={inputClass} {...a11y("phone")} />
        </Field>
        <Field id="company" label="Company" error={first("company")}>
          <input id="company" name="company" type="text" autoComplete="organization" disabled={submitting} className={inputClass} {...a11y("company")} />
        </Field>
      </div>

      <Field id="service_interest" label="What do you need help with?" error={first("service_interest")}>
        <select id="service_interest" name="service_interest" defaultValue="" disabled={submitting} className={inputClass} {...a11y("service_interest")}>
          <option value="">Choose a service</option>
          {SERVICES.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
      </Field>

      <Field id="message" label="Your message" required error={first("message")}>
        <textarea id="message" name="message" rows={5} disabled={submitting} className={inputClass} {...a11y("message")} />
      </Field>

      <div>
        <label className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
          <input
            id="consent"
            name="consent"
            type="checkbox"
            disabled={submitting}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            {...a11y("consent")}
          />
          <span>
            I agree that Techsphere may store my details and contact me about this enquiry. We never sell your information.
          </span>
        </label>
        {first("consent") ? (
          <p id="consent-error" role="alert" className="mt-1.5 text-sm text-red-600">
            {first("consent")}
          </p>
        ) : null}
      </div>

      {formError ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {formError}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
              <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
            Sending...
          </>
        ) : (
          "Send enquiry"
        )}
      </button>
    </form>
  );
}
