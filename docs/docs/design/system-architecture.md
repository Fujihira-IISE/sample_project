# システムアーキテクチャ設計書

## 1. 技術スタック

本プロジェクトでは、迅速なMVP開発と将来的なスケーラビリティを両立するため、以下のモダンな技術スタックを採用します。

### フロントエンド / バックエンド統合フレームワーク
- **Next.js 16 (App Router)**
  - **選定理由**: 
    - Server Componentsにより、データベースへの直接アクセスやセキュアな処理をサーバーサイドで完結でき、API層を別途構築する必要がないため開発効率が高い。
    - Vercelとの親和性が高く、デプロイやエッジ機能（Middleware等）を容易に利用できる。
    - SEOに強く、将来的なOGP対応などによる拡散性を確保しやすい。

### 言語
- **TypeScript**
  - **選定理由**: 静的型付けにより、開発時のバグを低減し、複数人開発や将来的な保守性を向上させるため。

### データベース
- **Supabase (PostgreSQL)**
  - **選定理由**:
    - フルマネージドなPostgreSQLであり、運用コストが低い。
    - **Row Level Security (RLS)** により、データアクセス制御をDB層で堅牢に実装できる。
    - Realtime機能により、通知やタイムライン更新の即時反映が可能。
    - 将来的なベクトル検索（pgvector）導入によるAIレコメンドへの拡張性がある。

### 認証
- **Clerk**
  - **選定理由**:
    - Next.js向けのミドルウェアやコンポーネントが充実しており、実装工数を大幅に削減できる。
    - ユーザー管理、セッション管理、多要素認証などをセキュアに任せることができる。

### AI処理
- **OpenAI API (GPT-4o mini)**
  - **選定理由**: 高精度な言語理解と生成能力を持ち、かつ `mini` モデルを採用することでコストパフォーマンスを最適化できるため。

### ホスティング / インフラ
- **Vercel**
  - **選定理由**: Next.jsの機能を最大限に引き出せるプラットフォームであり、ゼロコンフィグでデプロイ可能。GitHub連携によるCI/CDも自動化される。

---

## 2. アーキテクチャ概要

システム全体は、Vercel上で動作するNext.jsアプリケーションを中心に、外部SaaS（Clerk, Supabase, OpenAI）と連携する構成となります。

### アーキテクチャ図

```mermaid
graph TD
    User[User (Browser/Mobile)]
    
    subgraph Vercel
        Edge[Edge Network (Middleware)]
        NextServer[Next.js App Router (Server)]
        NextClient[React Components (Client)]
        Cron[Vercel Cron (Crawler)]
    end
    
    subgraph External Services
        Clerk[Clerk (Auth Provider)]
        OpenAI[OpenAI API (LLM)]
        OpenAlex[OpenAlex API (Paper Data)]
    end
    
    subgraph Database
        Supabase[Supabase (PostgreSQL)]
    end
    
    %% User Access Flow
    User -->|HTTPS| Edge
    Edge -->|Auth Verification| Clerk
    Edge -->|Routing| NextServer
    Edge -->|Static Assets| NextClient
    
    %% Client-Server Interaction
    NextClient -->|Server Actions| NextServer
    NextClient -->|User Interaction| User
    
    %% Server Processing
    NextServer -->|Query/Mutation (RLS)| Supabase
    NextServer -->|Generate Summary| OpenAI
    
    %% Background Jobs
    Cron -->|Fetch Metadata| OpenAlex
    Cron -->|Store Data| Supabase
    Cron -->|Request Summary| OpenAI
```

### コンポーネントの役割

1.  **Vercel Edge (Middleware)**
    - リクエストのインターセプトを行い、Clerkと連携して認証状態をチェックします。
    - 未認証ユーザーの保護されたルートへのアクセスをリダイレクトします。

2.  **Next.js App Router (Server)**
    - **Server Components (RSC)**: ページのレンダリング、Supabaseからのデータフェッチを行います。クライアントに送信されるバンドルサイズを削減します。
    - **Server Actions**: フォーム送信、ボタン操作などのユーザーアクションを受け取り、DB更新やAPI呼び出しを実行します。

3.  **Next.js Client Components**
    - ユーザーのインタラクション（クリック、入力など）を処理します。
    - 状態管理（いいねの状態変化など）を行い、UIに即座に反映（Optimistic UI）させます。

4.  **Supabase**
    - 永続データの保存場所です。
    - RLSポリシーにより、「誰がどのデータを読み書きできるか」を厳密に制御します。

5.  **Vercel Cron**
    - 定期的に起動し、外部の論文API（OpenAlex等）を叩いて新着論文を取得するバッチ処理を実行します。

---

## 3. コンポーネント設計

Next.js App Routerの特性を活かし、可能な限りServer Componentsで構成し、インタラクションが必要な部分のみをClient Componentsとして切り出します。

### コンポーネント階層図

```mermaid
graph TD
    Layout[RootLayout (Server)]
    
    subgraph Page Structure
        Page[Page (Server)]
        Header[Header (Server/Client)]
        FeedContainer[FeedContainer (Server)]
        PaperCard[PaperCard (Client)]
        Sidebar[Sidebar (Server)]
    end
    
    subgraph Interactivity
        CommentSection[CommentSection (Client)]
        LikeButton[LikeButton (Client)]
        InterestButton[InterestButton (Client)]
        AuthButton[UserButton (Client/Clerk)]
    end
    
    Layout --> Header
    Layout --> Page
    
    Header --> AuthButton
    
    Page --> FeedContainer
    Page --> Sidebar
    
    FeedContainer --> PaperCard
    PaperCard --> LikeButton
    PaperCard --> CommentSection
    PaperCard --> InterestButton
```

### 主要コンポーネント定義

#### 1. `FeedContainer` (Server Component)
- **役割**: 論文リストのデータをSupabaseからフェッチし、`PaperCard`のリストをレンダリングする。
- **Props**: 
  - `filter`: 'latest' | 'trending' | 'my_field' (表示フィルター)
- **処理**:
  - `await supabase.from('papers').select(...)` を実行。
  - データ取得中はSuspenseによるローディング表示を行う。

#### 2. `PaperCard` (Client Component)
- **役割**: 個別の論文情報を表示し、展開・折りたたみやインタラクションのコンテナとなる。
- **Props**:
  - `paper`: Paper型 (ID, タイトル, 著者, アブストラクト, AI解説, etc.)
  - `initialComments`: Comment[] (初期表示用のコメント)
- **State**:
  - `isExpanded`: boolean (詳細表示フラグ)
- **Server/Client区分**: 
  - `use client` ディレクティブが必要。
  - アコーディオン動作などのUI状態を持つため。

#### 3. `InterestButton` (Client Component)
- **役割**: 「興味あり」アクションを実行する。
- **Props**:
  - `targetUserId`: string (送信相手のID)
  - `initialIsInterested`: boolean (現在の状態)
- **State**:
  - `isInterested`: boolean (Optimistic UI用)
- **Action**:
  - クリック時にServer Action `sendInterest(targetUserId)` を呼び出す。
  - レスポンスを待たずにUIを反転させ、エラー時のみロールバックする。

#### 4. `CommentSection` (Client Component)
- **役割**: コメントのリスト表示と投稿フォームを提供する。
- **Props**:
  - `paperId`: string
  - `initialComments`: Comment[]
- **State**:
  - `comments`: Comment[] (投稿後のリスト更新用)
  - `inputText`: string
- **Action**:
  - `postComment(paperId, text)` Server Actionを呼び出す。
