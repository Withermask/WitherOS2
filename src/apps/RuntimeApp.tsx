import { useEffect, useMemo, useRef } from "react";
import type { InstalledWAApp } from "../types";
import { getSetting, setSetting } from "../lib/db";
import { buildWARuntimeDocument } from "../lib/wa";
import { useOS } from "../os-context";

export function RuntimeApp({ app }: { app: InstalledWAApp }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const { notify } = useOS();
  const document = useMemo(() => buildWARuntimeDocument(app), [app]);
  useEffect(() => {
    const handler = async (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      const data = event.data;
      if (data?.channel !== "waos" || data.appId !== app.id) return;
      if (data.type === "notify") {
        if (app.manifest.permissions?.includes("notifications")) notify(String(data.title || app.manifest.name), String(data.message || ""), app.manifest.icon);
        return;
      }
      if (data.type === "openExternal") {
        if (app.manifest.permissions?.includes("external-links") && /^https?:\/\//i.test(data.url)) globalThis.open(data.url, "_blank", "noopener,noreferrer");
        return;
      }
      if (data.type === "storage.get" || data.type === "storage.set") {
        let value: unknown; let error: string | undefined;
        try {
          if (!app.manifest.permissions?.includes("storage")) throw new Error("Storage permission was not granted.");
          const key = `wa:${app.id}:${String(data.key)}`;
          if (data.type === "storage.get") value = await getSetting(key, null);
          else { await setSetting(key, data.value); value = true; }
        } catch (cause) { error = cause instanceof Error ? cause.message : "Storage request failed"; }
        frameRef.current?.contentWindow?.postMessage({ channel: "waos-runtime", requestId: data.requestId, value, error }, "*");
      }
    };
    globalThis.addEventListener("message", handler);
    return () => globalThis.removeEventListener("message", handler);
  }, [app, notify]);
  return <iframe ref={frameRef} className="wa-runtime" sandbox="allow-scripts" srcDoc={document} title={`${app.manifest.name} sandbox`} />;
}
