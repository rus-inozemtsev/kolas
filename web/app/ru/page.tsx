import { Landing } from "@/components/Landing";
import { homeMetadata } from "@/lib/metadata";

export const metadata = homeMetadata("ru");

export default function Page() {
  return <Landing locale="ru" />;
}
