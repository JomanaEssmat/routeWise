import type { Metadata } from "next";
import ClientOnly from "@/components/ClientOnly";
import CommandCenter from "@/components/CommandCenter";

// The layout's title template only reaches child segments, so the root page sets its full title.
export const metadata: Metadata = { title: { absolute: "Command Center · RouteWise" } };

export default function CommandCenterPage() {
  return (
    <ClientOnly>
      <CommandCenter />
    </ClientOnly>
  );
}
