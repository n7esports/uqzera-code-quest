-- =========================================================
-- UQZERA CODE QUEST — Production Supabase Schema (Email/Password Auth)
-- =========================================================

-- 1. Drop legacy tables if they exist
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP FUNCTION IF EXISTS public.verify_certificate(text);

DROP TABLE IF EXISTS public.certificates CASCADE;
DROP TABLE IF EXISTS public.niche_websites CASCADE;
DROP TABLE IF EXISTS public.course_progress CASCADE;
DROP TABLE IF EXISTS public.students CASCADE;
DROP TABLE IF EXISTS public.game_state CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- 2. Profiles table linked to auth.users
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  father_name text NOT NULL DEFAULT '',
  gender text NOT NULL DEFAULT 'Male' CHECK (gender IN ('Male', 'Female', 'Other')),
  cnic text NOT NULL DEFAULT '',
  dob text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  student_id text UNIQUE,
  avatar_url text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Game State table linked to auth.users
CREATE TABLE public.game_state (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  level integer NOT NULL DEFAULT 1 CHECK (level >= 1),
  xp integer NOT NULL DEFAULT 0 CHECK (xp >= 0),
  gold integer NOT NULL DEFAULT 250 CHECK (gold >= 0),
  active_course_id text NOT NULL DEFAULT 'html5',
  active_class_idx integer NOT NULL DEFAULT 0 CHECK (active_class_idx >= 0),
  practiced_classes jsonb NOT NULL DEFAULT '{}'::jsonb,
  passed_classes jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed_niche_projects jsonb NOT NULL DEFAULT '{}'::jsonb,
  saved_niche_code jsonb NOT NULL DEFAULT '{}'::jsonb,
  passed_final_exam jsonb NOT NULL DEFAULT '{}'::jsonb,
  certificates jsonb NOT NULL DEFAULT '{}'::jsonb,
  owned_items jsonb NOT NULL DEFAULT '["theme_default"]'::jsonb,
  equipped_theme text NOT NULL DEFAULT 'theme_default',
  equipped_gear jsonb NOT NULL DEFAULT '{}'::jsonb,
  sound_enabled boolean NOT NULL DEFAULT true,
  bilingual boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Indexes for fast user lookups
CREATE INDEX idx_profiles_student_id ON public.profiles(student_id);
CREATE INDEX idx_game_state_user_id ON public.game_state(user_id);

-- 5. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_state ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies for profiles (users can only read/write their own profile)
CREATE POLICY "profiles_select_own"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_delete_own"
  ON public.profiles
  FOR DELETE
  USING (auth.uid() = id);

-- 7. RLS Policies for game_state (users can only read/write their own game state)
CREATE POLICY "game_state_select_own"
  ON public.game_state
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "game_state_insert_own"
  ON public.game_state
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "game_state_update_own"
  ON public.game_state
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "game_state_delete_own"
  ON public.game_state
  FOR DELETE
  USING (auth.uid() = user_id);

-- 8. Auto-provision profile & game_state on new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  generated_student_id text;
BEGIN
  generated_student_id := 'UQZ-STU-' || floor(10000 + random() * 90000)::text;

  INSERT INTO public.profiles (id, email, full_name, student_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    generated_student_id
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.game_state (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
