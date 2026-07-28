import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { CloudSun, Download, RefreshCw, Sparkles } from "lucide-react";
import { BrowserApp } from "./apps/BrowserApp";
import { CalculatorApp } from "./apps/CalculatorApp";
import { FilesApp } from "./apps/FilesApp";
import { NotesApp } from "./apps/NotesApp";
import { RuntimeApp } from "./apps/RuntimeApp";
import { SettingsApp } from "./apps/SettingsApp";
import { StoreApp } from "./apps/StoreApp";
import { WelcomeApp } from "./apps/WelcomeApp";
import { Dock } from "./components/Dock";
import { IconGlyph } from "./components/IconGlyph";
import { Launcher } from "./components/Launcher";
import { NotificationCenter } from "./components/NotificationCenter";
import { SystemBar } from "./components/SystemBar";
import { WindowFrame } from "./components/WindowFrame";
import { APP_VERSION, BUILTIN_APPS } from "./config";
import { getInstalledApps, getSetting, seedFilesystem, setSetting } from "./lib/db";
import { OSContext } from "./os-context";
import type { AppDefinition, InstalledWAApp, Notice, OSContextValue, ThemeMode, WindowState } from "./types";

interface DeferredInstallPrompt extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }

function getEffectiveTheme(theme: ThemeMode) {
  if (theme !== "system") return theme;
  return globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const WindowContent = memo(function WindowContent({ appId, installedApp }: { appId: string; installedApp?: InstalledWAApp }) {
  if (appId === "welcome") return <WelcomeApp />;
  if (appId === "files") return <FilesApp />;
  if (appId === "notes") return <NotesApp />;
  if (appId === "browser") return <BrowserApp />;
  if (appId === "store") return <StoreApp />;
  if (appId === "settings") return <SettingsApp />;
  if (appId === "calculator") return <CalculatorApp />;
  return installedApp ? <RuntimeApp app={installedApp} /> : <div className="empty-state"><h3>App unavailable</h3><p>Try reinstalling it from the App Store.</p></div>;
});

export default function App() {
  const [installedApps, setInstalledApps] = useState<InstalledWAApp[]>([]);
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [toast, setToast] = useState<Notice>();
  const [online, setOnline] = useState(globalThis.navigator?.onLine ?? true);
  const [theme, setThemeState] = useState<ThemeMode>("system");
  const [accent, setAccentState] = useState("#6d5dfc");
  const [installEvent, setInstallEvent] = useState<DeferredInstallPrompt>();
  const [updateAvailable, setUpdateAvailable] = useState(false);

  const refreshInstalledApps = useCallback(async () => setInstalledApps(await getInstalledApps()), []);
  const notify = useCallback((title: string, message: string, icon = "info") => {
    const notice = { id: crypto.randomUUID(), title, message, icon, time: Date.now() };
    setNotices((items) => [notice, ...items].slice(0, 20)); setToast(notice);
    globalThis.setTimeout(() => setToast((current) => current?.id === notice.id ? undefined : current), 4200);
  }, []);

  useEffect(() => {
    void (async () => {
      await seedFilesystem();
      await refreshInstalledApps();
      const [savedTheme, savedAccent] = await Promise.all([getSetting<ThemeMode>("theme", "system"), getSetting("accent", "#6d5dfc")]);
      setThemeState(savedTheme); setAccentState(savedAccent);
    })();
    const onOnline = () => setOnline(true); const onOffline = () => setOnline(false);
    const onInstall = (event: Event) => { event.preventDefault(); setInstallEvent(event as DeferredInstallPrompt); };
    globalThis.addEventListener("online", onOnline); globalThis.addEventListener("offline", onOffline); globalThis.addEventListener("beforeinstallprompt", onInstall);
    return () => { globalThis.removeEventListener("online", onOnline); globalThis.removeEventListener("offline", onOffline); globalThis.removeEventListener("beforeinstallprompt", onInstall); };
  }, [refreshInstalledApps]);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || import.meta.env.DEV) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const checkVersion = async () => { try { const response = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" }); const data = await response.json(); if (data.version && data.version !== APP_VERSION) setUpdateAvailable(true); } catch { /* offline */ } };
    void navigator.serviceWorker.register("/sw.js").then((registration) => registration.update());
    void checkVersion(); timer = globalThis.setInterval(checkVersion, 15 * 60 * 1000);
    return () => { if (timer) globalThis.clearInterval(timer); };
  }, []);

  const appDefinitions = useMemo<AppDefinition[]>(() => [
    ...BUILTIN_APPS,
    ...installedApps.map((app) => ({ id: app.id, name: app.manifest.name, description: app.manifest.description, icon: app.manifest.icon, color: app.manifest.color || "#6d5dfc", type: "wa" as const })),
  ], [installedApps]);

  const focusWindow = useCallback((id: string) => setWindows((items) => {
    const maxZ = Math.max(1, ...items.map((item) => item.z));
    const target = items.find((item) => item.id === id);
    if (!target || (!target.minimized && target.z === maxZ)) return items;
    return items.map((item) => item.id === id ? { ...item, z: maxZ + 1, minimized: false } : item);
  }), []);
  const launchApp = useCallback((appId: string) => {
    setWindows((items) => {
      const existing = items.find((item) => item.appId === appId);
      const maxZ = Math.max(1, ...items.map((item) => item.z));
      if (existing) return items.map((item) => item.id === existing.id ? { ...item, minimized: false, z: maxZ + 1 } : item);
      const app = appDefinitions.find((definition) => definition.id === appId); if (!app) return items;
      const installed = installedApps.find((item) => item.id === appId);
      const count = items.length; const width = Math.min(globalThis.innerWidth - 32, installed?.manifest.window?.width || (appId === "calculator" ? 390 : appId === "notes" ? 760 : 980));
      const height = Math.min(globalThis.innerHeight - 100, installed?.manifest.window?.height || (appId === "calculator" ? 610 : appId === "notes" ? 620 : 680));
      return [...items, { id: crypto.randomUUID(), appId, title: app.name, x: 42 + (count % 5) * 28, y: 74 + (count % 4) * 24, width, height, z: maxZ + 1, minimized: false, maximized: globalThis.innerWidth < 700 }];
    });
  }, [appDefinitions, installedApps]);

  useEffect(() => { if (appDefinitions.length && windows.length === 0) launchApp("welcome"); }, [appDefinitions.length]);

  const setTheme = (value: ThemeMode) => { setThemeState(value); void setSetting("theme", value); };
  const setAccent = (value: string) => { setAccentState(value); void setSetting("accent", value); };
  const installPrompt = async () => { if (!installEvent) { notify("Install from your browser", "Use your browser menu and choose Install app or Add to Home Screen.", "download"); return; } await installEvent.prompt(); const choice = await installEvent.userChoice; if (choice.outcome === "accepted") setInstallEvent(undefined); };

  const context = useMemo<OSContextValue>(() => ({ notify, launchApp, closeWindow: (windowId) => setWindows((items) => items.filter((item) => item.id !== windowId)), refreshInstalledApps, installPrompt, canInstall: Boolean(installEvent), theme, setTheme, accent, setAccent }), [notify, launchApp, refreshInstalledApps, installEvent, theme, accent]);
  const effectiveTheme = getEffectiveTheme(theme);

  return <OSContext.Provider value={context}><div className={`os-shell theme-${effectiveTheme}`} style={{ "--accent": accent } as React.CSSProperties} onPointerDown={(event) => { if ((event.target as HTMLElement).classList.contains("desktop")) { setLauncherOpen(false); setNotificationsOpen(false); } }}>
    <SystemBar onLauncher={() => setLauncherOpen((value) => !value)} onNotifications={() => setNotificationsOpen((value) => !value)} noticeCount={notices.length} online={online} onSettings={() => launchApp("settings")} />
    <main className="desktop" aria-label="WAOS desktop">
      <div className="wallpaper-blob blob-one" /><div className="wallpaper-blob blob-two" /><div className="wallpaper-grain" />
      <section className="desktop-greeting"><span className="eyebrow light">Hello there</span><h1>Your space is ready.</h1><div className="desktop-weather"><CloudSun size={18} /><span>Local time · {new Date().toLocaleDateString([], { month: "long", day: "numeric" })}</span></div></section>
      <div className="desktop-shortcuts">
        {["files", "store", "browser"].map((id) => { const app = appDefinitions.find((item) => item.id === id)!; return <button key={id} onDoubleClick={() => launchApp(id)} onClick={() => { if (matchMedia("(pointer: coarse)").matches) launchApp(id); }}><span className="desktop-icon" style={{ "--app-color": app.color } as React.CSSProperties}><IconGlyph name={app.icon} size={27} /></span><span>{app.name}</span></button>; })}
      </div>
      {windows.map((item) => <WindowFrame key={item.id} window={item} onFocus={() => focusWindow(item.id)} onMove={(x, y) => setWindows((list) => list.map((entry) => entry.id === item.id ? { ...entry, x, y } : entry))} onClose={() => setWindows((list) => list.filter((entry) => entry.id !== item.id))} onMinimize={() => setWindows((list) => list.map((entry) => entry.id === item.id ? { ...entry, minimized: true } : entry))} onMaximize={() => setWindows((list) => list.map((entry) => entry.id === item.id ? { ...entry, maximized: !entry.maximized } : entry))}><WindowContent appId={item.appId} installedApp={installedApps.find((app) => app.id === item.appId)} /></WindowFrame>)}
    </main>
    <Dock apps={appDefinitions} windows={windows} onLaunch={launchApp} onToggleLauncher={() => setLauncherOpen((value) => !value)} />
    {launcherOpen && <Launcher apps={appDefinitions} onLaunch={launchApp} onClose={() => setLauncherOpen(false)} />}
    {notificationsOpen && <NotificationCenter notices={notices} onClear={() => setNotices([])} onClose={() => setNotificationsOpen(false)} />}
    {toast && !notificationsOpen && <button className="toast" onClick={() => setNotificationsOpen(true)}><span className="toast-icon"><IconGlyph name={toast.icon || "info"} size={18} /></span><span><strong>{toast.title}</strong><small>{toast.message}</small></span></button>}
    {updateAvailable && <aside className="update-banner"><span><RefreshCw size={17} /><strong>A fresh WAOS is ready</strong><small>Your local files and apps will stay put.</small></span><button onClick={() => globalThis.location.reload()}>Update now</button></aside>}
    {!online && <div className="offline-chip"><Sparkles size={15} />Working offline</div>}
    <button className="install-fab" onClick={() => void installPrompt()} aria-label="Install WAOS"><Download size={17} /><span>Install</span></button>
  </div></OSContext.Provider>;
}

