import { ChevronDownIcon } from "lucide-react";
import { t } from "@/lib/i18n";

/** The answer-first definition: the block AI answer engines and featured snippets quote. */
export function AnswerBox({ summary }: { summary: React.ReactNode }) {
  return (
    <div className="relative rounded-2xl border border-primary/25 border-s-4 border-s-primary bg-[color-mix(in_oklch,var(--primary)_6%,var(--card))] p-6 shadow-2xl shadow-black/20 ring-1 ring-black/5">
      <p className="mb-2 text-xs font-semibold tracking-widest text-primary uppercase">{t("Quick answer")}</p>
      <p className="sm:text-justify font-serif text-xl leading-relaxed hyphens-auto">{summary}</p>
    </div>
  );
}

export function QuickFacts({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <section aria-labelledby="quick-facts" className="not-prose rounded-2xl border bg-card p-6">
      <h2 id="quick-facts" className="mb-4 text-lg font-semibold">
        {t("Quick facts")}
      </h2>
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {items.map((i) => (
          <div key={i.label} className="border-l-2 border-primary/40 pl-3">
            <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">{i.label}</dt>
            <dd className="mt-0.5 text-sm font-medium">{i.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Native <details>: accessible, works without JS, and answers stay in the HTML for crawlers. */
export function Faq({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div className="not-prose divide-y rounded-2xl border bg-card">
      {faqs.map((f, i) => (
        <details key={f.q} className="group px-6 py-1 transition-colors open:bg-muted/30" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
            <h3 className="font-sans text-base font-semibold">{f.q}</h3>
            <span className="grid size-8 shrink-0 place-items-center rounded-full border bg-background transition-colors group-hover:border-primary/40">
              <ChevronDownIcon
                className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
                aria-hidden
              />
            </span>
          </summary>
          <p className="pb-5 sm:text-justify leading-relaxed hyphens-auto text-muted-foreground">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function SectionHeading({ id, children, kicker }: { id?: string; children: React.ReactNode; kicker?: string }) {
  return (
    <div className="mb-8 flex flex-col gap-2">
      {kicker && <p className="text-xs font-semibold tracking-widest text-primary uppercase">{kicker}</p>}
      <h2 id={id} className="text-3xl font-semibold sm:text-4xl">
        {children}
      </h2>
    </div>
  );
}
