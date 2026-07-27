import type { AppDefinition, StoreIndex } from "./types";

export const APP_VERSION = __WAOS_VERSION__;
export const DEFAULT_STORE = {
  owner: "withermask",
  repo: "wa-apps",
  branch: "main",
};

export const BUILTIN_APPS: AppDefinition[] = [
  { id: "welcome", name: "Welcome", description: "A quick tour of WAOS", icon: "sparkles", color: "#7c67ff", type: "builtin" },
  { id: "files", name: "Files", description: "Your private on-device files", icon: "folder", color: "#3d8bfd", type: "builtin" },
  { id: "notes", name: "Notes", description: "A calm place for ideas", icon: "notebook", color: "#ffb23f", type: "builtin" },
  { id: "browser", name: "Browser", description: "Browse embeddable websites", icon: "globe", color: "#2bbf8a", type: "builtin" },
  { id: "store", name: "App Store", description: "Install apps from GitHub", icon: "store", color: "#f05b78", type: "builtin" },
  { id: "settings", name: "Settings", description: "Make WAOS feel like yours", icon: "settings", color: "#7e8799", type: "builtin" },
  { id: "calculator", name: "Calculator", description: "A friendly little calculator", icon: "calculator", color: "#e9692c", type: "builtin" },
];

export const FALLBACK_STORE: StoreIndex = {
  formatVersion: 1,
  name: "WAOS Starter Store",
  apps: [
    {
      id: "net.withermask.bubble-clock",
      name: "Bubble Clock",
      description: "A playful clock with a soft, animated face.",
      version: "1.0.0",
      icon: "clock",
      color: "#6d5dfc",
      author: "Withermask",
      packageUrl: "/apps/bubble-clock.wa",
      featured: true,
      permissions: ["storage"],
    },
    {
      id: "net.withermask.focus-board",
      name: "Focus Board",
      description: "Keep three priorities in sight without the clutter.",
      version: "1.0.0",
      icon: "check-circle",
      color: "#1fa97a",
      author: "Withermask",
      packageUrl: "/apps/focus-board.wa",
      featured: true,
      permissions: ["storage", "notifications"],
    },
  ],
};
