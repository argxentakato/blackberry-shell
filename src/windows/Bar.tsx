import { onCleanup } from "ags";
import app from "ags/gtk4/app";
import { Astal, Gtk } from "ags/gtk4";
import type Gdk from "gi://Gdk";
import { monitorName, onMonitorRenamed } from "../services/monitors";
import { togglePanel } from "../state/panels";
import { SystemStatus } from "../widgets/SystemStatus";
import { Workspaces } from "../widgets/Workspaces";
import { SystemTray } from "../widgets/SystemTray";

type BarProps = {
  readonly monitor: Gdk.Monitor;
};

export function Bar({ monitor }: BarProps) {
  const barName = () => `bar-${monitorName(monitor)}`;

  return (
    <window
      layer={Astal.Layer.BOTTOM}
      name={barName()}
      application={app}
      gdkmonitor={monitor}
      visible
      anchor={Astal.WindowAnchor.TOP | Astal.WindowAnchor.LEFT | Astal.WindowAnchor.RIGHT}
      exclusivity={Astal.Exclusivity.EXCLUSIVE}
      class="bar"
      $={(self) => {
        const unsubscribeRenamed = onMonitorRenamed(monitor, () => {
          self.name = barName();
        });
        onCleanup(() => {
          unsubscribeRenamed();
          self.destroy();
        });
      }}
    >
      <centerbox
        class="bar-content"
      >
          <box $type="start" class="bar-section">
            <button
              class="primary-action"
              tooltipText="Open application launcher"
              onClicked={() => togglePanel("launcher", monitorName(monitor))}
            >
              <box spacing={6}>
                <image iconName="view-grid-symbolic" pixelSize={16} />
                <label label="Applications" />
              </box>
            </button>
            <Workspaces />
          </box>
          <box $type="end" class="bar-section" halign={Gtk.Align.END}>
            <SystemTray />
            <SystemStatus monitor={monitor} />
          </box>
      </centerbox>
    </window>
  );
}
