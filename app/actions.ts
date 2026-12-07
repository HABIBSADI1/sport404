// Runs in the browser: static export has no server actions.
import { z } from "zod";

export type FormState = {
  ok: boolean;
  message: string;
  errors?: Partial<Record<string, string[]>>;
} | null;

// `website` is a honeypot: humans never see it, bots fill it in.
const honeypot = z.string().max(0).optional();

const newsletterSchema = z.object({
  email: z.email("Enter a valid email address."),
  website: honeypot,
});

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please tell us your name.").max(100),
  email: z.email("Enter a valid email address."),
  message: z.string().trim().min(20, "Messages need at least 20 characters.").max(5000),
  website: honeypot,
});

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = newsletterSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    if (formData.get("website")) return { ok: true, message: "Thanks, you're on the list." }; // silently drop bots
    return {
      ok: false,
      message: "Please fix the highlighted field.",
      errors: z.flattenError(parsed.error).fieldErrors,
    };
  }
  // shortcut: no email provider wired; connect Resend/ConvertKit/Buttondown here before launch.
  console.info("[newsletter] signup", parsed.data.email);
  return { ok: true, message: "Thanks, you're on the list. Watch your inbox for the next dispatch." };
}

export async function sendContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    if (formData.get("website")) return { ok: true, message: "Thanks, your message has been sent." };
    return {
      ok: false,
      message: "Please fix the highlighted fields.",
      errors: z.flattenError(parsed.error).fieldErrors,
    };
  }
  // shortcut: messages are only logged; send via Resend (or similar) before launch.
  console.info("[contact] message from", parsed.data.email);
  return { ok: true, message: "Thanks, your message has been sent. We reply within a few working days." };
}
