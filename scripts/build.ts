#!/usr/bin/env bun

// esbuild-based builder for blackberry-shell.
// Replaces `ags bundle`: the ags CLI's internal esbuild cannot resolve
// node_modules packages, this builder can. Mirrors ags' plugins (inline:,
// sass), defines (SRC, VERSION, ...) and externals (gi://, resource://, ...).
import { build, type Plugin, type PluginBuild } from "esbuild"
import { execSync } from "node:child_process"
import { mkdirSync } from "node:fs"
import { dirname, resolve } from "node:path"
import * as sass from "sass"

const projectRoot = process.cwd()
const [infileRaw, ...restArgs] = process.argv.slice(2)
if (!infileRaw) {
  console.error("usage: bun scripts/build.ts <entryfile> [outfile] [-r]")
  process.exit(1)
}
const infile = resolve(projectRoot, infileRaw)
const outfileArg = restArgs.find(a => !a.startsWith("-"))
const isRelease = process.argv.includes("-r")
const output = resolve(projectRoot, outfileArg ?? "./dist/blackberry-shell.js")
// data directory of the installed shell (falls back to the project root,
// same default `ags bundle` uses)
const srcDir = process.env.SRC ?? projectRoot

const version = JSON.parse(await Bun.file("package.json").text()).version
const head = (() => {
  try {
    return execSync("git rev-parse HEAD", { cwd: projectRoot }).toString().trim()
  } catch {
    return version
  }
})()

const sassPlugin: Plugin = {
  name: "sass",
  setup(build: PluginBuild) {
    build.onResolve({ filter: /.scss$/ }, args => ({
      path: resolve(args.resolveDir, args.path),
      namespace: "sass",
    }))
    build.onLoad({ filter: /.*/, namespace: "sass" }, async args => {
      const result = await sass.compileStringAsync(await Bun.file(args.path).text(), {
        loadPaths: [dirname(args.path)],
      })
      return { contents: result.css.trim(), loader: "text" }
    })
  },
}

const inlinePlugin: Plugin = {
  name: "inline",
  setup(build: PluginBuild) {
    build.onResolve({ filter: /^inline:/ }, args => ({
      path: resolve(args.resolveDir, args.path.replace(/^inline:/, "")),
      namespace: "inline",
    }))
    build.onLoad({ filter: /.*/, namespace: "inline" }, async args => ({
      contents: await Bun.file(args.path).text(),
      loader: "text",
    }))
  },
}

mkdirSync(dirname(output), { recursive: true })

const result = await build({
  entryPoints: [infile],
  bundle: true,
  outfile: output,
  format: "esm",
  target: "es2022",
  platform: "neutral",
  sourcemap: "inline",
  logLevel: "info",
  absWorkingDir: projectRoot,
  define: {
    SRC: JSON.stringify(srcDir),
    DEVEL: JSON.stringify(!isRelease),
    VERSION: JSON.stringify(version),
    HEAD: JSON.stringify(head),
    BUILD_DATE: String(Math.floor(Date.now() / 1000)),
  },
  // resolve the ags/gnim pair the same way `ags bundle` aliases them,
  // through node_modules so npm packages (fuse.js etc.) resolve too
  alias: {
    gnim: resolve(projectRoot, "node_modules/gnim/dist"),
    ags: resolve(projectRoot, "node_modules/ags/lib"),
  },
  external: [
    "console",
    "system",
    "cairo",
    "gettext",
    "file://*",
    "gi://*",
    "resource://*",
  ],
  loader: {
    ".js": "jsx",
    ".css": "text",
  },
  plugins: [inlinePlugin, sassPlugin],
  tsconfigRaw: {
    compilerOptions: {
      module: "ES2022",
      target: "ES2020",
      moduleResolution: "Bundler",
      jsx: "react-jsx",
      jsxImportSource: "ags/gtk4",
    },
  },
})

if (result.errors.length > 0) process.exit(1)
console.log(`bundled ${infileRaw} -> ${output}`)
