# API仕様書

## 1. API設計方針

本プロジェクトでは、Next.js App Routerの**Server Actions**を主に使用するため、従来のREST APIエンドポイント（`pages/api`）は限定的に使用します。
Server Actionsは、クライアントコンポーネントから直接呼び出せる非同期関数として定義され、Next.jsが内部的にPOSTリクエストとして処理します。

### 1.1 通信プロトコル
- **Server Actions**: Next.js独自プロトコル（RPCライク）。
- **REST API (一部)**: `GET /api/cron/crawl` など、外部システム（Vercel Cron等）からのトリガー用。

### 1.2 認証・認可
- **認証**: Clerkのセッション情報 (`auth()`) をサーバーサイドで検証します。
- **認可**: 各アクション内で `checkUserRole()` や `checkUserApproval()` などのヘルパー関数を使用し、権限がない場合はエラーをスローします。

### 1.3 エラーハンドリング
- Server Actionsは `try-catch` ブロックで囲み、エラー発生時は標準化されたエラーオブジェクト `{ success: false, message: string }` を返却します。
- クライアント側では `useFormState` や `toast` を使用してユーザーにフィードバックを表示します。

---

## 2. Server Actions 一覧

これらはクライアントコンポーネントから直接インポートして使用する関数です。

### 2.1 ユーザー関連 (`actions/user.ts`)

#### `registerUser(formData: FormData)`
- **説明**: 新規ユーザー登録申請を行う。
- **引数**:
  - `email`: string
  - `name`: string
  - `affiliation`: string
  - `research_field`: string
  - `bio`: string
- **戻り値**: `{ success: boolean, message?: string }`
- **権限**: 公開（誰でも実行可能）。

#### `updateProfile(userId: string, data: UpdateProfileDTO)`
- **説明**: プロフィール情報を更新する。
- **引数**:
  - `name`, `bio`, `avatar_url` 等の変更点。
- **戻り値**: 更新後のUserオブジェクト。
- **権限**: 本人のみ (`auth().userId === userId`)。

#### `approveUser(targetUserId: string)`
- **説明**: 管理者がユーザーの申請を承認する。
- **引数**: `targetUserId`: 承認対象のユーザーID。
- **戻り値**: `{ success: boolean }`
- **権限**: 管理者のみ (`role === 'admin'`)。

### 2.2 論文・フィード関連 (`actions/paper.ts`)

#### `fetchPapers(page: number, limit: number, filter: string)`
- **説明**: タイムラインに表示する論文リストを取得する。
- **引数**:
  - `page`: ページ番号 (default: 1)
  - `limit`: 1ページあたりの件数 (default: 10)
  - `filter`: 'latest', 'trending'
- **戻り値**: `Paper[]` (AI要約、コメント数を含む)。
- **権限**: 承認済みユーザーのみ。

#### `fetchPaperDetail(paperId: string)`
- **説明**: 論文の詳細情報とコメントツリーを取得する。
- **引数**: `paperId`: 論文ID。
- **戻り値**: `PaperDetail` (Paper + Comments[])。
- **権限**: 承認済みユーザーのみ。

### 2.3 コメント・インタラクション関連 (`actions/interaction.ts`)

#### `postComment(paperId: string, content: string, parentId?: string)`
- **説明**: 論文に対するコメントまたはリプライを投稿する。
- **引数**:
  - `paperId`: 対象論文ID。
  - `content`: コメント本文。
  - `parentId`: リプライの場合の親コメントID (Optional)。
- **戻り値**: 作成された `Comment` オブジェクト。
- **権限**: 承認済みユーザーのみ。

#### `toggleLike(resourceId: string, type: 'comment' | 'paper')`
- **説明**: いいねの追加/削除をトグルする。
- **引数**:
  - `resourceId`: いいね対象のID。
  - `type`: 対象の種類。
- **戻り値**: `{ liked: boolean, count: number }` (新しい状態)。
- **権限**: 承認済みユーザーのみ。

#### `sendInterest(targetUserId: string)`
- **説明**: 指定したユーザーに「興味あり」通知を送る。
- **引数**: `targetUserId`: 送信相手のユーザーID。
- **戻り値**: `{ success: boolean, alreadySent: boolean }`
- **権限**: 承認済みユーザーのみ。自分自身には送信不可。

---

## 3. REST API エンドポイント一覧

外部システム連携やバッチ処理トリガー用に使用します。

### 3.1 クローラー (`app/api/cron/crawl/route.ts`)

#### `GET /api/cron/crawl`
- **説明**: Vercel Cronから定期的に呼び出され、論文クローリング処理を実行する。
- **認証**: `Authorization` ヘッダーに設定されたシークレットキー (`CRON_SECRET`) を検証。
- **処理**:
  1. OpenAlex APIから最新の論文メタデータを取得。
  2. Supabaseに保存（重複チェック）。
  3. 保存された論文に対してOpenAI APIで要約を生成。
- **レスポンス**:
  ```json
  {
    "success": true,
    "crawled_count": 15,
    "summary_generated_count": 15
  }
  ```

### 3.2 Webhook (`app/api/webhooks/clerk/route.ts`)

#### `POST /api/webhooks/clerk`
- **説明**: Clerkでのユーザー作成・更新・削除イベントを受け取り、Supabaseの`users`テーブルと同期する。
- **認証**: Svixライブラリを使用してWebhook署名を検証。
- **ペイロード**: ClerkのUser JSONオブジェクト。
- **レスポンス**: `200 OK` または `400 Bad Request`。

---

## 4. データモデル (TypeScript型定義)

フロントエンド・バックエンド共通で使用する型定義です。

```typescript
export type User = {
  id: string;
  email: string;
  name: string;
  affiliation?: string;
  research_field?: string;
  bio?: string;
  role: 'admin' | 'user';
  is_approved: boolean;
  avatar_url?: string; // Clerkから取得
};

export type Paper = {
  id: string;
  doi: string;
  title: string;
  abstract: string;
  journal: string;
  published_at: string;
  authors: Author[];
  ai_summary?: AiSummary;
  comment_count: number;
  like_count: number;
};

export type AiSummary = {
  summary_points: string; // Markdown
  discussion_topics: string; // Markdown
};

export type Comment = {
  id: string;
  user: User; // 投稿者情報を含む
  content: string;
  created_at: string;
  replies?: Comment[]; // ネスト構造
  like_count: number;
  is_liked_by_me: boolean; // 現在のユーザーがいいねしているか
};
```
