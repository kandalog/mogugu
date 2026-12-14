import { BaseUseCase } from "@/lib/base/BaseUseCase";
import type { SubmissionGatewayPort } from "@/backend/domain/submission";
import type { SubmissionValues } from "@/lib/validations/submission";

export class SubmitStoreUseCase extends BaseUseCase<SubmissionValues, void> {
  constructor(private readonly gateway: SubmissionGatewayPort) {
    super();
  }

  async execute(values: SubmissionValues): Promise<void> {
    // おとり欄に何か入っていればボットとみなし、送ったふりをして捨てる
    if (values.website) return;
    await this.gateway.send(values);
  }
}
