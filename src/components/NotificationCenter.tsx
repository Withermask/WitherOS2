import type { Notice } from "../types";
import { IconGlyph } from "./IconGlyph";

export function NotificationCenter({ notices, onClear, onClose }: { notices: Notice[]; onClear: () => void; onClose: () => void }) {
  return (
    <div className="panel-scrim" onPointerDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <aside className="notification-center" aria-label="Notification center" data-testid="notification-center">
        <header><div><span className="eyebrow">Today</span><h2>Notifications</h2></div>{notices.length > 0 && <button className="text-button" onClick={onClear}>Clear all</button>}</header>
        <div className="notification-list">
          {notices.length === 0 ? <div className="empty-state"><span className="empty-icon"><IconGlyph name="bell" size={24} /></span><h3>All caught up</h3><p>New updates and app messages will appear here.</p></div> : notices.map((notice) => (
            <article key={notice.id} className="notice-card"><span className="notice-icon"><IconGlyph name={notice.icon || "info"} size={18} /></span><div><strong>{notice.title}</strong><p>{notice.message}</p><time>{new Date(notice.time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</time></div></article>
          ))}
        </div>
      </aside>
    </div>
  );
}
