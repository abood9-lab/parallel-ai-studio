/** Multi-language preview: picks the program to run and how (in the browser or in the cloud sandbox). */
import type { WorkspaceFile } from "@/lib/types";

export type RunnerKind = "browser-js" | "browser-ts" | "python" | "markdown" | "svg" | "json" | "sandbox";

export interface RunnerLanguage {
  id: string;
  label: string;
  extensions: string[];
  /** Entry file names checked first, in order. */
  entries: string[];
  kind: RunnerKind;
  /** Shell command for the sandbox; {file} is the entry path, {dir} its folder, {base} its name without extension. */
  command?: string;
}

export const RUNNER_LANGUAGES: readonly RunnerLanguage[] = [
  { id: "python", label: "Python", extensions: ["py"], entries: ["main.py", "app.py", "src/main.py"], kind: "python" },
  { id: "javascript", label: "JavaScript", extensions: ["js", "mjs", "cjs"], entries: ["index.js", "main.js", "src/index.js"], kind: "browser-js" },
  { id: "typescript", label: "TypeScript", extensions: ["ts"], entries: ["index.ts", "main.ts", "src/index.ts"], kind: "browser-ts" },
  { id: "go", label: "Go", extensions: ["go"], entries: ["main.go", "cmd/main.go"], kind: "sandbox", command: "cd {dir} && go run ." },
  { id: "rust", label: "Rust", extensions: ["rs"], entries: ["src/main.rs", "main.rs"], kind: "sandbox", command: "if [ -f Cargo.toml ]; then cargo run -q; else rustc -o /tmp/main {file} && /tmp/main; fi" },
  { id: "java", label: "Java", extensions: ["java"], entries: ["Main.java", "src/Main.java"], kind: "sandbox", command: "java {file}" },
  { id: "kotlin", label: "Kotlin", extensions: ["kt"], entries: ["Main.kt", "main.kt"], kind: "sandbox", command: "kotlinc {file} -include-runtime -d /tmp/main.jar && java -jar /tmp/main.jar" },
  { id: "c", label: "C", extensions: ["c"], entries: ["main.c"], kind: "sandbox", command: "gcc -O1 -o /tmp/main $(find . -name '*.c' -not -path './node_modules/*') -lm && /tmp/main" },
  { id: "cpp", label: "C++", extensions: ["cpp", "cc", "cxx"], entries: ["main.cpp", "main.cc"], kind: "sandbox", command: "g++ -std=c++17 -O1 -o /tmp/main $(find . -name '*.cpp' -o -name '*.cc' | grep -v node_modules) && /tmp/main" },
  { id: "csharp", label: "C#", extensions: ["cs"], entries: ["Program.cs"], kind: "sandbox", command: "dotnet run" },
  { id: "ruby", label: "Ruby", extensions: ["rb"], entries: ["main.rb", "app.rb"], kind: "sandbox", command: "ruby {file}" },
  { id: "php", label: "PHP", extensions: ["php"], entries: ["index.php", "main.php"], kind: "sandbox", command: "php {file}" },
  { id: "swift", label: "Swift", extensions: ["swift"], entries: ["main.swift"], kind: "sandbox", command: "swift {file}" },
  { id: "dart", label: "Dart", extensions: ["dart"], entries: ["bin/main.dart", "main.dart", "lib/main.dart"], kind: "sandbox", command: "dart run {file}" },
  { id: "lua", label: "Lua", extensions: ["lua"], entries: ["main.lua"], kind: "sandbox", command: "lua {file}" },
  { id: "r", label: "R", extensions: ["r", "R"], entries: ["main.R", "main.r"], kind: "sandbox", command: "Rscript {file}" },
  { id: "perl", label: "Perl", extensions: ["pl"], entries: ["main.pl"], kind: "sandbox", command: "perl {file}" },
  { id: "bash", label: "Shell", extensions: ["sh"], entries: ["main.sh", "run.sh"], kind: "sandbox", command: "bash {file}" },
  { id: "scala", label: "Scala", extensions: ["scala"], entries: ["Main.scala"], kind: "sandbox", command: "scala {file}" },
  { id: "haskell", label: "Haskell", extensions: ["hs"], entries: ["Main.hs", "main.hs"], kind: "sandbox", command: "runghc {file}" },
  { id: "elixir", label: "Elixir", extensions: ["ex", "exs"], entries: ["main.exs"], kind: "sandbox", command: "elixir {file}" },
  { id: "sql", label: "SQL", extensions: ["sql"], entries: ["schema.sql", "main.sql"], kind: "sandbox", command: "sqlite3 :memory: < {file}" },
  { id: "markdown", label: "Markdown", extensions: ["md", "markdown"], entries: ["README.md"], kind: "markdown" },
  { id: "svg", label: "SVG", extensions: ["svg"], entries: [], kind: "svg" },
  { id: "json", label: "JSON", extensions: ["json"], entries: [], kind: "json" },
];

export interface RunnerTarget {
  path: string;
  language: RunnerLanguage;
  command: string;
}

const extensionOf = (path: string) => path.split("/").pop()?.split(".").slice(1).pop() ?? "";

export function languageForPath(path: string): RunnerLanguage | null {
  const ext = extensionOf(path);
  if (!ext) return null;
  return RUNNER_LANGUAGES.find((language) => language.extensions.includes(ext) || language.extensions.includes(ext.toLowerCase())) ?? null;
}

