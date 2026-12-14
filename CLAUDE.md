## 概要

原宿周辺のご飯屋さんを集約したアプリケーションです。
原宿には私が働いているオフィスがあります。

## 技術スタック

- Next.js App Router
- TypeScript
- useSWR
- Jotai
- tailwindcss
- shad/CN
- React Hook Form
- zod
- Prettier
- ESLint
- Vitest
- Drizzle ORM
- etc.

## インフラ

- Cloudflare Workers

## アーキテクチャ原則

- `app/` は Next.js の特殊ファイルと routing のみ。ロジックを書かない
- 型は各機能の `types.ts` に定義する

フロントエンドのコンポーネントは `features/` に機能単位で配置する

## ディレクトリ構成

（省略せず現在の内容を記載）

- フロントエンドはApp Router
- バックエンドはAPI Route

```
app/ # Next.jsの特殊ファイルとrouting関連だけを配置。薄くする
	- layout.tsx / page.tsx（一覧） / not-found.tsx / error.tsx / robots.ts / globals.css
	map/ gacha/ kitchen-car/ recommend/ submit/
		- page.tsx # features/ の画面コンポーネントを置くだけ
	api/
		stores/ - route.ts
			recommended/ - route.ts
		kitchen-cars/ - route.ts
		gacha/ - route.ts
		submissions/ - route.ts # backend/handler を呼ぶだけ
backend/ # バックエンド層
  handler/ # リクエストの検証、usecase の組み立て、レスポンス
  usecases/ # 1クラス1ユースケース（BaseUseCase を継承）
  domain/ # DTO・ドメインのロジック・Repository の interface（Port）
  repository/ # D1（Drizzle）や Googleフォームへのアクセス
lib/
	- db.ts # Drizzle（Cloudflare D1）の初期化
	- schema.ts # Drizzle のテーブル定義
	- constants.ts # フロントとバックで共有する定数（ジャンル・価格帯など）
	- fetcher.ts # useSWR 用のフェッチャー
	- utils.ts # cn()
	validations/ # フロントとAPIで共有する zod スキーマ
	base/
		- BaseRepository.ts
		- BaseUseCase.ts
components/ # 機能をまたいで使う部品
	- Character.tsx / Providers.tsx
	ui/ # shadcn/ui の部品
features/ # frontend層。機能ごとに分ける
	stores/ map/ gacha/ kitchen-cars/ recommend/ submissions/ layout/ status/
		hooks/
		components/
		lib/ # その機能だけで使う純粋関数
		- atoms.ts # Jotai の状態（必要な機能だけ）
		- types.ts # frontendで利用するprops等の型
drizzle/migrations/ # drizzle-kit generate で作るマイグレーション
scripts/ # ローカル用のスクリプト（サンプルデータの投入など）
docs/design/ # 採用デザイン（ポップ融合版）の画面ファイル
test/ # テスト用のヘルパー
```
## やってはいけないこと

- `app/` にビジネスロジックを書く

## Commitルール

- 適宜日本語でコミットすること
- 以下のような形式にすること
feat: テキスト
fix: テキスト
