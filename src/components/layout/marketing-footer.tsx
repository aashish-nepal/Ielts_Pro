import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";

const columns = [
  {
    title: "Practice",
    links: [
      { href: "/ielts-reading-practice", label: "Reading" },
      { href: "/ielts-listening-practice", label: "Listening" },
      { href: "/ielts-writing-practice", label: "Writing" },
      { href: "/ielts-speaking-practice", label: "Speaking" },
    ],
  },
  {
    title: "Tools",
    links: [
      { href: "/ielts-band-calculator", label: "Band Calculator" },
      { href: "/ai-ielts-writing-checker", label: "AI Writing Checker" },
      { href: "/ai-ielts-speaking-test", label: "AI Speaking Test" },
      { href: "/ielts-vocabulary", label: "Vocabulary" },
      { href: "/ielts-grammar", label: "Grammar" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/blog", label: "Blog" },
      { href: "/ielts-university-requirements", label: "University Requirements" },
      { href: "/ielts-nepal", label: "IELTS in Nepal" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/pricing", label: "Pricing" },
      { href: "/legal/privacy", label: "Privacy Policy" },
      { href: "/legal/terms", label: "Terms of Service" },
      { href: "/legal/cookie-policy", label: "Cookie Policy" },
      { href: "/legal/refund-policy", label: "Refund Policy" },
      { href: "/legal/ai-disclaimer", label: "AI Disclaimer" },
      { href: "/legal/contact", label: "Contact" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-6">
          <div className="col-span-2">
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              {siteConfig.description}
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-foreground">{col.title}</h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.legalName}. Not affiliated with the
            British Council, IDP, or Cambridge Assessment English.
          </p>
          <p>All band scores shown are AI-generated estimates for preparation purposes.</p>
        </div>
      </div>
    </footer>
  );
}
