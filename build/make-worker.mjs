import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const serverDir = resolve(root, "dist/server");
const metadataDir = resolve(root, "dist/.openai");
await mkdir(serverDir, { recursive: true });
await mkdir(metadataDir, { recursive: true });
await writeFile(resolve(serverDir, "index.js"), `export default { async fetch(request, env) {\n  if (env.ASSETS && typeof env.ASSETS.fetch === "function") return env.ASSETS.fetch(request);\n  return new Response("WAOS assets binding unavailable", { status: 503 });\n} };\n`);
await copyFile(resolve(root, ".openai/hosting.json"), resolve(metadataDir, "hosting.json"));
const staticIndex = await readFile(resolve(root, "dist/static/index.html"), "utf8");
if (!staticIndex.includes("WAOS")) throw new Error("The generated WAOS index is invalid.");
console.log("Prepared WAOS static assets and Cloudflare entrypoint.");
