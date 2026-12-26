// bundle.js for a Claude Design system. Run it from ../../vaultnoir/preview (it holds esbuild):
//   node ../../<system>/claude-design/build.mjs <out folder> <system folder> <namespace> <Component,Component,...>
import { createRequire } from "node:module";
const { build } = createRequire(process.cwd() + "/package.json")("esbuild");
const [, , OUT, SRC, NS, NAMES] = process.argv;
await build({
  entryPoints: [SRC + "/react/index.tsx"], bundle: true, format: "iife", globalName: NS, minify: true,
  jsx: "transform", jsxFactory: "React.createElement", jsxFragment: "React.Fragment", charset: "utf8",
  banner: { js: `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: NS, components: NAMES.split(",").map((name) => ({ name })) })} */\nvar React = window.React;` },
  footer: { js: `window.${NS} = ${NS};` },
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{ name: "globals", setup(b) {
    b.onResolve({ filter: /^react(-dom)?(\/.*)?$/ }, (a) => ({ path: a.path, namespace: "g" }));
    b.onLoad({ filter: /.*/, namespace: "g" }, (a) => ({ contents: `module.exports = ${a.path.startsWith("react-dom") ? "window.ReactDOM" : "window.React"};`, loader: "js" }));
  } }],
  outfile: OUT + "/project/components/bundle.js", logLevel: "warning",
});
