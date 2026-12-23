import { HomePage } from "@/components/HomePage";
import { homeMetadata } from "@/lib/metadata";

export const generateMetadata = () => homeMetadata("ru");

export default function Page() {
  return <HomePage locale="ru" />;
}
