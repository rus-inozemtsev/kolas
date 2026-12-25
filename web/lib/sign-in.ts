import { DESKTOP_PATHS } from "@/lib/paths";
import { isDesktop } from "@/lib/platform";

/** Opens the sign-in: the website asks for it when the page opens again, the Mac app has its own window. */
export function signIn(): void {
  if (isDesktop()) {
    window.location.assign(DESKTOP_PATHS.signIn);
  } else {
    window.location.reload();
  }
}
