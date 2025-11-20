-- Check if a profile exists before seeding data
-- You must sign up and create a profile before running the seed scripts

DO $$
DECLARE
  profile_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO profile_count FROM profiles;
  
  IF profile_count = 0 THEN
    RAISE EXCEPTION 'No profile found. Please sign up and create your profile first before seeding data.';
  ELSE
    RAISE NOTICE 'Profile found. Ready to seed data.';
  END IF;
END $$;
