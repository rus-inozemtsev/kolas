/**
 * @see https://lucide.dev/guide/packages/lucide-react
 * @see https://tailwindcss.com/docs/responsive-design#container-queries
 */
import { Plus } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { boardPath, NEW_TASK_PARAM } from "@/lib/paths";

/** Properties of the button. */
interface NewTaskButtonProps {
  teamId: string;
  /** Tells whether the board is open, which has the form of a new task. */
  isBoard: boolean;
}

/**
 * Button of the toolbar that opens the form of a new task.
 *
 * - opens the board first if another section is open
 * - keeps only the icon if the toolbar is narrow
 */
export function NewTaskButton({ teamId, isBoard }: NewTaskButtonProps) {
  const { texts } = useApp();
  const button = {
    "data-key": "KeyN ⌃⌥KeyN ⌘KeyN",
    "data-hint": "N",
    "aria-label": texts.newTask,
    className:
      "ui-button ui-button-quiet @max-4xl:w-control @max-4xl:p-0 @max-4xl:pointer-coarse:w-touch",
    children: (
      <>
        <Plus aria-hidden className="size-4" />
        <span data-caption className="@max-4xl:hidden">
          {texts.newTask}
        </span>
      </>
    ),
  };
  return isBoard ? (
    <button type="button" data-compose {...button} />
  ) : (
    <AppLink href={boardPath(teamId, { [NEW_TASK_PARAM]: "1" })} {...button} />
  );
}
