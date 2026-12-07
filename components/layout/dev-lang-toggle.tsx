"use client";

/** Dev-only button: read the site in Persian or English. */
export function DevLangToggle({ fa }: { fa: boolean }) {
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch("/dev-lang", { method: "POST", body: JSON.stringify({ lang: fa ? "en" : "fa" }) });
        location.reload();
      }}
      className="rounded-full border px-3 py-1 text-xs font-medium hover:bg-muted"
      aria-label={fa ? "Switch to English" : "Switch to Persian"}
    >
      {fa ? "EN" : "فا"}
    </button>
  );
}
