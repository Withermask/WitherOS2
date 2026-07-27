import { useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Globe2, Home, LockKeyhole, RotateCw } from "lucide-react";

function toUrl(value: string) {
  const clean = value.trim();
  if (!clean) return "https://example.com";
  if (/^https?:\/\//i.test(clean)) return clean;
  if (clean.includes(".") && !clean.includes(" ")) return `https://${clean}`;
  return `https://duckduckgo.com/?q=${encodeURIComponent(clean)}`;
}

export function BrowserApp() {
  const [input, setInput] = useState("https://example.com");
  const [current, setCurrent] = useState("https://example.com");
  const [history, setHistory] = useState(["https://example.com"]);
  const [index, setIndex] = useState(0);
  const [frameKey, setFrameKey] = useState(0);
  const navigate = (value: string) => { const url = toUrl(value); const next = [...history.slice(0, index + 1), url]; setHistory(next); setIndex(next.length - 1); setCurrent(url); setInput(url); };
  const go = (nextIndex: number) => { if (nextIndex < 0 || nextIndex >= history.length) return; setIndex(nextIndex); setCurrent(history[nextIndex]); setInput(history[nextIndex]); };
  const openExternal = () => globalThis.open(current, "_blank", "noopener,noreferrer");
  return <div className="browser-app"><header className="browser-toolbar"><div className="browser-nav"><button aria-label="Back" disabled={index === 0} onClick={() => go(index - 1)}><ChevronLeft size={18} /></button><button aria-label="Forward" disabled={index === history.length - 1} onClick={() => go(index + 1)}><ChevronRight size={18} /></button><button aria-label="Reload" onClick={() => setFrameKey((value) => value + 1)}><RotateCw size={16} /></button><button aria-label="Home" onClick={() => navigate("https://example.com")}><Home size={17} /></button></div><form className="address-bar" onSubmit={(event) => { event.preventDefault(); navigate(input); }}><LockKeyhole size={14} /><input value={input} onChange={(event) => setInput(event.target.value)} aria-label="Web address" /><button type="submit">Go</button></form><button className="browser-external" onClick={openExternal} title="Open in device browser"><ExternalLink size={17} /></button></header><div className="browser-notice"><Globe2 size={16} /><span>WAOS can display sites that permit embedding. If a page stays blank or refuses to connect, open it in your device browser.</span><button onClick={openExternal}>Open externally</button></div><iframe key={`${current}-${frameKey}`} className="browser-frame" src={current} title="WAOS browser page" sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" /></div>;
}
