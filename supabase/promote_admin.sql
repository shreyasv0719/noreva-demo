-- =====================================================================
-- NOREVA — Initial Admin Promotion Script (Run ONLY by project owner)
-- 1. First sign in once on /login with your Google account so your row
--    exists in public.profiles.
-- 2. Replace the email below and run this script in the Supabase SQL Editor
--    (which executes with owner privileges, bypassing client RLS).
-- =====================================================================

update public.profiles
set role = 'admin'
where email = 'REPLACE_WITH_YOUR_ADMIN_GOOGLE_EMAIL@example.com';

-- Verify the promotion:
select id, email, full_name, role, created_at
from public.profiles
where role = 'admin';

