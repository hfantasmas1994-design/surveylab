-- AlterEnum
ALTER TYPE "SurveyStatus" ADD VALUE 'archived';

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "avatar_url" TEXT,
ADD COLUMN     "provider" TEXT,
ADD COLUMN     "provider_id" TEXT;
