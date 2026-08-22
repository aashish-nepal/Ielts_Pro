import { AE, BD, IN, NG, NP, PK, SA, VN } from "country-flag-icons/react/3x2";
import { siteConfig } from "@/config/site";
import { Reveal } from "@/components/motion/reveal";

const marketFlags: Record<(typeof siteConfig.markets)[number], typeof NP> = {
  Nepal: NP,
  India: IN,
  Bangladesh: BD,
  Pakistan: PK,
  Vietnam: VN,
  Nigeria: NG,
  UAE: AE,
  "Saudi Arabia": SA,
};

const items = [...siteConfig.markets, ...siteConfig.markets];

export function TrustStrip() {
  return (
    <section className="border-y border-border/60 bg-muted/30 py-8">
      <Reveal className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Built for IELTS candidates across
        </p>
        <div className="relative mt-5 overflow-hidden mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="flex w-max animate-marquee gap-10 hover:paused">
            {items.map((market, i) => {
              const Flag = marketFlags[market];
              return (
                <div key={`${market}-${i}`} className="flex shrink-0 items-center gap-2">
                  <Flag
                    aria-hidden="true"
                    className="h-4 w-6 shrink-0 rounded-xs ring-1 ring-border"
                  />
                  <span className="text-sm font-medium text-foreground/70">{market}</span>
                </div>
              );
            })}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
