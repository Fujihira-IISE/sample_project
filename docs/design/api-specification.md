# API仕様書

## 1. 概要
本ドキュメントは、フロントエンド（Client Components）とバックエンド（Server Actions / Route Handlers）間の通信仕様を定義する。
Next.js App Routerを採用するため、多くのデータ操作は **Server Actions** を通じて行われるが、外部システム連携や特定のデータ取得要件のために **Route Handlers** も併用する。

## 2. 設計原則
- **プロトコル**: HTTPS
- **データ形式**: JSON
- **認証**: Clerkにより管理されたセッション（Cookie/Header）を使用。
- **エラーハンドリング**: HTTPステータスコードに加え、エラーメッセージを含むJSONボディを返す。

## 3. 認証・認可
すべてのAPIリクエストは、Clerkのミドルウェアによって検証される。
- **未認証**: `401 Unauthorized` を返却。
- **権限不足**: `403 Forbidden` を返却（例: 一般ユーザーが管理者APIを叩いた場合）。

## 4. エンドポイント一覧

### 4.1 論文関連 (Papers)

#### `GET /api/papers` (または Server Action `getPapers`)
最新の論文フィードを取得する。

- **Parameters**:
  - `page`: `number` (Default: 1) - ページ番号
  - `limit`: `number` (Default: 10) - 1ページあたりの件数
  - `sort`: `string` (Default: 'newest') - ソート順 ('newest', 'popular')

- **Response (200 OK)**:
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "title": "Climate Change Impact...",
        "authors": ["Smith, J.", "Doe, A."],
        "journal": "Nature",
        "published_at": "2023-10-01T12:00:00Z",
        "ai_summary": "This paper discusses...",
        "like_count": 15,
        "comment_count": 3
      }
    ],
    "meta": {
      "total": 100,
      "page": 1,
      "last_page": 10
    }
  }
  ```

#### `GET /api/papers/:id` (または Server Component `PaperDetail`)
特定の論文の詳細情報を取得する。

- **Response (200 OK)**:
  ```json
  {
    "id": "uuid",
    "title": "...",
    "abstract": "Full abstract text...",
    "doi": "10.1038/...",
    "comments": [
      {
        "id": "uuid",
        "user": { "id": "uuid", "name": "User A" },
        "content": "Great paper!",
        "created_at": "..."
      }
    ]
  }
  ```

### 4.2 コメント関連 (Comments)

#### `POST /api/comments` (Server Action `postComment`)
論文に対してコメントを投稿する。

- **Request Body**:
  ```json
  {
    "paper_id": "uuid",
    "content": "This methodology seems flawed because...",
    "parent_id": "uuid" // オプション（リプライの場合）
  }
  ```

- **Response (201 Created)**:
  ```json
  {
    "id": "uuid",
    "content": "This methodology...",
    "created_at": "2023-10-02T10:00:00Z"
  }
  ```
- **Error (400 Bad Request)**:
  ```json
  {
    "error": "Content is too long (max 200 chars)"
  }
  ```

### 4.3 ユーザーアクション (Interactions)

#### `POST /api/interests` (Server Action `sendInterest`)
特定のユーザーに対して「興味あり」を送信する。

- **Request Body**:
  ```json
  {
    "target_user_id": "uuid"
  }
  ```

- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Interest sent successfully."
  }
  ```
- **Error (409 Conflict)**:
  ```json
  {
    "error": "Already sent interest to this user today."
  }
  ```

### 4.4 Webhook (Clerk Integration)

#### `POST /api/webhooks/clerk`
Clerk側でユーザーが作成・更新された際に呼び出され、Supabaseの `users` テーブルを同期する。

- **Authentication**: Svixヘッダー検証による署名確認。
- **Event Types**: `user.created`, `user.updated`, `user.deleted`

## 5. エラーコード定義

| コード | メッセージ例 | 説明 |
| :--- | :--- | :--- |
| **400** | `Bad Request` | リクエストパラメータ不正、バリデーションエラー |
| **401** | `Unauthorized` | ログインしていない、セッション切れ |
| **403** | `Forbidden` | 権限がない操作（他人のコメント削除など） |
| **404** | `Not Found` | 指定されたリソース（論文IDなど）が存在しない |
| **429** | `Too Many Requests` | レートリミット超過（コメント連投など） |
| **500** | `Internal Server Error` | サーバー内部エラー（DB接続失敗など） |
