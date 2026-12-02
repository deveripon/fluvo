// Builds the whole app as one self-contained page for a shareable link (no server):
//   node spa/build.mjs  →  dist-spa/index.html + dist-spa/{3d,covers,schools,brands,figures,images}
// The page is the same code as the Next.js app; spa/shims swaps the few server-only pieces.
import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { execFileSync } from "node:child_process";

const root = new URL("..", import.meta.url).pathname;
const out = join(root, "dist-spa");
const require = createRequire(join(root, "package.json"));
const shim = (name) => join(root, "spa/shims", name);

execFileSync(process.execPath, [join(root, "spa/gen-routes.mjs")], { stdio: "inherit" });

// --- JavaScript -----------------------------------------------------------------------------
const nextDir = dirname(require.resolve("next/package.json"));
const compiled = (p) => join(nextDir, "dist/compiled", p);
const ALIASES = {
  // The React build Next.js ships (with ViewTransition), so the app behaves the same.
  react: compiled("react/index.js"),
  "react/jsx-runtime": compiled("react/jsx-runtime.js"),
  "react/jsx-dev-runtime": compiled("react/jsx-dev-runtime.js"),
  "react-dom": compiled("react-dom/index.js"),
  "react-dom/client": compiled("react-dom/client.js"),
  scheduler: compiled("scheduler/index.js"),
  "next/navigation": shim("next-navigation.ts"),
  "next/link": shim("next-link.tsx"),
  "next/image": shim("next-image.tsx"),
  "next/headers": shim("next-headers.ts"),
  "next/web-vitals": shim("next-web-vitals.ts"),
  "next-intl": shim("next-intl.tsx"),
  "next-intl/server": shim("next-intl-server.ts"),
  "server-only": shim("empty.ts"),
  "@/lib/avatar": shim("avatar.ts"),
  "@/lib/save-file": shim("save-file.ts"),
  "@/lib/analytics": shim("analytics.ts"),
};
// Modules swapped wherever they are imported from (relative or aliased).
const SWAPS = [
  [/(^|\/)providers\/service-worker$|^\.\/service-worker$/, shim("service-worker.tsx")],
];

// Absolute asset paths ("/3d/…") become relative so they load next to the page.
const ASSET_DIRS = ["3d", "covers", "schools", "brands", "figures", "images", "icons"];
const ASSET_RE = new RegExp(`(["'\`])/(${ASSET_DIRS.join("|")})/`, "g");

const plugin = {
  name: "plusmcq-spa",
  setup(b) {
    const keys = Object.keys(ALIASES).map((k) => k.replace(/[/.]/g, (c) => "\\" + c));
    b.onResolve({ filter: new RegExp(`^(${keys.join("|")})$`) }, (args) => ({ path: ALIASES[args.path] }));
    for (const [filter, path] of SWAPS) b.onResolve({ filter }, () => ({ path }));
    b.onResolve({ filter: /^next\/dist\/compiled\/(react|react-dom|scheduler)/ }, (args) => ({ path: require.resolve(args.path) }));
    b.onResolve({ filter: /\.css$/ }, () => ({ path: "css", namespace: "ignored-css" }));
    b.onLoad({ filter: /.*/, namespace: "ignored-css" }, () => ({ contents: "", loader: "js" }));
    b.onLoad({ filter: /\/src\/.*\.(tsx?)$/ }, (args) => ({
      contents: readFileSync(args.path, "utf8").replace(ASSET_RE, "$1$2/"),
      loader: args.path.endsWith("x") ? "tsx" : "ts",
    }));
  },
};

const js = await build({
  entryPoints: [join(root, "spa/main.tsx")],
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  target: ["es2022", "safari16", "chrome110"],
  minify: true,
  legalComments: "none",
  jsx: "automatic",
  tsconfig: join(root, "tsconfig.json"),
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_API_MODE": "undefined",
    "process.env.NEXT_PUBLIC_API_URL": "undefined",
    "process.env.NEXT_PUBLIC_RELEASE": '"prototype"',
    "process.env.NEXT_PUBLIC_SITE_URL": '""',
    global: "globalThis",
  },
  banner: { js: "var process=globalThis.process||{env:{}};" },
  logLevel: "warning",
  logOverride: { "module-level-directive": "silent", "direct-eval": "silent" },
  plugins: [plugin],
});

// --- CSS ------------------------------------------------------------------------------------
const globals = join(root, "src/app/globals.css");
const tw = await postcss([tailwind({ base: root, optimize: { minify: true } })]).process(readFileSync(globals, "utf8"), { from: globals });

const katexDir = dirname(require.resolve("katex/dist/katex.min.css"));
const katex = readFileSync(join(katexDir, "katex.min.css"), "utf8").replace(
  /src:url\(fonts\/([\w-]+)\.woff2\) format\("woff2"\)(,url\([^)]+\) format\("[^"]+"\))*/g,
  (_, name) => `src:url(data:font/woff2;base64,${readFileSync(join(katexDir, "fonts", name + ".woff2")).toString("base64")}) format("woff2")`,
);
const fonts = `:root{--font-anek:"Anek Bangla";--font-paper-serif:"Noto Serif Bengali"}`;
// The artifact host wraps the page in a small unlayered reset (a 14px system font, white body).
// Unlayered rules beat Tailwind's @layer base, so the app's own body styles are restated here.
const host = `body{font:inherit;background:var(--background);color:var(--foreground)}`;
const css = `${katex}\n${fonts}\n${tw.css}\n${host}`.replace(/<\/style/gi, "<\\/style");

// --- Page -----------------------------------------------------------------------------------
const script = js.outputFiles[0].text.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
const html = `<title>PLUS-MCQ</title>
<meta name="description" content="PLUS-MCQ: MCQ practice, exams and live tests for classes 5 to 12 in Bangladesh. Working prototype.">
<meta name="theme-color" content="#f4f7f3">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Bangla:wdth,wght@75..125,100..800&family=Noto+Serif+Bengali:wght@400;500;600;700&display=swap">
<style>${css}</style>
<div id="plusmcq-root"></div>
<script>${script}</script>
`;

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "index.html"), html);
for (const dir of ASSET_DIRS) {
  const src = join(root, "public", dir);
  if (existsSync(src)) cpSync(src, join(out, dir), { recursive: true });
}
console.log(`dist-spa/index.html ${(html.length / 1024 / 1024).toFixed(2)} MB (js ${(script.length / 1024 / 1024).toFixed(2)} MB, css ${(css.length / 1024).toFixed(0)} KB)`);
