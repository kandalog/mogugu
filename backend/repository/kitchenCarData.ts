import type {
  KitchenCarClosedDay,
  KitchenCarSpot,
  KitchenCarWeeklyPlan,
} from "@/backend/domain/kitchenCar";

/** キッチンカーが来る場所。めったに変わらないのでコードで持つ */
export const KITCHEN_CAR_SPOTS: KitchenCarSpot[] = [
  { id: "A", name: "THE NORTH FACE前の広場", lat: 35.667211, lng: 139.704549 },
  {
    id: "B",
    name: "明治通り沿いの駐車スペース",
    lat: 35.667791,
    lng: 139.70385,
  },
];

const HOURS = "11:30〜14:00";

/**
 * 曜日ごとの出店（月〜金）。来ない曜日・場所は書かない。
 * TODO: 今は画面確認用の仮のデータ。実際の出店がわかったら差し替える
 */
export const KITCHEN_CAR_WEEKLY_PLAN: KitchenCarWeeklyPlan = {
  1: {
    A: {
      menu: "タコライス",
      carName: "タコス食堂ワゴン",
      price: "900円",
      hours: HOURS,
      photoUrl: null,
    },
    B: {
      menu: "ガパオライス",
      carName: "バンコク屋台号",
      price: "950円",
      hours: HOURS,
      photoUrl: null,
    },
  },
  2: {
    A: {
      menu: "からあげ弁当",
      carName: "からあげ号",
      price: "800円",
      hours: HOURS,
      photoUrl: null,
    },
    B: {
      menu: "バターチキンカレー",
      carName: "カレーワゴン",
      price: "1,000円",
      hours: HOURS,
      photoUrl: null,
    },
  },
  3: {
    A: {
      menu: "ロコモコ丼",
      carName: "ロコモコ亭",
      price: "1,000円",
      hours: HOURS,
      photoUrl: null,
    },
  },
  4: {
    A: {
      menu: "ケバブサンド",
      carName: "ケバブ号",
      price: "850円",
      hours: HOURS,
      photoUrl: null,
    },
    B: {
      menu: "ビビンバ丼",
      carName: "ビビンバ号",
      price: "950円",
      hours: HOURS,
      photoUrl: null,
    },
  },
  5: {
    A: {
      menu: "マルゲリータ",
      carName: "ピザ窯カー",
      price: "1,100円",
      hours: HOURS,
      photoUrl: null,
    },
    B: {
      menu: "ローストビーフ丼",
      carName: "肉丼ワゴン",
      price: "1,200円",
      hours: HOURS,
      photoUrl: null,
    },
  },
};

/** いつもの曜日でも来ない日（祝日や休み）。spotId を省くと、その日はどの場所にも来ない */
export const KITCHEN_CAR_CLOSED_DAYS: KitchenCarClosedDay[] = [];
