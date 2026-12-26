-- Public buckets serve /object/public/<bucket>/<path> directly without a SELECT policy on storage.objects.
-- Dropping this policy prevents clients from listing all files in the bucket.
DROP POLICY IF EXISTS "Public read access for club-logos" ON storage.objects;
