import type { InstalledWAApp, WAFileRecord } from "../types";

const DB_NAME = "waos-local";
const DB_VERSION = 1;
let openPromise: Promise<IDBDatabase> | undefined;

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

export function openWAOSDatabase(): Promise<IDBDatabase> {
  if (openPromise) return openPromise;
  openPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("files")) db.createObjectStore("files", { keyPath: "id" });
      if (!db.objectStoreNames.contains("settings")) db.createObjectStore("settings", { keyPath: "key" });
      if (!db.objectStoreNames.contains("apps")) db.createObjectStore("apps", { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open WAOS storage"));
  });
  return openPromise;
}

async function store(name: "files" | "settings" | "apps", mode: IDBTransactionMode = "readonly") {
  const db = await openWAOSDatabase();
  return db.transaction(name, mode).objectStore(name);
}

export async function seedFilesystem(): Promise<void> {
  const filesStore = await store("files", "readwrite");
  const count = await requestToPromise(filesStore.count());
  if (count) return;
  const now = Date.now();
  const seeds: WAFileRecord[] = [
    { id: "/Desktop", path: "/Desktop", parent: "/", name: "Desktop", kind: "folder", createdAt: now, modifiedAt: now },
    { id: "/Documents", path: "/Documents", parent: "/", name: "Documents", kind: "folder", createdAt: now, modifiedAt: now },
    { id: "/Downloads", path: "/Downloads", parent: "/", name: "Downloads", kind: "folder", createdAt: now, modifiedAt: now },
    { id: "/Pictures", path: "/Pictures", parent: "/", name: "Pictures", kind: "folder", createdAt: now, modifiedAt: now },
    { id: "/Documents/Welcome.txt", path: "/Documents/Welcome.txt", parent: "/Documents", name: "Welcome.txt", kind: "file", mime: "text/plain", content: "Welcome to WAOS!\n\nYour files live privately in this browser using IndexedDB. Export anything important to your device as a backup.", createdAt: now, modifiedAt: now },
    { id: "/Desktop/App Store.txt", path: "/Desktop/App Store.txt", parent: "/Desktop", name: "App Store.txt", kind: "file", mime: "text/plain", content: "Open the App Store from the dock to install bundled or GitHub-hosted .wa apps.", createdAt: now, modifiedAt: now },
  ];
  seeds.forEach((file) => filesStore.put(file));
}

export async function listFiles(parent: string): Promise<WAFileRecord[]> {
  const result = await requestToPromise((await store("files")).getAll()) as WAFileRecord[];
  return result.filter((file) => file.parent === parent).sort((a, b) => a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === "folder" ? -1 : 1);
}

export async function getFile(path: string): Promise<WAFileRecord | undefined> {
  return requestToPromise((await store("files")).get(path));
}

export async function saveFile(file: WAFileRecord): Promise<void> {
  await requestToPromise((await store("files", "readwrite")).put(file));
}

export async function removeFile(path: string): Promise<void> {
  await requestToPromise((await store("files", "readwrite")).delete(path));
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const result = await requestToPromise((await store("settings")).get(key));
  return result?.value ?? fallback;
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  await requestToPromise((await store("settings", "readwrite")).put({ key, value }));
}

export async function getInstalledApps(): Promise<InstalledWAApp[]> {
  return requestToPromise((await store("apps")).getAll());
}

export async function getInstalledApp(id: string): Promise<InstalledWAApp | undefined> {
  return requestToPromise((await store("apps")).get(id));
}

export async function saveInstalledApp(app: InstalledWAApp): Promise<void> {
  await requestToPromise((await store("apps", "readwrite")).put(app));
}

export async function removeInstalledApp(id: string): Promise<void> {
  await requestToPromise((await store("apps", "readwrite")).delete(id));
}
