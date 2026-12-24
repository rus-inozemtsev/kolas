import type { AppMessages } from "@/lib/messages";

/** Texts of the errors of the API. */
export type ErrorTexts = Pick<
  AppMessages,
  | "offline"
  | "fileTooLarge"
  | "inviteInvalid"
  | "taskMissing"
  | "signInToSync"
  | "failed"
>;

/** Returns the text of an API error for the user. */
export function errorText(texts: ErrorTexts, code: string): string {
  switch (code) {
    case "offline":
      return texts.offline;
    case "unauthorized":
      return texts.signInToSync;
    case "file_too_large":
      return texts.fileTooLarge;
    case "invite_not_found":
      return texts.inviteInvalid;
    case "task_not_found":
      return texts.taskMissing;
    default:
      return texts.failed;
  }
}
