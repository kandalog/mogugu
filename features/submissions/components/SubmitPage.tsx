"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Character } from "@/components/Character";
import {
  PRICE_RANGE_LABELS,
  PRICE_RANGES,
  SUBMISSION_GENRES,
  type PriceRange,
  type SubmissionGenre,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { submissionSchema } from "@/lib/validations/submission";
import { useSubmitStore } from "../hooks/useSubmitStore";
import type {
  ChipOption,
  FlowStepProps,
  SubmissionInput,
  SubmissionValues,
} from "../types";
import { ChipGroup } from "./ChipGroup";

const GENRE_OPTIONS: ChipOption<SubmissionGenre>[] = SUBMISSION_GENRES.map(
  (g) => ({ value: g, label: g }),
);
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
  "box-border min-h-12 w-full rounded-xl border-2 border-ink bg-paper px-3.5 py-2.5 font-[inherit] text-base font-medium text-ink placeholder:text-sub/70 aria-[invalid=true]:border-error";

/** 店を教える：新しい店の投稿フォーム。送信後はお礼を出し、続けてもう1軒送れる */
export function SubmitPage() {
  const [sentName, setSentName] = useState<string | null>(null);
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
      <header className="flex flex-none flex-col gap-1 border-b-2 border-ink bg-yellow px-5 pt-2 pb-3.5">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-1.5 self-start text-[13px] font-bold no-underline"
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="#1F1A17"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10 3L5 8l5 5" />
          </svg>
          一覧にもどる
        </Link>
        <h1 className="m-0 text-[30px] leading-tight font-black">店を教える</h1>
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
            className="m-0 text-[30px] leading-tight font-black focus:outline-none"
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
            className="mt-2.5 min-h-[54px] w-full rounded-2xl border-2 border-ink bg-yellow text-base font-black text-ink shadow-pop"
          >
            もう1軒教える
          </button>
          <Link
            href="/"
            className="flex min-h-[54px] w-full items-center justify-center rounded-2xl border-2 border-ink bg-white text-base font-black no-underline"
          >
            一覧にもどる
          </Link>
        </main>
      ) : (
        <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-[18px] pb-6">
          <div className="flex flex-none items-start gap-3.5">
            <Character size={64} />
            <div className="relative flex-1 rounded-2xl border-2 border-ink bg-white px-3.5 py-3 shadow-pop">
              <span
                aria-hidden="true"
                className="absolute top-[22px] -left-2 size-3 rotate-45 border-b-2 border-l-2 border-ink bg-white"
              />
              <p className="m-0 text-base leading-normal font-black">
                おすすめのお店、
                <br />
                教えてください！
              </p>
              <p className="mt-1 mb-0 text-[13px] leading-relaxed font-bold text-sub">
                お気に入りでも、気になっているお店でも大歓迎です。
              </p>
            </div>
          </div>

          <ol
            aria-label="掲載までの流れ"
            className="m-0 flex flex-none list-none items-center gap-1.5 p-0"
          >
            <FlowStep
              tone="bg-mint"
              label="送る"
              icon={<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" />}
            />
            <FlowArrow />
            <FlowStep
              tone="bg-pink"
              label="確認する"
              icon={
                <>
                  <circle cx="11" cy="11" r="7" />
                  <path d="M16.5 16.5L21 21" />
                </>
              }
            />
            <FlowArrow />
            <FlowStep
              tone="bg-yellow"
              label="一覧にのる"
              icon={<path d="M5 6h14M5 12h14M5 18h14" />}
            />
          </ol>

          <ul className="m-0 flex flex-none list-none flex-wrap gap-2 p-0">
            {["ログイン不要", "本名・メールは集めません"].map((t) => (
              <li
                key={t}
                className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-[5px] text-xs leading-[1.4] font-bold"
              >
                <svg
                  aria-hidden="true"
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="#1F1A17"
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
              if (errs.name) setFocus("name");
            })}
            className="flex flex-none flex-col gap-[18px] rounded-[18px] border-2 border-ink bg-white px-4 pt-[18px] pb-5 shadow-pop-lg"
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="f-name"
                className="text-sm leading-normal font-black"
              >
                店名
                <span className="ml-2 rounded-full border-2 border-ink bg-pink px-2 py-0.5 text-[11px]">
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

            <div className="flex flex-col gap-2">
              <label
                htmlFor="f-url"
                className="text-sm leading-normal font-black"
              >
                GoogleマップのURL
              </label>
              <input
                id="f-url"
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder="https://maps.app.goo.gl/..."
                aria-invalid={errors.googleMapUrl ? true : undefined}
                aria-describedby={
                  errors.googleMapUrl ? "f-url-error f-url-hint" : "f-url-hint"
                }
                className={inputClass}
                {...register("googleMapUrl")}
              />
              <p
                id="f-url-hint"
                className="m-0 text-xs leading-normal font-bold text-sub"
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

            <Controller
              control={control}
              name="genre"
              render={({ field }) => (
                <ChipGroup
                  label="ジャンル"
                  options={GENRE_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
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
              <label
                htmlFor="f-comment"
                className="text-sm leading-normal font-black"
              >
                ひとこと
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
                  "min-h-24 resize-none leading-relaxed",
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
              <label
                htmlFor="f-nick"
                className="text-sm leading-normal font-black"
              >
                ニックネーム
                <span className="ml-2 text-xs font-bold text-sub">
                  なくてもOK
                </span>
              </label>
              <input
                id="f-nick"
                type="text"
                autoComplete="nickname"
                placeholder="例：もぐ太"
                aria-invalid={errors.nickname ? true : undefined}
                aria-describedby={errors.nickname ? "f-nick-error" : undefined}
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
              <p
                role="alert"
                className="m-0 rounded-xl border-2 border-error bg-white px-3.5 py-2.5 text-[13px] leading-normal font-bold text-error"
              >
                店名がまだ入っていません。上の「店名」を入れてから送ってください。
              </p>
            )}
            {sendError && (
              <p
                role="alert"
                className="m-0 rounded-xl border-2 border-error bg-white px-3.5 py-2.5 text-[13px] leading-normal font-bold text-error"
              >
                {sendError.message}
              </p>
            )}

            <button
              type="submit"
              disabled={isMutating}
              className="min-h-[58px] rounded-2xl border-2 border-ink bg-yellow text-[19px] font-black tracking-[0.06em] text-ink shadow-pop-lg disabled:opacity-70"
            >
              {isMutating ? "送っています…" : "送る"}
            </button>
          </form>
        </main>
      )}
    </div>
  );
}

function FlowStep({ tone, label, icon }: FlowStepProps) {
  return (
    <li
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[14px] border-2 border-ink px-1 py-2.5 shadow-pop-sm",
        tone,
      )}
    >
      <svg
        aria-hidden="true"
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#1F1A17"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {icon}
      </svg>
      <span className="text-xs leading-snug font-black">{label}</span>
    </li>
  );
}

function FlowArrow() {
  return (
    <li aria-hidden="true" className="flex flex-none">
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        stroke="#1F1A17"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 3l5 5-5 5" />
      </svg>
    </li>
  );
}
