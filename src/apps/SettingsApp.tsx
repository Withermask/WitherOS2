import { useEffect, useState } from "react";
import { Database, Github, HardDrive, MonitorCog, Palette, RotateCcw, Save, SunMoon } from "lucide-react";
import { DEFAULT_STORE } from "../config";
import { getSetting, setSetting } from "../lib/db";
import { useOS } from "../os-context";
import type { ThemeMode } from "../types";

const ACCENTS = ["#6d5dfc", "#2a8bff", "#14a97b", "#e65c7a", "#e26f2e"];

export function SettingsApp() {
  const { theme, setTheme, accent, setAccent, notify } = useOS();
  const [repo, setRepo] = useState(DEFAULT_STORE);
  const [storage, setStorage] = useState<{ usage?: number; quota?: number }>({});
  useEffect(() => { void getSetting("store-repository", DEFAULT_STORE).then(setRepo); if (navigator.storage?.estimate) void navigator.storage.estimate().then(setStorage); }, []);
  const saveRepo = async () => { await setSetting("store-repository", repo); notify("App Store updated", `The store will now read ${repo.owner}/${repo.repo}.`, "store"); };
  const resetDesktop = async () => { await Promise.all([setSetting("theme", "system"), setSetting("accent", "#6d5dfc"), setSetting("store-repository", DEFAULT_STORE)]); setTheme("system"); setAccent("#6d5dfc"); setRepo(DEFAULT_STORE); notify("Settings restored", "Your files and installed apps were left untouched.", "settings"); };
  const usedMB = ((storage.usage || 0) / 1024 / 1024).toFixed(1); const quotaMB = ((storage.quota || 0) / 1024 / 1024).toFixed(0);
  return <div className="settings-app"><aside className="settings-nav"><span className="settings-avatar">WM</span><div><strong>Withermask</strong><small>Local profile</small></div><nav><button className="active"><Palette size={17} />Appearance</button><button><Github size={17} />App Store</button><button><Database size={17} />Storage</button></nav></aside><main className="settings-main"><header><span className="eyebrow">System</span><h1>Settings</h1><p>Make this space feel like yours.</p></header>
    <section className="setting-section"><div className="setting-title"><span><SunMoon size={19} /></span><div><h2>Appearance</h2><p>Choose how WAOS looks on this device.</p></div></div><div className="segmented-control">{(["light", "dark", "system"] as ThemeMode[]).map((mode) => <button key={mode} className={theme === mode ? "active" : ""} onClick={() => setTheme(mode)}>{mode[0].toUpperCase() + mode.slice(1)}</button>)}</div><div className="accent-row"><span>Accent color</span><div>{ACCENTS.map((color) => <button key={color} className={accent === color ? "selected" : ""} style={{ background: color }} onClick={() => setAccent(color)} aria-label={`Use ${color} accent`} />)}</div></div></section>
    <section className="setting-section"><div className="setting-title"><span><Github size={19} /></span><div><h2>GitHub app store</h2><p>WAOS reads a public store index directly from GitHub.</p></div></div><div className="repo-grid"><label>Owner<input value={repo.owner} onChange={(event) => setRepo({ ...repo, owner: event.target.value })} /></label><label>Repository<input value={repo.repo} onChange={(event) => setRepo({ ...repo, repo: event.target.value })} /></label><label>Branch<input value={repo.branch} onChange={(event) => setRepo({ ...repo, branch: event.target.value })} /></label><button className="primary-button" onClick={() => void saveRepo()}><Save size={16} />Save source</button></div></section>
    <section className="setting-section storage-setting"><div className="setting-title"><span><HardDrive size={19} /></span><div><h2>On-device storage</h2><p>Files, settings, and .wa apps stay in this browser.</p></div></div><div className="storage-meter"><div><i style={{ width: storage.quota ? `${Math.max(2, ((storage.usage || 0) / storage.quota) * 100)}%` : "3%" }} /></div><span>{usedMB} MB used {storage.quota ? `of about ${quotaMB} MB available` : ""}</span></div></section>
    <section className="setting-section reset-setting"><div className="setting-title"><span><MonitorCog size={19} /></span><div><h2>Restore defaults</h2><p>Reset appearance and store settings without touching personal data.</p></div></div><button className="soft-button" onClick={() => void resetDesktop()}><RotateCcw size={16} />Restore</button></section>
  </main></div>;
}
