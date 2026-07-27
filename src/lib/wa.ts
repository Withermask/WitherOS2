import type { InstalledWAApp, WAManifest } from "../types";
import { saveInstalledApp } from "./db";

const MANIFEST_PATTERN = /\/\*\s*WA_MANIFEST\s*([\s\S]*?)\s*WA_MANIFEST\s*\*\//;

export function parseWAPackage(source: string): WAManifest {
  const match = source.match(MANIFEST_PATTERN);
  if (!match) throw new Error("This file does not include a WA_MANIFEST block.");
  let manifest: WAManifest;
  try {
    manifest = JSON.parse(match[1]) as WAManifest;
  } catch {
    throw new Error("The app manifest is not valid JSON.");
  }
  if (manifest.formatVersion !== 1) throw new Error("This .wa format version is not supported.");
  if (!/^[a-z0-9]+(?:[._-][a-z0-9]+)+$/i.test(manifest.id)) throw new Error("The app ID is invalid.");
  if (!manifest.name || !manifest.version || !manifest.icon) throw new Error("The app manifest is missing required fields.");
  return manifest;
}

export async function installWAPackage(source: string): Promise<InstalledWAApp> {
  const manifest = parseWAPackage(source);
  const app: InstalledWAApp = { id: manifest.id, manifest, source, installedAt: Date.now() };
  await saveInstalledApp(app);
  return app;
}

export async function installWAFromUrl(url: string): Promise<InstalledWAApp> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`The package download failed (${response.status}).`);
  return installWAPackage(await response.text());
}

function escapeScript(source: string) {
  return source.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
}

export function buildWARuntimeDocument(app: InstalledWAApp): string {
  const source = escapeScript(app.source);
  const accent = app.manifest.color || "#6d5dfc";
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
  :root{font-family:Inter,ui-rounded,system-ui,sans-serif;color:#201d33;background:#f7f6fc;--accent:${accent}}*{box-sizing:border-box}body{margin:0;min-height:100vh}button,input,textarea{font:inherit}button{border:0;border-radius:12px;padding:10px 14px;background:var(--accent);color:white;cursor:pointer}.wa-root{min-height:100vh;padding:22px}
  @media(prefers-color-scheme:dark){:root{color:#f6f4ff;background:#242139}}
  </style></head><body><main id="wa-root" class="wa-root"></main><script>
  (()=>{const pending=new Map();let seq=0;const ask=(type,payload={})=>new Promise((resolve,reject)=>{const requestId=String(++seq);pending.set(requestId,{resolve,reject});parent.postMessage({channel:'waos',appId:${JSON.stringify(app.id)},type,requestId,...payload},'*')});window.addEventListener('message',(event)=>{const data=event.data;if(data?.channel!=='waos-runtime'||!data.requestId)return;const item=pending.get(data.requestId);if(!item)return;pending.delete(data.requestId);data.error?item.reject(new Error(data.error)):item.resolve(data.value)});const api={root:document.getElementById('wa-root'),notify:(title,message)=>parent.postMessage({channel:'waos',appId:${JSON.stringify(app.id)},type:'notify',title,message},'*'),storage:{get:(key)=>ask('storage.get',{key}),set:(key,value)=>ask('storage.set',{key,value})},openExternal:(url)=>parent.postMessage({channel:'waos',appId:${JSON.stringify(app.id)},type:'openExternal',url},'*')};window.WA={mount(fn){try{fn(api)}catch(error){api.root.innerHTML='<h2>App error</h2><p>'+String(error)+'</p>'}}};})();
  <\/script><script>${source}<\/script></body></html>`;
}
