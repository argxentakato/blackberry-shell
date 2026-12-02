import { onCleanup } from "ags";
import app from "ags/gtk4/app";
import { Astal, Gtk } from "ags/gtk4";
import Gdk from "gi://Gdk?version=4.0";
import { monitorName, onMonitorRenamed } from "../services/monitors";
import { closePanels, panelLocation } from "../state/panels";
import type { PanelName } from "../state/panels";

type PanelWindowProps = {
  readonly panel: PanelName;
  readonly monitor: Gdk.Monitor;
  readonly title: string;
  readonly panelClass: string;
  readonly anchor: Astal.WindowAnchor;
  readonly children: JSX.Element | JSX.Element[];
};

export function PanelWindow({
  panel,
  monitor,
  title,
  panelClass,
  anchor,
  children,
}: PanelWindowProps) {
  const windowName = () => `${panel}-${monitorName(monitor)}`;

  return (
    <window
      layer={Astal.Layer.OVERLAY}
      name={windowName()}
      application={app}
      title={title}
      gdkmonitor={monitor}
      visible={panelLocation((location) => {
        return location.panel === panel && location.monitor === monitorName(monitor);
      })}
      anchor={anchor}
      exclusivity={Astal.Exclusivity.NORMAL}
      keymode={Astal.Keymode.ON_DEMAND}
      $={(self) => {
        const keyController = new Gtk.EventControllerKey();
        keyController.connect("key-pressed", (_, keyval) => {
          if (keyval !== Gdk.KEY_Escape) return false;
          closePanels(monitorName(monitor));
          return true;
        });
        self.add_controller(keyController);
        const unsubscribeRenamed = onMonitorRenamed(monitor, () => {
          self.name = windowName();
        });
        onCleanup(() => {
          unsubscribeRenamed();
          self.destroy();
        });
      }}
    >
      <box class={`panel ${panelClass}`} orientation={Gtk.Orientation.VERTICAL}>
        {children}
      </box>
    </window>
  );
}
