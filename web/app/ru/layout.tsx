import { Document } from "@/components/Document";

export { viewport } from "@/lib/metadata";

/** Document of the Russian pages. */
export default function Layout({ children }: LayoutProps<"/ru">) {
  return <Document locale="ru">{children}</Document>;
}
