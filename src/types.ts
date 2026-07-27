export type ThemeMode = "light" | "dark" | "system";
export type BuiltinAppId = "welcome" | "files" | "notes" | "browser" | "store" | "settings" | "calculator";

export interface AppDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  type: "builtin" | "wa";
}

export interface WindowState {
  id: string;
  appId: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
}

export interface WAFileRecord {
  id: string;
  path: string;
  parent: string;
  name: string;
  kind: "file" | "folder";
  mime?: string;
  content?: string;
  createdAt: number;
  modifiedAt: number;
}

export interface WAManifest {
  formatVersion: 1;
  id: string;
  name: string;
  version: string;
  description: string;
  icon: string;
  color?: string;
  author?: string;
  permissions?: Array<"notifications" | "storage" | "external-links">;
  window?: { width?: number; height?: number; resizable?: boolean };
}

export interface InstalledWAApp {
  id: string;
  manifest: WAManifest;
  source: string;
  installedAt: number;
}

export interface StoreListing {
  id: string;
  name: string;
  description: string;
  version: string;
  icon: string;
  color?: string;
  author: string;
  packageUrl: string;
  featured?: boolean;
  permissions?: string[];
}

export interface StoreIndex {
  formatVersion: 1;
  name: string;
  updatedAt?: string;
  apps: StoreListing[];
}

export interface Notice {
  id: string;
  title: string;
  message: string;
  time: number;
  icon?: string;
}

export interface OSContextValue {
  notify: (title: string, message: string, icon?: string) => void;
  launchApp: (appId: string) => void;
  closeWindow: (windowId: string) => void;
  refreshInstalledApps: () => Promise<void>;
  installPrompt: () => Promise<void>;
  canInstall: boolean;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  accent: string;
  setAccent: (accent: string) => void;
}
