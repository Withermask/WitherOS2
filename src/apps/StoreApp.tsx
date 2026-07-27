import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Github, Import, PackageOpen, RefreshCw, ShieldCheck, Star } from "lucide-react";
import { DEFAULT_STORE, FALLBACK_STORE } from "../config";
import { getInstalledApps, getSetting } from "../lib/db";
import { installWAFromUrl, installWAPackage } from "../lib/wa";
import { useOS } from "../os-context";
import type { StoreIndex, StoreListing } from "../types";

export function StoreApp() {
  const { notify, refreshInstalledApps } = useOS();
  const [catalog, setCatalog] = useState<StoreIndex>(FALLBACK_STORE);
  const [sourceLabel, setSourceLabel] = useState("Starter catalog");
  const [installed, setInstalled] = useState<string[]>([]);
  const [busy, setBusy] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const importRef = useRef<HTMLInputElement>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const repo = await getSetting("store-repository", DEFAULT_STORE);
      const base = `https://raw.githubusercontent.com/${repo.owner}/${repo.repo}/${repo.branch}/`;
      const response = await fetch(`${base}store/index.json`, { cache: "no-store" });
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
      const remote = await response.json() as StoreIndex;
      if (remote.formatVersion !== 1 || !Array.isArray(remote.apps)) throw new Error("Unsupported store index");
      setCatalog({ ...remote, apps: remote.apps.map((app) => ({ ...app, packageUrl: new URL(app.packageUrl, base).href })) });
      setSourceLabel(`${repo.owner}/${repo.repo}`);
    } catch (cause) {
      setCatalog(FALLBACK_STORE); setSourceLabel("Starter catalog"); setError(`GitHub catalog unavailable. ${cause instanceof Error ? cause.message : "Using offline apps instead."}`);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadCatalog(); void getInstalledApps().then((apps) => setInstalled(apps.map((app) => app.id))); }, [loadCatalog]);
  const install = async (listing: StoreListing) => { setBusy(listing.id); try { const app = await installWAFromUrl(listing.packageUrl); setInstalled((ids) => [...new Set([...ids, app.id])]); await refreshInstalledApps(); notify("App installed", `${app.manifest.name} is ready in your launcher.`, "package"); } catch (cause) { notify("Could not install app", cause instanceof Error ? cause.message : "The package could not be read.", "info"); } finally { setBusy(undefined); } };
  const importLocal = async (file?: File) => { if (!file) return; try { const app = await installWAPackage(await file.text()); setInstalled((ids) => [...new Set([...ids, app.id])]); await refreshInstalledApps(); notify("App imported", `${app.manifest.name} is ready to open.`, "package"); } catch (cause) { notify("Invalid .wa package", cause instanceof Error ? cause.message : "The package could not be read.", "info"); } };
  const featured = catalog.apps.find((app) => app.featured) ?? catalog.apps[0];
  return <div className="store-app"><header className="store-header"><div><span className="eyebrow">Discover</span><h1>App Store</h1><p>Small, local-first apps made for WAOS.</p></div><div className="store-actions"><input ref={importRef} type="file" accept=".wa,text/javascript" hidden onChange={(event) => void importLocal(event.target.files?.[0])} /><button className="soft-button" onClick={() => importRef.current?.click()}><Import size={16} />Import .wa</button><button className="icon-button" onClick={() => void loadCatalog()} disabled={loading} aria-label="Refresh GitHub catalog"><RefreshCw size={17} className={loading ? "spin" : ""} /></button></div></header>
    <div className="store-source"><Github size={16} /><span><strong>{sourceLabel}</strong> · configurable in Settings</span><span className="secure-label"><ShieldCheck size={14} />Sandboxed runtime</span></div>{error && <p className="store-error">{error}</p>}
    {featured && <section className="featured-app" style={{ "--feature-color": featured.color || "#6d5dfc" } as React.CSSProperties}><div className="featured-copy"><span className="eyebrow light"><Star size={13} /> Featured</span><h2>{featured.name}</h2><p>{featured.description}</p><small>By {featured.author} · Version {featured.version}</small><button className="primary-button light" disabled={installed.includes(featured.id) || busy === featured.id} onClick={() => void install(featured)}>{installed.includes(featured.id) ? <><Check size={16} />Installed</> : busy === featured.id ? "Installing…" : "Get app"}</button></div><span className="featured-icon"><PackageOpen size={58} /></span></section>}
    <section className="store-list-section"><div className="section-heading"><div><span className="eyebrow">For your desktop</span><h2>All apps</h2></div><small>{catalog.apps.length} apps</small></div><div className="store-grid">{catalog.apps.map((app) => <article className="store-card" key={app.id}><span className="store-app-icon" style={{ "--app-color": app.color || "#6d5dfc" } as React.CSSProperties}><PackageOpen size={25} /></span><div><h3>{app.name}</h3><p>{app.description}</p><small>{app.author} · {app.version}</small></div><button className={installed.includes(app.id) ? "installed-button" : "get-button"} disabled={installed.includes(app.id) || busy === app.id} onClick={() => void install(app)}>{installed.includes(app.id) ? "Installed" : busy === app.id ? "…" : "Get"}</button></article>)}</div></section>
  </div>;
}
