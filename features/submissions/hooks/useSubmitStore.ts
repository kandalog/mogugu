import useSWRMutation from "swr/mutation";
import { postJson } from "@/lib/fetcher";
import type { SubmissionValues, SubmitResponse } from "../types";

/** 「店を教える」の送信 */
export function useSubmitStore() {
  return useSWRMutation<SubmitResponse, Error, string, SubmissionValues>(
    "/api/submissions",
    (url: string, { arg }: { arg: SubmissionValues }) =>
      postJson<SubmitResponse>(url, arg),
  );
}
