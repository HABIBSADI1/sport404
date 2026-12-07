// Dev-only: switches the owner's reading language. Production returns 404 and stays English.
export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const { lang } = (await req.json()) as { lang?: string };
  (globalThis as { __devLang?: string }).__devLang = lang === "fa" ? "fa" : "en";
  return new Response(null, { status: 204 });
}

export const dynamic = "force-static";
