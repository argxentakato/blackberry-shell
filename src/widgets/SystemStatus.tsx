import { createBinding, With } from "ags";
import Battery from "gi://AstalBattery";
import Bluetooth from "gi://AstalBluetooth";
import Network from "gi://AstalNetwork";
import Notifd from "gi://AstalNotifd";
import Wp from "gi://AstalWp";
import { togglePanel } from "../state/panels";

const battery = Battery.get_default();
const bluetooth = Bluetooth.get_default();
const network = Network.get_default();
const notifd = Notifd.get_default();
const wireplumber = Wp.get_default();

type SystemStatusProps = {
  readonly monitor: string;
};

export function SystemStatus({ monitor }: SystemStatusProps) {
  return (
    <button
      class="status-group"
      tooltipText="Open control center"
      onClicked={() => togglePanel("control-center", monitor)}
    >
      <box spacing={8}>
        <With value={createBinding(wireplumber, "defaultSpeaker")}>
          {(speaker) =>
            speaker ? (
              <image iconName={createBinding(speaker, "volumeIcon")} pixelSize={16} />
            ) : (
              <image iconName="audio-volume-muted-symbolic" pixelSize={16} />
            )
          }
        </With>
        <With value={createBinding(network, "primary")}>
          {(primary) => {
            if (primary === Network.Primary.WIFI) {
              return <image iconName={createBinding(network.wifi, "iconName")} pixelSize={16} />;
            }
            if (primary === Network.Primary.WIRED) {
              return <image iconName={createBinding(network.wired, "iconName")} pixelSize={16} />;
            }
            return <image iconName="network-offline-symbolic" pixelSize={16} />;
          }}
        </With>
        <With value={createBinding(bluetooth, "isPowered")}>
          {(powered) =>
            powered ? <image iconName="bluetooth-active-symbolic" pixelSize={16} /> : null
          }
        </With>
        <With value={createBinding(notifd, "dontDisturb")}>
          {(enabled) =>
            enabled ? (
              <image iconName="notifications-disabled-symbolic" pixelSize={16} />
            ) : (
              <image iconName="preferences-system-notifications-symbolic" pixelSize={16} />
            )
          }
        </With>
        <With value={createBinding(battery, "isPresent")}>
          {(present) =>
            present ? (
              <box spacing={4}>
                <image iconName={createBinding(battery, "batteryIconName")} pixelSize={16} />
                <label
                  class="numeric"
                  label={createBinding(
                    battery,
                    "percentage",
                  )((percentage) => `${Math.round(percentage * 100)}%`)}
                />
              </box>
            ) : null
          }
        </With>
      </box>
    </button>
  );
}
