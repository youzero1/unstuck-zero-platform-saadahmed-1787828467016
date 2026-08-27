import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const InputSchema = z.object({
  github_token: z.string(),
  repo_name: z.string(),
  files: z.record(z.string(), z.string()),
  is_new: z.boolean().optional(),
  is_private: z.boolean().optional(),
});

export const githubPush = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const { github_token, repo_name, files, is_new, is_private } = data;

    const gh = (path: string, opts: RequestInit = {}) =>
      fetch(`https://api.github.com${path}`, {
        ...opts,
        headers: {
          Authorization: `Bearer ${github_token}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
          ...opts.headers,
        },
      });

    const userRes = await gh("/user");
    if (!userRes.ok) throw new Error("Invalid GitHub token");
    const ghUser = await userRes.json();
    const owner = ghUser.login;
    const fullName = `${owner}/${repo_name}`;

    if (is_new) {
      const createRes = await gh("/user/repos", {
        method: "POST",
        body: JSON.stringify({
          name: repo_name,
          private: is_private || false,
          auto_init: true,
          description: "Built with SUMMON",
        }),
      });
      if (!createRes.ok) {
        const err = await createRes.json();
        throw new Error(err.message || "Failed to create repo");
      }
      await new Promise((r) => setTimeout(r, 1500));
    }

    let refSha: string;
    let branch = "main";
    const refRes = await gh(`/repos/${fullName}/git/ref/heads/main`);
    if (!refRes.ok) {
      const masterRes = await gh(`/repos/${fullName}/git/ref/heads/master`);
      if (!masterRes.ok) throw new Error("Could not find main/master branch");
      const masterData = await masterRes.json();
      refSha = masterData.object.sha;
      branch = "master";
    } else {
      const refData = await refRes.json();
      refSha = refData.object.sha;
    }

    const commitRes = await gh(`/repos/${fullName}/git/commits/${refSha}`);
    const commitData = await commitRes.json();
    const baseTreeSha = commitData.tree.sha;

    const treeItems: any[] = [];
    for (const [path, content] of Object.entries(files)) {
      const blobRes = await gh(`/repos/${fullName}/git/blobs`, {
        method: "POST",
        body: JSON.stringify({
          content: content as string,
          encoding: "utf-8",
        }),
      });
      if (!blobRes.ok) continue;
      const blob = await blobRes.json();
      treeItems.push({
        path,
        mode: "100644",
        type: "blob",
        sha: blob.sha,
      });
    }

    const treeRes = await gh(`/repos/${fullName}/git/trees`, {
      method: "POST",
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree: treeItems,
      }),
    });
    if (!treeRes.ok) {
      const err = await treeRes.json();
      throw new Error("Failed to create tree: " + (err.message || ""));
    }
    const tree = await treeRes.json();

    const newCommitRes = await gh(`/repos/${fullName}/git/commits`, {
      method: "POST",
      body: JSON.stringify({
        message: "Update from SUMMON",
        tree: tree.sha,
        parents: [refSha],
      }),
    });
    if (!newCommitRes.ok) {
      const err = await newCommitRes.json();
      throw new Error("Failed to create commit: " + (err.message || ""));
    }
    const newCommit = await newCommitRes.json();

    await gh(`/repos/${fullName}/git/refs/heads/${branch}`, {
      method: "PATCH",
      body: JSON.stringify({ sha: newCommit.sha }),
    });

    return { repo_url: `https://github.com/${fullName}`, success: true };
  });
