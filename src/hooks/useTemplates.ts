import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  files: Record<string, string>;
  thumbnail_colors: string[];
  icon: string;
  featured: boolean;
  remix_count: number;
  created_at: string;
  updated_at: string;
}

export function useTemplates() {
  return useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("templates")
        .select("*")
        .order("featured", { ascending: false })
        .order("remix_count", { ascending: false });
      if (error) throw error;
      return data as Template[];
    },
  });
}
