-- 1. Create public storage bucket for player portraits (no broad SELECT list policy)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'player-images',
    'player-images',
    true,
    1048576, -- 1 MB max per portrait
    ARRAY['image/webp', 'image/png', 'image/jpeg']
)
ON CONFLICT (id) DO UPDATE
SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Add slug and full_name to public."Players", and allow nullable image_url
ALTER TABLE public."Players"
    ADD COLUMN IF NOT EXISTS slug text,
    ADD COLUMN IF NOT EXISTS full_name text;

ALTER TABLE public."Players"
    ALTER COLUMN image_url DROP NOT NULL;

-- 3. Backfill slug and full_name for existing 11 players
UPDATE public."Players"
SET
    slug = data.slug,
    full_name = data.full_name
FROM (
    VALUES
        (1,  'thibaut-courtois',       'Thibaut Courtois'),
        (2,  'dean-huijsen',           'Dean Huijsen'),
        (3,  'ibrahima-konate',        'Ibrahima Konaté'),
        (4,  'marc-cucurella',         'Marc Cucurella'),
        (5,  'trent-alexander-arnold', 'Trent Alexander-Arnold'),
        (6,  'arda-guler',             'Arda Güler'),
        (7,  'bernardo-silva',         'Bernardo Silva'),
        (8,  'yan-diomande',           'Yan Diomande'),
        (9,  'jude-bellingham',        'Jude Bellingham'),
        (10, 'carlos-espi',            'Carlos Espí'),
        (11, 'endrick',                'Endrick')
) AS data(id, slug, full_name)
WHERE public."Players".id = data.id;

-- Safety fallback for any other rows that might exist
UPDATE public."Players"
SET slug = 'player-' || id::text
WHERE slug IS NULL;

-- 4. Enforce slug integrity
ALTER TABLE public."Players"
    ALTER COLUMN slug SET NOT NULL;

ALTER TABLE public."Players"
    DROP CONSTRAINT IF EXISTS players_slug_format;

ALTER TABLE public."Players"
    ADD CONSTRAINT players_slug_format
    CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

ALTER TABLE public."Players"
    DROP CONSTRAINT IF EXISTS players_slug_unique;

ALTER TABLE public."Players"
    ADD CONSTRAINT players_slug_unique
    UNIQUE (slug);
