/*
  Warnings:

  - You are about to drop the column `audioUrl` on the `SpeakingSession` table. All the data in the column will be lost.
  - You are about to drop the column `durationSecs` on the `SpeakingSession` table. All the data in the column will be lost.
  - You are about to drop the column `promptId` on the `SpeakingSession` table. All the data in the column will be lost.
  - You are about to drop the column `transcript` on the `SpeakingSession` table. All the data in the column will be lost.
  - Added the required column `responses` to the `SpeakingSession` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "SpeakingSession" DROP CONSTRAINT "SpeakingSession_promptId_fkey";

-- DropIndex
DROP INDEX "SpeakingSession_promptId_idx";

-- AlterTable
ALTER TABLE "SpeakingSession" DROP COLUMN "audioUrl",
DROP COLUMN "durationSecs",
DROP COLUMN "promptId",
DROP COLUMN "transcript",
ADD COLUMN     "responses" JSONB NOT NULL;
