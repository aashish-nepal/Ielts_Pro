import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: `How ${siteConfig.name} uses cookies.`,
  alternates: { canonical: "/legal/cookie-policy" },
};

export default function CookiePolicyPage() {
  return (
    <LegalPage title="Cookie Policy" updated="August 18, 2026">
      <p>
        This Cookie Policy explains how {siteConfig.name} uses cookies and similar
        technologies.
      </p>

      <h2>What are cookies?</h2>
      <p>
        Cookies are small text files stored on your device that let a website remember
        information about your visit.
      </p>

      <h2>Cookies we use</h2>
      <ul>
        <li>
          <strong>Essential (session) cookies:</strong> keep you signed in and protect your
          account. These cannot be disabled without breaking core functionality.
        </li>
        <li>
          <strong>Preference cookies:</strong> remember settings like your theme (light/dark).
        </li>
        <li>
          <strong>Analytics cookies:</strong> if enabled, help us understand how the Service is
          used so we can improve it. See our architecture notes on Google Analytics in our
          product documentation.
        </li>
      </ul>

      <h2>Managing cookies</h2>
      <p>
        Most browsers let you block or delete cookies through their settings. Blocking
        essential cookies will prevent you from staying logged in to {siteConfig.name}.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy can be sent to{" "}
        <a href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>.
      </p>
    </LegalPage>
  );
}
