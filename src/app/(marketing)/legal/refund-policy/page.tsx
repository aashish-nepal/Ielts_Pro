import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: `${siteConfig.name}'s refund and cancellation policy.`,
  alternates: { canonical: "/legal/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <LegalPage title="Refund Policy" updated="August 18, 2026">
      <h2>Cancelling your subscription</h2>
      <p>
        You can cancel your Pro subscription at any time from your billing settings. You will
        keep Pro access until the end of your current billing period, and you will not be
        charged again after that.
      </p>

      <h2>Refunds</h2>
      <p>
        We do not offer prorated refunds for partial billing periods. If you believe you were
        charged in error — for example, a duplicate charge or a charge after you cancelled —
        contact us and we will investigate and issue a refund if warranted.
      </p>

      <h2>How to request a refund</h2>
      <p>
        Email <a href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a> with
        your account email and the reason for your request. We aim to respond within 3 business
        days.
      </p>

      <h2>Free plan</h2>
      <p>
        The Free plan has no charge and therefore nothing to refund. You can use the band
        calculator, limited practice, and vocabulary tools indefinitely at no cost.
      </p>
    </LegalPage>
  );
}
