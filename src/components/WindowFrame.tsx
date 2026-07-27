import { useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { WindowState } from "../types";
import { IconGlyph } from "./IconGlyph";

interface Props {
  window: WindowState;
  children: ReactNode;
  onFocus: () => void;
  onMove: (x: number, y: number) => void;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
}

export function WindowFrame({ window: item, children, onFocus, onMove, onClose, onMinimize, onMaximize }: Props) {
  const frameRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ startX: number; startY: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || item.maximized) return;
      const maxX = Math.max(8, globalThis.innerWidth - 260);
      const maxY = Math.max(48, globalThis.innerHeight - 160);
      onMove(Math.min(maxX, Math.max(8, drag.x + event.clientX - drag.startX)), Math.min(maxY, Math.max(42, drag.y + event.clientY - drag.startY)));
    };
    const up = () => { dragRef.current = null; };
    globalThis.addEventListener("pointermove", move);
    globalThis.addEventListener("pointerup", up);
    return () => { globalThis.removeEventListener("pointermove", move); globalThis.removeEventListener("pointerup", up); };
  }, [item.maximized, onMove]);

  const startDrag = (event: ReactPointerEvent) => {
    if ((event.target as HTMLElement).closest("button")) return;
    onFocus();
    dragRef.current = { startX: event.clientX, startY: event.clientY, x: item.x, y: item.y };
  };

  if (item.minimized) return null;
  const style = item.maximized ? { zIndex: item.z } : { left: item.x, top: item.y, width: item.width, height: item.height, zIndex: item.z };
  return (
    <article ref={frameRef} className={`os-window ${item.maximized ? "is-maximized" : ""}`} style={style} onPointerDown={onFocus} data-testid={`window-${item.appId}`}>
      <header className="window-titlebar" onPointerDown={startDrag} onDoubleClick={onMaximize}>
        <div className="window-controls" aria-label={`${item.title} window controls`}>
          <button className="window-dot close" onClick={onClose} aria-label={`Close ${item.title}`}><IconGlyph name="x" size={11} /></button>
          <button className="window-dot minimize" onClick={onMinimize} aria-label={`Minimize ${item.title}`}><IconGlyph name="minimize" size={11} /></button>
          <button className="window-dot maximize" onClick={onMaximize} aria-label={`${item.maximized ? "Restore" : "Maximize"} ${item.title}`}><IconGlyph name="maximize" size={10} /></button>
        </div>
        <div className="window-title"><span>{item.title}</span></div>
        <div className="window-spacer" />
      </header>
      <section className="window-body">{children}</section>
    </article>
  );
}
