// Generates candidate illustrations through the OpenRouter API using the prompts in art-prompts/<slug>.md.
// Usage:
//   pnpm art:generate <slug> [slug…] [--shot=hero,action,detail,culture] [--n=1] [--model=<id>] [--yes] [--max-cost=1.5]
// Without --yes it only prints the plan (a dry run that costs nothing). Needs OPENROUTER_API_KEY in .env.local.
// Reference images: art-refs/_anchors/* (style, max 2) and art-refs/<slug>/* (content, max 3).
// Output: art-candidates/<slug>/<file>-v<N>.png. Pick winners with `pnpm art:pick <file>`, then `pnpm art:convert`.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

// Node ignores the system/VPN proxy; route fetch through HTTPS_PROXY when it is set (e.g. a local v2ray/Clash port).
const proxy = process.env.HTTPS_PROXY ?? process.env.https_proxy ?? process.env.ALL_PROXY ?? windowsProxy();
/** The proxy a Windows VPN app sets in Internet Settings ("127.0.0.1:10808"), if switched on. */
function windowsProxy() {
  if (process.platform !== "win32") return undefined;
  try {
    const out = execSync(String.raw`reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings"`, { encoding: "utf8" });
    if (!/ProxyEnable\s+REG_DWORD\s+0x1/.test(out)) return undefined;
    const server = out.match(/ProxyServer\s+REG_SZ\s+(\S+)/)?.[1];
    // "http=host:port;https=…" or plain "host:port"
    const hostPort = server?.match(/https=([^;]+)/)?.[1] ?? server?.match(/http=([^;]+)/)?.[1] ?? server;
    return hostPort && !hostPort.includes("=") ? `http://${hostPort}` : undefined;
  } catch {
    return undefined;
  }
}
if (proxy) {
  const undici = await import("undici");
  const dispatcher = new undici.ProxyAgent(proxy);
  // Use undici's own fetch: Node's built-in one may not accept a dispatcher from a newer undici.
  globalThis.fetch = ((url: string, init?: object) => undici.fetch(url, { ...init, dispatcher })) as unknown as typeof fetch;
  console.log(`Using proxy ${proxy}`);
}

const root = process.cwd();
const API = "https://openrouter.ai/api/v1";
// ChatGPT image model: chosen by the owner for rule accuracy (Seedream and Gemini broke sport rules in tests).
const DEFAULT_MODEL = "openai/gpt-image-2"; // image-only GPT: no text tokens billed, unlike gpt-5.4-image-2
// Budget per image (owner: 2–5 cents). Low quality is plenty for a 1600px web photo.
const MAX_COST = 0.05;
const shotFiles = { hero: "", action: "-2", detail: "-3", culture: "-4" } as const;
type Shot = keyof typeof shotFiles;

const args = process.argv.slice(2);
const flag = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const slugs = args.filter((a) => !a.startsWith("--"));
const shots = (flag("shot") ?? "hero").split(/[\s,]+/).filter(Boolean) as Shot[]; // PowerShell passes "a,b" as "a b"
const n = Math.max(1, Number(flag("n") ?? 1));
const modelId = flag("model") ?? DEFAULT_MODEL;
const maxCost = Number(flag("max-cost") ?? 1.5);
const go = args.includes("--yes");
// --style=<name>: try another look instead of the house style (no style anchors, house-style text swapped out).
const STYLES: Record<string, string> = {
  anime:
    "Japanese anime style illustration: clean cel-shaded line art, bright saturated colours, expressive original characters, dynamic action poses, crisp lighting. Original characters only, not resembling any existing anime or franchise.",
  photo:
    "Documentary sports photograph: realistic, natural light, candid, sharp focus on the action, like a news agency photo. Ordinary anonymous athletes, faces partly hidden by equipment.",
  flat: "Flat editorial vector illustration for a magazine: simplified geometric shapes, a limited palette of five colours, no outlines, subtle paper texture, no gradients.",
  watercolour:
    "Watercolour and gouache painting: loose washes, visible brush texture and paper grain, soft edges, warm natural colours, hand-painted feel.",
};
const style = flag("style");
if (style && !STYLES[style]) {
  console.error(`Unknown --style. Choose one of: ${Object.keys(STYLES).join(", ")}`);
  process.exit(1);
}

