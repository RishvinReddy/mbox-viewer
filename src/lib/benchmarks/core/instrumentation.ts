import { useMailVaultStore } from "@/store";
import { getBenchmarkObserver } from "./observer";
import { TaskMeasurementType } from "../types";

export function recordWorkflowTask(
  taskType: TaskMeasurementType,
  durationMs?: number,
  success: boolean = true
): void {
  const enabled = useMailVaultStore.getState().benchmarkMode;
  if (!enabled) return;

  const observer = getBenchmarkObserver(true);
  observer.recordTask(taskType, durationMs, success);
}
