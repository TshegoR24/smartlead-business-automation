import { z } from "zod";

// Shared by the contact form (browser) and POST /api/leads (server).
// The server always re-validates: browser checks are for UX, not security.

export const SERVICES = [
  "Website redesign",
  "Lead capture",
  "Client portal",
  "Automation",
  "Quotation tool",
  "CRM dashboard",
  "Other",
] as const;

// Treat empty strings from form inputs as "not provided".
const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(120, "Name is too long (120 characters max)."),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "Email is too long.")
    .pipe(z.email("Please enter a valid email address.")),

  phone: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(/^[+()\d\s-]{7,40}$/, "Use digits, spaces, + ( ) or - only.")
      .optional(),
  ),

  company: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(120, "Company name is too long.").optional(),
  ),

  service_interest: z.preprocess(
    emptyToUndefined,
    z.enum(SERVICES, "Please choose a service from the list.").optional(),
  ),

  message: z
    .string()
    .trim()
    .min(10, "Please tell us a little more (10 characters minimum).")
    .max(5000, "Message is too long (5000 characters max)."),

  consent: z.literal(true, {
    error: "Please agree to the privacy notice so we can contact you.",
  }),
});

export type LeadInput = z.input<typeof leadSchema>;
export type LeadData = z.output<typeof leadSchema>;
export type FieldErrors = Partial<Record<keyof LeadInput, string[]>>;
