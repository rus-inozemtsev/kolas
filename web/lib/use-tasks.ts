/**
 * @see https://swr.vercel.app/docs/pagination#useswrinfinite
 */
import useSWRInfinite from "swr/infinite";
import { load } from "@/lib/api";
import type { Status, TaskPage } from "@/lib/types";

/** Conditions that the tasks of a list meet. */
export interface TaskFilter {
  teamId: string;
  status: Status;
  query: string;
  assigneeId: string | null;
}

/**
 * Loads the tasks of one column.
 *
 * - builds the address of each page from the number of loaded tasks
 * - returns the loaded tasks and the actions with the list
 */
export function useTasks({ teamId, status, query, assigneeId }: TaskFilter) {
  const { data, error, isLoading, isValidating, setSize, mutate } =
    useSWRInfinite<TaskPage>(
      (index: number, previous: TaskPage | null) => {
        if (previous && !previous.hasMore) {
          return null;
        }
        const params = new URLSearchParams({ status });
        if (query) {
          params.set("q", query);
        }
        if (assigneeId) {
          params.set("assignee", assigneeId);
        }
        if (previous) {
          params.set("offset", String(index * previous.items.length));
        }
        return `/api/teams/${teamId}/tasks?${params}`;
      },
      load,
      { revalidateAll: true },
    );
  return {
    status,
    tasks: data?.flatMap(({ items }) => items) ?? [],
    hasMore: data?.at(-1)?.hasMore ?? false,
    hasError: Boolean(error),
    isLoading,
    isValidating,
    showMore: () => setSize((size) => size + 1),
    refresh: () => mutate(),
  };
}

/** Loaded tasks of one column. */
export type TaskList = ReturnType<typeof useTasks>;
