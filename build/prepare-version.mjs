import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const packageJson = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
const version = packageJson.version;

// Cloudflare Pages expects the first byte of these files to begin a path.
// Normalize them during every build so an editor-added UTF-8 BOM cannot make
// Wrangler reject an otherwise valid configuration.
for (const fileName of ["_headers", "_redirects"]) {
  const filePath = resolve(root, "public", fileName);
  const contents = await readFile(filePath, "utf8");
  await writeFile(filePath, contents.replace(/^\uFEFF/, ""), "utf8");
}

await writeFile(resolve(root, "public/version.json"), `${JSON.stringify({ version, releasedAt: new Date().toISOString(), notes: `WAOS ${version}` }, null, 2)}\n`);
const serviceWorkerPath = resolve(root, "public/sw.js");
const serviceWorker = await readFile(serviceWorkerPath, "utf8");
await writeFile(serviceWorkerPath, serviceWorker.replace(/const CACHE_NAME = "waos-shell-v[^"]+";/, `const CACHE_NAME = "waos-shell-v${version}";`));
console.log(`Prepared update metadata for WAOS ${version}.`);
