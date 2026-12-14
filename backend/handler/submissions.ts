import { z } from "zod";
import {
  readGoogleFormConfig,
  type SubmissionGatewayPort,
} from "@/backend/domain/submission";
import {
  ConsoleSubmissionGateway,
  GoogleFormSubmissionGateway,
} from "@/backend/repository/GoogleFormSubmissionGateway";
import { SubmitStoreUseCase } from "@/backend/usecases/SubmitStoreUseCase";
import { submissionSchema } from "@/lib/validations/submission";
import { jsonError, NO_STORE } from "./http";

/** 送信先を決める。本番でGoogleフォームが未設定なら null */
export function resolveGateway(
  env: Record<string, string | undefined> = process.env,
): SubmissionGatewayPort | null {
  const config = readGoogleFormConfig(env);
  if (config) return new GoogleFormSubmissionGateway(config);
  if (env.NODE_ENV !== "production") return new ConsoleSubmissionGateway();
  return null;
}

/** POST /api/submissions：新しい店の投稿を受け付ける */
export async function postSubmission(
  request: Request,
  gateway: SubmissionGatewayPort | null = resolveGateway(),
): Promise<Response> {
  // JSON 以外は受け付けない（ほかのサイトのフォームから送らせることを防ぐ）
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return jsonError(415, "JSON で送ってください");
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "送られた内容を読み取れませんでした");
  }

  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      400,
      "入力に誤りがあります",
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  if (!gateway) {
    console.error("[POST /api/submissions] Googleフォームの設定がありません");
    return jsonError(
      503,
      "いまは受け付けを止めています。時間をおいてためしてください。",
    );
  }

  try {
    await new SubmitStoreUseCase(gateway).execute(parsed.data);
    return Response.json({ ok: true }, { status: 201, headers: NO_STORE });
  } catch (error) {
    console.error("[POST /api/submissions]", error);
    return jsonError(
      502,
      "送信できませんでした。少し待ってから、もう一度ためしてください。",
    );
  }
}
