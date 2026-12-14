"use client";

import { Provider as JotaiProvider } from "jotai";
import { SWRConfig } from "swr";
import { fetcher } from "@/lib/fetcher";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <JotaiProvider>
      <SWRConfig
        value={{ fetcher, revalidateOnFocus: false, shouldRetryOnError: false }}
      >
        {children}
      </SWRConfig>
    </JotaiProvider>
  );
}
