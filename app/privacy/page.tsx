import { PageShell } from "@/components/layout/page-shell";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description: `How ${site.name} collects, uses and protects information, including analytics, advertising cookies and newsletter data.`,
  path: "/privacy",
});

// Template copy: have it reviewed for your jurisdiction (GDPR/UK GDPR/CCPA) before launch.
export default function PrivacyPage() {
  return (
    <PageShell title="Privacy Policy" path="/privacy" updated="November 20, 2026">
      <p>
        This policy explains what information {site.name} (&ldquo;we&rdquo;) collects when you use this website and how
        we use it.
      </p>
      <h2>Information you give us</h2>
      <p>
        If you subscribe to our newsletter or use the contact form, we collect your email address and, for contact
        messages, your name and message. We use this only to send the newsletter or reply to you.
      </p>
      <h2>Analytics</h2>
      <p>
        We may use privacy-friendly analytics (such as Plausible) or Google Analytics 4 to understand which pages are
        read. These tools collect aggregated usage data such as pages viewed, referring site and device type.
      </p>
      <h2>Advertising and cookies</h2>
      <p>
        We may show ads served by Google AdSense. Google and its partners may use cookies to serve ads based on your
        visits to this and other websites. You can opt out of personalised advertising at{" "}
        <a href="https://adssettings.google.com" rel="noopener" target="_blank">
          Google Ads Settings
        </a>
        . Where required by law, we ask for your consent before setting non-essential cookies.
      </p>
      <h2>Your rights</h2>
      <p>
        Depending on where you live, you may have the right to access, correct or delete your personal data. Contact us
        at <a href={`mailto:${site.email}`}>{site.email}</a> to make a request.
      </p>
      <h2>Changes</h2>
      <p>We may update this policy. The date at the top shows when it last changed.</p>
    </PageShell>
  );
}
