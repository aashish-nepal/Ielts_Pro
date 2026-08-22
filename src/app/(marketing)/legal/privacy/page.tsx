import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${siteConfig.name} collects, uses, and protects your data.`,
  alternates: { canonical: "/legal/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="August 18, 2026">
      <p>
        This Privacy Policy explains how {siteConfig.legalName} (&ldquo;{siteConfig.name}
        &rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) collects, uses, and protects information
        when you use our website and application (the &ldquo;Service&rdquo;).
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>Account information:</strong> name, email address, and password (stored as a
          salted hash, never in plain text).
        </li>
        <li>
          <strong>Profile information:</strong> target IELTS band, exam date, study preferences,
          and country — provided during onboarding.
        </li>
        <li>
          <strong>Practice content:</strong> your answers, essays, and speaking recordings
          submitted for AI evaluation.
        </li>
        <li>
          <strong>Usage data:</strong> pages visited, features used, and study activity, used to
          improve the product and track your progress.
        </li>
        <li>
          <strong>Payment information:</strong> if you subscribe to Pro, payments are processed
          by Stripe. We never see or store your full card details.
        </li>
      </ul>

      <h2>How we use your information</h2>
      <p>We use collected information to:</p>
      <ul>
        <li>Provide and personalize the Service, including AI feedback and study plans.</li>
        <li>Track your progress and generate analytics you can see on your dashboard.</li>
        <li>Send transactional emails (verification, password resets, results, reminders).</li>
        <li>Process payments and manage your subscription.</li>
        <li>Maintain the security and integrity of the Service.</li>
      </ul>

      <h2>AI processing</h2>
      <p>
        Writing and speaking submissions are sent to our AI provider (Anthropic) to generate
        feedback and estimated band scores. We do not sell this content, and it is used only to
        provide the Service to you.
      </p>

      <h2>Sharing your information</h2>
      <p>
        We do not sell your personal information. We share data only with service providers
        that help us operate the Service (hosting, database, email delivery, payment
        processing, AI evaluation), each bound by their own confidentiality and data-protection
        obligations, or when required by law.
      </p>

      <h2>Data retention</h2>
      <p>
        We retain your account and practice data for as long as your account is active. If you
        delete your account, your login is disabled immediately; residual data may be retained
        for a limited period as required for legal, security, or accounting purposes, after
        which it is deleted or anonymized.
      </p>

      <h2>Your rights</h2>
      <p>
        Depending on your location, you may have the right to access, correct, export, or
        delete your personal data. You can update most information directly in your account
        settings, or contact us using the details on our{" "}
        <a href="/legal/contact">Contact page</a>.
      </p>

      <h2>Cookies</h2>
      <p>
        We use cookies for authentication and essential site functionality. See our{" "}
        <a href="/legal/cookie-policy">Cookie Policy</a> for details.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy from time to time. Material changes will be communicated via
        email or an in-app notice.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy can be sent to{" "}
        <a href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>.
      </p>
    </LegalPage>
  );
}
