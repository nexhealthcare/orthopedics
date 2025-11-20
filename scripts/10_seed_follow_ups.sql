-- Seed follow-up appointments for existing surgeries
-- This script creates follow-up appointments at 1, 3, 6, 12, 18, and 24 months after surgery

-- First, let's create follow-ups for all existing surgeries
INSERT INTO public.follow_ups (id, surgery_id, surgeon_id, month_marker, scheduled_date, status, created_at)
SELECT 
  gen_random_uuid() as id,
  s.id as surgery_id,
  s.surgeon_id,
  1 as month_marker,
  s.procedure_date + interval '1 month' as scheduled_date,
  CASE 
    WHEN s.procedure_date + interval '1 month' < CURRENT_DATE THEN 'completed'
    WHEN s.procedure_date + interval '1 month' = CURRENT_DATE THEN 'pending'
    ELSE 'scheduled'
  END as status,
  NOW() as created_at
FROM public.surgeries s
ON CONFLICT DO NOTHING;

INSERT INTO public.follow_ups (id, surgery_id, surgeon_id, month_marker, scheduled_date, status, created_at)
SELECT 
  gen_random_uuid() as id,
  s.id as surgery_id,
  s.surgeon_id,
  3 as month_marker,
  s.procedure_date + interval '3 months' as scheduled_date,
  CASE 
    WHEN s.procedure_date + interval '3 months' < CURRENT_DATE - interval '2 days' THEN 'completed'
    WHEN s.procedure_date + interval '3 months' BETWEEN CURRENT_DATE - interval '2 days' AND CURRENT_DATE + interval '1 day' THEN 'pending'
    ELSE 'scheduled'
  END as status,
  NOW() as created_at
FROM public.surgeries s
ON CONFLICT DO NOTHING;

INSERT INTO public.follow_ups (id, surgery_id, surgeon_id, month_marker, scheduled_date, status, created_at)
SELECT 
  gen_random_uuid() as id,
  s.id as surgery_id,
  s.surgeon_id,
  6 as month_marker,
  s.procedure_date + interval '6 months' as scheduled_date,
  CASE 
    WHEN s.procedure_date + interval '6 months' < CURRENT_DATE THEN 'overdue'
    WHEN s.procedure_date + interval '6 months' = CURRENT_DATE THEN 'pending'
    ELSE 'scheduled'
  END as status,
  NOW() as created_at
FROM public.surgeries s
ON CONFLICT DO NOTHING;

-- Mark some as completed with completion timestamp
UPDATE public.follow_ups
SET completed_at = scheduled_date + interval '1 day'
WHERE status = 'completed' AND completed_at IS NULL;
