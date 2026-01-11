-- AlterTable
ALTER TABLE "Module" ADD COLUMN     "syncWithTemplate" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "templateId" TEXT;

-- CreateTable
CREATE TABLE "ModuleTemplate" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ModuleTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TemplateAssignment" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "repoTemplate" TEXT,
    "skeletonCode" TEXT,
    "fileName" TEXT,
    "language" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TemplateAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ModuleTemplate_category_idx" ON "ModuleTemplate"("category");

-- CreateIndex
CREATE INDEX "ModuleTemplate_createdById_idx" ON "ModuleTemplate"("createdById");

-- CreateIndex
CREATE INDEX "ModuleTemplate_isPublic_idx" ON "ModuleTemplate"("isPublic");

-- CreateIndex
CREATE INDEX "TemplateAssignment_templateId_idx" ON "TemplateAssignment"("templateId");

-- CreateIndex
CREATE INDEX "TemplateAssignment_order_idx" ON "TemplateAssignment"("order");

-- CreateIndex
CREATE INDEX "Module_templateId_idx" ON "Module"("templateId");

-- AddForeignKey
ALTER TABLE "Module" ADD CONSTRAINT "Module_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "ModuleTemplate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModuleTemplate" ADD CONSTRAINT "ModuleTemplate_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemplateAssignment" ADD CONSTRAINT "TemplateAssignment_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "ModuleTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
