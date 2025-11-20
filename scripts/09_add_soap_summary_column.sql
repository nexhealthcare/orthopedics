-- Add soap_summary column to surgeries table to store AI-generated SOAP notes
ALTER TABLE surgeries
ADD COLUMN IF NOT EXISTS soap_summary TEXT;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_surgeries_soap_summary ON surgeries(id) WHERE soap_summary IS NOT NULL;
