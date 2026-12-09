import { describe, expect, it } from "vitest";
import { fallbackSwarmPlan, parseSwarmPlan, SWARM_MAX_TASKS } from "@/lib/multi-agent";

describe("parseSwarmPlan", () => {
  it("reads the architect's tasks and roles", () => {
    const tasks = parseSwarmPlan(
      'Blueprint\n<swarmPlan>{"tasks":[{"title":"Build UI","role":"coder"},{"title":"Build","role":"devops"}]}</swarmPlan>',
    );
    expect(tasks?.map((t) => [t.title, t.role])).toEqual([
      ["Build UI", "coder"],
      ["Build", "devops"],
    ]);
  });

  it("always ends with a verification task", () => {
    const tasks = parseSwarmPlan('<swarmPlan>{"tasks":[{"title":"UI","role":"coder"}]}</swarmPlan>');
    expect(tasks?.at(-1)?.role).toBe("devops");
  });

  it("rejects plans without coding work or invalid JSON", () => {
    expect(parseSwarmPlan('<swarmPlan>{"tasks":[{"title":"x","role":"devops"}]}</swarmPlan>')).toBeNull();
    expect(parseSwarmPlan("<swarmPlan>not json</swarmPlan>")).toBeNull();
    expect(parseSwarmPlan("no plan")).toBeNull();
  });

  it("caps the number of tasks", () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ title: `T${i}`, role: "coder" }));
    const tasks = parseSwarmPlan(`<swarmPlan>${JSON.stringify({ tasks: many })}</swarmPlan>`);
    expect(tasks?.length).toBe(SWARM_MAX_TASKS + 1);
  });

  it("falls back to build then verify", () => {
    expect(fallbackSwarmPlan("goal").map((t) => t.role)).toEqual(["coder", "devops"]);
  });
});

import { mergeParallelOutputs, runParallel, swarmBatches } from "@/lib/multi-agent";

describe("parallel coder agents", () => {
  it("groups consecutive coder tasks into one parallel batch", () => {
    const plan = parseSwarmPlan(
      '<swarmPlan>{"tasks":[{"title":"A","role":"coder"},{"title":"B","role":"coder"},{"title":"Check","role":"devops"},{"title":"C","role":"coder"}]}</swarmPlan>',
    )!;
    expect(swarmBatches(plan).map((b) => b.map((t) => t.title))).toEqual([["A", "B"], ["Check"], ["C"], ["Install, build and verify the project"]]);
  });

  it("runs tasks at the same time, up to the limit", async () => {
    let running = 0;
    let peak = 0;
    const out = await runParallel([1, 2, 3, 4, 5], 3, async (n) => {
      running++; peak = Math.max(peak, running);
      await new Promise((r) => setTimeout(r, 10));
      running--;
      return n * 2;
    });
    expect(peak).toBe(3);
    expect(out).toEqual([2, 4, 6, 8, 10]);
  });

  it("merges agent files and reports the same file written twice", () => {
    const merged = mergeParallelOutputs([
      { taskId: "t1", files: { "a.ts": "1", "shared.ts": "x" } },
      { taskId: "t2", files: { "b.ts": "2", "shared.ts": "y" } },
    ]);
    expect(merged.files).toEqual({ "a.ts": "1", "b.ts": "2", "shared.ts": "y" });
    expect(merged.conflicts).toEqual([{ path: "shared.ts", taskIds: ["t1", "t2"] }]);
  });
});
