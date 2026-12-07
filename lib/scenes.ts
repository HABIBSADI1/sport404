import { z } from "zod";

/**
 * Iconic scenes to illustrate for each sport (art-scenes/<slug>.json).
 * Scene 1 is the hero image; scenes 2–4 become the gallery (<slug>-2 … <slug>-4).
 */
export const sceneSchema = z.object({
  title: z.string().min(3).max(60),
  kind: z.enum(["hero", "action", "moment", "detail"]),
  /** What to draw: setting, how many simplified characters, the action, the key props. Grounded in the page. */
  description: z.string().min(80).max(650),
  /** Why this scene is iconic for the sport (one sentence). */
  famousFor: z.string().min(20).max(260),
  /** Alt text for the finished image, describing the illustration for a screen-reader user. */
  alt: z.string().min(20).max(190),
  /** 1–3 Wikimedia Commons search queries for free reference photos of this scene. */
  referenceSearch: z.array(z.string().min(3)).min(1).max(3),
});

export const scenesFileSchema = z.object({
  slug: z.string(),
  scenes: z.array(sceneSchema).length(4),
});

export type Scene = z.infer<typeof sceneSchema>;
export type ScenesFile = z.infer<typeof scenesFileSchema>;
