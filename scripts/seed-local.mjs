// ローカルの D1 に、画面確認用のサンプルデータを入れる。
// 先頭の「たまごkitchen 原宿オム」だけ実在のお店（Place ID 入り。位置はだいたい）。
// ほかの店名やメニューはデザインに合わせた架空のもの。本番では使わない。
// 使い方: npm run db:seed:local （先に npm run db:migrate:local）
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const q = (v) =>
  v === null || v === undefined
    ? "NULL"
    : `'${String(v).replaceAll("'", "''")}'`;
const b = (v) => (v ? 1 : 0);

const now = Math.floor(Date.now() / 1000);
const stores = [
  // 実在のお店（Place ID があるので、マップでピンを押すと Googleのお店カードが出る）。
  // 位置はだいたい（原宿駅の前）。徒歩分数は未確認なので入れていない
  {
    name: "たまごkitchen 原宿オム",
    placeId: "ChIJ3bWTja-NGGARBx8B-vE8ZEo",
    genre: "洋食",
    price: "1000_2000",
    walk: null,
    lat: 35.67,
    lng: 139.703,
    comment: "原宿駅の目の前のオムライス屋さん。穴場的なお店。",
  },
  // ここから下は架空のサンプル
  {
    name: "かどのカレー店",
    genre: "カレー",
    price: "under_1000",
    walk: 4,
    lat: 35.6712,
    lng: 139.7042,
    comment: "スパイス強め。ランチはごはん大盛り無料。",
    rec: 1,
    reason: "時間がない日に。注文から5分で出てきます。",
  },
  {
    name: "うらはら麺処",
    genre: "麺",
    price: "under_1000",
    walk: 6,
    lat: 35.6705,
    lng: 139.7088,
    comment: "つるっとした麺。12時を過ぎると並びます。",
    rec: 2,
    reason: "つるっとした一杯。12時前に行くと並びません。",
  },
  {
    name: "たけした定食",
    genre: "定食",
    price: "1000_2000",
    walk: 3,
    lat: 35.6684,
    lng: 139.707,
    comment: "日替わりの焼き魚が安定。席が広いです。",
  },
  {
    name: "明治通り飯店",
    genre: "中華",
    price: "1000_2000",
    walk: 5,
    lat: 35.668,
    lng: 139.7032,
    comment: "麻婆豆腐のセットが人気。円卓あり。",
  },
  {
    name: "キャットストリート珈琲",
    genre: "カフェ",
    price: "under_1000",
    walk: 7,
    lat: 35.6672,
    lng: 139.7079,
    comment: "バーガーのテイクアウトが便利です。",
    rec: 3,
    reason: "バーガーをテイクアウトして、席で食べたい日に。",
  },
  {
    name: "おもて串焼き",
    genre: "定食",
    price: "over_2000",
    walk: 8,
    lat: 35.6716,
    lng: 139.702,
    comment: "夜の歓迎会向き。コースは予約がおすすめ。",
  },
];

const JST = 9 * 3600 * 1000;
const DAY = 24 * 3600 * 1000;
const jst = new Date(Date.now() + JST);
const dow = jst.getUTCDay();
const base = Date.UTC(
  jst.getUTCFullYear(),
  jst.getUTCMonth(),
  jst.getUTCDate(),
);
const monday = base + (dow === 0 ? 1 : dow === 6 ? 2 : -(dow - 1)) * DAY;
const iso = (t) => new Date(t).toISOString().slice(0, 10);

const weekly = [
  {
    A: ["タコライス", "タコス食堂ワゴン", "900円"],
    B: ["ガパオライス", "バンコク屋台号", "950円"],
  },
  {
    A: ["からあげ弁当", "からあげ号", "800円"],
    B: ["バターチキンカレー", "カレーワゴン", "1,000円"],
  },
  { A: ["ロコモコ丼", "ロコモコ亭", "1,000円"], B: null },
  {
    A: ["ケバブサンド", "ケバブ号", "850円"],
    B: ["ビビンバ丼", "ビビンバ号", "950円"],
  },
  {
    A: ["マルゲリータ", "ピザ窯カー", "1,100円"],
    B: ["ローストビーフ丼", "肉丼ワゴン", "1,200円"],
  },
];

const lines = [
  "DELETE FROM kitchen_car_schedules;",
  "DELETE FROM kitchen_car_spots;",
  "DELETE FROM stores;",
  "DELETE FROM sqlite_sequence WHERE name IN ('stores','kitchen_car_schedules');",
  `INSERT INTO kitchen_car_spots (id, name, lat, lng) VALUES ('A', 'オフィス前の広場', 35.6699, 139.7049), ('B', '明治通り沿いの駐車スペース', 35.6690, 139.7063);`,
];

stores.forEach((s, i) => {
  lines.push(
    `INSERT INTO stores (name, place_id, genre, price_range, walk_minutes, lat, lng, comment, is_recommended, recommend_reason, recommend_order, created_at) VALUES (${q(s.name)}, ${q(s.placeId)}, ${q(s.genre)}, ${q(s.price)}, ${s.walk ?? "NULL"}, ${s.lat}, ${s.lng}, ${q(s.comment)}, ${b(s.rec)}, ${q(s.reason)}, ${s.rec ?? "NULL"}, ${now - i * 3600});`,
  );
});

for (let week = 0; week < 2; week++) {
  weekly.forEach((day, i) => {
    const date = iso(monday + (week * 7 + i) * DAY);
    for (const spot of ["A", "B"]) {
      const e = day[spot];
      if (!e) continue;
      lines.push(
        `INSERT INTO kitchen_car_schedules (date, spot_id, menu, car_name, price, hours) VALUES (${q(date)}, '${spot}', ${q(e[0])}, ${q(e[1])}, ${q(e[2])}, '11:30〜14:00');`,
      );
    }
  });
}

const dir = mkdtempSync(join(tmpdir(), "mogugu-seed-"));
const file = join(dir, "seed.sql");
writeFileSync(file, lines.join("\n") + "\n");
try {
  execFileSync(
    "npx",
    ["wrangler", "d1", "execute", "DB", "--local", "--file", file],
    { stdio: "inherit" },
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
