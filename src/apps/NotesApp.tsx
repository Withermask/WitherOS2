import { useEffect, useState } from "react";
import { Check, Feather } from "lucide-react";
import { getSetting, setSetting } from "../lib/db";

export function NotesApp() {
  const [note, setNote] = useState(""); const [saved, setSaved] = useState(true);
  useEffect(() => { void getSetting("quick-note", "A quiet place for your next idea…").then(setNote); }, []);
  useEffect(() => { setSaved(false); const timer = globalThis.setTimeout(() => { void setSetting("quick-note", note).then(() => setSaved(true)); }, 500); return () => globalThis.clearTimeout(timer); }, [note]);
  return <div className="notes-app"><aside><span className="notes-orb"><Feather size={22} /></span><span className="eyebrow">Quick note</span><h2>{new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}</h2><p>Saved automatically to this device.</p><div className={`save-state ${saved ? "saved" : ""}`}><Check size={15} />{saved ? "Saved" : "Saving…"}</div></aside><textarea value={note} onChange={(event) => setNote(event.target.value)} aria-label="Quick note" spellCheck placeholder="Start typing…" /></div>;
}
