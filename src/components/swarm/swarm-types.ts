import type { SwarmRole, SwarmTask } from "@/lib/multi-agent";

export type SwarmActor = SwarmRole | "supervisor";

export interface SwarmCommandLog {
  command: string;
  exitCode: number;
  output: string;
}

export interface SwarmView {
  active: SwarmActor;
  status: string;
  round: number;
  tasks: SwarmTask[];
  startedAt: number;
  daytona: "idle" | "starting" | "ready" | "error";
  logs: SwarmCommandLog[];
  paused: boolean;
  awaitingApproval: boolean;
  fixes: number;
  /** Coder agents running at the same time in the current parallel batch. */
  lanes: SwarmLane[];
  conflicts: number;
}

export interface SwarmLane {
  taskId: string;
  title: string;
  state: "working" | "done" | "failed";
  chars: number;
}

