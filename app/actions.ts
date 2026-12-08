// Runs in the browser: static export has no server actions.
import { z } from "zod";
import { site } from "@/lib/site";

// Formspree delivers each submission to the site owner's inbox; form ids are public by design.
async function deliver(formId: string, data: Record<string, unknown>): Promise<boolean> {
  if (!formId) {
    console.info("[forms] no Formspree id set, not sent", data);
    return true;
  }
  try {
    const res = await fetch(`https://formspree.io/f/${formId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
    });
    return res.ok;
  } catch {
    return false;
  }
}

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
  if (!(await deliver(site.forms.newsletter, { email: parsed.data.email, _subject: "New newsletter signup" })))
    return { ok: false, message: "Something went wrong. Please try again in a minute." };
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
  const { name, email, message } = parsed.data;
  if (!(await deliver(site.forms.contact, { name, email, message, _replyto: email, _subject: `Contact: ${name}` })))
    return { ok: false, message: "Something went wrong. Please try again, or email us directly." };
  return { ok: true, message: "Thanks, your message has been sent. We reply within a few working days." };
}
