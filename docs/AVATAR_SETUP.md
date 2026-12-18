# Eluntra profile avatars

Students can choose one of 9 illustrated avatars in Step 1 of the profile wizard, or select **Use initials instead**. The choice is saved in `profiles.avatar_id` and is reused in the sidebar, student directory, profile details, connections, messages, showcase, and team views.

## Allowed IDs

The single source of truth for avatar IDs is `src/data/avatarIds.js` (`blue-hair`, `red-hair-glasses`, `curly-moustache`, `bun-earrings`, `curly-glasses`, `green-hoodie`, `beanie`, `cat`, `orange-hair`). Keep `supabase/migrations/20261218_profile_avatar.sql` in sync whenever an avatar is added or renamed.

## Supabase setup

Run `supabase/migrations/20261218_profile_avatar.sql` in the Supabase SQL Editor before deploying this version. The migration ensures `profiles.avatar_id` exists, drops any previous `profiles_avatar_id_check` constraint, and recreates it with the 9 valid IDs.

Existing profiles remain unchanged and continue to show initials until the student chooses an avatar.

## Pre-production checks

- Re-export `src/assets/avatars/orange-hair.webp` without the small dark square artifact in the bottom-right corner.
- Confirm the usage licence for the illustration set before launching to production.
