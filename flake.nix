{
  description = "My Awesome Desktop Shell";

  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs?ref=nixos-unstable";

    ags = {
      url = "github:aylur/ags";
      inputs.nixpkgs.follows = "nixpkgs";
    };

    astal = {
      url = "github:aylur/astal";
      inputs.nixpkgs.follows = "nixpkgs";
    };

    astal-hyprland-fix = {
      url = "github:ph0en1st/astal/8e9d9fc357c14ad25fff8d3bd126357fadce0378";
      inputs.nixpkgs.follows = "nixpkgs";
    };

    corncheese-nix-lib = {
      url = "github:conroy-cheers/corncheese-nix-lib";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs = {
    self,
    nixpkgs,
    ags,
    astal,
    astal-hyprland-fix,
    corncheese-nix-lib,
  }: let
    system = "x86_64-linux";
    pkgs = nixpkgs.legacyPackages.${system};
    pname = "blackberry-shell";
    entry = "app.tsx";

    # Offline Bun dependency cache generated from bun.lock.
    # `ags bundle` cannot resolve npm packages (its internal esbuild has no
    # node_modules support), so the shell is bundled with esbuild via Bun.
    fetchBunDeps = corncheese-nix-lib.lib.fetchBunDeps pkgs;

    bunDeps = fetchBunDeps {
      name = "${pname}-bun-cache";
      lockFile = ./bun.lock;
      sourceOverrides = {
        # github:Aylur/ags#v3.1.0
        "@GH@Aylur-ags-e644522@@@1" = pkgs.fetchFromGitHub {
          owner = "Aylur";
          repo = "ags";
          rev = "e64452220ce19c8f761eb24a1949d751cc27fdfe";
          hash = "sha256-qnFyxIKUPjgfIdIhoxQjaBfJ7D8gQJaBoLe+8EsA7X0=";
        };
      };
    };

    # Fix: https://github.com/Aylur/astal/issues/491
    hyprland = astal-hyprland-fix.packages.${system}.hyprland.overrideAttrs (prev: {
      postUnpack =
        (prev.postUnpack or "")
        + ''
          cp --remove-destination ${astal-hyprland-fix}/lib/hyprland/gir.py $sourceRoot/gir.py
          cp --remove-destination ${astal-hyprland-fix}/lib/gir.py $sourceRoot/../gir.py
        '';
    });

    astalPackages = (with ags.packages.${system}; [
      io
      astal4
      tray
      notifd
      network
      bluetooth
      battery
      wireplumber
      apps
    ]) ++ [hyprland];

    fontPackages = [
      (pkgs.google-fonts.override { fonts = ["Michroma" "Exo2" ]; })
    ];

    fontconfigFile = pkgs.makeFontsConf {
      fontDirectories = fontPackages;
    };

    extraPackages =
      astalPackages
      ++ [
        pkgs.libadwaita
        pkgs.libsoup_3
      ] ++fontPackages;
  in {
    packages.${system} = {
      default = pkgs.stdenv.mkDerivation {
        name = pname;
        src = ./.;

        nativeBuildInputs = with pkgs; [
          wrapGAppsHook3
          gobject-introspection
          bun
          moreutils
        ];

        buildInputs = extraPackages ++ [pkgs.gjs];

        preFixup = ''
          gappsWrapperArgs+=(
            --set FONTCONFIG_FILE "${fontconfigFile}"
          )
        '';

        configurePhase = ''
          runHook preConfigure

          mkdir -p "$TMPDIR/bun-cache"
          cp -R "${bunDeps}/." "$TMPDIR/bun-cache/"
          chmod -R u+w "$TMPDIR/bun-cache"

          export BUN_INSTALL_CACHE_DIR="$TMPDIR/bun-cache"
          export BUN_INSTALL_GLOBAL_STORE=0

          bun install \
            --config="${bunDeps.bunfig}" \
            --offline \
            --frozen-lockfile \
            --ignore-scripts \
            --backend=copyfile \
            --no-progress

          runHook postConfigure
        '';

        buildPhase = ''
          runHook preBuild

          mkdir -p ./dist
          SRC="$out/share" bun run build -- ${entry} ./dist/${pname}.js

          runHook postBuild
        '';

        installPhase = ''
          runHook preInstall

          mkdir -p $out/bin
          mkdir -p $out/share
          cp -r * $out/share
          cp ./dist/${pname}.js $out/share/${pname}.js

          # gjs launcher, equivalent to the wrapper `ags bundle` produces
          substitute ${./scripts/launch.sh} $out/bin/${pname} \
            --replace-fail @gjs@ ${pkgs.gjs}/bin/gjs \
            --replace-fail @layerShell@ ${pkgs.gtk4-layer-shell}/lib/libgtk4-layer-shell.so \
            --replace-fail @jsdir@ $out/share
          chmod +x $out/bin/${pname}

          runHook postInstall
        '';
      };
    };

    devShells.${system} = {
      default = pkgs.mkShell {
        buildInputs = [
          (ags.packages.${system}.default.override {
            inherit extraPackages;
          })
          pkgs.bun
          pkgs.sass
          pkgs.gjs
        ] ++ fontPackages;

        FONTCONFIG_FILE = "${fontconfigFile}";
      };
    };
  };
}

