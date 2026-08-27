import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getUniqueSlug, safeStoragePath, contentTypeFor, SITES_BUCKET } from "./publishSite.server";

const FileSchema = z.object({ path: z.string().min(1), content: z.string() });

const PublishSchema = z.object({
  projectId: z.string().uuid(),
  files: z.array(FileSchema).min(1).max(400),
  visibility: z.enum(["private", "public"]).optional(),
  allowRemix: z.boolean().optional(),
});

const VisibilitySchema = z.object({
  projectId: z.string().uuid(),
  visibility: z.enum(["private", "public"]),
  allowRemix: z.boolean().optional(),
});

const RemixSchema = z.object({ projectId: z.string().uuid() });

/**
 * Publishes the browser-built static files of a project to Cloud storage.
 * The site is then served from /s/<slug>.
 */
export const publishSite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => PublishSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context as any;

    const { data: project, error } = await supabase
      .from("projects")
      .select("id, name, slug, owner_id")
      .eq("id", data.projectId)
      .maybeSingle();

    if (error || !project || project.owner_id !== userId) {
      throw new Error("Project not found");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const slug =
      (project as any).slug ||
      (await getUniqueSlug(supabaseAdmin as any, (project as any).name || "app", project.id));

    for (const file of data.files) {
      const rel = safeStoragePath(file.path);
      if (!rel) continue;
      const storagePath = `${project.id}/${rel}`;
      const { error: uploadError } = await supabaseAdmin.storage
        .from(SITES_BUCKET)
        .upload(storagePath, new Blob([file.content], { type: contentTypeFor(rel) }), {
          upsert: true,
          contentType: contentTypeFor(rel),
        });
      if (uploadError) throw new Error(`Upload failed for ${rel}: ${uploadError.message}`);
    }

    const update: Record<string, unknown> = {
      slug,
      published_at: new Date().toISOString(),
      deployed_url: `/s/${slug}`,
      status: "deployed",
      updated_at: new Date().toISOString(),
    };
    if (data.visibility) update['visibility'] = data.visibility;
    if (typeof data.allowRemix === "boolean") update['allow_remix'] = data.allowRemix;

    const { error: updateError } = await supabaseAdmin
      .from("projects")
      .update(update as any)
      .eq("id", project.id);

    if (updateError) throw new Error(updateError.message);

    return { slug, url: `/s/${slug}` };
  });

/** Switches a project between private and public, and toggles remixing. */
export const setProjectVisibility = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => VisibilitySchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase } = context as any;

    const patch: Record<string, unknown> = { visibility: data.visibility };
    if (typeof data.allowRemix === "boolean") patch['allow_remix'] = data.allowRemix;

    const { error } = await supabase
      .from("projects")
      .update(patch as any)
      .eq("id", data.projectId);

    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Copies a public, remixable project into a new project owned by the caller. */
export const remixProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => RemixSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { userId } = context as any;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: source, error } = await supabaseAdmin
      .from("projects")
      .select("*")
      .eq("id", data.projectId)
      .maybeSingle();

    const src = source as any;
    if (error || !src) throw new Error("Project not found");
    if (src.visibility !== "public" || !src.allow_remix) {
      throw new Error("This project is not open for remixing");
    }

    const { data: created, error: insertError } = await supabaseAdmin
      .from("projects")
      .insert({
        owner_id: userId,
        name: `${src.name} (remix)`,
        description: src.description,
        tech_stack: src.tech_stack,
        framework: src.framework,
        entry_point: src.entry_point,
        is_multi_file: src.is_multi_file,
        latest_code: src.latest_code,
        design_config: src.design_config,
        status: "draft",
        visibility: "private",
        remix_of: src.id,
      } as any)
      .select("id")
      .single();

    if (insertError || !created) throw new Error(insertError?.message || "Could not remix");

    const { data: files } = await supabaseAdmin
      .from("project_files")
      .select("path, content")
      .eq("project_id", src.id);

    if (files && files.length > 0) {
      await supabaseAdmin.from("project_files").insert(
        files.map((f: any) => ({
          project_id: (created as any).id,
          path: f.path,
          content: f.content,
        })) as any,
      );
    }

    await supabaseAdmin
      .from("projects")
      .update({ remix_count: (src.remix_count || 0) + 1 } as any)
      .eq("id", src.id);

    return { projectId: (created as any).id };
  });
