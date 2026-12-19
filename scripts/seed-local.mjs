// ローカルの D1 に、画面確認用のサンプルデータを入れる。
// お店は実在のもの（明治神宮前駅・原宿駅の周辺）。
// キッチンカーの場所と出店は DB ではなくコードで持つ（backend/repository/kitchenCarData.ts）。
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
  {
    // 位置はだいたい（原宿駅の前）。徒歩分数は未確認なので入れていない
    name: "たまごkitchen 原宿オム",
    placeId: "ChIJ3bWTja-NGGARBx8B-vE8ZEo",
    genre: null,
    price: "1000_2000",
    walk: null,
    lat: 35.67,
    lng: 139.703,
    comment: "原宿駅の目の前のオムライス屋さん。穴場的なお店。",
  },
  {
    // 神宮前6-9-13。THE NORTH FACE のすぐ近く。価格帯は未確認
    name: "まるせい",
    placeId: "ChIJrRXPFKSMGGARC4p_VaW8R_Y",
    genre: "弁当",
    price: null,
    walk: 1,
    lat: 35.667387,
    lng: 139.70544,
    comment: "種類豊富なお弁当屋さん。",
  },
  {
    // 神宮前6-8-7。THE NORTH FACE から約80m
    name: "やいやい",
    placeId: "ChIJ58lWEKSMGGAR_xFA4N1dNXM",
    genre: null,
    price: "1000_2000",
    walk: 1,
    lat: 35.667087,
    lng: 139.705701,
    comment: null,
  },
];

const lines = [
  "DELETE FROM stores;",
  "DELETE FROM sqlite_sequence WHERE name = 'stores';",
];

stores.forEach((s, i) => {
  lines.push(
    `INSERT INTO stores (name, place_id, genre, price_range, walk_minutes, lat, lng, comment, is_recommended, recommend_reason, recommend_order, created_at) VALUES (${q(s.name)}, ${q(s.placeId)}, ${q(s.genre)}, ${q(s.price)}, ${s.walk ?? "NULL"}, ${s.lat ?? "NULL"}, ${s.lng ?? "NULL"}, ${q(s.comment)}, ${b(s.rec)}, ${q(s.reason)}, ${s.rec ?? "NULL"}, ${now - i * 3600});`,
  );
});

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
