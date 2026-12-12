CREATE OR REPLACE FUNCTION public.handle_squad_insertion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    current_count integer;
    next_order integer;
BEGIN
    -- Count existing players and find the next non-colliding order_index
    SELECT count(*), COALESCE(MAX(order_index), 0) + 1
    INTO current_count, next_order
    FROM public."usersSquads"
    WHERE user_id = new.user_id;

    -- Enforce max 11 players limit securely
    IF current_count >= 11 THEN
        RAISE EXCEPTION 'Squad is full (maximum 11 players).';
    END IF;

    -- Automatically set the next order index
    new.order_index := next_order;

    RETURN new;
END;
$function$;
