import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms that govern your use of ${siteConfig.name}.`,
  alternates: { canonical: "/legal/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="August 18, 2026">
      <p>
        These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of{" "}
        {siteConfig.name}. By creating an account or using the Service, you agree to these
        Terms.
      </p>

      <h2>Independence from IELTS</h2>
      <p>
        {siteConfig.name} is an independent preparation platform. We are not affiliated with,
        endorsed by, or officially connected to IDP IELTS, the British Council, or Cambridge
        Assessment English, and we do not administer the official IELTS exam.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>You must provide accurate information when creating an account.</li>
        <li>You are responsible for keeping your password secure.</li>
        <li>You must be at least 13 years old to use the Service.</li>
        <li>One account per person; do not create accounts to abuse free-tier limits or referral rewards.</li>
      </ul>

      <h2>Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Use the Service for any unlawful purpose.</li>
        <li>Attempt to reverse-engineer, scrape, or resell the Service or its content.</li>
        <li>Upload content that infringes on others&rsquo; intellectual property or rights.</li>
        <li>Interfere with the Service&rsquo;s operation or attempt to bypass usage limits or security controls.</li>
      </ul>

      <h2>Subscriptions and billing</h2>
      <p>
        Pro subscriptions renew automatically until cancelled. You can cancel at any time from
        your billing settings; you will retain Pro access until the end of the current billing
        period. See our <a href="/legal/refund-policy">Refund Policy</a> for details on refunds.
      </p>

      <h2>Content ownership</h2>
      <p>
        You retain ownership of the essays, recordings, and other content you submit. You grant
        us a limited license to process that content in order to provide AI evaluation and
        store your progress. All IELTS-style test content, questions, and platform materials
        are original works owned by {siteConfig.legalName} or its licensors.
      </p>

      <h2>AI-generated content</h2>
      <p>
        Band scores, feedback, and other AI-generated content are estimates for preparation
        purposes only and are not official IELTS results. See our{" "}
        <a href="/legal/ai-disclaimer">AI Disclaimer</a> for full details.
      </p>

      <h2>Termination</h2>
      <p>
        We may suspend or terminate accounts that violate these Terms. You may delete your
        account at any time from your account settings.
      </p>

      <h2>Disclaimer of warranties</h2>
      <p>
        The Service is provided &ldquo;as is&rdquo; without warranties of any kind. We do not
        guarantee any specific IELTS score, admission outcome, or visa result from using the
        Service.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, {siteConfig.legalName} is not liable for
        indirect, incidental, or consequential damages arising from your use of the Service.
      </p>

      <h2>Changes to these Terms</h2>
      <p>
        We may update these Terms from time to time. Continued use of the Service after changes
        take effect constitutes acceptance of the revised Terms.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these Terms can be sent to{" "}
        <a href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>.
      </p>
    </LegalPage>
  );
}
