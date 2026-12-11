import type { Metadata } from "next";
import ClientOnly from "@/components/ClientOnly";
import MlInsights from "@/components/MlInsights";

export const metadata: Metadata = { title: "ML Insights" };

export default function MlInsightsPage() {
  return (
    <ClientOnly>
      <MlInsights />
    </ClientOnly>
  );
}
