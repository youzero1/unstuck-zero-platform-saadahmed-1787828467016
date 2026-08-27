// Loosely-typed re-export of the generated Supabase client.
// The generated types only cover a subset of the live schema, so we widen them
// here to keep application code compiling against the full database.
import { supabase as generatedClient } from "@/integrations/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const supabase = generatedClient as unknown as SupabaseClient<any, "public", any>;
