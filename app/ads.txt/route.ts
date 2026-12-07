// AdSense requires /ads.txt; generated from env so it stays in sync with the publisher id.
export const dynamic = "force-static";

export function GET() {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT; // e.g. ca-pub-1234567890123456
  const body = client
    ? `google.com, ${client.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`
    : "# Set NEXT_PUBLIC_ADSENSE_CLIENT to publish AdSense seller records.\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
