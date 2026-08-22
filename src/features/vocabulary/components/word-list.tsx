import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

type WordRow = {
  id: string;
  word: string;
  partOfSpeech: string;
  meaning: string;
  difficulty: string;
  progress: { masteryPercent: number } | null;
};

export function WordList({ words }: { words: WordRow[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {words.map((w) => (
        <Card key={w.id}>
          <CardContent>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{w.word}</p>
                <p className="text-xs text-muted-foreground">{w.partOfSpeech}</p>
              </div>
              <Badge variant="secondary">{w.difficulty}</Badge>
            </div>
            <p className="mt-2 text-sm text-foreground/90">{w.meaning}</p>
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span>Mastery</span>
                <span>{w.progress?.masteryPercent ?? 0}%</span>
              </div>
              <Progress value={w.progress?.masteryPercent ?? 0} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
