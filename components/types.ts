export type CharacterFace = "normal" | "troubled" | "puzzled";

export type CharacterProps = {
  face?: CharacterFace;
  size: number;
  className?: string;
  /** 意味のある画像として読ませたいときだけ渡す。省略時は飾りとして扱う */
  label?: string;
};

export type GenreIconProps = {
  /** ジャンル名（「すべて」「キッチンカー」「そのほか」も可） */
  genre: string;
  size?: number;
};

export type GenreChoiceProps = {
  genre: string;
  on: boolean;
  onClick: () => void;
};
