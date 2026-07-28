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
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; x: number; y: number; nextX: number; nextY: number; frameRequest?: number } | null>(null);

  useEffect(() => {
    return () => {
      const frameRequest = dragRef.current?.frameRequest;
      if (frameRequest) globalThis.cancelAnimationFrame(frameRequest);
    };
  }, []);

  const startDrag = (event: ReactPointerEvent) => {
    if (item.maximized || event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x: item.x, y: item.y, nextX: item.x, nextY: item.y };
    frameRef.current?.classList.add("is-dragging");
  };

  const moveDrag = (event: ReactPointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const maxX = Math.max(8, globalThis.innerWidth - 260);
    const maxY = Math.max(48, globalThis.innerHeight - 160);
    drag.nextX = Math.min(maxX, Math.max(8, drag.x + event.clientX - drag.startX));
    drag.nextY = Math.min(maxY, Math.max(42, drag.y + event.clientY - drag.startY));
    if (drag.frameRequest) return;
    drag.frameRequest = globalThis.requestAnimationFrame(() => {
      const current = dragRef.current;
      const frame = frameRef.current;
      if (!current || !frame) return;
      current.frameRequest = undefined;
      frame.style.transform = `translate3d(${current.nextX - current.x}px, ${current.nextY - current.y}px, 0)`;
    });
  };

  const finishDrag = (event: ReactPointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.frameRequest) globalThis.cancelAnimationFrame(drag.frameRequest);
    const frame = frameRef.current;
    if (frame) {
      frame.style.left = `${drag.nextX}px`;
      frame.style.top = `${drag.nextY}px`;
      frame.style.transform = "";
      frame.classList.remove("is-dragging");
    }
    onMove(drag.nextX, drag.nextY);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  if (item.minimized) return null;
  const style = item.maximized ? { zIndex: item.z } : { left: item.x, top: item.y, width: item.width, height: item.height, zIndex: item.z };
  return (
    <article ref={frameRef} className={`os-window ${item.maximized ? "is-maximized" : ""}`} style={style} onPointerDown={onFocus} data-testid={`window-${item.appId}`}>
      <header className="window-titlebar" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag} onDoubleClick={onMaximize}>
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
