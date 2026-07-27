import type { AppDefinition, WindowState } from "../types";
import { IconGlyph } from "./IconGlyph";

interface Props {
  apps: AppDefinition[];
  windows: WindowState[];
  onLaunch: (appId: string) => void;
  onToggleLauncher: () => void;
}

export function Dock({ apps, windows, onLaunch, onToggleLauncher }: Props) {
  const pinned = ["files", "browser", "store", "notes", "settings"];
  const dockApps = pinned.map((id) => apps.find((app) => app.id === id)).filter(Boolean) as AppDefinition[];
  const runningCustom = apps.filter((app) => app.type === "wa" && windows.some((item) => item.appId === app.id));
  return (
    <nav className="dock" aria-label="App dock">
      <button className="dock-button launcher-button" onClick={onToggleLauncher} aria-label="Open app launcher" data-testid="dock-launcher">
        <span className="dock-icon launcher-icon"><IconGlyph name="apps" size={25} /></span>
        <span className="dock-tooltip">Apps</span>
      </button>
      <span className="dock-divider" />
      {[...dockApps, ...runningCustom].map((app) => (
        <button key={app.id} className="dock-button" onClick={() => onLaunch(app.id)} aria-label={`Open ${app.name}`} data-testid={`dock-${app.id}`}>
          <span className="dock-icon" style={{ "--app-color": app.color } as React.CSSProperties}><IconGlyph name={app.icon} size={25} /></span>
          {windows.some((item) => item.appId === app.id) && <span className="running-dot" />}
          <span className="dock-tooltip">{app.name}</span>
        </button>
      ))}
    </nav>
  );
}
