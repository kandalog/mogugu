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
- ビジネスロジックは `services/` の usecase 層に書く
- DB アクセスは必ず `repository.ts` 経由。usecase 以外から直接呼ばない
- 型は各機能の `types.ts` に定義する

* フロントエンドのコンポーネントは `features/` に機能単位で配置する
* `features/` のコンポーネントからは `services/` を直接呼ばず、API Route 経由でアクセスする

## ディレクトリ構成

（省略せず現在の内容を記載）

- フロントエンドはApp Router
- バックエンドはAPI Route

```
app/ # Next.jsの特殊ファイルとrouting関連だけを配置。薄くする
	users/
		- page.tsx
	api/
		users/
			- route.ts
backend/ # バックエンド層
  handler/
  usecases/
  domain/
  repository/
lib/
	- db.ts # Drizzle（Cloudflare D1）の初期化系
	base/
		- BaseRepository.ts
		- BaseUseCase.ts
features/ # frontend層。機能ごとに分ける
	users/
		hooks/
		components/
		- types.ts # frontendで利用するprops等の型
```

## やってはいけないこと
- `app/` にビジネスロジックを書く
