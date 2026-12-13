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
      WHERE s.user_id = f.founder_id
        AND s.plan IN ('starter', 'pro', 'enterprise')
        AND (s.expires_at IS NULL OR s.expires_at > now())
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