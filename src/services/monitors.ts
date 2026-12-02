import type Gdk from "gi://Gdk?version=4.0";


/**
 * NOTE: in gdk-wayland a monitor's connector/model are NOT set when the
 * monitor object first appears: they arrive asynchronously via xdg_output
 * after monitor hot-plug. Never latch the result of monitorName() at
 * construction time; evaluate it at use time, or subscribe to renames
 * with onMonitorRenamed().
 */
export function monitorName(monitor: Gdk.Monitor): string {
  return monitor.connector ?? monitor.model ?? "default";
}

export function onMonitorRenamed(
  monitor: Gdk.Monitor,
  callback: () => void,
): () => void {
  const ids = [
    monitor.connect("notify::connector", callback),
    monitor.connect("notify::model", callback),
  ];
  return () => ids.forEach((id) => monitor.disconnect(id));
}
