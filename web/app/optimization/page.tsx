import type { Metadata } from "next";
import ClientOnly from "@/components/ClientOnly";
import OptimizationLab from "@/components/OptimizationLab";

export const metadata: Metadata = { title: "Optimization Lab" };

export default function OptimizationLabPage() {
  return (
    <ClientOnly>
      <OptimizationLab />
    </ClientOnly>
  );
}
