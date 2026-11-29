import { createState, With } from "ags";
import { Astal, Gtk } from "ags/gtk4";
import type Gdk from "gi://Gdk?version=4.0";
import GLib from "gi://GLib?version=2.0";
import { PanelWindow } from "../components/PanelWindow";
import { monitorName } from "../services/monitors";
import { closePanels } from "../state/panels";
import { BatteryControl, BluetoothControl, NetworkControl } from "../widgets/ConnectivityControls";
import { Notifications } from "../widgets/Notifications";
import { VolumeControl } from "../widgets/VolumeControl";

type ControlCenterProps = {
  readonly monitor: Gdk.Monitor;
};

export function ControlCenter({ monitor }: ControlCenterProps) {
  const connector = monitorName(monitor);
  const [actionError, setActionError] = createState<string | null>(null);

  function lockSession(): void {
    setActionError(null);
    try {
      GLib.spawn_command_line_async("loginctl lock-session");
      closePanels(connector);
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      setActionError(`Could not lock the session: ${error.message}`);
    }
  }

  return (
    <PanelWindow
      panel="control-center"
      monitor={monitor}
      title="Control center"
      panelClass="control-panel"
      anchor={Astal.WindowAnchor.TOP | Astal.WindowAnchor.BOTTOM | Astal.WindowAnchor.RIGHT}
    >
      <box class="panel-body" orientation={Gtk.Orientation.VERTICAL}>
        <box class="panel-header" hexpand halign={Gtk.Align.START}>
          <label class="panel-title" label="ControlCenter" hexpand halign={Gtk.Align.START} />
        </box>
        <VolumeControl />
        <NetworkControl />
        <BluetoothControl />
        <BatteryControl />
        <Notifications />
        <button class="lock-button" onClicked={lockSession}>
          <box spacing={8} halign={Gtk.Align.CENTER}>
            <image iconName="system-lock-screen" pixelSize={32} />
            <label label="Lock session" />
          </box>
        </button>
        <With value={actionError}>
          {(message) =>
            message ? <label class="empty-description" label={message} wrap selectable /> : null
          }
        </With>
      </box>
    </PanelWindow>
  );
}
