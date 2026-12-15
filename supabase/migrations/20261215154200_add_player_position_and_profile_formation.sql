-- 1. Add position column to public."Players"
ALTER TABLE public."Players"
    ADD COLUMN IF NOT EXISTS position text;

ALTER TABLE public."Players"
    DROP CONSTRAINT IF EXISTS players_position_check;

ALTER TABLE public."Players"
    ADD CONSTRAINT players_position_check
    CHECK (position IS NULL OR position IN ('GK', 'DEF', 'MID', 'FWD'));

-- 2. Add formation column to public.profiles
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS formation text NOT NULL DEFAULT '4-3-3';

ALTER TABLE public.profiles
    DROP CONSTRAINT IF EXISTS profiles_formation_check;

ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_formation_check
    CHECK (
        formation IN (
            '4-3-3',
            '4-3-3-attack',
            '4-4-2-flat',
            '4-4-2-diamond',
            '4-2-3-1-wide',
            '4-2-3-1-narrow',
            '3-4-3-flat',
            '3-4-3-diamond',
            '3-5-2',
            '5-3-2',
            '4-1-4-1'
        )
    );
