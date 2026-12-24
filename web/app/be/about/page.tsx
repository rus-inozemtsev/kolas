import { AboutPage } from "@/components/AboutPage";
import { homeMetadata } from "@/lib/metadata";

export const generateMetadata = () => homeMetadata("be");

export default function Page() {
  return <AboutPage locale="be" />;
}
