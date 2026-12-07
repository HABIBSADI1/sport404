import fs from "node:fs";
import path from "node:path";
import type { SportMeta } from "./schemas.ts";

// Dev-only: reads the owner's Persian reading copy (review-fa/<slug>.md) and maps it onto the sport's fields.
// A list field is used only when its item count matches the English one, so a page never shows half a section.

type Overlay = Partial<Pick<SportMeta, TextField | "players" | "duration" | "governingBody" | "origin">> & {
  body?: string;
};
type TextField =
  | "title"
  | "tagline"
  | "summary"
  | "description"
  | "facts"
  | "quickGuide"
  | "glossary"
  | "events"
  | "equipment"
  | "wherePlayed"
  | "records"
  | "faqs";

const SECTIONS: [string, TextField | "sources"][] = [
  ["واقعیت", "facts"],
  ["راهنمای سریع", "quickGuide"],
  ["واژه", "glossary"],
  ["رویداد", "events"],
  ["تجهیزات", "equipment"],
  ["کجا", "wherePlayed"],
  ["رکورد", "records"],
  ["پرسش", "faqs"],
  ["منابع", "sources"],
];

/** List items, with indented continuation lines joined to their item. */
const items = (text: string) => {
  const out: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^(?:[-*]|\d+[.)])\s+(.*)$/);
    if (m) out.push(m[1]!.trim());
    else if (/^\s+\S/.test(line) && out.length) out[out.length - 1] += `\n${line.trim()}`;
  }
  return out;
};

/** "**Name:** rest" or "**Name** rest" → [name, rest]. */
const bold = (s: string): [string, string] | null => {
  const m = s.match(/^\*\*(.+?)\*\*\s*:?\s*([\s\S]*)$/);
  return m ? [m[1]!.replace(/:$/, "").trim(), m[2]!.trim()] : null;
};

const pairs = (list: string[]) => {
  const out = list.map(bold);
  return out.every((p) => p && p[0] && p[1]) ? (out as [string, string][]) : null;
};

export function parseFa(md: string, en: SportMeta) {
  const o: Overlay = {};
  const fallbacks: string[] = [];
  const title = md.match(/^#\s+(.+)$/m)?.[1]?.trim();
  if (title) o.title = title;

  const top = (label: string) => md.match(new RegExp(`^- \\*\\*${label}:\\*\\*\\s*(.+)$`, "m"))?.[1]?.trim();
  for (const [label, key] of [
    ["خلاصه", "summary"],
    ["توضیح کوتاه", "tagline"],
    ["توضیح متا", "description"],
  ] as const) {
    const v = top(label);
    if (v) o[key] = v;
    else fallbacks.push(key);
  }
  // Fact-strip values; origin arrives as one Persian phrase, so it fills country and year stays empty.
  const players = top("بازیکنان");
  const duration = top("مدت");
  const origin = top("خاستگاه");
  const body = md.match(/^- \*\*نهاد[^:*]*:\*\*\s*(.+)$/m)?.[1]?.trim();
  if (players) o.players = players;
  if (duration) o.duration = duration;
  if (origin) o.origin = { country: origin, year: "" };
  if (body && en.governingBody) o.governingBody = body;

  // Split on H2s; field sections come first, the article body starts at the first H2 after "منابع".
  const parts = [...md.matchAll(/^## (.+)$/gm)].map((m, i, all) => ({
    heading: m[1]!.trim(),
    start: m.index!,
    text: md.slice(m.index! + m[0].length, all[i + 1]?.index ?? md.length),
  }));
  const sourcesAt = parts.findIndex((p) => p.heading.startsWith("منابع"));
  const bodyPart = parts.find((p, i) =>
    sourcesAt >= 0 ? i > sourcesAt : !SECTIONS.some(([k]) => p.heading.startsWith(k)),
  );
  if (bodyPart) o.body = md.slice(bodyPart.start);
  else fallbacks.push("body");

  const field = (key: TextField) => {
    const part = parts.find(
      (p, i) => (sourcesAt < 0 || i <= sourcesAt) && SECTIONS.find(([k]) => p.heading.startsWith(k))?.[1] === key,
    );
    return part ? items(part.text) : [];
  };
  const take = <K extends TextField>(key: K, value: Overlay[K] | null, enLen: number | undefined) => {
    if (enLen === undefined) return;
    if (value && (value as unknown[]).length === enLen) o[key] = value;
    else fallbacks.push(key);
  };

  take("facts", field("facts"), en.facts.length);
  take("quickGuide", field("quickGuide"), en.quickGuide?.length);
  take("wherePlayed", field("wherePlayed"), en.wherePlayed.length);
  take(
    "glossary",
    pairs(field("glossary"))?.map(([term, definition]) => ({ term, definition })) ?? null,
    en.glossary?.length,
  );
  take("equipment", pairs(field("equipment"))?.map(([name, note]) => ({ name, note })) ?? null, en.equipment.length);
  take("records", pairs(field("records"))?.map(([title, detail]) => ({ title, detail })) ?? null, en.records?.length);
  take("faqs", pairs(field("faqs"))?.map(([q, a]) => ({ q, a })) ?? null, en.faqs.length);
  take(
    "events",
    pairs(field("events"))?.map(([name, rest]) => {
      const [place = "", ...note] = rest.replace(/^—\s*/, "").split(/\s+—\s+/);
      return { name, place: place.replace(/^محل:\s*/, ""), note: note.join(" — ").replace(/^یادداشت:\s*/, "") };
    }) ?? null,
    en.events.length,
  );
  return { overlay: o, fallbacks };
}

/** Persian fields for a sport, or nothing when it has no reading copy. */
export function faOverlay(en: SportMeta): Overlay {
  const file = path.join(process.cwd(), "review-fa", `${en.slug}.md`);
  return fs.existsSync(file) ? parseFa(fs.readFileSync(file, "utf8"), en).overlay : {};
}
