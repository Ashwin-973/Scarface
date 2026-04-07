-- ============================================================
-- SCARFACE — RPC HELPER: refresh_trending_view()
-- ============================================================
-- The backend calls this via supabase.rpc('refresh_trending_view')
-- to keep the trending_movies materialized view fresh without
-- requiring direct DB access.
-- ============================================================

CREATE OR REPLACE FUNCTION refresh_trending_view()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY trending_movies;
END;
$$;
