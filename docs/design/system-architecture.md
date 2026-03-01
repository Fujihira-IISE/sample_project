# システムアーキテクチャ設計書

## 1. 目的
本ドキュメントは、「環境研究者向け共創SNS」の技術構成、およびコンポーネント間の連携を明確にすることを目的とする。

## 2. 技術スタック

本プロジェクトでは、開発効率、パフォーマンス、スケーラビリティ、および保守性を考慮し、以下のモダンな技術スタックを採用する。

| カテゴリ | 技術・サービス | 選定理由 |
| :--- | :--- | :--- |
| **Frontend** | **Next.js 16+ (App Router)** | React Server Components (RSC) による初期表示速度の向上、SEO対策、Vercelとの親和性。 |
| **Language** | **TypeScript** | 型安全性によるバグ抑制、開発体験（DX）の向上、コードの自己文書化。 |
| **Styling** | **Tailwind CSS** | ユーティリティファーストによる迅速なUI構築、デザインの一貫性維持。 |
| **Backend** | **Next.js API Routes** | フロントエンドと同一リポジトリでの管理、Server Actionsによるタイプセーフなデータ操作。 |
| **Database** | **Supabase (PostgreSQL)** | フルマネージドでスケーラブル、認証・リアルタイム機能との統合が容易、RLSによる堅牢なセキュリティ。 |
| **Auth** | **Clerk** | Next.jsに最適化された認証基盤。多要素認証やユーザー管理UIが組み込み済みで工数削減。 |
| **AI** | **OpenAI API** | 高精度な自然言語処理（論文要約・解説生成）の実装コストと精度のバランス。 |
| **Infra** | **Vercel** | Next.jsの機能を最大限に引き出すホスティング、CI/CDの自動化、エッジ機能。 |

## 3. アーキテクチャ概要

システム全体は、Vercel上でホストされるNext.jsアプリケーションを中心に、認証基盤（Clerk）、データベース（Supabase）、および外部AIサービス（OpenAI）と連携する構成となる。

```mermaid
graph TD
    User[Browser / Client] -->|HTTPS| CDN[Vercel Edge Network]
    CDN -->|Next.js App Router| Server[Vercel Serverless Functions]
    
    subgraph "Backend Services"
        Server -->|Auth Check| Clerk[Clerk Auth]
        Server -->|DB Query| DB[(Supabase PostgreSQL)]
        Server -->|AI Request| OpenAI[OpenAI API]
    end
    
    subgraph "Batch / Worker"
        Crawler[GitHub Actions / Vercel Cron] -->|Fetch Papers| External[Journal APIs/RSS]
        Crawler -->|Save| DB
        Crawler -->|Generate Summary| OpenAI
    end
```

### コンポーネントの役割
- **Vercel Edge Network**: ユーザーからのリクエストを最寄りのエッジで受け付け、静的コンテンツをキャッシュ配信。
- **Next.js App Router**: SSR (Server-Side Rendering) および RSC (React Server Components) により、サーバー側でHTMLを生成してクライアントに返す。
- **Supabase**: ユーザーデータ、論文データ、コメント等を永続化。Row Level Security (RLS) により、データアクセス権限をDBレベルで制御する。
- **Clerk**: ユーザーのサインアップ、ログイン、セッション管理を担当。
- **Crawler (Batch)**: 定期的に外部ジャーナルサイトから論文情報を取得し、DBに保存するバックグラウンド処理。

## 4. コンポーネント設計

Next.js App Routerの設計思想に基づき、Server ComponentsとClient Componentsを適切に分離する。

### 4.1 コンポーネント階層図

```mermaid
graph TD
    Layout[RootLayout (Server)] --> AuthProvider[ClerkProvider (Client)]
    AuthProvider --> Header[Header (Server)]
    AuthProvider --> Main[Page Content]
    
    Main -->|Home Page| Feed[PaperFeed (Server)]
    Feed --> PaperCard[PaperCard (Server)]
    PaperCard --> Interactive[LikeButton / CommentForm (Client)]
    
    Main -->|Profile Page| Profile[UserProfile (Server)]
    Profile --> InterestBtn[InterestButton (Client)]
    
    Main -->|Paper Detail| Detail[PaperDetail (Server)]
    Detail --> CommentList[CommentList (Server)]
    CommentList --> CommentItem[CommentItem (Server)]
    CommentItem --> ReplyForm[ReplyForm (Client)]
```

### 4.2 主要コンポーネント定義

#### 1. `PaperCard` (Server Component)
- **役割**: 論文の概要（タイトル、著者、AI要約）を表示する。
- **Props**:
  ```typescript
  interface PaperCardProps {
    paper: Paper; // DBモデル型
    showActions?: boolean;
  }
  ```
- **方針**: 非対話的な表示要素のためServer Componentとする。

#### 2. `LikeButton` (Client Component)
- **役割**: 論文やコメントへの「いいね」機能を提供する。
- **Props**:
  ```typescript
  interface LikeButtonProps {
    targetId: string;
    targetType: 'paper' | 'comment';
    initialCount: number;
    initialIsLiked: boolean;
  }
  ```
- **状態管理**: `useState` で楽観的UI (Optimistic UI) を実装し、Server Action実行前にUIを更新する。

#### 3. `CommentForm` (Client Component)
- **役割**: コメントの入力と送信を行う。
- **Props**:
  ```typescript
  interface CommentFormProps {
    paperId: string;
    onCommentAdded?: () => void;
  }
  ```
- **状態管理**: フォームの入力状態 (`useState` / `useForm`)。送信処理はServer Action (`postComment`) を呼び出す。

### 4.3 状態管理方針
- **Global State**: 原則使用しない。Clerkの認証状態のみ `ClerkProvider` 経由で参照。
- **Server State**: データの取得はServer Componentsで行い、Propsとして渡す。更新後は `revalidatePath` や `router.refresh()` でサーバーデータを再取得する。
- **Local State**: UIの開閉やフォーム入力など、一時的な状態のみ `useState` で管理する。
