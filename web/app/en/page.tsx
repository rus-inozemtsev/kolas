import { HomePage } from "@/components/HomePage";
import { homeMetadata } from "@/lib/metadata";

export const generateMetadata = () => homeMetadata("en");

export default function Page({ searchParams }: PageProps<"/en">) {
  return <HomePage locale="en" searchParams={searchParams} />;
}
