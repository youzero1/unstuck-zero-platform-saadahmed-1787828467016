import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { COUNTRY_OPTIONS } from "@/lib/location-options";

let countryCache: string[] | null = null;

const PRIORITY_COUNTRIES = ["United States"];

/** Keeps our first market at the top of the list. */
function withPriorityFirst(list: string[]) {
  const rest = list.filter((c) => !PRIORITY_COUNTRIES.includes(c));
  const top = PRIORITY_COUNTRIES.filter((c) => list.includes(c));
  return [...top, ...rest];
}

/** Full country list from the database, with the bundled list as a fallback. */
export function useCountryOptions() {
  const [countries, setCountries] = useState<string[]>(countryCache ?? withPriorityFirst(COUNTRY_OPTIONS));

  useEffect(() => {
    if (countryCache) return;
    let active = true;
    (async () => {
      const { data, error } = await supabase
        .from("geo_countries")
        .select("name")
        .order("name")
        .limit(400);
      if (error || !data?.length || !active) return;
      countryCache = withPriorityFirst(data.map((row) => row.name as string));
      setCountries(countryCache);
    })();
    return () => {
      active = false;
    };
  }, []);

  return countries;
}

function useDebounced(value: string, delay = 180) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function escapeLike(value: string) {
  return value.replace(/[%_,]/g, " ").trim();
}

/** Suggestions for states and regions inside a country. */
export function useRegionSuggestions(country: string, query: string) {
  const [options, setOptions] = useState<string[]>([]);
  const debouncedQuery = useDebounced(query);

  useEffect(() => {
    if (!country) {
      setOptions([]);
      return;
    }
    let active = true;
    (async () => {
      let request = supabase
        .from("geo_states")
        .select("name")
        .eq("country_name", country)
        .order("name")
        .limit(50);
      const term = escapeLike(debouncedQuery);
      if (term) request = request.ilike("name", `${term}%`);
      const { data, error } = await request;
      if (error || !active) return;
      setOptions(Array.from(new Set((data ?? []).map((row) => row.name as string))));
    })();
    return () => {
      active = false;
    };
  }, [country, debouncedQuery]);

  return options;
}

/** Suggestions for cities, narrowed by country and (when set) region. */
export function useCitySuggestions(country: string, region: string, query: string) {
  const [options, setOptions] = useState<string[]>([]);
  const debouncedQuery = useDebounced(query);

  useEffect(() => {
    if (!country) {
      setOptions([]);
      return;
    }
    let active = true;
    (async () => {
      let request = supabase
        .from("geo_cities")
        .select("name")
        .eq("country_name", country)
        .order("name")
        .limit(60);
      if (region) request = request.eq("state_name", region);
      const term = escapeLike(debouncedQuery);
      if (term) request = request.ilike("name", `${term}%`);
      const { data, error } = await request;
      if (error || !active) return;
      setOptions(Array.from(new Set((data ?? []).map((row) => row.name as string))));
    })();
    return () => {
      active = false;
    };
  }, [country, region, debouncedQuery]);

  return options;
}

export function useGeoSuggestions(
  kind: "region" | "city",
  country: string,
  region: string,
  query: string,
) {
  const regions = useRegionSuggestions(kind === "region" ? country : "", query);
  const cities = useCitySuggestions(kind === "city" ? country : "", region, query);
  return useMemo(() => (kind === "region" ? regions : cities), [kind, regions, cities]);
}
