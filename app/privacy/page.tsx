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
    <PageShell title="Privacy Policy" path="/privacy" updated="December 8, 2026">
      <p>
        This policy explains what information {site.name} (&ldquo;we&rdquo;) collects when you use this website and how
        we use it.
      </p>
      <h2>Information you give us</h2>
      <p>
        If you subscribe to our newsletter or use the contact form, we collect your email address and, for contact
        messages, your name and message. We use this only to send the newsletter or reply to you. Form submissions are
        delivered to our inbox by Formspree, which processes them on our behalf. We never sell your details.
      </p>
      <h2>Analytics</h2>
      <p>
        We may use privacy-friendly analytics (such as Plausible) or Google Analytics 4 to understand which pages are
        read. These tools collect aggregated usage data such as pages viewed, referring site and device type.
      </p>
      <h2>Advertising and cookies</h2>
      <p>
        We may show ads served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based
        on your prior visits to this and other websites. Google&rsquo;s advertising cookies let it and its partners
        serve ads based on those visits; see{" "}
        <a href="https://policies.google.com/technologies/partner-sites" rel="noopener" target="_blank">
          how Google uses information from sites that use its services
        </a>
        . You can opt out of personalised advertising at{" "}
        <a href="https://adssettings.google.com" rel="noopener" target="_blank">
          Google Ads Settings
        </a>{" "}
        or, for other vendors, at{" "}
        <a href="https://www.aboutads.info/choices/" rel="noopener" target="_blank">
          aboutads.info
        </a>
        . Visitors in the UK, the EEA and Switzerland are asked for consent through a cookie banner before any
        non-essential cookies are set, and can change their choice at any time.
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
