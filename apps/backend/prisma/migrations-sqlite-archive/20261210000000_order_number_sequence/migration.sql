-- CreateTable
CREATE TABLE "OrderNumberSequence" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "nextNumber" INTEGER NOT NULL
);

-- InitializeSequence
INSERT INTO "OrderNumberSequence" ("key", "nextNumber")
VALUES ('production_order', 1);
