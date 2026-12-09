import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Cloud, Cpu, Loader2, Play, Square, Terminal } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { buildRunnerHtml, detectRunnable, RUNNER_LANGUAGES, runnerCommand } from "@/lib/code-runner";
import { sandboxAction } from "@/lib/workspace.functions";
import { runSandboxCommand } from "@/lib/sandbox-run";
import type { WorkspaceFile } from "@/lib/types";

interface OutputLine {
  level: "log" | "info" | "warn" | "error" | "sys";
  text: string;
}

/** Preview for projects without a web page: runs the program in any language and shows its output. */
export function CodeRunnerPreview({
  files,
  ensureProject,
  onLog,
}: {
  files: Record<string, WorkspaceFile>;
  ensureProject: () => Promise<string>;
  onLog: (level: "log" | "warn" | "error", text: string) => void;
}) {
  const candidates = useMemo(
    () => Object.keys(files).filter((path) => detectRunnable({ [path]: files[path]! })),
    [files],
  );
  const [chosen, setChosen] = useState("");
  const target = useMemo(() => detectRunnable(files, chosen || undefined), [files, chosen]);
  const [lines, setLines] = useState<OutputLine[]>([]);
  const [running, setRunning] = useState(false);
  const [runHtml, setRunHtml] = useState("");
  const [runKey, setRunKey] = useState(0);
  const [exitCode, setExitCode] = useState<number | null>(null);
  const stopRef = useRef(false);
  const sandbox = useServerFn(sandboxAction);
  const kind = target?.language.kind;
  const inBrowser = kind === "python" || kind === "browser-js" || kind === "browser-ts";
  const push = useCallback((line: OutputLine) => setLines((previous) => [...previous.slice(-499), line]), []);

  useEffect(() => {
    const listener = (event: MessageEvent) => {
      const data = event.data as { source?: string; level?: OutputLine["level"]; text?: string; done?: boolean; ok?: boolean };
      if (data?.source !== "codzer-runner") return;
      if (data.done) { setRunning(false); setExitCode(data.ok ? 0 : 1); return; }
      if (data.text !== undefined && data.level) {
        push({ level: data.level, text: data.text });
        if (data.level === "error" || data.level === "warn" || data.level === "log") onLog(data.level, data.text);
      }
    };
    window.addEventListener("message", listener);
    return () => window.removeEventListener("message", listener);
  }, [push, onLog]);

  const run = useCallback(async () => {
    if (!target) return;
    setLines([]);
    setExitCode(null);
    stopRef.current = false;
    setRunning(true);
    const code = files[target.path]?.content ?? "";
    try {
      if (target.language.kind === "browser-ts") {
        const { transpileTs } = await import("@/lib/preview-bundler");
        setRunHtml(buildRunnerHtml("browser-ts", code, await transpileTs(code)));
        setRunKey((key) => key + 1);
        return;
      }
      if (target.language.kind === "python" || target.language.kind === "browser-js") {
        setRunHtml(buildRunnerHtml(target.language.kind, code));
        setRunKey((key) => key + 1);
        return;
      }
      // Compiled and server languages run in the cloud sandbox.
      push({ level: "sys", text: "Starting cloud sandbox…" });
      const projectId = await ensureProject();
      let state = await sandbox({ data: { projectId, action: "connect" } });
      for (let i = 0; i < 60 && state.state !== "started" && !stopRef.current; i++) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        state = await sandbox({ data: { projectId, action: "status" } });
      }
      if (state.state !== "started") throw new Error("The cloud sandbox did not start in time.");
      push({ level: "sys", text: "Syncing files…" });
      await sandbox({ data: { projectId, action: "sync" } });
      push({ level: "sys", text: `$ ${target.command}` });
      const result = await runSandboxCommand(
        (input) => sandbox({ data: { projectId, ...input } }),
        target.command,
        undefined,
        { cancelled: () => stopRef.current },
      );
      for (const text of result.output.split("\n")) push({ level: result.exitCode === 0 ? "log" : "error", text });
      if (result.exitCode !== 0) onLog("error", result.output.slice(-2000));
      setExitCode(result.exitCode);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Run failed";
      push({ level: "error", text: message });
      onLog("error", message);
      setExitCode(1);
    } finally {
      if (!(target.language.kind === "python" || target.language.kind === "browser-js" || target.language.kind === "browser-ts")) setRunning(false);
    }
  }, [target, files, ensureProject, sandbox, push, onLog]);

  // Browser languages run automatically whenever the program changes.
  const source = target ? files[target.path]?.content : undefined;
  useEffect(() => {
    if (!inBrowser) return;
    const timer = setTimeout(() => void run(), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target?.path, source, inBrowser]);

  if (!target) {
    return (
      <div className="relative z-10 max-w-sm text-center">
        <Terminal className="mx-auto size-8 text-muted-foreground" />
        <p className="mt-3 text-sm text-muted-foreground">Nothing to preview yet. Supported: {RUNNER_LANGUAGES.map((l) => l.label).join(", ")}.</p>
      </div>
    );
  }

  const content = files[target.path]?.content ?? "";
  const isDocument = kind === "markdown" || kind === "svg" || kind === "json";

  return (
    <div className="runner-window relative z-10 flex size-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-elevated">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="runner-badge inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
            {inBrowser || isDocument ? <Cpu className="size-3" /> : <Cloud className="size-3" />}
            {target.language.label}
          </span>
          <select
            aria-label="File to run"
            value={target.path}
            onChange={(event) => setChosen(event.target.value)}
            className="min-w-0 truncate rounded-md border border-input bg-background px-2 py-1 font-mono text-xs text-foreground"
          >
            {candidates.map((path) => <option key={path} value={path}>{path}</option>)}
          </select>
        </div>
        {!isDocument && (
          running ? (
            <Button size="sm" variant="secondary" onClick={() => { stopRef.current = true; setRunning(false); setRunHtml(""); }}>
              <Square className="size-3.5" /> Stop
            </Button>
          ) : (
            <Button size="sm" onClick={() => void run()}>
              <Play className="size-3.5" /> Run
            </Button>
          )
        )}
      </div>

      {kind === "markdown" ? (
        <article dir="auto" className="prose-runner thin-scroll min-h-0 flex-1 overflow-auto px-8 py-6">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </article>
      ) : isDocument ? (
        <iframe title="File preview" sandbox="" srcDoc={buildRunnerHtml(kind ?? "json", content)} className="min-h-0 flex-1 border-0 bg-background" />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col bg-terminal text-terminal-foreground">
          <div className="flex items-center gap-2 border-b border-terminal-border px-4 py-1.5 font-mono text-[11px] text-terminal-muted">
            <Terminal className="size-3" />
            <span className="truncate">{inBrowser ? `runs in your browser · ${target.path}` : `cloud sandbox · ${runnerCommand(target.language, target.path)}`}</span>
            <span className="ms-auto shrink-0">
              {running ? <Loader2 className="size-3 animate-spin" /> : exitCode === null ? "ready" : exitCode === 0 ? "✓ exit 0" : `✕ exit ${exitCode}`}
            </span>
          </div>
          <div role="log" dir="ltr" className="thin-scroll min-h-0 flex-1 overflow-auto px-4 py-3 font-mono text-[12.5px] leading-6">
            {lines.length === 0 && !running && <p className="text-terminal-muted">Press Run to execute {target.path}.</p>}
            {lines.map((line, index) => (
              <pre key={index} className={`whitespace-pre-wrap break-words font-mono ${line.level === "error" ? "text-terminal-danger" : line.level === "warn" ? "text-warning" : line.level === "sys" ? "text-terminal-muted" : ""}`}>
                {line.text}
              </pre>
            ))}
          </div>
          {runHtml && <iframe key={runKey} title="Program runner" sandbox="allow-scripts" srcDoc={runHtml} className="hidden" />}
        </div>
      )}
    </div>
  );
}
