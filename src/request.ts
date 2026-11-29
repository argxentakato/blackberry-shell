import app from "ags/gtk4/app";
import { focusedMonitorName } from "./services/hyprland";
import { closePanels, openPanel, togglePanel } from "./state/panels";
import type { PanelName } from "./state/panels";

const usage = [
  "blackberry-shell toggle <launcher|control-center> [monitor]",
  "blackberry-shell open <launcher|control-center> [monitor]",
  "blackberry-shell close [monitor]",
  "blackberry-shell quit",
].join("\n");

function parsePanel(value: string | undefined): PanelName | null {
  return value === "launcher" || value === "control-center" ? value : null;
}

function monitorName(requested: string | undefined): string | null {
  return requested ?? focusedMonitorName();
}

export function handleRequest(argv: string[], response: (message: string) => void): void {
  const [command, argument, monitor] = argv;

  switch (command) {
    case "toggle": {
      const panel = parsePanel(argument);
      const targetMonitor = monitorName(monitor);
      if (!panel) return response(`Unknown panel. Expected launcher or control-center.\n${usage}`);
      if (!targetMonitor) return response("No focused Hyprland monitor is available");
      togglePanel(panel, targetMonitor);
      return response(`${panel} toggled on ${targetMonitor}`);
    }
    case "open": {
      const panel = parsePanel(argument);
      const targetMonitor = monitorName(monitor);
      if (!panel) return response(`Unknown panel. Expected launcher or control-center.\n${usage}`);
      if (!targetMonitor) return response("No focused Hyprland monitor is available");
      openPanel(panel, targetMonitor);
      return response(`${panel} opened on ${targetMonitor}`);
    }
    case "close":
      closePanels(monitor);
      return response("Panel closed");
    case "ping":
      return response("pong");
    case "quit":
      response("Blackberry Shell stopped");
      app.quit();
      return;
    case "help":
      return response(usage);
    default:
      return response(`Unknown command: ${command}\n${usage}`);
  }
}
