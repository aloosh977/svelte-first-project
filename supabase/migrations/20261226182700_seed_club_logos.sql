-- Wire Supabase Storage public crest URLs into public.clubs
UPDATE public.clubs
SET logo_url = data.logo_url
FROM (
    VALUES
        (
            'Real Madrid',
            'https://sinzdoihfgqcyjjchrah.supabase.co/storage/v1/object/public/club-logos/real-madrid.svg'
        )
) AS data(name, logo_url)
WHERE public.clubs.name = data.name;
