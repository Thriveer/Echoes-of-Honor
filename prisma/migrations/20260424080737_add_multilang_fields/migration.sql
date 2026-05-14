-- AlterTable
ALTER TABLE "Award" ADD COLUMN "descriptionMdEn" TEXT;
ALTER TABLE "Award" ADD COLUMN "descriptionMdKo" TEXT;
ALTER TABLE "Award" ADD COLUMN "titleEn" TEXT;
ALTER TABLE "Award" ADD COLUMN "titleKo" TEXT;

-- AlterTable
ALTER TABLE "BrandVideoSlot" ADD COLUMN "titleEn" TEXT;
ALTER TABLE "BrandVideoSlot" ADD COLUMN "titleKo" TEXT;

-- AlterTable
ALTER TABLE "Constellation" ADD COLUMN "nameEn" TEXT;
ALTER TABLE "Constellation" ADD COLUMN "nameKo" TEXT;

-- AlterTable
ALTER TABLE "Department" ADD COLUMN "nameEn" TEXT;
ALTER TABLE "Department" ADD COLUMN "nameKo" TEXT;

-- AlterTable
ALTER TABLE "Person" ADD COLUMN "bioEn" TEXT;
ALTER TABLE "Person" ADD COLUMN "bioKo" TEXT;
ALTER TABLE "Person" ADD COLUMN "nameEn" TEXT;
ALTER TABLE "Person" ADD COLUMN "nameKo" TEXT;

-- AlterTable
ALTER TABLE "ShowcaseItem" ADD COLUMN "detailMdEn" TEXT;
ALTER TABLE "ShowcaseItem" ADD COLUMN "detailMdKo" TEXT;
ALTER TABLE "ShowcaseItem" ADD COLUMN "titleEn" TEXT;
ALTER TABLE "ShowcaseItem" ADD COLUMN "titleKo" TEXT;
