import { createState } from "ags";

export const panelNames = ["launcher", "control-center"] as const;

export type PanelName = (typeof panelNames)[number];

type PanelLocation = {
  readonly panel: PanelName | null;
  readonly monitor: string | null;
};

const [location, setLocation] = createState<PanelLocation>({
  panel: null,
  monitor: null,
});

export const panelLocation = location;

export function isPanelOpen(panel: PanelName, monitor: string): boolean {
  const current = location();
  return current.panel === panel && current.monitor === monitor;
}

export function openPanel(panel: PanelName, monitor: string): void {
  setLocation({ panel, monitor });
}

export function closePanels(monitor?: string): void {
  const current = location();
  if (monitor === undefined || current.monitor === monitor) {
    setLocation({ panel: null, monitor: null });
  }
}

export function togglePanel(panel: PanelName, monitor: string): void {
  if (isPanelOpen(panel, monitor)) {
    closePanels(monitor);
    return;
  }
  openPanel(panel, monitor);
}
