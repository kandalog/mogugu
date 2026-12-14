export type {
  SubmissionInput,
  SubmissionValues,
} from "@/lib/validations/submission";

export type SubmitResponse = { ok: true };

export type ChipOption<T extends string> = { value: T; label: string };
