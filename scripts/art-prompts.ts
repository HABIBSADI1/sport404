// Builds ready-to-paste image prompts per sport in the locked Offside Atlas house style.
// Usage: pnpm art:prompts <slug> [slug…]   |   pnpm art:prompts --all
// Output: art-prompts/<slug>.md  and  art-prompts/_index.md (progress table).
// Optional per-sport scene overrides: art-prompts/overrides/<slug>.json  { "hero": "...", "action": "...", "detail": "...", "culture": "..." }
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

const root = process.cwd();
const sportsDir = path.join(root, "content", "sports");
const outDir = path.join(root, "art-prompts");
const photosDir = path.join(root, "public", "photos");

const accent: Record<string, [string, string]> = {
  "ball-games": ["teal", "#1F8A84"],
  "stick-and-ball": ["green", "#3E8E4D"],
  "folk-football": ["moss olive", "#8A8A2E"],
  "combat-and-contact": ["rust red", "#B5432A"],
  water: ["blue", "#2B6CB0"],
  wheels: ["indigo", "#5B4FC4"],
  equestrian: ["amber", "#C98A1B"],
  "animal-sports": ["mustard", "#B89A1E"],
  racing: ["cyan", "#1B9AAA"],
  throwing: ["plum", "#8E3B8E"],
  "strength-and-endurance": ["brick", "#A8452E"],
  extreme: ["scarlet", "#C8321F"],
  "contests-and-challenges": ["rose", "#C74B7A"],
  "festivals-and-games": ["violet", "#7A4FB5"],
  olympic: ["lime green", "#6E9A2F"],
  events: ["gold", "#B8860B"],
  hybrid: ["fuchsia", "#B23A8E"],
};

type Sport = {
  title: string;
  slug: string;
  tagline: string;
  summary: string;
  category: string;
  mature?: boolean;
  imageAlt: string;
  equipment: { name: string; note: string }[];
  wherePlayed: string[];
  quickGuide?: string[];
};

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

function styleBlock(category: string) {
  const [name, hex] = accent[category] ?? ["teal", "#1F8A84"];
  return clean(`
    Offside Atlas house style: hand-inked monoline editorial illustration. One uniform, confident charcoal (#1F1C18) outline of medium weight with slightly imperfect hand-inked edges.
    Flat colour fills only: warm paper background (#F4EFE6), charcoal ink, vermilion (#D9481C) used for the key object or action, and ONE accent colour, ${name} (${hex}). Maximum 4 colours in total.
    Subtle risograph grain and a few halftone dots in shadow areas. No gradients, no soft shadows, no glossy lighting, no 3D, no photorealism.
    Characters are the recurring Offside Atlas cast of cute cartoon people (faces are never realistic): bean-shaped rounded bodies, big heads, large hands and feet, tiny dot eyes, a small smile line, optional blush circles, clear silhouettes, caught mid-action and never posing for the camera. Cast: Pip (small, round head, spiky black hair, never a hat, always the one in the thick of it), Moss (tall and lanky, round glasses, calm), Dot (short, big ponytail, fearless), Bram (broad and strong, bushy moustache, gentle), plus a few extra background villagers and spectators in the same style, varied ages and skin tones.
    Equipment is drawn accurately in shape and proportion but simplified into clean shapes.
    Minimal setting: three to five line elements for place, generous empty paper space.
    3:2 landscape composition with the main subject inside the central 80 percent. No text, letters, numbers, logos, watermarks, frames or borders.
  `);
}

const negative =
  "photograph, photorealistic, 3D render, CGI, gradient, soft shadow, glossy, blur, depth of field, text, letters, numbers, logo, watermark, signature, frame, border, realistic human face, extra fingers, distorted hands, gore, blood, nudity, more than four colours";

const sensitive =
  "SENSITIVE PAGE: show objects, places and crowd silhouettes only. No undressed figures, no harm to any animal, no mockery of any person. Keep everything wholesome and abstract.";

type SceneFile = {
  scenes: {
    title: string;
    kind: string;
    description: string;
    famousFor: string;
    alt: string;
    referenceSearch: string[];
  }[];
};

type Shot = { file: string; name: string; text: string; alt: string; refs: string[] };

