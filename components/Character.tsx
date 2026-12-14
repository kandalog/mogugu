import { cn } from "@/lib/utils";

export type CharacterFace = "normal" | "troubled" | "puzzled";

type Props = {
  face?: CharacterFace;
  size: number;
  className?: string;
  /** 意味のある画像として読ませたいときだけ渡す。省略時は飾りとして扱う */
  label?: string;
};

/** もぐぐのキャラクター。白い丸い顔、黒いふち、ピンクのほっぺ */
export function Character({ face = "normal", size, className, label }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="3 5 50 50"
      className={cn("flex-none", className)}
      {...(label
        ? { role: "img", "aria-label": label }
        : { "aria-hidden": true })}
    >
      <circle
        cx="28"
        cy="30"
        r="23"
        fill="#FFFFFF"
        stroke="#1F1A17"
        strokeWidth="2.5"
      />
      <circle cx="14.5" cy="34" r="3.4" fill="#FF9DB0" />
      <circle cx="41.5" cy="34" r="3.4" fill="#FF9DB0" />
      {face === "troubled" ? (
        <>
          <path
            d="M17 28q3-3 6 0M33 28q3-3 6 0"
            fill="none"
            stroke="#1F1A17"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M23 39q5-4 10 0"
            fill="none"
            stroke="#1F1A17"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="20" cy="27" r="2.6" fill="#1F1A17" />
          <circle cx="36" cy="27" r="2.6" fill="#1F1A17" />
          {face === "puzzled" ? (
            <circle
              cx="28"
              cy="37"
              r="2.8"
              fill="none"
              stroke="#1F1A17"
              strokeWidth="2.2"
            />
          ) : (
            <path
              d="M22 35q3 4 6 0q3 4 6 0"
              fill="none"
              stroke="#1F1A17"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
        </>
      )}
    </svg>
  );
}
