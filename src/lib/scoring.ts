/**
 * Correct-answer shapes stored in Question.correctAnswer (Json):
 *  - choice questions (options.length > 0): { value: string } — matches a QuestionOption.value
 *  - free-text questions: { value: string, acceptable?: string[] } — case/whitespace-insensitive match
 *    against `value` or any of `acceptable`
 */
export type ChoiceAnswer = { value: string };
export type TextAnswer = { value: string; acceptable?: string[] };

function normalize(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

export function isResponseCorrect(
  correctAnswer: unknown,
  response: unknown,
  hasOptions: boolean,
): boolean {
  if (response === null || response === undefined) return false;
  const responseValue = typeof response === "string" ? response : (response as { value?: string })?.value;
  if (!responseValue) return false;

  if (hasOptions) {
    const correct = correctAnswer as ChoiceAnswer;
    return normalize(responseValue) === normalize(correct.value);
  }

  const correct = correctAnswer as TextAnswer;
  const acceptable = [correct.value, ...(correct.acceptable ?? [])].map(normalize);
  return acceptable.includes(normalize(responseValue));
}
