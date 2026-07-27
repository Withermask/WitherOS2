import { useEffect, useState } from "react";
import { IconGlyph } from "./IconGlyph";

export function SystemBar({ onLauncher, onNotifications, noticeCount, online, onSettings }: { onLauncher: () => void; onNotifications: () => void; noticeCount: number; online: boolean; onSettings: () => void }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const timer = globalThis.setInterval(() => setNow(new Date()), 1000); return () => globalThis.clearInterval(timer); }, []);
  return (
    <header className="system-bar">
      <button className="system-brand" onClick={onLauncher} aria-label="Open WAOS apps"><span className="mini-logo">W</span><strong>WAOS</strong></button>
      <button className="system-time" aria-label="Current date and time"><span>{now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}</span><strong>{now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</strong></button>
      <div className="system-status">
        <span className={`status-pill ${online ? "" : "offline"}`} title={online ? "Online" : "Offline"}><IconGlyph name="wifi" size={16} /><span className="status-text">{online ? "Online" : "Offline"}</span></span>
        <button className="status-button" onClick={onNotifications} aria-label={`Notifications, ${noticeCount} unread`}><IconGlyph name="bell" size={17} />{noticeCount > 0 && <span className="notice-count">{noticeCount}</span>}</button>
        <button className="avatar" onClick={onSettings} aria-label="Open settings">WM</button>
      </div>
    </header>
  );
}
