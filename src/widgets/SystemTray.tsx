import { createBinding, For } from "ags";
import Tray from "gi://AstalTray";

const tray = Tray.get_default();

export function SystemTray() {
  const items = createBinding(tray, "items");

  return (
    <box>
    <For each={items}>
      {(item) => (
        <menubutton
        tooltipMarkup={createBinding(item, "tooltipMarkup")}
        menuModel={createBinding(item, "menuModel")}
        $={(self) => {
          self.insert_action_group("dbusmenu", item.actionGroup)

          const id = item.connect("notify::action-group", () => {
            self.insert_action_group("dbusmenu", item.actionGroup);
          });

          self.connect("destroy", () => item.disconnect(id));
          
        }}
      >
        <image gicon={createBinding(item, "gicon")} />
      </menubutton>)}
    </For>
    </box>
  );
}
