-- SmartLead demo data. Every row has is_demo = true, so the dashboard can badge
-- or hide it and n8n never emails these addresses.
-- Save in the repo as: supabase/seed.sql
-- Run in the SQL Editor AFTER the init migration.

insert into public.leads
  (name, email, phone, company, service_interest, message, status, is_demo, consent_given, consent_at, created_at)
values
  ('Thandi Mokoena',  'thandi@demo.example.com',  '+27 82 000 0001', 'Mokoena Interiors',  'Website redesign',
   'We need a modern website to show our portfolio and take enquiries.',
   'new',       true, true, now() - interval '2 hours',  now() - interval '2 hours'),
  ('Pieter van Wyk',  'pieter@demo.example.com',  '+27 82 000 0002', 'VW Plumbing',         'Lead capture',
   'Customers keep calling after hours. Can we capture their details online?',
   'new',       true, true, now() - interval '1 day',    now() - interval '1 day'),
  ('Aisha Patel',     'aisha@demo.example.com',   null,             'Patel Accounting',    'Client portal',
   'Looking for a portal where clients upload documents securely.',
   'contacted', true, true, now() - interval '3 days',   now() - interval '3 days'),
  ('Sipho Dlamini',   'sipho@demo.example.com',   '+27 82 000 0004', null,                 'Automation',
   'I want invoices and reminders to go out automatically.',
   'qualified', true, true, now() - interval '5 days',   now() - interval '5 days'),
  ('Lerato Nkosi',    'lerato@demo.example.com',  '+27 82 000 0005', 'Nkosi Events',        'Quotation tool',
   'We quote by hand in Word today and it takes hours.',
   'converted', true, true, now() - interval '9 days',   now() - interval '9 days'),
  ('Johan Botha',     'johan@demo.example.com',   null,             'Botha Logistics',     'CRM dashboard',
   'Need a simple view of all our customers and open jobs.',
   'lost',      true, true, now() - interval '12 days',  now() - interval '12 days'),
  ('Naledi Sithole',  'naledi@demo.example.com',  '+27 82 000 0007', 'Sithole Consulting',  'Website redesign',
   'Our current site is not mobile friendly. What would a rebuild cost?',
   'contacted', true, true, now() - interval '14 days',  now() - interval '14 days'),
  ('David Naidoo',    'david@demo.example.com',   '+27 82 000 0008', 'Naidoo Fitness',      'Lead capture',
   'We run promotions and want every sign-up in one place.',
   'new',       true, true, now() - interval '20 minutes', now() - interval '20 minutes');
