import { createBinding, For } from "ags";
import { Gtk } from "ags/gtk4";
import AstalTray from "gi://AstalTray?version=0.1";

function TrayItemComponent({ item }: { item: AstalTray.TrayItem}) {
  const handleCreatePopup = (self: Gtk.MenuButton) => {
    const menuModal = item.menuModel;
    const actionGroup = item.actionGroup;

    if (!menuModal || menuModal.get_n_items() < 1) {
      self.set_menu_model(null);
      self.insert_action_group("dbusmenu", null);
      return;
    }

    self.set_menu_model(menuModal);
    self.insert_action_group("dbusmenu", actionGroup);
  }

  return (
    <menubutton
      $={(self) => {
        self.set_create_popup_func(handleCreatePopup);
      }}
    >
      <image gicon={createBinding(item, "gicon")} />
    </menubutton>
  )
}

export function SystemTray() {
  const tray = AstalTray.get_default();
  const items = createBinding(tray, "items");

  return (
    <box>
    <For each={items}>
      {(item) => 
        <TrayItemComponent item={item} />
      }
    </For>
    </box>
  );
}
