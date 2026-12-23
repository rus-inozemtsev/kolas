import { Document } from "@/components/Document";

export { viewport } from "@/lib/metadata";

/** Document of the English pages. */
export default function Layout({ children }: LayoutProps<"/">) {
  return <Document locale="en">{children}</Document>;
}
