import { describe, expect, it } from "vitest";
import { buildGoogleFormBody, readGoogleFormConfig } from "./submission";

const env = {
  GOOGLE_FORM_ACTION_URL: "https://docs.google.com/forms/d/e/xxx/formResponse",
  GOOGLE_FORM_ENTRY_NAME: "entry.1",
  GOOGLE_FORM_ENTRY_MAP_URL: "entry.2",
  GOOGLE_FORM_ENTRY_GENRE: "entry.3",
  GOOGLE_FORM_ENTRY_PRICE: "entry.4",
  GOOGLE_FORM_ENTRY_COMMENT: "entry.5",
  GOOGLE_FORM_ENTRY_NICKNAME: "entry.6",
};

describe("readGoogleFormConfig", () => {
  it("全部そろっていれば設定を返す", () => {
    expect(readGoogleFormConfig(env)?.entries.name).toBe("entry.1");
  });
  it("どれか欠けていれば null", () => {
    expect(
      readGoogleFormConfig({ ...env, GOOGLE_FORM_ENTRY_GENRE: undefined }),
    ).toBeNull();
  });
});

describe("buildGoogleFormBody", () => {
  it("各項目を entry ID に対応させ、価格帯は表示用の文言で送る", () => {
    const body = buildGoogleFormBody(readGoogleFormConfig(env)!, {
      name: "店",
      genre: "弁当",
      priceRange: "1000_2000",
      googleMapUrl: "",
    });
    expect(body.get("entry.1")).toBe("店");
    expect(body.get("entry.3")).toBe("弁当");
    expect(body.get("entry.4")).toBe("1,000〜2,000円");
    expect(body.get("entry.6")).toBe("");
  });
});
