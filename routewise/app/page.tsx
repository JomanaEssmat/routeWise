"use client";

import { useEffect, useState } from "react";
import Shell from "@/components/Shell";

export default function Page() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="grid min-h-screen place-items-center bg-base">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan/20 border-t-cyan" />
          <span className="mono text-[10px] uppercase tracking-[0.25em] text-faint">
            Initializing RouteWise
          </span>
        </div>
      </div>
    );
  }

  return <Shell />;
}
