import { createBinding, With } from "ags";
import { Gtk } from "ags/gtk4";
import Battery from "gi://AstalBattery";
import Bluetooth from "gi://AstalBluetooth";
import Network from "gi://AstalNetwork";

const battery = Battery.get_default();
const bluetooth = Bluetooth.get_default();
const network = Network.get_default();

function internetLabel(internet: Network.Internet): string {
  switch (internet) {
    case Network.Internet.CONNECTED:
      return "Connected";
    case Network.Internet.CONNECTING:
      return "Connecting";
    case Network.Internet.DISCONNECTED:
      return "Disconnected";
    default:
      return "Connection state unknown";
  }
}

export function NetworkControl() {
  return (
    <box class="setting-row" spacing={12}>
      <image iconName={createBinding(network.wifi, "iconName")} pixelSize={20} />
      <box orientation={Gtk.Orientation.VERTICAL} hexpand>
        <label class="setting-label" label="Network" halign={Gtk.Align.START} />
        <With value={createBinding(network, "primary")}>
          {(primary) => {
            if (primary === Network.Primary.WIFI) {
              return (
                <label
                  class="setting-value"
                  label={createBinding(
                    network.wifi,
                    "ssid",
                  )((ssid) => ssid ?? "Wi-Fi disconnected")}
                  halign={Gtk.Align.START}
                />
              );
            }
            if (primary === Network.Primary.WIRED) {
              return (
                <label
                  class="setting-value"
                  label={createBinding(
                    network.wired,
                    "internet",
                  )((internet) => `Ethernet: ${internetLabel(internet)}`)}
                  halign={Gtk.Align.START}
                />
              );
            }
            return (
              <label
                class="setting-value"
                label="No primary network connection"
                halign={Gtk.Align.START}
              />
            );
          }}
        </With>
      </box>
      <With value={createBinding(network.wifi, "device")}>
        {(device) =>
          device ? (
            <switch
              active={createBinding(network.wifi, "enabled")}
              tooltipText="Toggle Wi-Fi"
              onStateSet={(_, enabled) => {
                network.wifi.enabled = enabled;
                return false;
              }}
            />
          ) : (
            <label class="setting-value" label="No Wi-Fi adapter" />
          )
        }
      </With>
    </box>
  );
}

export function BluetoothControl() {
  return (
    <With value={createBinding(bluetooth, "adapter")}>
      {(adapter) =>
        adapter ? (
          <box class="setting-row" spacing={12}>
            <image iconName="bluetooth-active-symbolic" pixelSize={20} />
            <box orientation={Gtk.Orientation.VERTICAL} hexpand>
              <label class="setting-label" label="Bluetooth" halign={Gtk.Align.START} />
              <label
                class="setting-value"
                label={createBinding(
                  bluetooth,
                  "devices",
                )((devices) => {
                  const count = devices.filter((device) => device.connected).length;
                  return count === 0
                    ? "No connected devices"
                    : `${count} connected device${count === 1 ? "" : "s"}`;
                })}
                halign={Gtk.Align.START}
              />
            </box>
            <switch
              active={createBinding(bluetooth, "isPowered")}
              tooltipText="Toggle Bluetooth"
              onStateSet={(_, powered) => {
                adapter.set_powered(powered);
                return false;
              }}
            />
          </box>
        ) : (
          <box class="setting-row">
            <label class="setting-value" label="No Bluetooth adapter is available." />
          </box>
        )
      }
    </With>
  );
}

export function BatteryControl() {
  return (
    <With value={createBinding(battery, "isPresent")}>
      {(present) =>
        present ? (
          <box class="setting-row" spacing={12}>
            <image iconName={createBinding(battery, "batteryIconName")} pixelSize={20} />
            <label class="setting-label" label="Battery" hexpand halign={Gtk.Align.START} />
            <label
              class="setting-value"
              label={createBinding(
                battery,
                "charging",
              )((charging) => (charging ? "Charging" : "On battery"))}
            />
            <label
              class="setting-label numeric"
              label={createBinding(
                battery,
                "percentage",
              )((percentage) => `${Math.round(percentage * 100)}%`)}
            />
          </box>
        ) : null
      }
    </With>
  );
}
