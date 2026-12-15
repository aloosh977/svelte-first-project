-- 1. Create public.profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username text UNIQUE NOT NULL,
    display_name text,
    is_public boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT profiles_username_format CHECK (username ~ '^[a-z0-9_-]{3,30}$')
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. RLS policies for public.profiles
CREATE POLICY "Public profiles are viewable by everyone, or own profile"
ON public.profiles
FOR SELECT
TO PUBLIC
USING (is_public = true OR (SELECT auth.uid()) = id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING ((SELECT auth.uid()) = id)
WITH CHECK ((SELECT auth.uid()) = id);

-- 3. Allow public read of usersSquads when the owner's profile is public
CREATE POLICY "Public squads are viewable when profile is public"
ON public."usersSquads"
FOR SELECT
TO PUBLIC
USING (
    EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = user_id AND p.is_public = true
    )
);

-- 4. Auto-create profile trigger for new auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
    INSERT INTO public.profiles (id, username)
    VALUES (
        new.id,
        'user_' || substr(replace(new.id::text, '-', ''), 1, 12)
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN new;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user_profile() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_profile
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user_profile();

-- 5. Backfill profiles for any existing users
INSERT INTO public.profiles (id, username)
SELECT
    id,
    'user_' || substr(replace(id::text, '-', ''), 1, 12)
FROM auth.users
ON CONFLICT (id) DO NOTHING;
