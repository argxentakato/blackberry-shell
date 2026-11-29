import { createBinding, onCleanup } from "ags";
import { createPoll } from "ags/time";
import app from "ags/gtk4/app";
import { Astal, Gtk } from "ags/gtk4";
import type Gdk from "gi://Gdk?version=4.0";
import GLib from "gi://GLib?version=2.0";
import Hyprland from "gi://AstalHyprland";
import Pango from "gi://Pango?version=1.0";
import { monitorName } from "../services/monitors";
import { togglePanel } from "../state/panels";
import { SystemStatus } from "../widgets/SystemStatus";
import { Workspaces } from "../widgets/Workspaces";

const hyprland = Hyprland.get_default();
const focusedClient = createBinding(hyprland, "focusedClient");
const clock = createPoll("", 1000, () => {
  return GLib.DateTime.new_now_local().format("%a %d %b  %H:%M") ?? "";
});

type BarProps = {
  readonly monitor: Gdk.Monitor;
};

export function Bar({ monitor }: BarProps) {
  const connector = monitorName(monitor);

  return (
    <window
      name={`bar-${connector}`}
      application={app}
      gdkmonitor={monitor}
      visible
      anchor={Astal.WindowAnchor.TOP | Astal.WindowAnchor.LEFT | Astal.WindowAnchor.RIGHT}
      exclusivity={Astal.Exclusivity.EXCLUSIVE}
      layer={Astal.Layer.TOP}
      class="bar"
      $={(self) => onCleanup(() => self.destroy())}
    >
      <centerbox
        class="bar-content"
      >
          <box $type="start" class="bar-section">
            <button
              class="primary-action"
              tooltipText="Open application launcher"
              onClicked={() => togglePanel("launcher", connector)}
            >
              <box spacing={6}>
                <image iconName="view-grid-symbolic" pixelSize={16} />
                <label label="Applications" />
              </box>
            </button>
            <Workspaces />
          </box>
          <label
          $type="center"
            class="window-title"
            label={focusedClient((client) => client?.title || "Desktop")}
            tooltipText={focusedClient((client) => client?.title || "Desktop")}
            maxWidthChars={42}
            ellipsize={Pango.EllipsizeMode.END}
          />
          <box $type="end" class="bar-section" halign={Gtk.Align.END}>
            <label class="clock" label={clock} />
            <SystemStatus monitor={connector} />
          </box>
      </centerbox>
    </window>
  );
}
