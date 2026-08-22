import { Logo } from "@/components/shared/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-muted/30">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] bg-size-[28px_28px] mask-[radial-gradient(ellipse_60%_50%_at_50%_0%,black_40%,transparent_100%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute top-0 left-1/2 h-144 w-xl -translate-x-1/2 -translate-y-1/3 rounded-full bg-primary/8 blur-3xl"
        aria-hidden
      />

      <div className="relative flex justify-center py-8">
        <Logo />
      </div>
      <main className="relative flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
