# PROTAGE - 学習塾DXツール

## セットアップ

### 1. 環境変数

`.env` ファイルを作成:

```
DATABASE_URL="postgresql://..."
BLOB_READ_WRITE_TOKEN="vercel_blob_..."
```

### 2. データベース

[Neon](https://neon.tech) または [Supabase](https://supabase.com) でPostgreSQLデータベースを作成し、`DATABASE_URL`を設定。

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

### 3. ローカル開発

```bash
npm install
npx prisma generate
npm run dev
```

### 4. Vercelデプロイ

1. GitHubリポジトリにプッシュ
2. Vercelでプロジェクトをインポート
3. 環境変数を設定:
   - `DATABASE_URL` - PostgreSQL接続文字列
   - `BLOB_READ_WRITE_TOKEN` - Vercel Blob トークン
4. デプロイ

### パスコード

| 名前 | パスコード |
|------|-----------|
| 監督 | kagawa1235 |
| 麻野樹 | asano111 |
| 石神柚葵 | ishigami222 |
| 井川友誠 | ikawa333 |
| 森末結 | mori782 |
| 瀬尾隆起 | seo444 |
| 田岡孝英 | taoka555 |

## 技術スタック

- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- Prisma ORM
- PostgreSQL
- Vercel Blob (PDF保存)
- Vercel (デプロイ)
