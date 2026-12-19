# もぐぐ

## 概要

原宿周辺のご飯屋さんの検索アプリ

## 要件書

https://claude.ai/artifact/27YJJ4FZDhhTX4JjUxHEfG?sk=LdZsQFtIgJU8RKSVXxHeSg#3b7f2d09-d814

## デザイン

https://claude.ai/artifact/RN9CFvuJYJQsk57C38mSDM?sk=zpuzAyfm_bO9Cf1wPboPkA#page-c46fec68a02e

## 開発に使うツール

| ツール | バージョン | 用途 |
| --- | --- | --- |
| Node.js / npm | — | アプリの開発・ビルド |
| [gitleaks](https://github.com/gitleaks/gitleaks) | 8.30.1 | コミット前に、認証情報や個人情報が入っていないかを調べる |

gitleaks は公式のバイナリを入れる（Linux x64 の例）。

```sh
V=8.30.1
curl -sSLO https://github.com/gitleaks/gitleaks/releases/download/v$V/gitleaks_${V}_linux_x64.tar.gz
tar -xzf gitleaks_${V}_linux_x64.tar.gz gitleaks && install -m 755 gitleaks ~/.local/bin/
```

## コミット前のチェック

`.githooks/pre-commit` が、コミットの前に次の3つを調べ、見つかったらコミットを止めます。

- `.env.local` や秘密鍵など、コミットしてはいけないファイルが入っていないか
- `.env.example` に値が入っていないか（見本なので値は空にする）
- APIキー・トークン・メールアドレス・電話番号・IPアドレスが直書きされていないか（gitleaks、設定は `.gitleaks.toml`）

誤検知のときは、その行に `gitleaks:allow` とコメントを書くか、`.gitleaks.toml` の許可リストに足します。

## 開発の始め方

```sh
git config core.hooksPath .githooks   # コミット前のチェックを有効にする（クローンごとに1回）
npm install
cp .env.example .env.local   # 必要なら値を入れる（空でも動く）
npm run db:setup:local        # ローカルの D1 にテーブルを作り、サンプルデータを入れる
npm run dev                   # http://localhost:3000
```

- `next dev` の中で Cloudflare のローカル環境（wrangler / miniflare）が立ち上がり、D1 はローカルの SQLite、R2 はローカルのファイルを使います（どちらも `.wrangler/state/` の中）。
- サンプルデータを入れるときに、お店の写真を元の URL から取ってきて、ローカルの R2 に入れます。取ってこられなかった写真は、写真なしで入ります。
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
- **キッチンカーの出店**：場所（A・B）と曜日ごとの出店、休みの日は、DB ではなく `backend/repository/kitchenCarData.ts` で持ちます。今の曜日ごとの出店は仮のデータです。
- **本番の D1**：`wrangler.jsonc` の `database_id` は仮の値です。
- **写真（R2）**：DB にはお店の写真の R2 のキー（`stores.image_key`）を持ち、画面に渡す URL は環境ごとに組み立てます。
  - ローカル：`/api/photos/<キー>` が、ローカルの R2（バケット `mogugu-photos`）から読んで返します。この API は本番では動きません。
  - 本番：R2 のバケット `mogugu-photos` を作ってカスタムドメインで公開し、その URL を `IMAGE_BASE_URL` に入れます（`wrangler.jsonc` の `vars` か `.env.production`）。未設定のときは写真を出しません。
