"use client";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type QuestionOptionView = { id: string; label: string; value: string };

export type QuestionView = {
  id: string;
  order: number;
  prompt: string;
  options: QuestionOptionView[];
};

export function QuestionRenderer({
  question,
  value,
  onChange,
  review,
  isCorrect,
}: {
  question: QuestionView;
  value: string;
  onChange: (value: string) => void;
  review?: boolean;
  isCorrect?: boolean | null;
}) {
  const hasOptions = question.options.length > 0;

  return (
    <div
      className={cn(
        "rounded-lg border p-4",
        review && isCorrect === true && "border-primary/40 bg-primary/5",
        review && isCorrect === false && "border-destructive/40 bg-destructive/5",
        !review && "border-border",
      )}
    >
      <p className="text-sm font-medium">
        <span className="mr-2 text-muted-foreground">{question.order}.</span>
        {question.prompt}
      </p>

      {hasOptions ? (
        <RadioGroup
          className="mt-3"
          value={value}
          onValueChange={onChange}
          disabled={review}
        >
          {question.options.map((opt) => (
            <div key={opt.id} className="flex items-center gap-2">
              <RadioGroupItem value={opt.value} id={opt.id} />
              <Label htmlFor={opt.id} className="font-normal">
                {opt.label}
              </Label>
            </div>
          ))}
        </RadioGroup>
      ) : (
        <Input
          className="mt-3 max-w-sm"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={review}
          placeholder="Type your answer"
        />
      )}
    </div>
  );
}
