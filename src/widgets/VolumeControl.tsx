import { createBinding, With } from "ags";
import { Gtk } from "ags/gtk4";
import Wp from "gi://AstalWp";

const wireplumber = Wp.get_default();

export function VolumeControl() {
  return (
    <With value={createBinding(wireplumber, "defaultSpeaker")}>
      {(speaker: Wp.Endpoint) =>
        speaker ? (
          <box class="setting-row" spacing={12}>
            <button
              class="setting-icon"
              iconName={createBinding(speaker, "volumeIcon")}
              tooltipText={createBinding(
                speaker,
                "mute",
              )((muted) => (muted ? "Unmute speaker" : "Mute speaker"))}
              onClicked={() => speaker.set_mute(!speaker.mute)}
            />
            <box orientation={Gtk.Orientation.VERTICAL} hexpand>
              <box>
                <label
                  class="setting-label"
                  label={speaker.description || "Speaker"}
                  halign={Gtk.Align.START}
                  hexpand
                />
                <label
                  class="setting-value numeric"
                  label={createBinding(
                    speaker,
                    "volume",
                  )((volume) => `${Math.round(volume * 100)}%`)}
                />
              </box>
              <slider
                min={0}
                max={1.5}
                step={0.01}
                value={createBinding(speaker, "volume")}
                onValueChanged={({ value }) => speaker.set_volume(value)}
                hexpand
              />
            </box>
          </box>
        ) : (
          <box class="setting-row">
            <label
              class="setting-value"
              label={createBinding(
                wireplumber,
                "connected",
              )((connected) =>
                connected
                  ? "No default speaker is available."
                  : "Audio service is unavailable or starting.",
              )}
              wrap
            />
          </box>
        )
      }
    </With>
  );
}
