-- Temporary script to disable RLS for development
-- WARNING: Only use this in development! Never in production!

-- Disable RLS on all tables
ALTER TABLE public.patients DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.surgeries DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.questionnaire_responses DISABLE ROW LEVEL SECURITY;

-- Show confirmation
DO $$
BEGIN
  RAISE NOTICE 'RLS disabled for development. Remember to re-enable for production!';
END $$;
