import { AboutPage } from "@/components/AboutPage";
import { homeMetadata } from "@/lib/metadata";

export const generateMetadata = () => homeMetadata("ru");

export default function Page() {
  return <AboutPage locale="ru" />;
}
