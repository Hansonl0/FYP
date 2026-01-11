-- CreateEnum
CREATE TYPE "RubricType" AS ENUM ('TEST_SUITE', 'OUTPUT_MATCH', 'CODE_ANALYSIS', 'MANUAL');

-- CreateEnum
CREATE TYPE "GradingStatus" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED');

-- AlterTable
ALTER TABLE "Assignment" ADD COLUMN     "autoGradingEnabled" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "AssignmentSubmission" ADD COLUMN     "autoGradeFeedback" TEXT,
ADD COLUMN     "autoGradeScore" DOUBLE PRECISION,
ADD COLUMN     "finalScore" DOUBLE PRECISION,
ADD COLUMN     "gradingStatus" "GradingStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "manualGradeScore" DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "GradingRubric" (
    "id" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "type" "RubricType" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "configuration" JSONB NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,
    "maxScore" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GradingRubric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TestCase" (
    "id" TEXT NOT NULL,
    "rubricId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "input" JSONB,
    "expectedOutput" JSONB,
    "timeout" INTEGER NOT NULL DEFAULT 5000,
    "weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "isHidden" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TestCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GradingResult" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "rubricId" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "maxScore" DOUBLE PRECISION NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "feedback" TEXT,
    "executionDetails" JSONB,
    "gradedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GradingResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GradingRubric_assignmentId_idx" ON "GradingRubric"("assignmentId");

-- CreateIndex
CREATE INDEX "TestCase_rubricId_idx" ON "TestCase"("rubricId");

-- CreateIndex
CREATE INDEX "GradingResult_submissionId_idx" ON "GradingResult"("submissionId");

-- CreateIndex
CREATE INDEX "GradingResult_rubricId_idx" ON "GradingResult"("rubricId");

-- AddForeignKey
ALTER TABLE "GradingRubric" ADD CONSTRAINT "GradingRubric_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "Assignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestCase" ADD CONSTRAINT "TestCase_rubricId_fkey" FOREIGN KEY ("rubricId") REFERENCES "GradingRubric"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradingResult" ADD CONSTRAINT "GradingResult_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "AssignmentSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GradingResult" ADD CONSTRAINT "GradingResult_rubricId_fkey" FOREIGN KEY ("rubricId") REFERENCES "GradingRubric"("id") ON DELETE CASCADE ON UPDATE CASCADE;
