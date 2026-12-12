ALTER TABLE public.profiles ADD COLUMN account_type text NOT NULL DEFAULT 'builder';
ALTER TABLE public.profiles ADD CONSTRAINT profiles_account_type_check CHECK (account_type IN ('builder', 'business'));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, username, photo_url, account_type)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(COALESCE(NEW.email, ''), '@', 1)),
    'user-' || substr(replace(NEW.id::text, '-', ''), 1, 10),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    CASE WHEN NEW.raw_user_meta_data->>'account_type' = 'business' THEN 'business' ELSE 'builder' END
  )
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user') ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TABLE public.funding_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id text NOT NULL UNIQUE REFERENCES public.projects(id) ON DELETE CASCADE,
  founder_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tagline text NOT NULL CHECK (char_length(btrim(tagline)) BETWEEN 5 AND 160),
  description text NOT NULL CHECK (char_length(btrim(description)) BETWEEN 40 AND 2500),
  category text NOT NULL CHECK (category IN ('ai', 'saas', 'fintech', 'health', 'education', 'commerce', 'developer_tools', 'consumer', 'other')),
  stage text NOT NULL CHECK (stage IN ('idea', 'mvp', 'launched', 'growth')),
  funding_goal_usd integer NOT NULL CHECK (funding_goal_usd BETWEEN 1000 AND 100000000),
  equity_offered numeric(5,2) NOT NULL CHECK (equity_offered > 0 AND equity_offered <= 100),
  traction text NOT NULL DEFAULT '' CHECK (char_length(traction) <= 1200),
  website_url text NOT NULL DEFAULT '' CHECK (char_length(website_url) <= 500),
  deck_url text NOT NULL DEFAULT '' CHECK (char_length(deck_url) <= 500),
  status text NOT NULL DEFAULT 'seeking' CHECK (status IN ('seeking', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.funding_projects TO anon, authenticated;
GRANT UPDATE (tagline, description, category, stage, funding_goal_usd, equity_offered, traction, website_url, deck_url, status, updated_at) ON public.funding_projects TO authenticated;
GRANT ALL ON public.funding_projects TO service_role;
ALTER TABLE public.funding_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read active funding projects" ON public.funding_projects FOR SELECT TO anon USING (status = 'seeking');
CREATE POLICY "Members read active or own funding projects" ON public.funding_projects FOR SELECT TO authenticated USING (status = 'seeking' OR founder_id = (select auth.uid()));
CREATE POLICY "Founders edit their funding projects" ON public.funding_projects FOR UPDATE TO authenticated USING (founder_id = (select auth.uid())) WITH CHECK (founder_id = (select auth.uid()));
CREATE INDEX funding_projects_founder_created_idx ON public.funding_projects (founder_id, created_at DESC);
CREATE INDEX funding_projects_status_created_idx ON public.funding_projects (status, created_at DESC);

CREATE TABLE public.investor_profiles (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  firm_name text NOT NULL DEFAULT '' CHECK (char_length(firm_name) <= 120),
  investor_type text NOT NULL DEFAULT 'angel' CHECK (investor_type IN ('angel', 'vc', 'syndicate', 'corporate', 'individual')),
  ticket_min_usd integer NOT NULL DEFAULT 1000 CHECK (ticket_min_usd >= 0),
  ticket_max_usd integer NOT NULL DEFAULT 25000 CHECK (ticket_max_usd >= ticket_min_usd),
  focus_areas text[] NOT NULL DEFAULT '{}',
  bio text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 1200),
  linkedin_url text NOT NULL DEFAULT '' CHECK (char_length(linkedin_url) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.investor_profiles TO authenticated;
GRANT ALL ON public.investor_profiles TO service_role;
ALTER TABLE public.investor_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Investors read their own profile" ON public.investor_profiles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Investors create their own profile" ON public.investor_profiles FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Investors update their own profile" ON public.investor_profiles FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE TABLE public.funding_saved (
  listing_id uuid NOT NULL REFERENCES public.funding_projects(id) ON DELETE CASCADE,
  investor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (listing_id, investor_id)
);
GRANT SELECT, INSERT, DELETE ON public.funding_saved TO authenticated;
GRANT ALL ON public.funding_saved TO service_role;
ALTER TABLE public.funding_saved ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read their saved funding projects" ON public.funding_saved FOR SELECT TO authenticated USING (investor_id = (select auth.uid()));
CREATE POLICY "Members save funding projects" ON public.funding_saved FOR INSERT TO authenticated WITH CHECK (investor_id = (select auth.uid()));
CREATE POLICY "Members remove saved funding projects" ON public.funding_saved FOR DELETE TO authenticated USING (investor_id = (select auth.uid()));
CREATE INDEX funding_saved_investor_created_idx ON public.funding_saved (investor_id, created_at DESC);

CREATE TABLE public.funding_interests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.funding_projects(id) ON DELETE CASCADE,
  investor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  founder_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  contact_email text NOT NULL CHECK (char_length(contact_email) BETWEEN 3 AND 320),
  proposed_amount_usd integer CHECK (proposed_amount_usd IS NULL OR proposed_amount_usd > 0),
  message text NOT NULL CHECK (char_length(btrim(message)) BETWEEN 40 AND 2000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (listing_id, investor_id)
);
GRANT SELECT ON public.funding_interests TO authenticated;
GRANT UPDATE (status) ON public.funding_interests TO authenticated;
GRANT ALL ON public.funding_interests TO service_role;
ALTER TABLE public.funding_interests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read funding introductions" ON public.funding_interests FOR SELECT TO authenticated USING ((select auth.uid()) IN (investor_id, founder_id));
CREATE POLICY "Founders review funding introductions" ON public.funding_interests FOR UPDATE TO authenticated USING (founder_id = (select auth.uid())) WITH CHECK (founder_id = (select auth.uid()));
CREATE INDEX funding_interests_investor_created_idx ON public.funding_interests (investor_id, created_at DESC);
CREATE INDEX funding_interests_founder_created_idx ON public.funding_interests (founder_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.submit_funding_project(
  p_project_id text,
  p_tagline text,
  p_description text,
  p_category text,
  p_stage text,
  p_funding_goal_usd integer,
  p_equity_offered numeric,
  p_traction text DEFAULT '',
  p_website_url text DEFAULT '',
  p_deck_url text DEFAULT ''
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  me uuid := auth.uid();
  result_id uuid;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'Sign in to list a project'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.projects WHERE id = p_project_id AND owner_id = me AND visibility = 'public') THEN
    RAISE EXCEPTION 'Choose a public project that you own';
  END IF;
  IF char_length(btrim(p_tagline)) NOT BETWEEN 5 AND 160 THEN RAISE EXCEPTION 'Tagline must be between 5 and 160 characters'; END IF;
  IF char_length(btrim(p_description)) NOT BETWEEN 40 AND 2500 THEN RAISE EXCEPTION 'Description must be between 40 and 2500 characters'; END IF;
  IF p_category NOT IN ('ai', 'saas', 'fintech', 'health', 'education', 'commerce', 'developer_tools', 'consumer', 'other') THEN RAISE EXCEPTION 'Invalid category'; END IF;
  IF p_stage NOT IN ('idea', 'mvp', 'launched', 'growth') THEN RAISE EXCEPTION 'Invalid stage'; END IF;
  IF p_funding_goal_usd NOT BETWEEN 1000 AND 100000000 THEN RAISE EXCEPTION 'Funding goal must be between $1,000 and $100,000,000'; END IF;
  IF p_equity_offered <= 0 OR p_equity_offered > 100 THEN RAISE EXCEPTION 'Equity must be greater than 0 and at most 100'; END IF;
  IF char_length(COALESCE(p_traction, '')) > 1200 THEN RAISE EXCEPTION 'Traction is too long'; END IF;
  IF p_website_url <> '' AND p_website_url !~ '^https://' THEN RAISE EXCEPTION 'Website must use https://'; END IF;
  IF p_deck_url <> '' AND p_deck_url !~ '^https://' THEN RAISE EXCEPTION 'Deck link must use https://'; END IF;

  INSERT INTO public.funding_projects (
    project_id, founder_id, tagline, description, category, stage,
    funding_goal_usd, equity_offered, traction, website_url, deck_url
  ) VALUES (
    p_project_id, me, btrim(p_tagline), btrim(p_description), p_category, p_stage,
    p_funding_goal_usd, p_equity_offered, btrim(COALESCE(p_traction, '')),
    btrim(COALESCE(p_website_url, '')), btrim(COALESCE(p_deck_url, ''))
  )
  ON CONFLICT (project_id) DO UPDATE SET
    tagline = EXCLUDED.tagline, description = EXCLUDED.description,
    category = EXCLUDED.category, stage = EXCLUDED.stage,
    funding_goal_usd = EXCLUDED.funding_goal_usd, equity_offered = EXCLUDED.equity_offered,
    traction = EXCLUDED.traction, website_url = EXCLUDED.website_url,
    deck_url = EXCLUDED.deck_url, status = 'seeking', updated_at = now()
  WHERE public.funding_projects.founder_id = me
  RETURNING id INTO result_id;

  IF result_id IS NULL THEN RAISE EXCEPTION 'This project is already listed by another account'; END IF;
  RETURN result_id;
END;
$$;
REVOKE ALL ON FUNCTION public.submit_funding_project(text, text, text, text, text, integer, numeric, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_funding_project(text, text, text, text, text, integer, numeric, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.list_funding_projects(
  p_search text DEFAULT '',
  p_category text DEFAULT '',
  p_stage text DEFAULT ''
) RETURNS TABLE (
  id uuid, project_id text, founder_id uuid, title text, tagline text, description text,
  category text, stage text, funding_goal_usd integer, equity_offered numeric,
  traction text, website_url text, deck_url text, created_at timestamptz,
  founder_name text, founder_username text, founder_photo_url text,
  is_priority boolean, is_daily_pick boolean, is_discovery boolean,
  saved boolean, already_contacted boolean, interest_count bigint
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
WITH eligible AS (
  SELECT f.*,
    EXISTS (
      SELECT 1 FROM public.subscriptions s
      WHERE s.user_id = f.founder_id AND (s.expires_at IS NULL OR s.expires_at > now())
    ) AS paid
  FROM public.funding_projects f
  WHERE f.status = 'seeking'
),
free_pick AS (
  SELECT e.id
  FROM eligible e
  WHERE NOT e.paid
  ORDER BY md5(e.id::text || ':' || to_char((now() AT TIME ZONE 'utc')::date, 'YYYY-MM-DD')), e.id
  LIMIT 1
),
visible AS (
  SELECT e.*,
    (e.id = (SELECT free_pick.id FROM free_pick)) AS daily_pick,
    EXISTS (
      SELECT 1 FROM public.funding_saved fs
      WHERE fs.listing_id = e.id AND fs.investor_id = auth.uid()
    ) AS is_saved
  FROM eligible e
  WHERE e.paid
    OR e.id = (SELECT free_pick.id FROM free_pick)
    OR EXISTS (
      SELECT 1 FROM public.funding_saved fs
      WHERE fs.listing_id = e.id AND fs.investor_id = auth.uid()
    )
)
SELECT
  v.id, v.project_id, v.founder_id, pr.name, v.tagline, v.description,
  v.category, v.stage, v.funding_goal_usd, v.equity_offered,
  v.traction, v.website_url, v.deck_url, v.created_at,
  NULLIF(p.display_name, ''), p.username, p.photo_url,
  v.paid, v.daily_pick, (v.paid OR v.daily_pick),
  v.is_saved,
  EXISTS (
    SELECT 1 FROM public.funding_interests fi
    WHERE fi.listing_id = v.id AND fi.investor_id = auth.uid()
  ),
  (SELECT count(*) FROM public.funding_interests fi WHERE fi.listing_id = v.id)
FROM visible v
JOIN public.projects pr ON pr.id = v.project_id AND pr.visibility = 'public'
JOIN public.profiles p ON p.id = v.founder_id
WHERE (p_category = '' OR v.category = p_category)
  AND (p_stage = '' OR v.stage = p_stage)
  AND (
    btrim(p_search) = '' OR
    lower(pr.name || ' ' || v.tagline || ' ' || v.description || ' ' || p.display_name) LIKE '%' || lower(btrim(p_search)) || '%'
  )
ORDER BY v.paid DESC, v.daily_pick DESC, v.created_at DESC
LIMIT 100;
$$;
REVOKE ALL ON FUNCTION public.list_funding_projects(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_funding_projects(text, text, text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.send_funding_interest(
  p_listing_id uuid,
  p_contact_email text,
  p_proposed_amount_usd integer,
  p_message text
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  me uuid := auth.uid();
  listing record;
  conversation uuid;
  intro text;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'Sign in to contact a founder'; END IF;
  SELECT f.id, f.founder_id, pr.name INTO listing
  FROM public.funding_projects f JOIN public.projects pr ON pr.id = f.project_id
  WHERE f.id = p_listing_id AND f.status = 'seeking' AND pr.visibility = 'public';
  IF listing.id IS NULL THEN RAISE EXCEPTION 'This funding opportunity is unavailable'; END IF;
  IF listing.founder_id = me THEN RAISE EXCEPTION 'You cannot send an introduction to your own project'; END IF;
  IF char_length(btrim(p_message)) NOT BETWEEN 40 AND 2000 THEN RAISE EXCEPTION 'Write an introduction between 40 and 2000 characters'; END IF;
  IF btrim(p_contact_email) !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' THEN RAISE EXCEPTION 'Enter a valid contact email'; END IF;
  IF p_proposed_amount_usd IS NOT NULL AND p_proposed_amount_usd <= 0 THEN RAISE EXCEPTION 'Proposed amount must be positive'; END IF;

  INSERT INTO public.funding_interests (listing_id, investor_id, founder_id, contact_email, proposed_amount_usd, message)
  VALUES (p_listing_id, me, listing.founder_id, btrim(p_contact_email), p_proposed_amount_usd, btrim(p_message));

  conversation := public.start_dm_conversation(listing.founder_id);
  intro := 'Investment introduction: ' || listing.name || E'\n\n' || btrim(p_message) ||
    E'\n\nContact: ' || btrim(p_contact_email) ||
    CASE WHEN p_proposed_amount_usd IS NOT NULL THEN E'\nIndicative amount: $' || to_char(p_proposed_amount_usd, 'FM999,999,999,999') ELSE '' END;
  INSERT INTO public.dm_messages (conversation_id, sender_id, recipient_id, body)
  VALUES (conversation, me, listing.founder_id, intro);
  RETURN conversation;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'You already sent an introduction for this project. Continue it in Messages.';
END;
$$;
REVOKE ALL ON FUNCTION public.send_funding_interest(uuid, text, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.send_funding_interest(uuid, text, integer, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.list_funding_interests()
RETURNS TABLE (
  id uuid, listing_id uuid, project_id text, project_title text,
  investor_id uuid, investor_name text, investor_username text, investor_photo_url text,
  contact_email text, proposed_amount_usd integer, message text,
  status text, created_at timestamptz, direction text
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT i.id, i.listing_id, f.project_id, pr.name,
    i.investor_id, p.display_name, p.username, p.photo_url,
    i.contact_email, i.proposed_amount_usd, i.message,
    i.status, i.created_at,
    CASE WHEN i.investor_id = auth.uid() THEN 'sent' ELSE 'received' END
  FROM public.funding_interests i
  JOIN public.funding_projects f ON f.id = i.listing_id
  JOIN public.projects pr ON pr.id = f.project_id
  JOIN public.profiles p ON p.id = i.investor_id
  WHERE auth.uid() IN (i.investor_id, i.founder_id)
  ORDER BY i.created_at DESC
  LIMIT 200;
$$;
REVOKE ALL ON FUNCTION public.list_funding_interests() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_funding_interests() TO authenticated;