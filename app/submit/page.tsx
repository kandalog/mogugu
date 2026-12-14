import type { Metadata } from "next";
import { SubmitPage } from "@/features/submissions/components/SubmitPage";

export const metadata: Metadata = { title: "店を教える" };

export default function Page() {
  return <SubmitPage />;
}
