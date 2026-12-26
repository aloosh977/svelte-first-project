-- Create public storage bucket for club crest logos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'club-logos',
    'club-logos',
    true,
    1048576, -- 1 MB max per crest image
    ARRAY['image/svg+xml', 'image/png', 'image/webp', 'image/jpeg']
)
ON CONFLICT (id) DO UPDATE
SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Allow anyone to read club logo objects (uploads remain restricted to admin/service_role)
DROP POLICY IF EXISTS "Public read access for club-logos" ON storage.objects;
CREATE POLICY "Public read access for club-logos"
    ON storage.objects
    FOR SELECT
    TO PUBLIC
    USING (bucket_id = 'club-logos');
