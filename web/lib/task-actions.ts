import type { Task } from "@/lib/types";
import { workspace } from "@/lib/workspace";

/** Fields of a task that the user changes. */
export type TaskChange = Partial<
  Pick<Task, "title" | "description" | "status" | "assigneeId">
>;

/** Creates a task on the device and returns its identifier. The service gives it a number later. */
export function createTask(
  teamId: string,
  fields: Pick<Task, "title" | "status" | "assigneeId">,
): string {
  const id = crypto.randomUUID();
  workspace().create(teamId, "task", id, {
    ...fields,
    description: "",
    createdAt: new Date().toISOString(),
  });
  return id;
}

/** Changes fields of a task on the device. */
export function updateTask(
  teamId: string,
  taskId: string,
  change: TaskChange,
): void {
  workspace().update(teamId, "task", taskId, change);
}
