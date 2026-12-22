-- 1. Normalize existing rows per user into sequential slots 1..11
WITH ranked AS (
    SELECT
        id,
        ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_index ASC, id ASC) AS new_slot
    FROM public."usersSquads"
)
UPDATE public."usersSquads" u
SET order_index = ranked.new_slot
FROM ranked
WHERE u.id = ranked.id
  AND ranked.new_slot <= 11;

-- 2. Enforce valid pitch slot range (1..11)
ALTER TABLE public."usersSquads"
    DROP CONSTRAINT IF EXISTS users_squads_order_index_range;

ALTER TABLE public."usersSquads"
    ADD CONSTRAINT users_squads_order_index_range
    CHECK (order_index BETWEEN 1 AND 11);

-- 3. Update trigger to preserve advisory lock and fill the lowest open slot (1..11)
CREATE OR REPLACE FUNCTION public.handle_squad_insertion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    current_count integer;
    next_slot integer;
BEGIN
    -- Serialize concurrent inserts for the same user to prevent race conditions
    PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(new.user_id::text));

    -- Enforce max 11 players limit securely
    SELECT count(*)
    INTO current_count
    FROM public."usersSquads"
    WHERE user_id = new.user_id;

    IF current_count >= 11 THEN
        RAISE EXCEPTION 'Squad is full (maximum 11 players).';
    END IF;

    -- Pick the lowest open slot between 1 and 11
    SELECT s
    INTO next_slot
    FROM pg_catalog.generate_series(1, 11) AS s
    WHERE NOT EXISTS (
        SELECT 1
        FROM public."usersSquads"
        WHERE user_id = new.user_id
          AND order_index = s
    )
    ORDER BY s ASC
    LIMIT 1;

    new.order_index := next_slot;

    RETURN new;
END;
$function$;
