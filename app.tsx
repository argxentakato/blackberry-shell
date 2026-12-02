import app from "ags/gtk4/app"
import style from "./style.scss"
import { Bar } from "./src/windows/Bar"
import { handleRequest } from "./src/request"
import { createBinding, For, This } from "ags";
import { ControlCenter } from "./src/windows/ControlCenter";
import { Launcher } from "./src/windows/Launcher";
import { Calender } from "./src/windows/Calender";
import GLib from "gi://GLib";

const instanceName = GLib.getenv("BBS_INSTANCE") ?? "blackberry-shell";

app.start({
  instanceName,
  css: style,
  main() {
    const monitor = createBinding(app, "monitors");

    return (
      <For each={monitor}>
        {(monitor) => (
          <This this={app}>
            <Bar monitor={monitor}/>
            <ControlCenter monitor={monitor} />
            <Launcher monitor={monitor} />
            <Calender monitor={monitor} />
          </This>
        )}
      </For>
    );
  },
  requestHandler: handleRequest,
})
