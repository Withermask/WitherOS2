import { useEffect, useRef, useState } from "react";
import type { WAFileRecord } from "../types";
import { getFile, listFiles, removeFile, saveFile } from "../lib/db";
import { IconGlyph } from "../components/IconGlyph";
import { useOS } from "../os-context";

const ROOTS = ["Desktop", "Documents", "Downloads", "Pictures"];

export function FilesApp() {
  const { notify } = useOS();
  const [path, setPath] = useState("/Documents");
  const [items, setItems] = useState<WAFileRecord[]>([]);
  const [selected, setSelected] = useState<WAFileRecord>();
  const [draft, setDraft] = useState("");
  const [creating, setCreating] = useState<"file" | "folder" | null>(null);
  const [newName, setNewName] = useState("");
  const importRef = useRef<HTMLInputElement>(null);

  const refresh = async () => setItems(await listFiles(path));
  useEffect(() => { void refresh(); setSelected(undefined); }, [path]);
  useEffect(() => { if (selected?.kind === "file") setDraft(selected.content || ""); }, [selected]);

  const makeItem = async () => {
    const cleanName = newName.trim().replace(/[\\/]/g, "-");
    if (!cleanName) return;
    const finalName = creating === "file" && !cleanName.includes(".") ? `${cleanName}.txt` : cleanName;
    const itemPath = `${path}/${finalName}`.replace(/\/+/g, "/");
    const now = Date.now();
    await saveFile({ id: itemPath, path: itemPath, parent: path, name: finalName, kind: creating!, mime: creating === "file" ? "text/plain" : undefined, content: creating === "file" ? "" : undefined, createdAt: now, modifiedAt: now });
    setCreating(null); setNewName(""); await refresh();
  };
  const saveDraft = async () => {
    if (!selected) return;
    const updated = { ...selected, content: draft, modifiedAt: Date.now() };
    await saveFile(updated); setSelected(updated); await refresh(); notify("File saved", `${selected.name} is up to date.`, "file");
  };
  const onImport = async (file?: File) => {
    if (!file) return;
    const content = await file.text(); const itemPath = `${path}/${file.name}`.replace(/\/+/g, "/"); const now = Date.now();
    await saveFile({ id: itemPath, path: itemPath, parent: path, name: file.name, kind: "file", mime: file.type || "text/plain", content, createdAt: now, modifiedAt: now });
    await refresh(); notify("File imported", `${file.name} is now in ${path}.`, "upload");
  };
  const exportSelected = () => {
    if (!selected || selected.kind !== "file") return;
    const url = URL.createObjectURL(new Blob([selected.content || ""], { type: selected.mime || "text/plain" }));
    const link = document.createElement("a"); link.href = url; link.download = selected.name; link.click(); URL.revokeObjectURL(url);
  };
  const deleteSelected = async () => {
    if (!selected) return; await removeFile(selected.path); setSelected(undefined); await refresh();
  };

  return (
    <div className="files-layout">
      <aside className="files-sidebar"><div className="files-brand"><span className="sidebar-icon"><IconGlyph name="drive" size={18} /></span><div><strong>On this device</strong><small>Private storage</small></div></div><nav>{ROOTS.map((root) => <button key={root} className={path === `/${root}` ? "active" : ""} onClick={() => setPath(`/${root}`)}><IconGlyph name={root === "Pictures" ? "image" : "folder"} size={17} />{root}</button>)}</nav><div className="storage-card"><span>Local storage</span><div><i style={{ width: "18%" }} /></div><small>Browser-managed</small></div></aside>
      <main className="files-main">
        <header className="app-toolbar"><div><span className="eyebrow">Location</span><h2>{path}</h2></div><div className="toolbar-actions"><input ref={importRef} type="file" hidden onChange={(event) => void onImport(event.target.files?.[0])} /><button className="icon-button" onClick={() => importRef.current?.click()} aria-label="Import file"><IconGlyph name="upload" size={17} /></button><button className="soft-button" onClick={() => setCreating("folder")}><IconGlyph name="folder" size={16} />New folder</button><button className="primary-button" onClick={() => setCreating("file")}><IconGlyph name="plus" size={16} />New file</button></div></header>
        {creating && <div className="inline-create"><IconGlyph name={creating === "file" ? "file" : "folder"} size={18} /><input autoFocus placeholder={`Name your ${creating}`} value={newName} onChange={(event) => setNewName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void makeItem(); if (event.key === "Escape") setCreating(null); }} /><button className="primary-button" onClick={() => void makeItem()}>Create</button><button className="text-button" onClick={() => setCreating(null)}>Cancel</button></div>}
        <div className="files-workspace">
          <section className="file-grid" aria-label="Folder contents">{items.length === 0 ? <div className="empty-state"><span className="empty-icon"><IconGlyph name="folder" size={25} /></span><h3>This folder is roomy</h3><p>Create or import a file to get started.</p></div> : items.map((item) => <button key={item.id} className={`file-card ${selected?.id === item.id ? "selected" : ""}`} onClick={() => item.kind === "folder" ? setPath(item.path) : setSelected(item)}><span className={`file-icon ${item.kind}`}><IconGlyph name={item.kind === "folder" ? "folder" : "file"} size={25} /></span><span><strong>{item.name}</strong><small>{item.kind === "folder" ? "Folder" : `${Math.max(1, Math.ceil((item.content?.length || 0) / 1024))} KB`}</small></span></button>)}</section>
          {selected?.kind === "file" && <aside className="file-inspector"><header><div><span className="eyebrow">Editing</span><h3>{selected.name}</h3></div><button className="icon-button" onClick={() => setSelected(undefined)} aria-label="Close editor"><IconGlyph name="x" size={16} /></button></header><textarea value={draft} onChange={(event) => setDraft(event.target.value)} aria-label={`Contents of ${selected.name}`} /><footer><button className="danger-button" onClick={() => void deleteSelected()}><IconGlyph name="trash" size={15} />Delete</button><div><button className="soft-button" onClick={exportSelected}><IconGlyph name="download" size={15} />Export</button><button className="primary-button" onClick={() => void saveDraft()}>Save</button></div></footer></aside>}
        </div>
      </main>
    </div>
  );
}
