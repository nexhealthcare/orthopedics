-- Re-enable RLS for production deployment
-- Run this before deploying to production!

-- Enable RLS on all tables
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surgeries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questionnaire_responses ENABLE ROW LEVEL SECURITY;

-- Show confirmation
DO $$
BEGIN
  RAISE NOTICE 'RLS re-enabled for production.';
END $$;
