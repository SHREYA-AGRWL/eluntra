-- Add a selectable illustrated avatar to student profiles.
-- Allowed values match src/data/avatarIds.js (9 avatars).
alter table public.profiles
add column if not exists avatar_id text;

alter table public.profiles
drop constraint if exists profiles_avatar_id_check;

alter table public.profiles
add constraint profiles_avatar_id_check
check (
  avatar_id is null or avatar_id in (
    'blue-hair',
    'red-hair-glasses',
    'curly-moustache',
    'bun-earrings',
    'curly-glasses',
    'green-hoodie',
    'beanie',
    'cat',
    'orange-hair'
  )
) not valid;
