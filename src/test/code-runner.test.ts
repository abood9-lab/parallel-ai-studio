import { describe, expect, it } from "vitest";
import { detectRunnable, languageForPath, runnerCommand, RUNNER_LANGUAGES } from "@/lib/code-runner";

const f = (paths: string[]) => Object.fromEntries(paths.map((path) => [path, { path, content: "", language: "" }]));

describe("multi-language preview", () => {
  it("finds the entry program for many languages", () => {
    expect(detectRunnable(f(["main.py", "README.md"]))?.language.id).toBe("python");
    expect(detectRunnable(f(["go.mod", "main.go"]))?.language.id).toBe("go");
    expect(detectRunnable(f(["Cargo.toml", "src/main.rs"]))?.language.id).toBe("rust");
    expect(detectRunnable(f(["src/Main.java"]))?.language.id).toBe("java");
    expect(detectRunnable(f(["main.cpp"]))?.language.id).toBe("cpp");
    expect(detectRunnable(f(["index.php"]))?.language.id).toBe("php");
  });

  it("prefers the open file and skips config files", () => {
    expect(detectRunnable(f(["main.py", "tools/x.rb"]), "tools/x.rb")?.path).toBe("tools/x.rb");
    expect(detectRunnable(f(["package.json", "tsconfig.json"]))).toBeNull();
  });

  it("puts code before documents", () => {
    expect(detectRunnable(f(["README.md", "app.rb"]))?.language.id).toBe("ruby");
  });

  it("quotes file paths in sandbox commands", () => {
    const ruby = languageForPath("my app.rb")!;
    expect(runnerCommand(ruby, "my app.rb")).toBe("ruby 'my app.rb'");
  });

  it("supports at least 20 languages", () => {
    expect(RUNNER_LANGUAGES.length).toBeGreaterThanOrEqual(20);
  });
});
