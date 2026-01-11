-- AlterTable
ALTER TABLE "AssignmentSubmission" ADD COLUMN     "fileContent" TEXT,
ADD COLUMN     "fileLanguage" TEXT,
ADD COLUMN     "fileName" TEXT,
ADD COLUMN     "submissionType" TEXT NOT NULL DEFAULT 'CODESPACE';
