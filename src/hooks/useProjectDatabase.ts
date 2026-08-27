import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { provisionDatabase } from "@/lib/provisionDatabase.functions";
import { generateSchema as generateSchemaFn } from "@/lib/generateSchema.functions";

export interface ProjectDatabase {
  id: string;
  project_id: string;
  supabase_project_ref: string;
  supabase_url: string;
  anon_key: string;
  status: string; // provisioning | ready | error | deleted
  region: string;
  created_at: string;
  schema?: SchemaTable[];
}

export interface SchemaTable {
  table_name: string;
  columns: { column_name: string; data_type: string; is_nullable: string }[];
}

export function useProjectDatabase(projectId: string | null) {
  const { user } = useAuth();
  const [database, setDatabase] = useState<ProjectDatabase | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [isGeneratingSchema, setIsGeneratingSchema] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fetch existing database for project
  const fetchDatabase = useCallback(async () => {
    if (!projectId || !user) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('project_databases')
        .select('*')
        .eq('project_id', projectId)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setDatabase(data as any);
      }
    } catch (err: any) {
      console.error('Failed to fetch database:', err);
    } finally {
      setIsLoading(false);
    }
  }, [projectId, user]);

  useEffect(() => {
    fetchDatabase();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [fetchDatabase]);

  // Provision a new database
  const provision = useCallback(async (projectName?: string) => {
    if (!projectId || !user) {
      toast.error("You need a project first!");
      return;
    }
    setIsProvisioning(true);
    try {
      const data = await provisionDatabase({
        data: {
          project_id: projectId,
          project_name: projectName || 'app',
          user_id: user.id,
        },
      });

      if (data.status === 'provisioning') {
        toast.success("Database provisioning started! This takes about 60 seconds...");
        setDatabase({
          id: '',
          project_id: projectId,
          supabase_project_ref: data.project_ref,
          supabase_url: data.supabase_url || '',
          anon_key: '',
          status: 'provisioning',
          region: 'us-east-1',
          created_at: new Date().toISOString(),
        });
        startPolling();
      } else if (data.status === 'ready') {
        toast.success("Database is ready!");
        await fetchDatabase();
      }
    } catch (err: any) {
      toast.error(`Failed to provision database: ${err.message}`);
      console.error(err);
    } finally {
      setIsProvisioning(false);
    }
  }, [projectId, user, fetchDatabase]);

  // Poll for provisioning completion
  const startPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    let attempts = 0;
    pollRef.current = setInterval(async () => {
      attempts++;
      if (attempts > 40) { // ~2 minutes
        clearInterval(pollRef.current!);
        pollRef.current = null;
        toast.error("Database provisioning is taking longer than expected. It will be ready soon.");
        return;
      }

      try {
        const data = await provisionDatabase({
          data: {
            project_id: projectId!,
            user_id: user!.id,
          },
        });

        if (data.status === 'ready') {
          clearInterval(pollRef.current!);
          pollRef.current = null;
          toast.success("Database is ready. Summon will wire your app to it.");
          await fetchDatabase();
        }
      } catch {}
    }, 5000);
  }, [projectId, user, fetchDatabase]);

  // Generate schema from description
  const generateSchema = useCallback(async (description: string) => {
    if (!projectId || !user || database?.status !== 'ready') {
      toast.error("Database must be ready first!");
      return null;
    }
    setIsGeneratingSchema(true);
    try {
      const data = await generateSchemaFn({
        data: {
          project_id: projectId,
          description,
          user_id: user.id,
        },
      });

      toast.success(`Created tables: ${data.tables?.join(', ') || 'done'}`);

      // Parse schema for display
      const tables: SchemaTable[] = [];
      if (data.schema) {
        const grouped: Record<string, any[]> = {};
        for (const row of data.schema) {
          if (!grouped[row.table_name]) grouped[row.table_name] = [];
          grouped[row.table_name]!.push(row);
        }
        for (const [name, cols] of Object.entries(grouped)) {
          tables.push({ table_name: name, columns: cols });
        }
      }

      setDatabase(prev => prev ? { ...prev, schema: tables } : prev);
      return data;
    } catch (err: any) {
      toast.error(`Schema generation failed: ${err.message}`);
      console.error(err);
      return null;
    } finally {
      setIsGeneratingSchema(false);
    }
  }, [projectId, user, database]);

  return {
    database,
    isLoading,
    isProvisioning,
    isGeneratingSchema,
    provision,
    generateSchema,
    refetch: fetchDatabase,
  };
}