if (!slugs.length || shots.some((s) => !(s in shotFiles))) {
  console.error(
    "Usage: pnpm art:generate <slug> [slug…] [--shot=hero,action,detail,culture] [--n=1] [--model=id] [--yes]",
  );
  process.exit(1);
}

/** Pulls the first fenced code block after the "## " heading line that contains `needle`. */
function block(md: string, needle: string): string | undefined {
  const lines = md.split("\n");
  const i = lines.findIndex((l) => l.startsWith("## ") && l.includes(needle));
  if (i < 0) return undefined;
  return lines
    .slice(i)
    .join("\n")
    .match(/```\n([\s\S]*?)\n```/)?.[1]
    ?.trim();
}

const images = (dir: string, max: number) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
        .sort()
        .slice(0, max)
        .map((f) => path.join(dir, f))
    : [];

/** Downsizes references so requests stay small and cheap. */
async function dataUrl(file: string) {
  const buf = await sharp(file).resize(640, 640, { fit: "inside" }).jpeg({ quality: 75 }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

type ModelInfo = { id: string; architecture?: { output_modalities?: string[] }; pricing?: Record<string, string> };
// The catalogue is only a sanity check: if it can't be read, go on with the model as given.
const catalog = (await fetch(`${API}/models?output_modalities=image`)
  .then((r) => r.json())
  .catch(() => ({}))) as { data?: ModelInfo[] };
const model: ModelInfo | undefined = catalog.data?.length ? catalog.data.find((m) => m.id === modelId) : { id: modelId };
if (!catalog.data?.length) console.warn("⚠ Could not read OpenRouter's model list; using the model as given.");
if (!model) {
  console.error(`Model "${modelId}" is not an image-output model on OpenRouter. Image models:`);
  for (const m of catalog.data ?? []) console.error(`  ${m.id}  ${JSON.stringify(m.pricing ?? {})}`);
  process.exit(1);
}
// Image-only models take ["image"]; text+image models (and unknown ones) take both.
// Without the catalogue, image-only GPT models are still known to need /images.
const modalities = !model.architecture
  ? /gpt-image/.test(modelId) ? ["image"] : ["image", "text"]
  : model.architecture.output_modalities?.includes("text") ? ["image", "text"] : ["image"];

const anchors = style ? [] : images(path.join(root, "art-refs", "_anchors"), 2);
if (!anchors.length && !style)
  console.warn("⚠ art-refs/_anchors/ is empty: results will not share one look. Add 1–2 approved style images first.");

type Job = { slug: string; shot: Shot; file: string; prompt: string; refs: string[]; content: string[] };
const jobs: Job[] = [];
for (const slug of slugs) {
  const mdPath = path.join(root, "art-prompts", `${slug}.md`);
  if (!fs.existsSync(mdPath)) {
    console.error(`✗ ${slug}: run "pnpm art:prompts ${slug}" first`);
    continue;
  }
  const md = fs.readFileSync(mdPath, "utf8");
  const negative = block(md, "Negative prompt") ?? "";
  // Sport rules the picture must obey (educational site: a rule mistake in a picture is a bug).
  const rules = block(md, "Rules for images") ?? "";
  // Only photos a person has checked (finalize output scene-N.jpg). Unchecked downloads are never sent to the model.
  const allRefs = images(path.join(root, "art-refs", slug), 8).filter((f) => /^scene-\d\.jpg$/.test(path.basename(f)));
  for (const shot of shots) {
    const file = `${slug}${shotFiles[shot]}`;
    // This scene's own reference photo first (scene-N.jpg, N = 1 for the hero, 2-4 for -2 … -4), then up to one more.
    const n = file === slug ? 1 : Number(file.slice(slug.length + 1));
    const own = allRefs.filter((f) => path.basename(f).startsWith(`scene-${n}.`));
    const content = [...own, ...allRefs.filter((f) => !own.includes(f))].slice(0, own.length ? 2 : 3);
    const houseScene = block(md, `\`${file}\``);
    const scene = style && houseScene ? `${STYLES[style]} 3:2 landscape. ${houseScene.slice(houseScene.indexOf("SCENE:"))}` : houseScene;
    if (!scene) {
      console.error(`✗ ${file}: no prompt for it in art-prompts/${slug}.md (run: pnpm art:prompts ${slug})`);
      continue;
    }
    const intro = [
      anchors.length
        ? `Images 1 to ${anchors.length} are STYLE references ONLY: copy their line weight, palette, grain and character design exactly, but NEVER their composition, setting, buildings, camera angle or how many people they show.`
        : "",
      own.length && !style
        ? // Restyle mode: the scene's own photo is the composition to keep.
          `Image ${anchors.length + 1} is a PHOTO to RESTYLE. Keep its camera angle, composition, each person's pose and role, their clothing colours and the equipment and setting. Redraw every person as a cute cartoon cast character in the house style (cartoon faces with tiny dot eyes, never the real faces) and redraw the whole scene as a hand-inked illustration. If the photo conflicts with the SPORT RULES below (for example more than three players on a side), follow the rules. Do not copy the photographic look, lighting, text, logos or sponsors.${content.length > 1 ? ` Image ${anchors.length + 2} is an extra reference for equipment and setting only.` : ""}`
        : content.length
          ? `Images ${anchors.length + 1} to ${anchors.length + content.length} are CONTENT references only: take the pose, equipment shape and setting, never the photographic look or real faces.`
          : "",
      // Detail rules: the restyle must stay true to the sport, so a reader can learn from the picture.
      "Accuracy matters more than charm: draw the sport's equipment, court or field, net height and player count exactly as in the reference photos and the scene text. Hands, feet and limbs must be anatomically correct (five fingers, two feet, natural joints). Ball and net must be physically plausible. Add no props, badges, ribbons, trophies, flags, text or lettering that are not in the references.",
      // Whole, readable figures and teams: a cropped or merged player teaches nothing.
      "Every player is drawn whole and fully inside the frame: head, both arms, both legs and the equipment visible, nobody cut off by the image edge, no half bodies, no floating limbs, no merged or duplicated people. When two teams play, every player's team must be obvious at a glance from strongly contrasting kit colours (one team in the accent colour, the other in white or charcoal), the same on every member of a team. Cast traits (beanie, glasses, ponytail) never replace compulsory sport kit: if the rules require a cap or helmet, the cast member wears that instead.",
      `Create ONE new ${style === "photo" ? "photograph" : "illustration"}, landscape 3:2.`,
    ]
      .filter(Boolean)
      .join(" ");
    jobs.push({ slug, shot, file, prompt: `${intro}\n\n${scene}${rules ? `\n\n${rules}` : ""}${style ? "" : `\n\nAvoid: ${negative}`}`, refs: anchors, content });
  }
}

const total = jobs.length * n;
console.log(`Model: ${modelId}  pricing: ${JSON.stringify(model.pricing)}`);
console.log(
  `Plan: ${jobs.length} image(s) × ${n} variant(s) = ${total} request(s), ${anchors.length} style + up to 3 content refs each.`,
);
for (const j of jobs) console.log(`  ${j.file}  (${j.content.length} content ref${j.content.length === 1 ? "" : "s"})`);
if (!go) {
  console.log("\nDry run only. Add --yes to spend credits. Start with ONE sport and n=1 to see the real cost.");
  process.exit(0);
}

const key = process.env.OPENROUTER_API_KEY;
if (!key) {
  console.error("OPENROUTER_API_KEY is missing. Put it in .env.local (never commit it).");
  process.exit(1);
}

let spent = 0;
let overBudget = false;
async function call(job: Job, variant: number) {
  const parts: unknown[] = [{ type: "text", text: job.prompt }];
  for (const f of [...job.refs, ...job.content])
    parts.push({ type: "image_url", image_url: { url: await dataUrl(f) } });
  // Image-only models (gpt-image-2, flux…) live on /images, which takes references as input_references.
  const imagesApi = modalities.length === 1;
  const body = (withConfig: boolean) =>
    imagesApi
      ? JSON.stringify({
          model: modelId,
          prompt: job.prompt,
          input_references: parts.slice(1),
          aspect_ratio: "3:2",
          resolution: "1K",
          quality: "low",
          output_format: "jpeg",
        })
      : JSON.stringify({
      model: modelId,
      modalities,
      messages: [{ role: "user", content: parts }],
      ...(withConfig ? { image_config: { aspect_ratio: "3:2", quality: "low", size: "1536x1024" } } : {}),
    });

  for (let attempt = 1, withConfig = true; attempt <= 4; attempt++) {
    const res = await fetch(`${API}/${imagesApi ? "images" : "chat/completions"}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: body(withConfig),
    });
    if (res.status === 401 || res.status === 402)
      throw new Error(`${res.status}: check the key and credits on openrouter.ai`);
    if (res.status === 400 && withConfig) {
      withConfig = false; // some models reject image_config; the prompt already asks for 3:2
      continue;
    }
    if (res.status === 429 || res.status >= 500) {
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      continue;
    }
    const json = (await res.json()) as {
      error?: { message?: string } | string;
      usage?: { cost?: number };
      data?: { b64_json?: string; media_type?: string }[];
      choices?: { message?: { images?: { image_url?: { url?: string } }[] } }[];
    };
    if (res.status === 403) throw new Error(`403 ${typeof json.error === "string" ? json.error : (json.error?.message ?? "")}: check the key and credits on openrouter.ai, and whether your network or region is blocked`);
    if (!res.ok) throw new Error((typeof json.error === "string" ? json.error : json.error?.message) ?? `HTTP ${res.status}`);
    const cost = json.usage?.cost ?? 0;
    spent += cost;
    console.log(`  cost $${cost.toFixed(3)}`);
    if (cost > MAX_COST) {
      console.error(`✗ $${cost.toFixed(3)} is over the $${MAX_COST} budget per image: no more images this run.`);
      process.exitCode = 1;
      overBudget = true;
    }
    const img = json.data?.[0];
    const url = img?.b64_json
      ? `data:${img.media_type ?? "image/jpeg"};base64,${img.b64_json}`
      : json.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    const m = url?.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!m) throw new Error("the model returned no image (it may have refused the prompt)");
    const dir = path.join(root, "art-candidates", job.slug);
    fs.mkdirSync(dir, { recursive: true });
    // Model name in the file name, so runs with different models never overwrite each other.
    const tag = modelId.split("/").pop()!.replace(/[^\w.-]/g, "") + (style ? `-${style}` : "");
    const out = path.join(dir, `${job.file}-${tag}-v${variant}.${m[1] === "jpeg" ? "jpg" : m[1]}`);
    fs.writeFileSync(out, Buffer.from(m[2] ?? "", "base64"));
    return out;
  }
  throw new Error("gave up after 4 attempts");
}

for (const job of jobs) {
  for (let v = 1; v <= n; v++) {
    if (overBudget) process.exit(2);
    if (spent >= maxCost) {
      console.error(`Stopped: spent $${spent.toFixed(3)} reached --max-cost=${maxCost}.`);
      process.exit(2);
    }
    try {
      const out = await call(job, v);
      console.log(`✓ ${path.relative(root, out)}   (spent so far $${spent.toFixed(3)})`);
    } catch (e) {
      console.error(`✗ ${job.file} v${v}: ${(e as Error).message}`);
      if (/check the key/.test((e as Error).message)) process.exit(1);
    }
  }
}
console.log(`\nDone. Review art-candidates/, then: pnpm art:pick <file>  and  pnpm art:convert`);
