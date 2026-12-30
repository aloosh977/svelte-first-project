-- Add Galatasaray with its verified Supabase Storage crest SVG
INSERT INTO public.clubs (name, short_name, logo_url)
VALUES (
    'Galatasaray',
    'GAL',
    'https://sinzdoihfgqcyjjchrah.supabase.co/storage/v1/object/public/club-logos/galatasaray.svg'
)
ON CONFLICT (name) DO UPDATE
SET logo_url = EXCLUDED.logo_url;

-- Update 8 players whose live DB club did not match their 2026-27 club / kit
UPDATE public."Players" p
SET club_id = c.id
FROM (
    VALUES
        ('alejandro-grimaldo', 'Atlético Madrid'),
        ('alex-baena',         'Atlético Madrid'),
        ('bradley-barcola',    'Liverpool'),
        ('bruno-guimaraes',    'Arsenal'),
        ('emiliano-martinez',  'Chelsea'),
        ('enzo-fernandez',     'Manchester City'),
        ('rafael-leao',        'Galatasaray'),
        ('rodri',              'Barcelona')
) AS v(slug, club_name)
JOIN public.clubs c ON c.name = v.club_name
WHERE p.slug = v.slug;
