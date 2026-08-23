-- AlterTable
ALTER TABLE "StudyTask" ADD COLUMN     "grammarLessonId" TEXT,
ADD COLUMN     "speakingPromptId" TEXT,
ADD COLUMN     "testId" TEXT,
ADD COLUMN     "writingPromptId" TEXT;

-- AddForeignKey
ALTER TABLE "StudyTask" ADD CONSTRAINT "StudyTask_testId_fkey" FOREIGN KEY ("testId") REFERENCES "Test"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyTask" ADD CONSTRAINT "StudyTask_writingPromptId_fkey" FOREIGN KEY ("writingPromptId") REFERENCES "WritingPrompt"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyTask" ADD CONSTRAINT "StudyTask_speakingPromptId_fkey" FOREIGN KEY ("speakingPromptId") REFERENCES "SpeakingPrompt"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyTask" ADD CONSTRAINT "StudyTask_grammarLessonId_fkey" FOREIGN KEY ("grammarLessonId") REFERENCES "GrammarLesson"("id") ON DELETE SET NULL ON UPDATE CASCADE;
