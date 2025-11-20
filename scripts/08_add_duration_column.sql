-- Add duration column to surgeries table
ALTER TABLE surgeries ADD COLUMN IF NOT EXISTS duration numeric DEFAULT 0;

-- Add comment to explain the column
COMMENT ON COLUMN surgeries.duration IS 'Audio recording duration in seconds';
