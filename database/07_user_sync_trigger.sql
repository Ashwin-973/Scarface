-- ============================================================
-- USER SYNC TRIGGER
-- Automatically creates a row in public."USER" table
-- when a new user signs up via Supabase Auth.
--
-- WHY: Supabase Auth stores users in auth.users (internal).
--      Your app's USER table (public schema) is separate.
--      This trigger bridges the two automatically.
--
-- HOW TO RUN: Paste into Supabase SQL Editor and execute.
-- ============================================================

-- Step 1: Create the sync function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER                -- Runs with elevated privileges to insert into USER table
SET search_path = public
AS $$
BEGIN
  INSERT INTO public."USER" (
    user_id,
    username,
    email,
    password,
    join_date
  )
  VALUES (
    NEW.id,                                                              -- auth.users.id becomes our user_id
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),  -- username from metadata or email prefix
    NEW.email,
    'managed_by_supabase_auth',                                          -- password is handled by Supabase Auth
    NOW()
  )
  ON CONFLICT (user_id) DO NOTHING;                                      -- Idempotent: no error if already exists

  RETURN NEW;
END;
$$;

-- Step 2: Attach the trigger to auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- VERIFICATION: Test the trigger exists
-- Run this query to confirm:
-- SELECT trigger_name, event_object_table
-- FROM information_schema.triggers
-- WHERE trigger_name = 'on_auth_user_created';
-- ============================================================
