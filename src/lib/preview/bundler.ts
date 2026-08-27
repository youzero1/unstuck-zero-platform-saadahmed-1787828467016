/**
 * In-browser bundler for the Builder preview.
 *
 * Uses esbuild-wasm (a real parser/bundler, run in a Web Worker) instead of
 * regex-rewriting import/export statements. It handles TSX/TS/JSX, type-only
 * files, JSON, the `@/` path alias, circular imports and `</script>` inside
 * string literals correctly, because it actually parses the code.
 *
 * npm dependencies are marked external and resolved at runtime by the iframe's
 * import map (esm.sh), so nothing is downloaded or installed here.
 */
import * as esbuild from "esbuild-wasm";

const ESBUILD_VERSION = "0.28.2";
const WASM_URL = `https://unpkg.com/esbuild-wasm@${ESBUILD_VERSION}/esbuild.wasm`;

let initPromise: Promise<void> | null = null;

function ensureInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = esbuild
      .initialize({ wasmURL: WASM_URL, worker: true })
      .catch((err) => {
        // Allow a later retry if the CDN fetch failed.
        initPromise = null;
        throw err;
      });
  }
  return initPromise;
}

export interface BundleResult {
  code: string;
  error: { message: string; file?: string; line?: number } | null;
}

const EXT_ORDER = [
  "",
  ".tsx",
  ".ts",
  ".jsx",
  ".js",
  ".mjs",
  ".json",
  "/index.tsx",
  "/index.ts",
  "/index.jsx",
  "/index.js",
];

function normalizePath(path: string): string {
  const parts = path.split("/");
  const out: string[] = [];
  for (const part of parts) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      out.pop();
      continue;
    }
    out.push(part);
  }
  return out.join("/");
}

function resolveInFiles(
  specifier: string,
  importer: string,
  files: Record<string, string>,
): string | null {
  let candidate: string;
  if (specifier.startsWith("@/")) {
    candidate = "src/" + specifier.slice(2);
  } else if (specifier.startsWith("/")) {
    candidate = specifier.slice(1);
  } else {
    const dir = importer.includes("/")
      ? importer.slice(0, importer.lastIndexOf("/") + 1)
      : "";
    candidate = normalizePath(dir + specifier);
  }
  candidate = normalizePath(candidate);

  for (const ext of EXT_ORDER) {
    if (files[candidate + ext] !== undefined) return candidate + ext;
  }
  // Tolerate a missing/extra `src/` prefix in generated code.
  for (const ext of EXT_ORDER) {
    if (files["src/" + candidate + ext] !== undefined) return "src/" + candidate + ext;
    if (
      candidate.startsWith("src/") &&
      files[candidate.slice(4) + ext] !== undefined
    ) {
      return candidate.slice(4) + ext;
    }
  }
  return null;
}

function loaderFor(path: string): esbuild.Loader {
  if (path.endsWith(".tsx")) return "tsx";
  if (path.endsWith(".ts")) return "ts";
  if (path.endsWith(".jsx")) return "jsx";
  if (path.endsWith(".json")) return "json";
  if (path.endsWith(".css")) return "text";
  return "js";
}

/**
 * Bundles a virtual project into a single ESM chunk.
 * Bare (npm) specifiers stay external for the iframe import map to resolve.
 */
