import Hyprland from "gi://AstalHyprland";

export const hyprland = Hyprland.get_default();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function usesLuaDispatchers(): boolean {
  const parsed: unknown = JSON.parse(hyprland.message("j/status"));
  return isRecord(parsed) && parsed["configProvider"] === "lua";
}

function workspaceSelector(workspace: Hyprland.Workspace): string {
  if (workspace.name.startsWith("special:")) return workspace.address;
  if (workspace.id > 0) return String(workspace.id);
  return `name:${workspace.address}`;
}

function quoteLua(value: string): string {
  const escaped = value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r");
  return `"${escaped}"`;
}

export function focusWorkspace(workspace: Hyprland.Workspace): void {
  const selector = workspaceSelector(workspace);
  if (usesLuaDispatchers()) {
    hyprland.message(`dispatch hl.dsp.focus({workspace=${quoteLua(selector)}})`);
    return;
  }
  hyprland.message(`dispatch workspace ${selector}`);
}

export function focusedMonitorName(): string | null {
  return hyprland.focusedMonitor?.name ?? null;
}
