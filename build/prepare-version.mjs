import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const packageJson = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
const version = packageJson.version;

// Cloudflare expects the first byte of _headers to begin a path. Normalize it
// during every build so an editor-added UTF-8 BOM cannot make Wrangler reject
// an otherwise valid configuration.
const headersPath = resolve(root, "public", "_headers");
const headers = await readFile(headersPath, "utf8");
await writeFile(headersPath, headers.replace(/^\uFEFF/, ""), "utf8");

await writeFile(resolve(root, "public/version.json"), `${JSON.stringify({ version, releasedAt: new Date().toISOString(), notes: `WAOS ${version}` }, null, 2)}\n`);
const serviceWorkerPath = resolve(root, "public/sw.js");
const serviceWorker = await readFile(serviceWorkerPath, "utf8");
await writeFile(serviceWorkerPath, serviceWorker.replace(/const CACHE_NAME = "waos-shell-v[^"]+";/, `const CACHE_NAME = "waos-shell-v${version}";`));
console.log(`Prepared update metadata for WAOS ${version}.`);
