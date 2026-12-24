-- Add richer player metadata columns to public."Players"
ALTER TABLE public."Players"
    ADD COLUMN IF NOT EXISTS club text,
    ADD COLUMN IF NOT EXISTS nationality text,
    ADD COLUMN IF NOT EXISTS shirt_number integer;

ALTER TABLE public."Players"
    DROP CONSTRAINT IF EXISTS players_shirt_number_check;

ALTER TABLE public."Players"
    ADD CONSTRAINT players_shirt_number_check
    CHECK (shirt_number IS NULL OR (shirt_number BETWEEN 1 AND 99));
