import { siteConfig } from "@/config/site";

const wrap = (title: string, bodyHtml: string) => `
<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#1a1a2e;">
  <p style="font-size:14px;letter-spacing:0.08em;text-transform:uppercase;color:#5b6b9a;font-weight:600;">${siteConfig.name}</p>
  <h1 style="font-size:22px;margin:8px 0 20px;">${title}</h1>
  ${bodyHtml}
  <p style="margin-top:32px;font-size:12px;color:#8a8fa3;">
    ${siteConfig.name} · AI-powered IELTS preparation. This is a transactional email.
  </p>
</div>`;

const button = (href: string, label: string) => `
<a href="${href}" style="display:inline-block;background:#3346a3;color:#fff;text-decoration:none;
  padding:12px 20px;border-radius:8px;font-weight:600;margin-top:12px;">${label}</a>`;

export function welcomeEmail(name: string) {
  return {
    subject: `Welcome to ${siteConfig.name}`,
    html: wrap(
      `Welcome, ${name}`,
      `<p>Your account is ready. Next step: tell us your target band and exam date so we can build your study plan.</p>${button(
        `${siteConfig.url}/onboarding`,
        "Start onboarding",
      )}`,
    ),
  };
}

export function verifyEmail(url: string) {
  return {
    subject: `Verify your email — ${siteConfig.name}`,
    html: wrap(
      "Confirm your email address",
      `<p>Click below to verify your email. This link expires in 60 minutes.</p>${button(url, "Verify email")}`,
    ),
  };
}

export function passwordResetEmail(url: string) {
  return {
    subject: `Reset your password — ${siteConfig.name}`,
    html: wrap(
      "Reset your password",
      `<p>We received a request to reset your password. This link expires in 60 minutes. If you didn't request this, you can ignore this email.</p>${button(url, "Reset password")}`,
    ),
  };
}

export function testResultEmail(testTitle: string, band: number) {
  return {
    subject: `Your results are ready: ${testTitle}`,
    html: wrap(
      "Your estimated band is ready",
      `<p><strong>${testTitle}</strong> — estimated band <strong>${band.toFixed(1)}</strong>.</p>
       <p style="font-size:12px;color:#8a8fa3;">AI-estimated score for preparation purposes only — not an official IELTS result.</p>
       ${button(`${siteConfig.url}/dashboard`, "View full breakdown")}`,
    ),
  };
}

export function studyReminderEmail(taskTitle: string) {
  return {
    subject: `Today's study task: ${taskTitle}`,
    html: wrap(
      "Keep your streak going",
      `<p>Today's plan includes: <strong>${taskTitle}</strong>.</p>${button(
        `${siteConfig.url}/study-plan`,
        "Open study plan",
      )}`,
    ),
  };
}

export function subscriptionConfirmedEmail(plan: string) {
  return {
    subject: `You're on ${plan} — ${siteConfig.name}`,
    html: wrap(
      "Subscription confirmed",
      `<p>Your ${plan} subscription is active. Unlimited AI evaluations, full mock tests, and advanced analytics are now unlocked.</p>${button(
        `${siteConfig.url}/dashboard`,
        "Go to dashboard",
      )}`,
    ),
  };
}

export function subscriptionCanceledEmail() {
  return {
    subject: `Subscription canceled — ${siteConfig.name}`,
    html: wrap(
      "Subscription canceled",
      `<p>Your subscription has been canceled and will remain active until the end of the current billing period. You can resubscribe anytime.</p>${button(
        `${siteConfig.url}/pricing`,
        "View plans",
      )}`,
    ),
  };
}
