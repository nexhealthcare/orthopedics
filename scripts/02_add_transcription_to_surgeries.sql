-- Add transcription column to surgeries table
ALTER TABLE surgeries 
ADD COLUMN IF NOT EXISTS transcription TEXT;

-- Add comment to describe the column
COMMENT ON COLUMN surgeries.transcription IS 'Full transcription of the post-operative recording from Eleven Labs';
