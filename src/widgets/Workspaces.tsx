import { createBinding, For } from "ags";
import {  Gtk } from "ags/gtk4";
import { focusWorkspace, hyprland } from "../services/hyprland";
import AstalHyprland from "gi://AstalHyprland";

const workspaces = createBinding(hyprland, "workspaces");
const focusedWorkspace = createBinding(hyprland, "focusedWorkspace");

export function Workspaces() {
  return (
    <box spacing={4}>
      <For
        each={workspaces((items) =>
          items
            .filter(
              (workspace) => workspace.name.length > 0 && !workspace.name.startsWith("special:"),
            )
            .sort((a, b) => {
              if (a.id > 0 && b.id > 0) return a.id - b.id;
              if (a.id > 0) return -1;
              if (b.id > 0) return 1;
              return a.name.localeCompare(b.name);
            }),
        )}
      >
        {(workspace: AstalHyprland.Workspace) => {
            const isFocusedWorkspace = focusedWorkspace((focused) => focused?.address === workspace.address);

          return (
            <button
              class={isFocusedWorkspace() ? "workspace active" : "workspace"}
              tooltipText={`Switch to workspace ${workspace.name}`}
              onClicked={() => {
                focusWorkspace(workspace);
              } }
            >
              <label label={workspace.name} halign={Gtk.Align.CENTER} />
            </button>
          );
        }}
      </For>
    </box>
  );
}
