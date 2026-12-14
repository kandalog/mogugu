import { postSubmission } from "@/backend/handler/submissions";

export function POST(request: Request) {
  return postSubmission(request);
}
