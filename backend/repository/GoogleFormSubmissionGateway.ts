import {
  buildGoogleFormBody,
  type GoogleFormConfig,
  type SubmissionGatewayPort,
} from "@/backend/domain/submission";
import type { SubmissionValues } from "@/lib/validations/submission";

/** 投稿を Googleフォームに送る。回答はフォームの回答先スプレッドシートに入る */
export class GoogleFormSubmissionGateway implements SubmissionGatewayPort {
  constructor(
    private readonly config: GoogleFormConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async send(values: SubmissionValues): Promise<void> {
    const res = await this.fetchImpl(this.config.actionUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: buildGoogleFormBody(this.config, values).toString(),
      redirect: "manual",
    });
    // formResponse は成功すると 200（または完了画面へのリダイレクト）を返す
    if (!(res.ok || (res.status >= 300 && res.status < 400))) {
      throw new Error(`Googleフォームへの送信に失敗しました: ${res.status}`);
    }
  }
}

/** Googleフォームが未設定の開発環境で使う。送らずにログへ出すだけ */
export class ConsoleSubmissionGateway implements SubmissionGatewayPort {
  async send(values: SubmissionValues): Promise<void> {
    console.info(
      "[dev] 投稿を受け取りました（Googleフォーム未設定のため送信していません）",
      values,
    );
  }
}
