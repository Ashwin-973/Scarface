-- ============================================================
-- SCARFACE — SYNC EXISTING AUTH USERS → public."USER" TABLE
-- ============================================================
-- Run this ONCE in Supabase SQL Editor to backfill all users 
-- who signed up before the trigger was installed.
-- It is idempotent — safe to run multiple times.
-- ============================================================

INSERT INTO public."USER" (user_id, username, email, password, join_date)
SELECT 
    au.id,
    COALESCE(
        au.raw_user_meta_data->>'username',
        split_part(au.email, '@', 1)
    ) AS username,
    au.email,
    'managed_by_supabase_auth',
    COALESCE(au.created_at, NOW())
FROM auth.users au
WHERE NOT EXISTS (
    SELECT 1 FROM public."USER" u WHERE u.user_id = au.id
)
ON CONFLICT (user_id) DO NOTHING;

-- Verify: should show all your signed-up users
SELECT user_id, username, email, join_date FROM public."USER";
