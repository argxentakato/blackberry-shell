import type Gdk from "gi://Gdk?version=4.0";

export function monitorName(monitor: Gdk.Monitor): string {
  return monitor.connector ?? monitor.model ?? "default";
}
