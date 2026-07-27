import { createContext, useContext } from "react";
import type { OSContextValue } from "./types";

export const OSContext = createContext<OSContextValue | null>(null);
export function useOS() {
  const value = useContext(OSContext);
  if (!value) throw new Error("OSContext is unavailable");
  return value;
}
