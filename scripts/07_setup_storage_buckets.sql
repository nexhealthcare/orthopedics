-- Create a storage bucket for audio recordings
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'recordings',
  'recordings',
  true,
  52428800, -- 50MB max file size
  ARRAY['audio/webm', 'audio/wav', 'audio/mpeg', 'audio/mp4']
)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for the recordings bucket
CREATE POLICY "Allow public read access to recordings"
ON storage.objects FOR SELECT
USING (bucket_id = 'recordings');

CREATE POLICY "Allow authenticated users to upload recordings"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'recordings' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Allow authenticated users to update their recordings"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'recordings'
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Allow authenticated users to delete their recordings"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'recordings'
  AND auth.role() = 'authenticated'
);
