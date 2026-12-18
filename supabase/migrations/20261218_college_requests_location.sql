-- Add campus location details to college directory requests.
alter table public.institution_requests
  add column if not exists city text,
  add column if not exists state text;

notify pgrst, 'reload schema';
