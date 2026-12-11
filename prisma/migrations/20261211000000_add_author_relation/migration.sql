-- CreateTable
CREATE TABLE "Author" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Author_pkey" PRIMARY KEY ("id")
);

-- Insert existing authors and link books
INSERT INTO "Author" ("name")
SELECT DISTINCT "author"
FROM "Book"
WHERE "author" IS NOT NULL;

ALTER TABLE "Book" ADD COLUMN "authorId" INTEGER;

UPDATE "Book"
SET "authorId" = "Author"."id"
FROM "Author"
WHERE "Book"."author" = "Author"."name";

ALTER TABLE "Book" ALTER COLUMN "authorId" SET NOT NULL;
ALTER TABLE "Book" DROP COLUMN "author";

-- AddForeignKey
ALTER TABLE "Book"
ADD CONSTRAINT "Book_authorId_fkey"
FOREIGN KEY ("authorId") REFERENCES "Author"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
