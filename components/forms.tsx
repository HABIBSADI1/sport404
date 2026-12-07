"use client";

import { useActionState, useId } from "react";
import { subscribe, sendContact } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Off-screen field that only bots fill in. */
function Honeypot() {
  return (
    <div aria-hidden className="absolute start-0 h-px w-px overflow-hidden [clip-path:inset(50%)]">
      <label>
        Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

function FieldError({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {errors[0]}
    </p>
  );
}

function Status({ state }: { state: { ok: boolean; message: string } | null }) {
  return (
    <p role="status" aria-live="polite" className={cn("text-sm", state?.ok ? "text-primary" : "text-destructive")}>
      {state?.message}
    </p>
  );
}

export function NewsletterForm({ className }: { className?: string }) {
  const [state, action, pending] = useActionState(subscribe, null);
  const id = useId();
  return (
    <form action={action} className={cn("relative space-y-2", className)} noValidate>
      <Label htmlFor={`${id}-email`} className="sr-only">
        Email address
      </Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id={`${id}-email`}
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={!!state?.errors?.email}
          aria-describedby={state?.errors?.email ? `${id}-err` : undefined}
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Subscribing…" : "Subscribe"}
        </Button>
      </div>
      <FieldError id={`${id}-err`} errors={state?.errors?.email} />
      <Honeypot />
      <Status state={state} />
    </form>
  );
}

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, null);
  const field = (name: "name" | "email" | "message") => ({
    id: `contact-${name}`,
    name,
    required: true,
    "aria-invalid": !!state?.errors?.[name],
    "aria-describedby": state?.errors?.[name] ? `contact-${name}-err` : undefined,
  });
  return (
    <form action={action} className="relative space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Name</Label>
          <Input {...field("name")} autoComplete="name" />
          <FieldError id="contact-name-err" errors={state?.errors?.name} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email</Label>
          <Input {...field("email")} type="email" autoComplete="email" />
          <FieldError id="contact-email-err" errors={state?.errors?.email} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea {...field("message")} rows={6} />
        <FieldError id="contact-message-err" errors={state?.errors?.message} />
      </div>
      <Honeypot />
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Sending…" : "Send message"}
        </Button>
        <Status state={state} />
      </div>
    </form>
  );
}
