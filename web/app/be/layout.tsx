import { Document } from "@/components/Document";

export { viewport } from "@/lib/metadata";

/** Document of the Belarusian pages. */
export default function Layout({ children }: LayoutProps<"/be">) {
  return <Document locale="be">{children}</Document>;
}
