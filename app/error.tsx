"use client";

import { useEffect } from "react";
import { BrandHeader } from "@/features/layout/components/BrandHeader";
import { LoadError } from "@/features/status/components/LoadError";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <BrandHeader variant="standalone" />
      <LoadError onRetry={retry} />
    </div>
  );
}
