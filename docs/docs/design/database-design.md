# データベース設計書

## 1. データベース概要

本システムでは、**Supabase (PostgreSQL)** をリレーショナルデータベースとして使用します。
データの整合性とスケーラビリティを確保するため、正規化されたテーブル設計を行い、適切なインデックスと外部キー制約を設定します。
また、Supabaseの機能である **Row Level Security (RLS)** を活用し、アプリケーション層ではなくデータベース層でアクセス制御を強制します。

---

## 2. ER図 (Mermaid)

```mermaid
erDiagram
    %% Entities
    users {
        uuid id PK "User ID (UUID from Clerk)"
        string email UK "User Email"
        string name "Display Name"
        string affiliation "Affiliation"
        string research_field "Primary Research Field"
        string bio "Biography"
        string role "Role (admin/user)"
        boolean is_approved "Approval Status"
        timestamp created_at "Registration Time"
        timestamp updated_at "Update Time"
    }

    papers {
        uuid id PK "Paper ID (UUID)"
        string doi UK "DOI (Digital Object Identifier)"
        string title "Paper Title"
        text abstract "Abstract Content"
        string journal "Journal Name"
        date published_at "Publication Date"
        jsonb authors "List of Authors (JSONB)"
        string url "Original URL"
        timestamp created_at "Crawled Time"
    }

    ai_summaries {
        uuid id PK "Summary ID (UUID)"
        uuid paper_id FK "References papers.id"
        text summary_points "Key Points (Markdown)"
        text discussion_topics "Discussion Topics (Markdown)"
        string model_version "AI Model Version (e.g. gpt-4o-mini)"
        timestamp created_at "Generated Time"
    }

    comments {
        uuid id PK "Comment ID (UUID)"
        uuid user_id FK "References users.id"
        uuid paper_id FK "References papers.id"
        text content "Comment Body"
        uuid parent_id FK "References comments.id (Self-Ref for Replies)"
        timestamp created_at "Posted Time"
        timestamp updated_at "Edited Time"
    }

    likes {
        uuid id PK "Like ID (UUID)"
        uuid user_id FK "References users.id"
        uuid comment_id FK "References comments.id"
        timestamp created_at "Liked Time"
    }

    interests {
        uuid id PK "Interest ID (UUID)"
        uuid sender_id FK "References users.id (From)"
        uuid receiver_id FK "References users.id (To)"
        boolean is_accepted "Match Status (Future use)"
        timestamp created_at "Sent Time"
    }

    notifications {
        uuid id PK "Notification ID (UUID)"
        uuid user_id FK "References users.id (Recipient)"
        string type "Type (interest/reply/approve)"
        uuid actor_id FK "References users.id (Sender)"
        uuid resource_id "References paper/comment ID"
        boolean is_read "Read Status"
        timestamp created_at "Created Time"
    }

    %% Relationships
    users ||--o{ comments : writes
    users ||--o{ likes : gives
    users ||--o{ interests : sends
    users ||--o{ interests : receives
    users ||--o{ notifications : receives
    
    papers ||--o{ comments : has
    papers ||--|{ ai_summaries : has
    
    comments ||--o{ likes : receives
    comments ||--o{ comments : replies
```

---

## 3. テーブル定義詳細

### 3.1 users (ユーザー)
ユーザーのプロフィール情報とシステム上の権限を管理するテーブルです。Clerkの認証ID (`sub`) を主キーとして使用し、外部認証と紐付けます。

| カラム名 | データ型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PK | Clerkから提供されるユーザーIDと一致させる。 |
| `email` | varchar(255) | UK, NOT NULL | メールアドレス。一意制約。 |
| `name` | varchar(100) | NOT NULL | 表示名（本名またはハンドルネーム）。 |
| `affiliation` | varchar(255) | | 所属機関・会社名。 |
| `research_field` | varchar(100) | | 専門分野（環境工学、気候変動など）。 |
| `bio` | text | | 自己紹介文。 |
| `role` | varchar(20) | DEFAULT 'user' | 権限ロール ('admin', 'user')。 |
| `is_approved` | boolean | DEFAULT false | 管理者による承認済みフラグ。trueのみログイン可能。 |
| `created_at` | timestamptz | DEFAULT now() | レコード作成日時。 |
| `updated_at` | timestamptz | DEFAULT now() | レコード更新日時。 |

### 3.2 papers (論文)
外部APIから収集した論文メタデータを格納します。DOIを一意キーとして重複排除します。

