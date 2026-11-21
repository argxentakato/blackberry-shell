// ワークスペース切り替え (小さなドットのインジケーター。フォーカス中は横長のピルになる)
import AstalHyprland from "gi://AstalHyprland?version=0.1"
import { Gtk } from "ags/gtk4"
import { createBinding, createComputed, For } from "ags"
import { focusWorkspace } from "../../services/hyprland"

type WorkspaceSlot = {
  id: number
  // 実在しない (空の) id は null として穴埋めする
  ws: AstalHyprland.Workspace | null
}

export default function Workspaces() {
  const hyprland = AstalHyprland.get_default()

  // 特殊ワークスペース (id < 0) を除外し、1〜最大 id まで欠番を穴埋めして並べる
  // (例: 3 番が空で 4 番にクライアントがある場合でも 3 番を表示する)
  const workspaces = createBinding(hyprland, "workspaces")((list) => {
    const real = [...list].filter((ws) => ws.id > 0)
    const maxId = Math.max(0, ...real.map((ws) => ws.id))
    const byId = new Map(real.map((ws) => [ws.id, ws]))
    const slots: WorkspaceSlot[] = []
    for (let id = 1; id <= maxId; id++) {
      slots.push({ id, ws: byId.get(id) ?? null })
    }
    return slots
  })

  // 現在フォーカス中のワークスペース (アクティブ表示用)
  const focused = createBinding(hyprland, "focusedWorkspace")

  return (
    <box spacing={6} class="workspaces" valign={Gtk.Align.CENTER}>
      <For each={workspaces}>
        {(slot) => {
          const { id, ws } = slot
          const clients = ws ? createBinding(ws, "clients") : null
          // 状態は 1 つの class 文字列にまとめる (setClass は丸ごと置き換えるため)
          // 穴埋めの空スロットは、クライアントが付くとワークスペースが生成され
          // workspaces の再評価で実体が入るので、ここでは非表示状態のままでよい
          const cls = clients
            ? createComputed(() => {
                if (focused()?.id === id) return "workspace focused"
                return clients().length > 0 ? "workspace occupied" : "workspace"
              })
            : "workspace"

          return (
            <button
              class={cls}
              valign={Gtk.Align.CENTER}
              tooltipText={`ワークスペース ${id}`}
              onClicked={() => focusWorkspace(id)}
            />
          )
        }}
      </For>
    </box>
  )
}