const shellQuote = (value: string) => `'${value.replace(/'/g, `'\\''`)}'`;

export function runnerCommand(language: RunnerLanguage, path: string): string {
  const template = language.command ?? (language.kind === "python" ? "python3 {file}" : language.kind === "browser-ts" ? "npx -y tsx {file}" : "node {file}");
  const slash = path.lastIndexOf("/");
  const dir = slash >= 0 ? path.slice(0, slash) : ".";
  const base = path.slice(slash + 1).replace(/\.[^.]+$/, "");
  return template.replace(/\{file\}/g, shellQuote(path)).replace(/\{dir\}/g, shellQuote(dir)).replace(/\{base\}/g, shellQuote(base));
}

const IGNORED = /(^|\/)(node_modules|dist|build|\.git|target|vendor)\//;
/** Config-like files that are never the program to run. */
const NOT_ENTRY = /(^|\/)(package(-lock)?\.json|tsconfig[^/]*\.json|vite\.config\.[jt]s|tailwind\.config\.[jt]s|postcss\.config\.[jt]s|eslint[^/]*|\.[^/]+)$/;

/** Finds the program to preview when the project has no web page. `preferred` (the open file) wins when runnable. */
export function detectRunnable(files: Record<string, WorkspaceFile>, preferred?: string): RunnerTarget | null {
  const paths = Object.keys(files).filter((path) => !IGNORED.test(path) && !NOT_ENTRY.test(path));
  const target = (path: string): RunnerTarget | null => {
    const language = languageForPath(path);
    return language ? { path, language, command: runnerCommand(language, path) } : null;
  };
  if (preferred && paths.includes(preferred)) {
    const chosen = target(preferred);
    if (chosen) return chosen;
  }
  // Programming languages before documents and data files.
  const ranked = [...RUNNER_LANGUAGES].sort((a, b) => Number(["markdown", "svg", "json"].includes(a.kind)) - Number(["markdown", "svg", "json"].includes(b.kind)));
  for (const language of ranked) {
    const entry = language.entries.find((name) => files[name]);
    if (entry) return target(entry);
  }
  for (const language of ranked) {
    const match = paths.find((path) => language.extensions.includes(extensionOf(path)));
    if (match) return target(match);
  }
  return null;
}

const escapeScript = (code: string) => JSON.stringify(code).replace(/</g, "\\u003c");

const CONSOLE_BRIDGE = `<script>
(function(){const out=document.getElementById('out');const send=(level,args)=>{const text=args.map(a=>{try{return typeof a==='string'?a:JSON.stringify(a,null,2)}catch{return String(a)}}).join(' ');const line=document.createElement('div');line.className='l '+level;line.textContent=text;out.appendChild(line);parent.postMessage({source:'codzer-runner',level,text},'*');};
['log','info','warn','error'].forEach(k=>{const o=console[k];console[k]=(...a)=>{send(k,a);o.apply(console,a)}});
window.addEventListener('error',e=>send('error',[e.message]));window.addEventListener('unhandledrejection',e=>send('error',[String(e.reason)]));
window.__done=(ok)=>parent.postMessage({source:'codzer-runner',done:true,ok},'*');})();
</script>`;

const RUNNER_STYLE = `<style>:root{color-scheme:dark}body{margin:0;background:#0b0d12;color:#e6e8ee;font:13px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace}#out{padding:16px;white-space:pre-wrap;word-break:break-word}.l{padding:1px 0}.warn{color:#f5c26b}.error{color:#ff7a85}.sys{color:#7c8397}</style>`;

/** A self-contained page that runs browser-capable languages and streams output to the parent. */
export function buildRunnerHtml(kind: RunnerKind, code: string, compiled?: string): string {
  const shell = (body: string) => `<!doctype html><html><head><meta charset="utf-8">${RUNNER_STYLE}</head><body><div id="out"></div>${CONSOLE_BRIDGE}${body}</body></html>`;
  switch (kind) {
    case "python":
      return shell(`<script src="https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js"></script><script>
(async()=>{const s=document.createElement('div');s.className='l sys';s.textContent='Loading Python…';document.getElementById('out').appendChild(s);
try{const py=await loadPyodide({stdout:t=>console.log(t),stderr:t=>console.error(t)});s.remove();const src=${escapeScript(code)};
try{await py.loadPackagesFromImports(src)}catch{}await py.runPythonAsync(src);window.__done(true)}catch(e){console.error(String(e&&e.message||e));window.__done(false)}})();
</script>`);
    case "browser-js":
    case "browser-ts":
      return shell(`<script type="module">try{${(compiled ?? code).replace(/<\/script/gi, "<\\/script")}\n;window.__done(true)}catch(e){console.error(String(e&&e.stack||e));window.__done(false)}</script>`);
    case "svg":
      return `<!doctype html><html><body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#f6f7f9">${code.replace(/<script[\s\S]*?<\/script>/gi, "")}</body></html>`;
    case "json": {
      let pretty = code;
      try { pretty = JSON.stringify(JSON.parse(code), null, 2); } catch { /* show as is */ }
      return shell(`<script>document.getElementById('out').textContent=${escapeScript(pretty)}</script>`);
    }
    default:
      return shell("");
  }
}
