import type { Metadata } from "next";
import { requireOnboardedUser } from "@/server/db/queries/current-user";
import { getAllPublishedWords, getDueWordsForReview, getVocabularyStats } from "@/server/db/queries/vocabulary";
import { FlashcardReview } from "@/features/vocabulary/components/flashcard-review";
import { WordList } from "@/features/vocabulary/components/word-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Vocabulary" };

export default async function VocabularyPage() {
  const user = await requireOnboardedUser();
  const [dueWords, allWords, stats] = await Promise.all([
    getDueWordsForReview(user.id),
    getAllPublishedWords(user.id),
    getVocabularyStats(user.id),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold">Vocabulary</h1>
        <p className="text-muted-foreground">Daily flashcards with spaced repetition.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="text-center">
            <p className="text-2xl font-semibold">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total words</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center">
            <p className="text-2xl font-semibold text-primary">{stats.mastered}</p>
            <p className="text-xs text-muted-foreground">Mastered</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center">
            <p className="text-2xl font-semibold">{stats.dueCount}</p>
            <p className="text-xs text-muted-foreground">Due today</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="review">
        <TabsList>
          <TabsTrigger value="review">Review</TabsTrigger>
          <TabsTrigger value="all">All words</TabsTrigger>
        </TabsList>
        <TabsContent value="review" className="mt-4">
          <FlashcardReview
            words={dueWords.map(({ word }) => ({
              id: word.id,
              word: word.word,
              partOfSpeech: word.partOfSpeech,
              pronunciation: word.pronunciation,
              meaning: word.meaning,
              example: word.example,
              synonyms: word.synonyms,
              antonyms: word.antonyms,
            }))}
          />
        </TabsContent>
        <TabsContent value="all" className="mt-4">
          <WordList words={allWords} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
