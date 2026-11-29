import { createState, For, onCleanup, With } from "ags";
import { Astal, Gtk } from "ags/gtk4";
import Gdk from "gi://Gdk";
import GLib from "gi://GLib";
import Apps from "gi://AstalApps";
import { PanelWindow } from "../components/PanelWindow";
import { monitorName } from "../services/monitors";
import { closePanels, isPanelOpen, panelLocation } from "../state/panels";

const apps = new Apps.Apps({ nameMultiplier: 2, executableMultiplier: 2 });

type LauncherProps = {
  readonly monitor: Gdk.Monitor;
};

export function Launcher({ monitor }: LauncherProps) {
  const connector = monitorName(monitor);
  const [query, setQuery] = createState("");
  const [selected, setSelected] = createState(0);
  const [launching, setLaunching] = createState(false);
  const [launchError, setLaunchError] = createState<string | null>(null);
  const results = query((value) => apps.fuzzy_query(value));

  function launch(application: Apps.Application): void {
    if (launching()) return;
    setLaunching(true);
    setLaunchError(null);
    try {
      application.launch();
      closePanels(connector);
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      setLaunchError(`Could not launch ${application.name}: ${error.message}`);
    } finally {
      setLaunching(false);
    }
  }

  function launchSelected(): void {
    const application = results()[selected()];
    if (application) launch(application);
  }

  function moveSelection(offset: number): void {
    const count = results().length;
    if (count === 0) return;
    setSelected((selected() + offset + count) % count);
  }

  return (
    <PanelWindow
      panel="launcher"
      monitor={monitor}
      title="Applications"
      panelClass="launcher-panel"
      anchor={Astal.WindowAnchor.NONE}
    >
      <box class="search-field" orientation={Gtk.Orientation.VERTICAL}>
        <label class="field-label" label="Search applications" halign={Gtk.Align.START} />
        <entry
          placeholderText="Type an application name"
          text={query}
          onChanged={(self) => {
            setQuery(self.text);
            setSelected(0);
            setLaunchError(null);
          }}
          onActivate={launchSelected}
          $={(self) => {
            const keyController = new Gtk.EventControllerKey();
            keyController.connect("key-pressed", (_, keyval) => {
              if (keyval === Gdk.KEY_Down) {
                moveSelection(1);
                return true;
              }
              if (keyval === Gdk.KEY_Up) {
                moveSelection(-1);
                return true;
              }
              return false;
            });
            self.add_controller(keyController);
            const unsubscribe = panelLocation.subscribe(() => {
              if (!isPanelOpen("launcher", connector)) return;
              setQuery("");
              setSelected(0);
              setLaunchError(null);
              GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
                self.grab_focus();
                self.set_position(-1);
                return GLib.SOURCE_REMOVE;
              });
            });
            onCleanup(unsubscribe);
          }}
        />
      </box>
      <scrolledwindow
        class="launcher-results"
        heightRequest={360}
        hscrollbarPolicy={Gtk.PolicyType.NEVER}
        vscrollbarPolicy={Gtk.PolicyType.AUTOMATIC}
      >
        <box orientation={Gtk.Orientation.VERTICAL}>
          <For each={results}>
            {(application, index) => (
              <button
                class={selected((current) =>
                  current === index() ? "app-row selected" : "app-row",
                )}
                sensitive={launching((pending) => !pending)}
                tooltipText={`Launch ${application.name}`}
                onClicked={() => launch(application)}
              >
                <box spacing={12}>
                  <image
                    iconName={application.iconName || "application-x-executable-symbolic"}
                    pixelSize={24}
                  />
                  <label
                    class="app-name"
                    label={application.name}
                    halign={Gtk.Align.START}
                    hexpand
                  />
                </box>
              </button>
            )}
          </For>
          <With value={results}>
            {(applications) =>
              applications.length === 0 ? (
                <box class="empty-state" orientation={Gtk.Orientation.VERTICAL}>
                  <label class="empty-title" label="No applications found" />
                  <label class="empty-description" label="Try a different application name." />
                </box>
              ) : null
            }
          </With>
        </box>
      </scrolledwindow>
      <With value={launchError}>
        {(message) =>
          message ? (
            <label class="empty-description panel-body" label={message} wrap selectable />
          ) : null
        }
      </With>
    </PanelWindow>
  );
}