function scenes(s: Sport, overrides: Record<string, string>): Shot[] {
  // Preferred: the four iconic scenes written for this sport in art-scenes/<slug>.json.
  const sceneFile = path.join(root, "art-scenes", `${s.slug}.json`);
  if (fs.existsSync(sceneFile)) {
    const data = JSON.parse(fs.readFileSync(sceneFile, "utf8")) as SceneFile;
    const keys = ["hero", "action", "detail", "culture"];
    return data.scenes.map((sc, i) => ({
      file: i === 0 ? s.slug : `${s.slug}-${i + 1}`,
      name: `Shot ${i + 1}: ${sc.title}`,
      text: `${overrides[keys[i] ?? ""] ?? sc.description} (Famous for: ${sc.famousFor})`,
      alt: sc.alt,
      refs: sc.referenceSearch,
    }));
  }
  const steps = s.quickGuide ?? [];
  const gear = s.equipment.filter((e) => e.name.toLowerCase() !== "none").map((e) => e.name);
  const place = s.wherePlayed[0] ?? "its traditional setting";
  const keyStep = steps[Math.min(2, steps.length - 1)] ?? s.tagline;
  const hero =
    overrides.hero ??
    `Wide establishing scene of ${s.title} being played: two to four characters in the middle of the sport, the typical setting (${clean(place)}), the key equipment visible. Context: ${clean(s.tagline)}.`;
  const action =
    overrides.action ??
    `Tight dynamic moment of ${s.title}: one or two characters at the decisive instant. Show this action: "${clean(keyStep)}". Strong diagonal composition, motion lines drawn in ink.`;
  const detail =
    overrides.detail ??
    `Neat still life of the equipment for ${s.title}, laid out like a field-guide plate: ${gear.length ? gear.join(", ") : "the objects and tools associated with the sport"}. No characters (a single drawn hand is allowed). Plenty of empty paper space around the objects.`;
  const culture =
    overrides.culture ??
    `The atmosphere around ${s.title}: spectators, the place and the tradition (${clean(place)}). A crowd of simplified characters in a loose arc, the sport happening small in the background.`;
  return [
    { file: `${s.slug}`, name: "Shot 1: Hero", text: hero, alt: "", refs: [] },
    { file: `${s.slug}-2`, name: "Shot 2: Action", text: action, alt: "", refs: [] },
    { file: `${s.slug}-3`, name: "Shot 3: Detail", text: detail, alt: "", refs: [] },
    { file: `${s.slug}-4`, name: "Shot 4: Culture", text: culture, alt: "", refs: [] },
  ];
}

function loadSport(slug: string): Sport {
  const raw = fs.readFileSync(path.join(sportsDir, `${slug}.mdx`), "utf8");
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) throw new Error(`${slug}: no frontmatter`);
  return parseYaml(m[1] ?? "") as Sport;
}

const hasPhoto = (file: string) =>
  fs.existsSync(photosDir) && fs.readdirSync(photosDir).some((f) => path.basename(f, path.extname(f)) === file);

function write(slug: string) {
  const s = loadSport(slug);
  const ovPath = path.join(outDir, "overrides", `${slug}.json`);
  const overrides = fs.existsSync(ovPath)
    ? (JSON.parse(fs.readFileSync(ovPath, "utf8")) as Record<string, string>)
    : {};
  const style = styleBlock(s.category);
  const shots = scenes(s, overrides);

  const lines = [
    `# ${s.title}: image prompts`,
    "",
    `Category: \`${s.category}\` · Accent: ${accent[s.category]?.[0]} ${accent[s.category]?.[1]}${s.mature ? " · **MATURE PAGE: objects, places and crowds only**" : ""}`,
    "",
    "## Attach these references",
    "",
    "- **A. Style anchors (always):** 1–2 approved Offside Atlas illustrations from `art-refs/_anchors/`. Copy their line weight, palette, grain and character design.",
    `- **B. Content references:** 2–5 real photos or video stills from \`art-refs/${slug}/\`. Copy ONLY pose, equipment shape and setting. Do NOT copy the photographic look, lighting or real faces.`,
    "",
    "Sentence to add when your tool takes reference images:",
    "",
    `> Use image set A purely as the style reference and image set B purely as the content reference. Redraw the scene of set B in the style of set A: replace real people with simplified house-style characters, keep the equipment and setting accurate.`,
    "",
    "## Style block (paste before every scene)",
    "",
    "```",
    style,
    s.mature ? sensitive : "",
    "```",
    "",
    "## Negative prompt",
    "",
    "```",
    negative,
    "```",
  ];
  for (const shot of shots) {
    lines.push(
      "",
      `## ${shot.name} | \`${shot.file}\`${hasPhoto(shot.file) ? " (done)" : ""}`,
      "",
      "```",
      `${style}${s.mature ? " " + sensitive : ""} SCENE: ${shot.text}`,
      "```",
      ...(shot.alt ? ["", `Alt text: ${shot.alt}`] : []),
      ...(shot.refs.length ? ["", `Commons reference searches: ${shot.refs.map((r) => `\`${r}\``).join(", ")}`] : []),
    );
  }
  lines.push("", "## Alt text (frontmatter `imageAlt`)", "", `Current: ${s.imageAlt}`, "");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, `${slug}.md`), lines.join("\n"));
  return s;
}

const args = process.argv.slice(2);
const all = fs
  .readdirSync(sportsDir)
  .filter((f) => f.endsWith(".mdx"))
  .map((f) => f.replace(/\.mdx$/, ""));
const slugs = args.includes("--all") ? all : args;
if (!slugs.length) {
  console.error("Usage: pnpm art:prompts <slug> [slug…]   or   pnpm art:prompts --all");
  process.exit(1);
}

const rows: string[] = [];
for (const slug of all.filter((x) => slugs.includes(x) || args.includes("--all"))) {
  const s = write(slug);
  const done = [slug, `${slug}-2`, `${slug}-3`, `${slug}-4`].filter(hasPhoto).length;
  rows.push(`| [${s.title}](./${slug}.md) | ${s.category} | ${s.mature ? "yes" : ""} | ${done}/4 |`);
}
const unknown = slugs.filter((x) => !all.includes(x));
if (unknown.length) console.warn(`Unknown slug(s): ${unknown.join(", ")}`);

if (args.includes("--all")) {
  fs.writeFileSync(
    path.join(outDir, "_index.md"),
    [
      "# Image progress",
      "",
      "| Sport | Category | Mature | Images done |",
      "| --- | --- | --- | --- |",
      ...rows,
      "",
    ].join("\n"),
  );
}
console.log(`art-prompts: wrote ${rows.length} file(s) to ${path.relative(root, outDir)}/`);
