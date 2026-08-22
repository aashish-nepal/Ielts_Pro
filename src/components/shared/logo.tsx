import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 ${className ?? ""}`}>
      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground text-sm font-bold">
        B
      </span>
      <span className="text-base font-semibold tracking-tight text-foreground">
        {siteConfig.name}
      </span>
    </Link>
  );
}
