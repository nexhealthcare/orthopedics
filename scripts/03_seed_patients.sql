-- Seed patients from mock data
-- IMPORTANT: You must run 01_check_profile.sql first to ensure a surgeon profile exists

DO $$
DECLARE
  surgeon_uuid UUID;
  patient_count INTEGER := 0;
BEGIN
  -- Get the surgeon ID (should exist after profile creation)
  SELECT id INTO surgeon_uuid FROM profiles LIMIT 1;
  
  IF surgeon_uuid IS NULL THEN
    RAISE EXCEPTION 'No surgeon profile found. Please sign up first.';
  END IF;

  -- Insert patients with proper surgeon_id check
  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-56342', 'Hannah', 'Nguyen', '1983-04-17'::date, '+61 3 5550 9988', 'hannah.nguyen@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-56342');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-77421', 'Omar', 'Rahman', '1996-10-02'::date, '+61 3 5550 7766', 'omar.rahman@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-77421');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-22119', 'Zara', 'Ali', '1975-01-29'::date, '+61 3 5550 4455', NULL
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-22119');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-88234', 'James', 'Anderson', '1968-03-15'::date, '+61 3 5550 1122', 'james.anderson@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-88234');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-99345', 'Sarah', 'Baker', '1990-07-22'::date, '+61 3 5550 2233', 'sarah.baker@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-99345');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-10456', 'Michael', 'Chen', '1985-11-08'::date, '+61 3 5550 3344', 'michael.chen@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-10456');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-11567', 'Emma', 'Davis', '1992-05-30'::date, '+61 3 5550 4455', 'emma.davis@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-11567');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-12678', 'Robert', 'Evans', '1971-09-14'::date, '+61 3 5550 5566', 'robert.evans@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-12678');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-13789', 'Lily', 'Foster', '1988-12-03'::date, '+61 3 5550 6677', 'lily.foster@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-13789');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-14890', 'David', 'Garcia', '1979-02-19'::date, '+61 3 5550 7788', 'david.garcia@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-14890');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-15901', 'Sophia', 'Hughes', '1995-08-27'::date, '+61 3 5550 8899', 'sophia.hughes@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-15901');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-16012', 'Thomas', 'Jackson', '1964-06-11'::date, '+61 3 5550 9900', 'thomas.jackson@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-16012');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-17123', 'Isabella', 'Kim', '1987-10-05'::date, '+61 3 5551 0011', 'isabella.kim@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-17123');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-18234', 'William', 'Lee', '1993-01-18'::date, '+61 3 5551 1122', 'william.lee@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-18234');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-19345', 'Olivia', 'Martinez', '1981-04-25'::date, '+61 3 5551 2233', 'olivia.martinez@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-19345');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-20456', 'Daniel', 'Nelson', '1976-08-09'::date, '+61 3 5551 3344', 'daniel.nelson@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-20456');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-21567', 'Ava', 'O''Brien', '1998-12-16'::date, '+61 3 5551 4455', 'ava.obrien@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-21567');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-22678', 'Christopher', 'Patel', '1973-03-28'::date, '+61 3 5551 5566', 'christopher.patel@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-22678');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-23789', 'Mia', 'Quinn', '1991-07-07'::date, '+61 3 5551 6677', 'mia.quinn@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-23789');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-24890', 'Matthew', 'Robinson', '1984-11-20'::date, '+61 3 5551 7788', 'matthew.robinson@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-24890');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-25901', 'Charlotte', 'Smith', '1989-02-14'::date, '+61 3 5551 8899', 'charlotte.smith@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-25901');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-26012', 'Andrew', 'Taylor', '1970-05-03'::date, '+61 3 5551 9900', 'andrew.taylor@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-26012');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  INSERT INTO patients (id, surgeon_id, mrn, first_name, last_name, date_of_birth, phone, email)
  SELECT gen_random_uuid(), surgeon_uuid, 'MRN-27123', 'Amelia', 'Wilson', '1994-09-12'::date, '+61 3 5552 0011', 'amelia.wilson@example.com'
  WHERE NOT EXISTS (SELECT 1 FROM patients WHERE mrn = 'MRN-27123');
  IF FOUND THEN patient_count := patient_count + 1; END IF;

  RAISE NOTICE 'Successfully seeded % patients', patient_count;
END $$;
