# データベース設計書

## 1. 目的
本ドキュメントは、アプリケーションで使用するデータベース（Supabase / PostgreSQL）の構造を定義する。

## 2. ER図

```mermaid
erDiagram
    USERS ||--o{ PAPERS : "reads/likes"
    USERS ||--o{ COMMENTS : "writes"
    USERS ||--o{ INTERESTS : "sends/receives"
    PAPERS ||--o{ COMMENTS : "has"
    COMMENTS ||--o{ LIKES : "receives"
    PAPERS ||--o{ LIKES : "receives"

    USERS {
        uuid id PK "Clerk User ID"
        string email UK
        string display_name
        string organization
        string expertise
        string research_gate_url
        boolean is_approved
        enum role "admin, researcher"
        timestamp created_at
        timestamp updated_at
    }

    PAPERS {
        uuid id PK
        string title
        text abstract
        string doi UK
        string url
        string journal_name
        jsonb authors "Array of author names"
        text ai_summary
        text ai_discussion_point
        timestamp published_at
        timestamp created_at
    }

    COMMENTS {
        uuid id PK
        uuid user_id FK
        uuid paper_id FK
        text content
        uuid parent_id FK "Self-reference for replies"
        timestamp created_at
        timestamp updated_at
    }

    LIKES {
        uuid id PK
        uuid user_id FK
        uuid target_id FK "Polymorphic? Or separate tables"
        string target_type "paper or comment"
        timestamp created_at
    }

    INTERESTS {
        uuid id PK
        uuid sender_id FK
        uuid receiver_id FK
        boolean is_accepted
        timestamp created_at
    }
```

> ※ `LIKES` テーブルは、ターゲットタイプ（paper/comment）で区別する設計とするか、あるいは `PAPER_LIKES` と `COMMENT_LIKES` に分けるかは実装時に決定するが、ここでは汎用的な構造で表現している。

## 3. テーブル定義

### 3.1 USERS テーブル
ユーザー情報を管理するテーブル。IDは認証プロバイダ（Clerk）のUserIDと同期させる。

| カラム名 | データ型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK | Clerkから提供されるユーザーID |
| `email` | `text` | UK, Not Null | メールアドレス |
| `display_name` | `text` | Not Null | 表示名 |
| `organization` | `text` | | 所属機関 |
| `expertise` | `text` | | 専門分野（タグ等） |
| `research_gate_url` | `text` | | ResearchGate等の実績URL |
| `is_approved` | `boolean` | Default: `false` | 管理者による承認ステータス |
| `role` | `text` | Check: `'admin', 'researcher'` | ユーザー権限ロール |
| `created_at` | `timestamptz` | Default: `now()` | 作成日時 |
| `updated_at` | `timestamptz` | Default: `now()` | 更新日時 |

### 3.2 PAPERS テーブル
クローリングされた論文情報を格納するテーブル。

| カラム名 | データ型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK, Default: `gen_random_uuid()` | 論文ID |
| `title` | `text` | Not Null | 論文タイトル |
| `abstract` | `text` | | アブストラクト全文 |
| `doi` | `text` | UK | DOI (Digital Object Identifier) |
| `url` | `text` | | 元論文へのURL |
| `journal_name` | `text` | | 掲載ジャーナル名 |
| `authors` | `jsonb` | Default: `[]` | 著者名リスト |
| `ai_summary` | `text` | | AI生成された3行要約 |
| `ai_discussion_point` | `text` | | AI生成された議論ポイント |
| `published_at` | `timestamptz` | | 論文の発行日時 |
| `created_at` | `timestamptz` | Default: `now()` | レコード作成日時 |

### 3.3 COMMENTS テーブル
論文に対するユーザーのコメントを管理する。

| カラム名 | データ型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK, Default: `gen_random_uuid()` | コメントID |
| `user_id` | `uuid` | FK (`users.id`) | 投稿者ID |
| `paper_id` | `uuid` | FK (`papers.id`) | 対象論文ID |
| `content` | `text` | Not Null | コメント本文（最大文字数制限あり） |
| `parent_id` | `uuid` | FK (`comments.id`) | リプライ時の親コメントID（Null許容） |
| `created_at` | `timestamptz` | Default: `now()` | 投稿日時 |
| `updated_at` | `timestamptz` | Default: `now()` | 更新日時 |

### 3.4 INTERESTS テーブル
「興味あり」アクションのマッチング状況を管理する。

| カラム名 | データ型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK, Default: `gen_random_uuid()` | ID |
| `sender_id` | `uuid` | FK (`users.id`) | 送信元ユーザーID |
| `receiver_id` | `uuid` | FK (`users.id`) | 送信先ユーザーID |
| `created_at` | `timestamptz` | Default: `now()` | 送信日時 |

### 3.5 LIKES テーブル (Polymorphic Association)
論文やコメントへの「いいね」を管理する。

| カラム名 | データ型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | PK, Default: `gen_random_uuid()` | ID |
| `user_id` | `uuid` | FK (`users.id`) | いいねしたユーザーID |
| `target_id` | `uuid` | Not Null | 対象オブジェクトID（論文ID or コメントID） |
| `target_type` | `text` | Check: `'paper', 'comment'` | 対象の種類 |
| `created_at` | `timestamptz` | Default: `now()` | 作成日時 |

> **複合ユニーク制約**: `(user_id, target_id, target_type)` にユニーク制約を設定し、二重いいねを防止する。

## 4. セキュリティポリシー (RLS)

SupabaseのRow Level Security (RLS) を有効化し、以下のポリシーを適用する。

- **publicアクセス**: 許可しない。
- **認証済みユーザー**:
  - `papers`: `SELECT` のみ許可。
  - `users`: `SELECT` (自身のデータおよび他者の公開プロフィール)、`UPDATE` (自身のデータのみ)。
  - `comments`: `SELECT` (全件)、`INSERT` (自身が作成者)、`DELETE` (自身が作成者)。
  - `interests`: `SELECT` (自分が送信または受信)、`INSERT` (自分が送信)。
- **管理者**:
  - 全テーブルに対してフルアクセス権限を持つ。
