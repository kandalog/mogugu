"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Character } from "@/components/Character";
import { GenreChoice } from "@/components/GenreChoice";
import {
  PRICE_RANGE_LABELS,
  PRICE_RANGES,
  SUBMISSION_GENRES,
  type PriceRange,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { submissionSchema } from "@/lib/validations/submission";
import { useSubmitStore } from "../hooks/useSubmitStore";
import type { ChipOption, SubmissionInput, SubmissionValues } from "../types";
import { ChipGroup } from "./ChipGroup";

const PRICE_OPTIONS: ChipOption<PriceRange>[] = PRICE_RANGES.map((p) => ({
  value: p,
  label: PRICE_RANGE_LABELS[p],
}));

const EMPTY: SubmissionInput = {
  name: "",
  googleMapUrl: "",
  genre: null,
  priceRange: null,
  comment: "",
  nickname: "",
  website: "",
};

const inputClass =
  "box-border min-h-[52px] w-full rounded-[14px] border border-faint bg-white px-4 py-3 font-[inherit] text-base font-medium text-ink placeholder:text-placeholder focus-visible:outline-accent/45 focus-visible:outline-offset-1 aria-[invalid=true]:border-error";

/** 店を教える：新しい店の投稿フォーム。送信後はお礼を出し、続けてもう1軒送れる */
export function SubmitPage() {
  const [sentName, setSentName] = useState<string | null>(null);
  // 店名とジャンル以外の欄（値段・マップ・ひとこと・ニックネーム）を開いているか
  const [more, setMore] = useState(false);
  const thanksHeading = useRef<HTMLHeadingElement>(null);
  // 「もう1軒教える」のあと、店名の欄にフォーカスを移すための印
  const focusNameNext = useRef(false);
  const {
    trigger,
    error: sendError,
    isMutating,
    reset: resetSend,
  } = useSubmitStore();
  const {
    register,
    control,
    handleSubmit,
    reset,
    clearErrors,
    setFocus,
    formState: { errors, isSubmitted },
  } = useForm<SubmissionInput, unknown, SubmissionValues>({
    resolver: zodResolver(submissionSchema),
    defaultValues: EMPTY,
  });

  const onSubmit = async (values: SubmissionValues) => {
    try {
      await trigger(values);
      setSentName(values.name);
      reset(EMPTY);
    } catch {
      // 失敗の文言は sendError で表示する
    }
  };

  // Next.js は前の画面を隠したまま残すため、ほかの画面に移ったらお礼の表示とエラーを消す。
  // 書きかけの内容は残す（隠れるときに effect の後片付けが呼ばれる）
  useEffect(() => {
    return () => {
      setSentName(null);
      resetSend();
      clearErrors();
    };
  }, [resetSend, clearErrors]);

  // 送ったあとはお礼の見出しに、「もう1軒教える」のあとは店名の欄にフォーカスを移す
  // （ボタンが消えてフォーカスが行方不明にならないようにする）
  useEffect(() => {
    if (sentName !== null) {
      thanksHeading.current?.focus();
    } else if (focusNameNext.current) {
      focusNameNext.current = false;
      setFocus("name");
    }
  }, [sentName, setFocus]);

  const again = () => {
    resetSend();
    focusNameNext.current = true;
    setSentName(null);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex flex-none flex-col gap-1 bg-[linear-gradient(180deg,#FFFFFF_0%,#FFFFFF_50%,var(--color-paper)_100%)] px-5 pt-6 pb-3.5">
        <h1 className="m-0 text-[30px] leading-[1.2] font-black">店を教える</h1>
      </header>

      {sentName !== null ? (
        <main
          aria-live="polite"
          className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3.5 overflow-y-auto px-6 pt-8 pb-6 text-center"
        >
          <Character size={104} />
          <h2
            ref={thanksHeading}
            tabIndex={-1}
            className="m-0 text-[30px] leading-[1.3] font-black focus:outline-none"
          >
            ありがとう！
          </h2>
          <p className="m-0 text-[15px] leading-[1.7] font-bold break-words">
            「{sentName}」を受け取りました。
            <br />
            確認してから一覧にのせます。
          </p>
          <button
            type="button"
            onClick={again}
            className="mt-2.5 min-h-[54px] w-full rounded-full border border-transparent bg-accent text-base font-black text-ink shadow-accent"
          >
            もう1軒教える
          </button>
          <Link
            href="/"
            className="flex min-h-[54px] w-full items-center justify-center rounded-full border border-line bg-white text-base font-bold no-underline"
          >
            一覧にもどる
          </Link>
        </main>
      ) : (
        <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-[18px] pb-6">
          <div className="flex flex-none items-center gap-3">
            <Character size={44} />
            <div className="relative flex-1 rounded-2xl border border-transparent bg-white px-3.5 py-2.5 shadow-card">
              <span
                aria-hidden="true"
                className="absolute top-[calc(50%-6px)] -left-[7px] size-3 rotate-45 border-b border-l border-line bg-white"
              />
              <p className="m-0 text-[15px] leading-[1.4] font-black">
                おすすめのお店、教えてください！
              </p>
              <p className="mt-0.5 mb-0 text-xs leading-normal text-sub">
                店名だけで送れます。ほかは分かるところだけでOK。
              </p>
            </div>
          </div>

          <ul className="m-0 flex flex-none list-none flex-wrap gap-2 p-0">
            {[
              "ログイン不要",
              "本名・メールは集めません",
              "確認してから一覧にのります",
            ].map((t) => (
              <li
                key={t}
                className="flex items-center gap-1.5 text-xs leading-[1.4] text-sub"
              >
                <svg
                  aria-hidden="true"
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="var(--color-ink)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 8.5l3.2 3.2L13 5" />
                </svg>
                {t}
              </li>
            ))}
          </ul>

          <form
            aria-label="投稿フォーム"
            noValidate
            onSubmit={handleSubmit(onSubmit, (errs) => {
              // 「もっと教える」の中の欄にまちがいがあれば、閉じていても開いて見せる
              if (errs.googleMapUrl || errs.comment || errs.nickname)
                setMore(true);
              if (errs.name) setFocus("name");
            })}
            className="flex flex-none flex-col gap-5 rounded-card border border-transparent bg-white px-5 py-6 shadow-card"
          >
            <div className="flex flex-col gap-2">
              <label htmlFor="f-name" className={labelClass}>
                店名
                <span className="ml-2 rounded-full bg-peach px-2 py-0.5 text-[11px] text-today">
                  必須
                </span>
              </label>
              <input
                id="f-name"
                type="text"
                autoComplete="off"
                placeholder="例：かどのカレー店"
                aria-required="true"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "f-name-error" : undefined}
                className={inputClass}
                {...register("name")}
              />
              {errors.name && (
                <p
                  id="f-name-error"
                  className="m-0 text-[13px] leading-normal font-bold text-error"
                >
                  {errors.name.message}
                </p>
              )}
            </div>

            <Controller
              control={control}
              name="genre"
              render={({ field }) => (
                <div
                  role="group"
                  aria-label="ジャンル"
                  className="flex flex-col gap-2"
                >
                  <p className={cn(labelClass, "m-0")}>
                    ジャンル
                    <OptionalNote />
                  </p>
                  <div className="flex flex-wrap gap-x-3.5 gap-y-3">
                    {SUBMISSION_GENRES.map((g) => (
                      <GenreChoice
                        key={g}
                        genre={g}
                        on={field.value === g}
                        onClick={() =>
                          field.onChange(field.value === g ? null : g)
                        }
                      />
                    ))}
                  </div>
                </div>
              )}
            />

            <button
              type="button"
              aria-expanded={more}
              aria-controls="f-more"
              onClick={() => setMore((m) => !m)}
              className="flex min-h-[52px] items-center justify-between gap-2.5 rounded-[14px] border border-line bg-paper px-4 text-left text-ink"
            >
              <span className="flex flex-col gap-0.5">
                <span className="text-sm leading-[1.3] font-bold">
                  {more ? "とじる" : "もっと教える"}
                </span>
                <span className="text-xs leading-[1.3] text-sub">
                  値段・マップ・ひとこと・ニックネーム
                </span>
              </span>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={cn("flex-none", more && "rotate-180")}
              >
                <path d="M3 6l5 5 5-5" />
              </svg>
            </button>

            {/* 閉じているあいだも入力した内容は残すため、消さずに隠す */}
            <div
              id="f-more"
              hidden={!more}
              className="flex-col gap-5 [&:not([hidden])]:flex"
            >
              <Controller
                control={control}
                name="priceRange"
                render={({ field }) => (
                  <ChipGroup
                    label="価格帯"
                    options={PRICE_OPTIONS}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />

              <div className="flex flex-col gap-2">
                <label htmlFor="f-url" className={labelClass}>
                  GoogleマップのURL
                  <OptionalNote />
                </label>
                <input
                  id="f-url"
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  placeholder="https://maps.app.goo.gl/..."
                  aria-invalid={errors.googleMapUrl ? true : undefined}
                  aria-describedby={
                    errors.googleMapUrl
                      ? "f-url-error f-url-hint"
                      : "f-url-hint"
                  }
                  className={inputClass}
                  {...register("googleMapUrl")}
                />
                <p
                  id="f-url-hint"
                  className="m-0 text-xs leading-normal text-sub"
                >
                  Googleマップの「共有」からコピーしたURLを貼ってください
                </p>
                {errors.googleMapUrl && (
                  <p
                    id="f-url-error"
                    className="m-0 text-[13px] leading-normal font-bold text-error"
                  >
                    {errors.googleMapUrl.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="f-comment" className={labelClass}>
                  ひとこと
                  <OptionalNote />
                </label>
                <textarea
                  id="f-comment"
                  rows={3}
                  placeholder="例：ランチはごはん大盛り無料"
                  aria-invalid={errors.comment ? true : undefined}
                  aria-describedby={
                    errors.comment ? "f-comment-error" : undefined
                  }
                  className={cn(
                    inputClass,
                    "min-h-24 resize-none leading-[1.6]",
                  )}
                  {...register("comment")}
                />
                {errors.comment && (
                  <p
                    id="f-comment-error"
                    className="m-0 text-[13px] leading-normal font-bold text-error"
                  >
                    {errors.comment.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="f-nick" className={labelClass}>
                  ニックネーム
                  <OptionalNote />
                </label>
                <input
                  id="f-nick"
                  type="text"
                  autoComplete="nickname"
                  placeholder="例：もぐ太"
                  aria-invalid={errors.nickname ? true : undefined}
                  aria-describedby={
                    errors.nickname ? "f-nick-error" : undefined
                  }
                  className={inputClass}
                  {...register("nickname")}
                />
                {errors.nickname && (
                  <p
                    id="f-nick-error"
                    className="m-0 text-[13px] leading-normal font-bold text-error"
                  >
                    {errors.nickname.message}
                  </p>
                )}
              </div>
            </div>

            {/* ボット対策のおとり欄。人には見えない */}
            <div
              aria-hidden="true"
              className="absolute -left-[9999px] h-px w-px overflow-hidden"
            >
              <label htmlFor="f-website">ウェブサイト</label>
              <input
                id="f-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register("website")}
              />
            </div>

            {isSubmitted && errors.name && (
              <p role="alert" className={alertClass}>
                店名がまだ入っていません。上の「店名」を入れてから送ってください。
              </p>
            )}
            {sendError && (
              <p role="alert" className={alertClass}>
                {sendError.message}
              </p>
            )}

            <button
              type="submit"
              disabled={isMutating}
              className="min-h-[58px] rounded-full border border-transparent bg-accent text-[19px] font-black tracking-[0.06em] text-ink shadow-accent disabled:opacity-70"
            >
              {isMutating ? "送っています…" : "送る"}
            </button>
          </form>
        </main>
      )}
    </div>
  );
}

/** 任意の欄に添える「なくてもOK」 */
function OptionalNote() {
  return <span className="ml-2 text-xs font-medium text-sub">なくてもOK</span>;
}

const labelClass = "text-[13px] leading-normal font-bold tracking-[0.02em]";

const alertClass =
  "m-0 rounded-[14px] border border-error-line bg-error-bg px-4 py-3 text-[13px] leading-normal font-bold text-error";
