import app from "ags/gtk4/app"
import { Astal, Gtk } from "ags/gtk4";
import { createState, createMemo, onCleanup } from "ags";
import { Timer } from "ags/time";
import type Gdk from "gi://Gdk?version=4.0";
import { monitorName, onMonitorRenamed } from "../services/monitors";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAY_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type CalenderProps = {
  readonly monitor: Gdk.Monitor;
};

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function fullDateLine(date: Date): string {
  return `${WEEKDAY_FULL[date.getDay()]}, ${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function Calender({ monitor }: CalenderProps) {
  const calendarName = () => `calender-${monitorName(monitor)}`;
  const [now, setNow] = createState(new Date());
  const [today, setToday] = createState(new Date());

  const clockLabel = createMemo(() => `${pad(now().getHours())}:${pad(now().getMinutes())}`);
  const secondsLabel = createMemo(() => pad(now().getSeconds()));
  const todayLabel = createMemo(() => fullDateLine(now()));

  return (
    <window
      layer={Astal.Layer.BACKGROUND}
      name={calendarName()}
      application={app}
      title="Calendar"
      gdkmonitor={monitor}
      visible
      anchor={Astal.WindowAnchor.LEFT | Astal.WindowAnchor.TOP}
      exclusivity={Astal.Exclusivity.EXCLUSIVE}
      $={(self) => {
        const timer = Timer.interval(1000, () => {
          const date = new Date();
          setNow(date);
          const current = today();
          if (
            date.getFullYear() !== current.getFullYear()
            || date.getMonth() !== current.getMonth()
            || date.getDate() !== current.getDate()
          ) {
            setToday(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
          }
        });
        const unsubscribeRenamed = onMonitorRenamed(monitor, () => {
          self.name = calendarName();
        });
        onCleanup(() => {
          timer.cancel();
          unsubscribeRenamed();
          self.destroy();
        });
      }}
    >
      <box class="panel calendar" orientation={Gtk.Orientation.VERTICAL}>
        <box class="calendar-header" orientation={Gtk.Orientation.VERTICAL} spacing={4}>
          <label class="panel-title" label="Calendar" hexpand halign={Gtk.Align.START} />
          <box orientation={Gtk.Orientation.HORIZONTAL} spacing={4}>
            <label class="calendar-clock" label={clockLabel} />
            <label class="calendar-seconds" label={secondsLabel} />
          </box>
          <label class="calendar-today" label={todayLabel} />
        </box>
      </box>
    </window>
  );
}
