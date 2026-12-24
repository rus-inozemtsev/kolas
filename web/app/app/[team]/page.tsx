/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/page
 */
import type { Metadata } from "next";
import { WorkspacePage } from "@/components/WorkspacePage";
import { boardPath } from "@/lib/paths";
import { requireSession } from "@/lib/session";

/** Properties of the page. */
type Props = PageProps<"/app/[team]">;

/** Returns the address of the page with the parameters that have one value. */
async function readAddress({ params, searchParams }: Props): Promise<string> {
  const [{ team }, values] = await Promise.all([params, searchParams]);
  const query = Object.fromEntries(
    Object.entries(values).filter(([, value]) => typeof value === "string"),
  );
  return boardPath(team, query);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { team: teamId } = await props.params;
  const { teams } = await requireSession(await readAddress(props));
  return { title: teams.find(({ id }) => id === teamId)?.name };
}

/** Board of a team with the open task. */
export default async function Page(props: Props) {
  return <WorkspacePage address={await readAddress(props)} />;
}