| カラム名 | データ型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PK, DEFAULT uuid_generate_v4() | システム内部ID。 |
| `doi` | varchar(255) | UK, NOT NULL | 論文のDOI。重複登録を防ぐ。 |
| `title` | varchar(500) | NOT NULL | 論文タイトル。 |
| `abstract` | text | | アブストラクト本文。著作権に配慮し引用範囲で格納。 |
| `journal` | varchar(255) | | ジャーナル名（例: Nature, Science）。 |
| `published_at` | date | | 論文の発行日。 |
| `authors` | jsonb | DEFAULT '[]' | 著者リストのJSON配列（検索用インデックス検討）。 |
| `url` | varchar(2048) | | 元論文へのURL。 |
| `created_at` | timestamptz | DEFAULT now() | クローリング日時。 |

### 3.3 ai_summaries (AI解説)
論文に対するAI生成コンテンツを別テーブルで管理します。再生成やモデル変更に対応しやすくするためです。

| カラム名 | データ型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PK, DEFAULT uuid_generate_v4() | AI解説ID。 |
| `paper_id` | uuid | FK(papers.id), NOT NULL | 対象論文ID。ON DELETE CASCADE。 |
| `summary_points` | text | NOT NULL | 要点の箇条書き（Markdown形式）。 |
| `discussion_topics` | text | | 議論のための問いかけ・トピック（Markdown形式）。 |
| `model_version` | varchar(50) | NOT NULL | 生成に使用したモデル（例: 'gpt-4o-mini'）。 |
| `created_at` | timestamptz | DEFAULT now() | 生成日時。 |

### 3.4 comments (コメント)
論文に対するユーザーの投稿およびリプライを管理します。

| カラム名 | データ型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PK, DEFAULT uuid_generate_v4() | コメントID。 |
| `user_id` | uuid | FK(users.id), NOT NULL | 投稿者ID。ON DELETE CASCADE。 |
| `paper_id` | uuid | FK(papers.id), NOT NULL | 対象論文ID。 |
| `content` | text | NOT NULL | コメント本文（最大文字数制限あり）。 |
| `parent_id` | uuid | FK(comments.id) | リプライ元のコメントID。NULLの場合はルートコメント。 |
| `created_at` | timestamptz | DEFAULT now() | 投稿日時。 |
| `updated_at` | timestamptz | | 編集日時。 |

### 3.5 interests (興味あり)
ユーザー間のマッチングのきっかけとなる「興味あり」アクションを記録します。

| カラム名 | データ型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PK, DEFAULT uuid_generate_v4() | ID。 |
| `sender_id` | uuid | FK(users.id), NOT NULL | 送信者ID。 |
| `receiver_id` | uuid | FK(users.id), NOT NULL | 受信者ID。 |
| `is_accepted` | boolean | DEFAULT false | マッチング成立フラグ（将来用）。 |
| `created_at` | timestamptz | DEFAULT now() | 送信日時。 |

**制約**: `(sender_id, receiver_id)` の組み合わせでユニーク制約を設け、重複送信を防ぎます。

### 3.6 notifications (通知)
ユーザーへの通知を管理します。

| カラム名 | データ型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PK, DEFAULT uuid_generate_v4() | 通知ID。 |
| `user_id` | uuid | FK(users.id), NOT NULL | 通知を受け取るユーザーID。 |
| `type` | varchar(50) | NOT NULL | 通知タイプ ('interest', 'reply', 'like', 'approve')。 |
| `actor_id` | uuid | FK(users.id) | アクションを行ったユーザーID。 |
| `resource_id` | uuid | | 関連リソースID（paper_idやcomment_idなど）。 |
| `is_read` | boolean | DEFAULT false | 既読フラグ。 |
| `created_at` | timestamptz | DEFAULT now() | 通知作成日時。 |

---

## 4. RLS (Row Level Security) ポリシー設計

Supabase側で以下のポリシーを適用し、データアクセスを制御します。

1.  **users**:
    -   `SELECT`: 全認証ユーザーが全ユーザーのプロフィール（公開情報のみ）を参照可能。
    -   `UPDATE`: 自分自身のレコードのみ更新可能 (`auth.uid() = id`)。
    -   `INSERT`: 新規登録時は誰でも挿入可能（トリガーで制御）。

2.  **papers / ai_summaries**:
    -   `SELECT`: 承認済みユーザー (`is_approved = true`) のみ参照可能。
    -   `INSERT/UPDATE/DELETE`: 管理者 (`role = 'admin'`) のみ可能。

3.  **comments / interests**:
    -   `SELECT`: 承認済みユーザーのみ参照可能。
    -   `INSERT`: 承認済みユーザーのみ可能。
    -   `UPDATE/DELETE`: 自分自身のレコードのみ可能。
