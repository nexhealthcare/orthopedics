-- Seed surgeries from mock data (events)
INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-56342' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Total Hip Replacement',
  '2025-11-11'::date,
  'Left',
  'Anterior approach total hip replacement. Post-op plan: weight bearing as tolerated, DVT prophylaxis. Clinical notes: Patient has mild osteoporosis - handle femur with care during preparation. Anterior approach planned - ensure proper patient positioning and draping. Post-op: Weight bearing as tolerated from day 1. DVT prophylaxis protocol: LMWH for 35 days post-op. Patient preference for regional anesthesia confirmed.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Total Hip Replacement' AND procedure_date = '2025-11-11');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-77421' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'ACL Reconstruction',
  '2025-11-11'::date,
  'Right',
  'Arthroscopic ACL reconstruction with hamstring autograft. Clinical notes: Young athlete - high activity demands post-operatively. Hamstring autograft harvested from ipsilateral limb. Check for meniscal pathology during arthroscopy. Post-op brace: locked at 0° for 2 weeks. Physical therapy to begin week 1 post-op.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'ACL Reconstruction' AND procedure_date = '2025-11-11');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-22119' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Rotator Cuff Repair',
  '2025-11-12'::date,
  'Left',
  'Arthroscopic repair of supraspinatus tear. Clinical notes: ALLERGY: Penicillin - use alternative antibiotic prophylaxis. Medium-sized supraspinatus tear confirmed on MRI. Consider acromioplasty if impingement evident. Post-op: Sling immobilization for 6 weeks. Passive range of motion only for first 6 weeks.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Rotator Cuff Repair' AND procedure_date = '2025-11-12');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-56342' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Total Knee Replacement',
  '2025-11-10'::date,
  'Right',
  'Primary total knee arthroplasty with cemented prosthesis. Clinical notes: Severe tricompartmental osteoarthritis. Cemented implants preferred due to osteoporosis. Tourniquet time limit: 90 minutes maximum. Post-op: CPM machine and early mobilization protocol.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Total Knee Replacement' AND procedure_date = '2025-11-10');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-56342' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Lumbar Spinal Fusion',
  '2025-11-11'::date,
  NULL,
  'L4-L5 posterolateral fusion with instrumentation. Post-op: mobilize day 1. Clinical notes: L4-L5 spondylolisthesis grade 2. Neuromonitoring required throughout procedure. Posterolateral approach with pedicle screw fixation. Post-op: Log roll technique for bed mobility. Mobilize with physiotherapy on day 1 post-op.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Lumbar Spinal Fusion' AND procedure_date = '2025-11-11');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-77421' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Hip Arthroscopy',
  '2025-11-11'::date,
  'Right',
  'Arthroscopic treatment of femoroacetabular impingement (FAI). Clinical notes: CAM-type FAI with labral pathology. Traction time limit: 2 hours maximum to prevent nerve injury. Address both CAM lesion and labral tear. Post-op: Hip flexion limited to 90° for 6 weeks. No active hip flexion for first 2 weeks.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Hip Arthroscopy' AND procedure_date = '2025-11-11');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-22119' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Meniscus Repair',
  '2025-11-11'::date,
  'Right',
  'Arthroscopic medial meniscus repair with all-inside technique. Clinical notes: ALLERGY: Penicillin - use cefazolin alternative. Previous right knee meniscus surgery - check for scar tissue. Medial meniscus bucket handle tear in red-red zone. All-inside repair technique with suture devices. Post-op: Non-weight bearing for 6 weeks to protect repair.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Meniscus Repair' AND procedure_date = '2025-11-11');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-88234' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Hip Resurfacing',
  '2025-11-12'::date,
  'Left',
  'Birmingham hip resurfacing for young active patient. Clinical notes: Young active patient, hip resurfacing preferred. Bone quality assessment crucial.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Hip Resurfacing' AND procedure_date = '2025-11-12');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-99345' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Patella Realignment',
  '2025-11-13'::date,
  'Right',
  'Medial patellofemoral ligament reconstruction. Clinical notes: Recurrent patellar dislocation. MPFL reconstruction with graft.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Patella Realignment' AND procedure_date = '2025-11-13');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-10456' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Shoulder Stabilization',
  '2025-11-13'::date,
  'Right',
  'Bankart repair for recurrent shoulder instability. Clinical notes: Multiple dislocations, anterior instability. Bankart lesion present on MRI.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Shoulder Stabilization' AND procedure_date = '2025-11-13');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-11567' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Revision Hip Replacement',
  '2025-11-14'::date,
  'Left',
  'Revision THA for aseptic loosening. Clinical notes: Previous THA 15 years ago. Extensive bone loss anticipated.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Revision Hip Replacement' AND procedure_date = '2025-11-14');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-12678' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Cartilage Restoration',
  '2025-11-14'::date,
  'Right',
  'Autologous chondrocyte implantation. Clinical notes: Large chondral defect medial femoral condyle. Two-stage procedure.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Cartilage Restoration' AND procedure_date = '2025-11-14');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-13789' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Biceps Tenodesis',
  '2025-11-15'::date,
  'Left',
  'Arthroscopic biceps tenodesis for SLAP tear. Clinical notes: Type II SLAP tear. Consider subpectoral tenodesis.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Biceps Tenodesis' AND procedure_date = '2025-11-15');

INSERT INTO surgeries (id, patient_id, surgeon_id, procedure_name, procedure_date, side, notes)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM patients WHERE mrn = 'MRN-14890' LIMIT 1),
  (SELECT id FROM profiles LIMIT 1),
  'Cervical Fusion',
  '2025-11-18'::date,
  NULL,
  'Anterior cervical discectomy and fusion C5-C6. Clinical notes: Cervical myelopathy with cord compression. Neuromonitoring essential.'
WHERE NOT EXISTS (SELECT 1 FROM surgeries WHERE procedure_name = 'Cervical Fusion' AND procedure_date = '2025-11-18');

-- Add more surgeries as needed...
