"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const noopSubscribe = () => () => {};

/**
 * Renders children only in the browser. The fleet simulation reads the clock and
 * random jitter, so server and client output would never match during hydration.
 */
export default function ClientOnly({ children }: { children: ReactNode }) {
  const isClient = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  return isClient ? children : <PageSkeleton />;
}

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <div className="h-6 w-56 rounded-md bg-subtle" />
        <div className="h-4 w-96 max-w-full rounded-md bg-subtle" />
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card h-[124px]" />
        ))}
      </div>
      <div className="card h-[420px]" />
    </div>
  );
}
