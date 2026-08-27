CREATE TABLE IF NOT EXISTS public.geo_countries (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  iso2 TEXT
);
CREATE TABLE IF NOT EXISTS public.geo_states (
  id SERIAL PRIMARY KEY,
  country_name TEXT NOT NULL,
  name TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS public.geo_cities (
  id SERIAL PRIMARY KEY,
  country_name TEXT NOT NULL,
  state_name TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS geo_states_country_idx ON public.geo_states (country_name);
CREATE INDEX IF NOT EXISTS geo_states_name_idx ON public.geo_states (lower(name) text_pattern_ops);
CREATE INDEX IF NOT EXISTS geo_cities_country_state_idx ON public.geo_cities (country_name, state_name);
CREATE INDEX IF NOT EXISTS geo_cities_name_idx ON public.geo_cities (lower(name) text_pattern_ops);

GRANT SELECT ON public.geo_countries TO anon, authenticated;
GRANT SELECT ON public.geo_states TO anon, authenticated;
GRANT SELECT ON public.geo_cities TO anon, authenticated;
GRANT ALL ON public.geo_countries TO service_role;
GRANT ALL ON public.geo_states TO service_role;
GRANT ALL ON public.geo_cities TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.geo_countries_id_seq TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.geo_states_id_seq TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.geo_cities_id_seq TO service_role;

ALTER TABLE public.geo_countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geo_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.geo_cities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read countries" ON public.geo_countries FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can read states" ON public.geo_states FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can read cities" ON public.geo_cities FOR SELECT TO anon, authenticated USING (true);