async function buildOnce(
  files: Record<string, string>,
  entryPath: string,
): Promise<BundleResult> {
  try {
    await ensureInitialized();
  } catch (err) {
    return {
      code: "",
      error: {
        message: `Could not start the preview bundler: ${
          err instanceof Error ? err.message : String(err)
        }`,
      },
    };
  }

  const virtualPlugin: esbuild.Plugin = {
    name: "summon-virtual-fs",
    setup(build) {
      build.onResolve({ filter: /.*/ }, (args) => {
        if (args.kind === "entry-point") {
          return { path: entryPath, namespace: "vfs" };
        }
        const spec = args.path;
        const isLocal =
          spec.startsWith(".") || spec.startsWith("/") || spec.startsWith("@/");
        if (!isLocal) {
          // npm package: resolved at runtime by the import map.
          return { path: spec, external: true };
        }
        if (spec.endsWith(".css")) {
          // Styles are injected separately; drop the import.
          return { path: spec, namespace: "empty-css" };
        }
        const resolved = resolveInFiles(spec, args.importer, files);
        if (!resolved) {
          // A local file the generator referenced but never wrote. Stub it so
          // the rest of the app still renders instead of failing the build.
          return { path: spec, namespace: "missing-module" };
        }
        return { path: resolved, namespace: "vfs" };
      });

      build.onLoad({ filter: /.*/, namespace: "empty-css" }, () => ({
        contents: "",
        loader: "js",
      }));

      build.onLoad({ filter: /.*/, namespace: "missing-module" }, () => ({
        // CommonJS shape so any named import resolves at runtime.
        contents:
          "var stub = new Proxy(function(){}, { get: function(){ return stub; }, apply: function(){ return null; }, construct: function(){ return {}; } });\nmodule.exports = stub;",
        loader: "js",
      }));


      build.onLoad({ filter: /.*/, namespace: "vfs" }, (args) => ({
        contents: files[args.path] ?? "",
        loader: loaderFor(args.path),
        resolveDir: "/",
      }));
    },
  };

  try {
    const result = await esbuild.build({
      entryPoints: [entryPath],
      bundle: true,
      write: false,
      format: "esm",
      target: "es2020",
      platform: "browser",
      jsx: "automatic",
      jsxImportSource: "react",
      sourcemap: false,
      logLevel: "silent",
      define: { "process.env.NODE_ENV": '"development"' },
      plugins: [virtualPlugin],
    });

    const output = result.outputFiles?.[0]?.text ?? "";
    return { code: output, error: null };
  } catch (err) {
    const buildErr = err as esbuild.BuildFailure;
    const first = buildErr?.errors?.[0];
    if (first) {
      return {
        code: "",
        error: {
          message: first.text,
          ...(first.location?.file ? { file: first.location.file } : {}),
          ...(first.location?.line ? { line: first.location.line } : {}),
        },
      };
    }
    return {
      code: "",
      error: {
        message: err instanceof Error ? err.message : String(err),
      },
    };
  }
}

/**
 * Tries to repair a small set of mechanical mistakes the code generator makes
 * often enough to break previews. Returns a patched file map, or null when the
 * error is not one we know how to fix.
 */
function repairFiles(
  files: Record<string, string>,
  error: NonNullable<BundleResult["error"]>,
): Record<string, string> | null {
  const constAssign = /Cannot assign to "([^"]+)" because it is a constant/.exec(
    error.message,
  );
  if (constAssign) {
    const name = constAssign[1]!;
    const pattern = new RegExp(
      `(^|[\\s;{(])const(\\s+${name.replace(/[^\w$]/g, "\\$&")}\\s*=)`,
      "m",
    );
    const target = error.file?.replace(/^vfs:/, "");
    const candidates = target && files[target] !== undefined ? [target] : Object.keys(files);
    for (const path of candidates) {
      const source = files[path]!;
      if (!pattern.test(source)) continue;
      return { ...files, [path]: source.replace(pattern, "$1let$2") };
    }
  }
  return null;
}

/**
 * Bundles the project, retrying a couple of times with automatic repairs so a
 * single mechanical mistake does not blank the whole preview.
 */
export async function bundleProject(
  files: Record<string, string>,
  entryPath: string,
): Promise<BundleResult> {
  let current = files;
  for (let attempt = 0; attempt < 4; attempt++) {
    const result = await buildOnce(current, entryPath);
    if (!result.error) return result;
    const repaired = repairFiles(current, result.error);
    if (!repaired) return result;
    current = repaired;
  }
  return buildOnce(current, entryPath);
}
