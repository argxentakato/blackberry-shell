#!/usr/bin/env bash
# gjs launcher, equivalent to what `ags run` / `ags bundle` do:
# preloads gtk4-layer-shell so Gtk4 windows can use the layer shell protocol.
exec env LD_PRELOAD="@layerShell@" @gjs@ -m @jsdir@/blackberry-shell.js "$@"