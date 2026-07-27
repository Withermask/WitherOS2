import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const packageJson = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
const version = packageJson.version;
await writeFile(resolve(root, "public/version.json"), `${JSON.stringify({ version, releasedAt: new Date().toISOString(), notes: `WAOS ${version}` }, null, 2)}\n`);
const serviceWorkerPath = resolve(root, "public/sw.js");
const serviceWorker = await readFile(serviceWorkerPath, "utf8");
await writeFile(serviceWorkerPath, serviceWorker.replace(/const CACHE_NAME = "waos-shell-v[^"]+";/, `const CACHE_NAME = "waos-shell-v${version}";`));
console.log(`Prepared update metadata for WAOS ${version}.`);
