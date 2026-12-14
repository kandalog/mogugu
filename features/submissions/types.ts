export type {
  SubmissionInput,
  SubmissionValues,
} from "@/lib/validations/submission";

export type SubmitResponse = { ok: true };

export type ChipOption<T extends string> = { value: T; label: string };

export type ChipGroupProps<T extends string> = {
  label: string;
  options: ChipOption<T>[];
  value: T | null | undefined;
  onChange: (value: T | null) => void;
};

export type FlowStepProps = {
  tone: string;
  label: string;
  icon: React.ReactNode;
};
