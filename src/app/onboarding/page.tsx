"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { completeOnboarding } from "@/server/actions/onboarding";
import {
  bandOptions,
  dailyStudyOptions,
  weaknessOptions,
} from "@/lib/validation/onboarding";

type Module = "ACADEMIC" | "GENERAL_TRAINING";
type Weakness = (typeof weaknessOptions)[number]["value"];

const TOTAL_STEPS = 5;

function OptionGrid<T extends string | number>({
  options,
  value,
  onSelect,
}: {
  options: readonly { value: T; label: string }[];
  value: T | null;
  onSelect: (v: T) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onSelect(opt.value)}
          className={cn(
            "rounded-xl border p-4 text-left text-sm font-medium transition-colors",
            value === opt.value
              ? "border-primary bg-primary/5 text-foreground"
              : "border-border text-foreground/80 hover:border-foreground/30",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [ieltsModule, setIeltsModule] = useState<Module | null>(null);
  const [targetBand, setTargetBand] = useState<number | null>(null);
  const [examDate, setExamDate] = useState("");
  const [dailyStudyMins, setDailyStudyMins] = useState<number | null>(null);
  const [biggestWeakness, setBiggestWeakness] = useState<Weakness | null>(null);

  const canContinue =
    (step === 1 && ieltsModule !== null) ||
    (step === 2 && targetBand !== null) ||
    (step === 3 && examDate !== "") ||
    (step === 4 && dailyStudyMins !== null) ||
    (step === 5 && biggestWeakness !== null);

  async function handleFinish() {
    setSubmitting(true);
    const result = await completeOnboarding({
      ieltsModule,
      targetBand,
      examDate,
      dailyStudyMins,
      biggestWeakness,
    });
    setSubmitting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Your personalized dashboard is ready.");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-full max-w-xl flex-col justify-center px-4 py-16 sm:px-6">
      <div className="mb-8">
        <div className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>Step {step} of {TOTAL_STEPS}</span>
          <span>{Math.round((step / TOTAL_STEPS) * 100)}%</span>
        </div>
        <Progress value={(step / TOTAL_STEPS) * 100} />
      </div>

      {step === 1 && (
        <div>
          <h1 className="text-2xl font-semibold">What are you preparing for?</h1>
          <p className="mt-1 text-muted-foreground">This shapes your writing tasks and reading focus.</p>
          <div className="mt-6">
            <OptionGrid
              options={[
                { value: "ACADEMIC", label: "IELTS Academic" },
                { value: "GENERAL_TRAINING", label: "IELTS General Training" },
              ]}
              value={ieltsModule}
              onSelect={setIeltsModule}
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <h1 className="text-2xl font-semibold">What is your target band?</h1>
          <p className="mt-1 text-muted-foreground">We&rsquo;ll calibrate difficulty around this goal.</p>
          <div className="mt-6">
            <OptionGrid
              options={bandOptions.map((b) => ({ value: b, label: b.toFixed(1) }))}
              value={targetBand}
              onSelect={setTargetBand}
            />
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h1 className="text-2xl font-semibold">When is your exam?</h1>
          <p className="mt-1 text-muted-foreground">Your study plan will count down to this date.</p>
          <div className="mt-6 space-y-1.5">
            <Label htmlFor="examDate">Exam date</Label>
            <Input
              id="examDate"
              type="date"
              min={new Date().toISOString().split("T")[0]}
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
            />
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <h1 className="text-2xl font-semibold">How much time can you study daily?</h1>
          <p className="mt-1 text-muted-foreground">Be realistic — consistency beats intensity.</p>
          <div className="mt-6">
            <OptionGrid options={dailyStudyOptions} value={dailyStudyMins} onSelect={setDailyStudyMins} />
          </div>
        </div>
      )}

      {step === 5 && (
        <div>
          <h1 className="text-2xl font-semibold">What is your biggest weakness?</h1>
          <p className="mt-1 text-muted-foreground">We&rsquo;ll prioritize this in your first two weeks.</p>
          <div className="mt-6">
            <OptionGrid options={weaknessOptions} value={biggestWeakness} onSelect={setBiggestWeakness} />
          </div>
        </div>
      )}

      <div className="mt-10 flex justify-between">
        <Button
          variant="ghost"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1}
        >
          Back
        </Button>
        {step < TOTAL_STEPS ? (
          <Button onClick={() => setStep((s) => s + 1)} disabled={!canContinue}>
            Continue
          </Button>
        ) : (
          <Button onClick={handleFinish} disabled={!canContinue || submitting}>
            {submitting ? "Building your dashboard…" : "Build my dashboard"}
          </Button>
        )}
      </div>
    </div>
  );
}
