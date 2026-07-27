import { useMemo, useState } from "react";
import type { AppDefinition } from "../types";
import { IconGlyph } from "./IconGlyph";

export function Launcher({ apps, onLaunch, onClose }: { apps: AppDefinition[]; onLaunch: (id: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => apps.filter((app) => `${app.name} ${app.description}`.toLowerCase().includes(query.toLowerCase())), [apps, query]);
  return (
    <div className="launcher-scrim" onPointerDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="launcher-panel" role="dialog" aria-label="App launcher" data-testid="app-launcher">
        <label className="launcher-search"><IconGlyph name="search" size={19} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search apps" aria-label="Search apps" /></label>
        <div className="launcher-heading"><span>All apps</span><small>{filtered.length} ready</small></div>
        <div className="app-grid">
          {filtered.map((app) => (
            <button key={app.id} className="app-tile" onClick={() => { onLaunch(app.id); onClose(); }} data-testid={`launcher-${app.id}`}>
              <span className="app-icon" style={{ "--app-color": app.color } as React.CSSProperties}><IconGlyph name={app.icon} size={29} /></span>
              <span>{app.name}</span><small>{app.description}</small>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
