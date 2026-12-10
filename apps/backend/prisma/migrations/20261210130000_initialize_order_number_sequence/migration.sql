-- Keep order creation working on databases that have not run the development seed.
-- If orders already exist, continue after the highest generated order number.
INSERT INTO "OrderNumberSequence" ("key", "nextNumber")
VALUES (
    'production_order',
    COALESCE(
        (
            SELECT MAX(SUBSTRING("orderNumber" FROM 4)::INTEGER) + 1
            FROM "ProductionOrder"
            WHERE "orderNumber" ~ '^PO-[0-9]+$'
        ),
        1
    )
)
ON CONFLICT ("key") DO UPDATE
SET "nextNumber" = GREATEST(
    "OrderNumberSequence"."nextNumber",
    EXCLUDED."nextNumber"
);
