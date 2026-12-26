// components/index.d.ts for a Claude Design system. Run it from ../preview (it holds TypeScript):
//   node ../claude-design/types.mjs <out folder> <system folder> <namespace>
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import path from "node:path";
const ts = createRequire(process.cwd() + "/package.json")("typescript");
const [, , OUT, SRC, NS] = process.argv, T = process.cwd() + "/node_modules/@types";
const opts = { declaration: true, emitDeclarationOnly: true, jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, skipLibCheck: true, typeRoots: [T], types: [], baseUrl: process.cwd(), paths: { react: [T + "/react"], "react/*": [T + "/react/*"] } };
const parts = [], host = ts.createCompilerHost(opts);
host.writeFile = (f, text) => { const i = path.resolve(f).replaceAll("\\", "/"); if (i.includes(path.resolve(SRC).replaceAll("\\", "/"))) parts.push([i.includes("/icons/") ? 0 : 1, text]); };
ts.createProgram([SRC + "/react/index.tsx"], opts, host).emit();
const body = parts.sort((a, b) => a[0] - b[0]).map((p) => p[1]).join("\n").replace(/^(import .*|export \* from .*|export \{.*\};?)\r?\n/gm, "");
writeFileSync(OUT + "/project/components/index.d.ts", `// window.${NS}: every export below. Generated from the React sources.\n${body}`);
console.log(parts.length, "files,", body.length, "bytes");
