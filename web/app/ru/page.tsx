import { HomePage } from "@/components/HomePage";
import { homeMetadata } from "@/lib/metadata";

export const generateMetadata = () => homeMetadata("ru");

export default function Page({ searchParams }: PageProps<"/ru">) {
  return <HomePage locale="ru" searchParams={searchParams} />;
}
