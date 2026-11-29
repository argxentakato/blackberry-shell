import { createBinding, For, With } from "ags";
import { Gtk } from "ags/gtk4";
import Notifd from "gi://AstalNotifd";

const notifd = Notifd.get_default();
const notifications = createBinding(notifd, "notifications");

export function Notifications() {
  return (
    <box orientation={Gtk.Orientation.VERTICAL}>
      <box class="setting-row" spacing={12}>
        <image iconName="preferences-system-notifications-symbolic" pixelSize={20} />
        <box orientation={Gtk.Orientation.VERTICAL} hexpand>
          <label class="setting-label" label="Do not disturb" halign={Gtk.Align.START} />
          <label
            class="setting-value"
            label={createBinding(
              notifd,
              "dontDisturb",
            )((enabled) => (enabled ? "Notifications paused" : "Notifications allowed"))}
            halign={Gtk.Align.START}
          />
        </box>
        <switch
          active={createBinding(notifd, "dontDisturb")}
          tooltipText="Toggle do not disturb"
          onStateSet={(_, enabled) => {
            notifd.set_dont_disturb(enabled);
            return false;
          }}
        />
      </box>
      <box>
        <label class="section-title" label="Notifications" hexpand halign={Gtk.Align.START} />
        <button
          label="Clear all"
          sensitive={notifications((items) => items.length > 0)}
          onClicked={() => {
            notifd.notifications.forEach((notification) => notification.dismiss());
          }}
        />
      </box>
      <scrolledwindow
        class="notifications-scroll"
        heightRequest={280}
        hscrollbarPolicy={Gtk.PolicyType.NEVER}
        vscrollbarPolicy={Gtk.PolicyType.AUTOMATIC}
      >
        <box orientation={Gtk.Orientation.VERTICAL}>
          <For each={notifications((items) => items.slice().sort((a, b) => b.time - a.time))}>
            {(notification) => (
              <box class="notification-row" spacing={12}>
                <image
                  iconName={notification.appIcon || "application-x-executable-symbolic"}
                  pixelSize={20}
                />
                <box orientation={Gtk.Orientation.VERTICAL} hexpand>
                  <label
                    class="notification-app"
                    label={notification.appName || "Application"}
                    halign={Gtk.Align.START}
                  />
                  <label
                    class="notification-summary"
                    label={notification.summary}
                    halign={Gtk.Align.START}
                    wrap
                    selectable
                  />
                  <label
                    class="notification-body"
                    label={notification.body}
                    halign={Gtk.Align.START}
                    wrap
                    selectable
                  />
                </box>
                <button
                  class="notification-dismiss"
                  iconName="window-close-symbolic"
                  tooltipText={`Dismiss ${notification.summary}`}
                  onClicked={() => notification.dismiss()}
                />
              </box>
            )}
          </For>
          <With value={notifications}>
            {(items) =>
              items.length === 0 ? (
                <box class="empty-state" orientation={Gtk.Orientation.VERTICAL}>
                  <label class="empty-title" label="No notifications" />
                  <label class="empty-description" label="New notifications will appear here." />
                </box>
              ) : null
            }
          </With>
        </box>
      </scrolledwindow>
    </box>
  );
}
