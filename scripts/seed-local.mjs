// ローカルの D1 に、画面確認用のサンプルデータを入れる。
// お店は実在のもの（明治神宮前駅・原宿駅の周辺）。
// キッチンカーの場所と出店は DB ではなくコードで持つ（backend/repository/kitchenCarData.ts）。
// 写真は元の URL から取ってきて、ローカルの R2 に入れる（画像そのものは git に入れない）。
// 取ってこられなかった写真は、写真なしのまま入れる。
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
    // 写真：key は R2 のキー、source は取ってくる元（期限が切れていたら写真なしになる）
    image: {
      key: "stores/tamago-kitchen-harajuku-omu.jpg",
      source:
        "https://lh3.googleusercontent.com/grass-cs/AL4_8Wg9mbNWVJ6zP_ZLEgoGQyirleDnfLxeBvv11y5nFF5hn2QCQDilGQC2FUg1bNW8jOP-jSGjvs87sL4CHUWNAr8pT4U6GeN7vSw4c1ZggjteRm0LNn6JYYbfuy2tLZc98YzH8HgEcSWKyw4=w2758-h2086",
    },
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

/** ローカルの R2 のバケット（wrangler.jsonc の r2_buckets と同じ名前） */
const BUCKET = "mogugu-photos";
/** 取ってくる写真の大きさの上限 */
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const dir = mkdtempSync(join(tmpdir(), "mogugu-seed-"));

/** 写真を取ってきてローカルの R2 に入れる。入れられたらキー、だめなら null を返す */
async function putImage(image, index) {
  try {
    const res = await fetch(image.source, {
      signal: AbortSignal.timeout(15_000),
    });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.startsWith("image/"))
      throw new Error(`HTTP ${res.status} ${type}`);
    if (Number(res.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES)
      throw new Error("大きすぎます");
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length > MAX_IMAGE_BYTES) throw new Error("大きすぎます");
    const file = join(dir, `image-${index}`);
    writeFileSync(file, bytes);
    execFileSync(
      "npx",
      [
        "wrangler",
        "r2",
        "object",
        "put",
        `${BUCKET}/${image.key}`,
        "--local",
        "--file",
        file,
        "--content-type",
        type,
      ],
      { stdio: "inherit" },
    );
    return image.key;
  } catch (error) {
    console.warn(`写真を入れられませんでした（${image.key}）:`, error.message);
    return null;
  }
}

const lines = [
  "DELETE FROM stores;",
  "DELETE FROM sqlite_sequence WHERE name = 'stores';",
];

for (const [i, s] of stores.entries()) {
  const imageKey = s.image ? await putImage(s.image, i) : null;
  lines.push(
    `INSERT INTO stores (name, place_id, image_key, genre, price_range, walk_minutes, lat, lng, comment, is_recommended, recommend_reason, recommend_order, created_at) VALUES (${q(s.name)}, ${q(s.placeId)}, ${q(imageKey)}, ${q(s.genre)}, ${q(s.price)}, ${s.walk ?? "NULL"}, ${s.lat ?? "NULL"}, ${s.lng ?? "NULL"}, ${q(s.comment)}, ${b(s.rec)}, ${q(s.reason)}, ${s.rec ?? "NULL"}, ${now - i * 3600});`,
  );
}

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
