import type { Metadata } from "next";
import ClientOnly from "@/components/ClientOnly";
import FieldOps from "@/components/FieldOps";

export const metadata: Metadata = { title: "Field Ops" };

export default function FieldOpsPage() {
  return (
    <ClientOnly>
      <FieldOps />
    </ClientOnly>
  );
}
