import { onCleanup } from "ags";
import app from "ags/gtk4/app";
import { Astal, Gtk } from "ags/gtk4";
import Gdk from "gi://Gdk?version=4.0";
import { monitorName } from "../services/monitors";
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
  const connector = monitorName(monitor);
  const windowName = `${panel}-${connector}`;

  return (
    <window
      name={windowName}
      application={app}
      title={title}
      gdkmonitor={monitor}
      visible={panelLocation((location) => {
        return location.panel === panel && location.monitor === connector;
      })}
      anchor={anchor}
      exclusivity={Astal.Exclusivity.NORMAL}
      keymode={Astal.Keymode.ON_DEMAND}
      layer={Astal.Layer.OVERLAY}
      $={(self) => {
        const keyController = new Gtk.EventControllerKey();
        keyController.connect("key-pressed", (_, keyval) => {
          if (keyval !== Gdk.KEY_Escape) return false;
          closePanels(connector);
          return true;
        });
        self.add_controller(keyController);
        onCleanup(() => self.destroy());
      }}
    >
      <box class={`panel ${panelClass}`} orientation={Gtk.Orientation.VERTICAL}>
        <box class="panel-header">
          <label class="panel-title" label={title} hexpand halign={Gtk.Align.START} />
          <button
            class="close-button"
            iconName="window-close-symbolic"
            tooltipText={`Close ${title}`}
            onClicked={() => closePanels(connector)}
          />
        </box>
        {children}
      </box>
    </window>
  );
}
