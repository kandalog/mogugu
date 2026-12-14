# もぐぐ

## 概要

オフィスのある原宿周辺のご飯屋さんの検索アプリ

## 要件書

https://claude.ai/artifact/27YJJ4FZDhhTX4JjUxHEfG?sk=LdZsQFtIgJU8RKSVXxHeSg#3b7f2d09-d814

## デザイン

https://claude.ai/artifact/RN9CFvuJYJQsk57C38mSDM?sk=zpuzAyfm_bO9Cf1wPboPkA#page-c46fec68a02e

## 開発の始め方

```sh
npm install
cp .env.example .env.local   # 必要なら値を入れる（空でも動く）
npm run db:setup:local        # ローカルの D1 にテーブルを作り、サンプルデータを入れる
npm run dev                   # http://localhost:3000
```

- `next dev` の中で Cloudflare のローカル環境（wrangler / miniflare）が立ち上がり、D1 はローカルの SQLite を使います。
- サンプルデータの店名・キッチンカーは画面確認用の架空のものです。キッチンカーは「今週と来週」の日付で入ります。

## よく使うコマンド

| コマンド | 内容 |
| --- | --- |
| `npm run test` | Vitest |
| `npm run lint` / `npm run typecheck` / `npm run format` | ESLint / 型チェック / Prettier |
| `npm run db:generate` | `lib/schema.ts` を変えたあと、マイグレーションを作る |
| `npm run db:migrate:local` / `npm run db:seed:local` | ローカル D1 へのマイグレーション / サンプルデータ投入 |

## 設定が必要なもの（未決事項）

- **Googleマップ**：`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`（と `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID`）を入れると、マップ画面が実際の Googleマップになります。未設定のときはイメージの地図に、緯度経度の並びどおりにピンを置きます。
- **Googleフォーム**：`GOOGLE_FORM_ACTION_URL` と各 `GOOGLE_FORM_ENTRY_*` を入れると、「店を教える」の投稿が Googleフォームに送られます。未設定のとき、開発中はサーバーのログに出すだけ、本番では受け付けを止めます。
- **オフィスの位置**：`lib/constants.ts` の `OFFICE_LOCATION`（仮の値）。
- **キッチンカー2か所の場所名と位置**：D1 の `kitchen_car_spots` テーブル。
- **本番の D1**：`wrangler.jsonc` の `database_id` は仮の値です。
