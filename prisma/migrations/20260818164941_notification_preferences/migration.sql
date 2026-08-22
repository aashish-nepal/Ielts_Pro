-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "notifyProductUpdates" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notifyStreakReminders" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notifyStudyReminders" BOOLEAN NOT NULL DEFAULT true;
