/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route#caching
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest#manifest-object
 * @see https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest
 */
import type { MetadataRoute } from "next";
import icon192 from "@/images/icon-192.png";
import icon512 from "@/images/icon-512.png";
import maskable192 from "@/images/icon-maskable-192.png";
import maskable512 from "@/images/icon-maskable-512.png";
import screenNarrow from "@/images/screen-narrow.png";
import screenWide from "@/images/screen-wide.png";
import { messages } from "@/lib/messages";
import { APP_PATH, NEW_TASK_PATH } from "@/lib/paths";
import { APP_COLORS } from "@/lib/theme-color";

export const dynamic = "force-static";

/** Describes an image with its size. */
function describeImage(image: { src: string; width: number; height: number }) {
  return {
    src: image.src,
    sizes: `${image.width}x${image.height}`,
    type: "image/png",
  };
}

/** Describes the installed app: its name, colors, icons, screenshots and main action. */
function manifest(): MetadataRoute.Manifest {
  const { description, app } = messages.en;
  return {
    id: APP_PATH,
    start_url: APP_PATH,
    scope: "/",
    name: "Kolas",
    short_name: "Kolas",
    description,
    lang: "en",
    display: "standalone",
    background_color: APP_COLORS.light,
    theme_color: APP_COLORS.light,
    icons: [
      ...[icon192, icon512].map(describeImage),
      ...[maskable192, maskable512].map((image) => ({
        ...describeImage(image),
        purpose: "maskable" as const,
      })),
    ],
    screenshots: [
      { ...describeImage(screenWide), form_factor: "wide" },
      { ...describeImage(screenNarrow), form_factor: "narrow" },
    ],
    shortcuts: [{ name: app.newTask, url: NEW_TASK_PATH }],
  };
}

/** Returns the description of the installed app. */
export function GET(): Response {
  return Response.json(manifest(), {
    headers: {
      "cache-control": "public, max-age=0, must-revalidate",
      "content-type": "application/manifest+json",
    },
  });
}
