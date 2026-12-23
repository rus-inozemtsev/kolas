import { HomePage } from "@/components/HomePage";
import { homeMetadata } from "@/lib/metadata";

export const generateMetadata = () => homeMetadata("be");

export default function Page() {
  return <HomePage locale="be" />;
}
