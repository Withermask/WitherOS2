import {
  AppWindow, Bell, Calculator, CheckCircle2, ChevronLeft, Clock3, Download, ExternalLink,
  File, Folder, Globe2, Grid2X2, HardDrive, Image, Info, Maximize2, Menu, Minimize2,
  Moon, NotebookPen, Package, Plus, Search, Settings2, Sparkles, Store, Sun, Trash2,
  Upload, Wifi, X, type LucideProps,
} from "lucide-react";

const icons: Record<string, React.ComponentType<LucideProps>> = {
  apps: Grid2X2, bell: Bell, calculator: Calculator, "check-circle": CheckCircle2, chevron: ChevronLeft,
  clock: Clock3, download: Download, external: ExternalLink, file: File, folder: Folder, globe: Globe2,
  grid: Grid2X2, drive: HardDrive, image: Image, info: Info, maximize: Maximize2, menu: Menu,
  minimize: Minimize2, moon: Moon, notebook: NotebookPen, package: Package, plus: Plus, search: Search,
  settings: Settings2, sparkles: Sparkles, store: Store, sun: Sun, trash: Trash2, upload: Upload,
  wifi: Wifi, window: AppWindow, x: X,
};

export function IconGlyph({ name, ...props }: LucideProps & { name: string }) {
  const Icon = icons[name] ?? AppWindow;
  return <Icon aria-hidden="true" {...props} />;
}
