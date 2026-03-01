# 詳細要件定義書

## 1. プロジェクト概要

### 1.1 プロジェクト名
**環境研究者向け共創SNS開発プロジェクト**

### 1.2 背景・目的
- **背景**: 環境問題は多分野連携が不可欠だが、研究者は「誰が何をしているか分からない」「声をかけづらい」という課題を抱え、孤立しがちである。既存の学会やResearchGateでは、気軽な交流や異分野間のセレンディピティが生まれにくい。
- **目的**: 論文を起点とした「ツイート風」の気軽な議論と、AIによる解説で情報の壁を取り払い、研究者同士の偶発的な出会いと共同研究のきっかけ（共創）を創出すること。

### 1.3 システムのビジョン / スコープ
- **ビジョン**: 「AIが厳選・解説する論文情報を起点に、研究者が効率よく繋がり、共創できる場所」を実現する。
- **スコープ**:
    - **対象**: 環境分野の研究者（修士号以上相当）。
    - **範囲**: Webアプリケーション（PC/スマホブラウザ対応）。
    - **MVP**: 主要ジャーナルの論文自動収集・AI解説、タイムライン表示、コメント投稿、「興味あり」マッチング機能。
    - **対象外**: ネイティブアプリ開発、課金決済機能、チャット（DM）機能（MVPではメール連絡への誘導のみ）。

---

## 2. ビジネス要件

### 2.1 ビジネスモデル情報
**リーンキャンバス要約**:
- **課題**: 研究者の孤立、パートナー探しの難易度、既存SNSのノイズ。
- **解決策**: 論文特化型SNS。AIが「なぜ重要か」を解説し、議論の呼び水とする。
- **独自の価値提案 (UVP)**: 「論文」×「AI解説」×「SNS」。専門的なのにカジュアル。
- **優位性**: 環境分野への特化、承認制によるコミュニティの質（心理的安全性）。
- **収益の流れ**: フェーズ1は補助金等。フェーズ2以降で研究室/法人向けサブスクリプション。

### 2.2 成果指標（KPI/KGI）
**目標（MVPリリース後3ヶ月）**:
- **KGI**: 初期アクティブユーザー（承認済み） **100名** の獲得。
- **KPI 1**: デイリーアクティブユーザー (DAU) 率 **20%** 以上。
- **KPI 2**: 1日あたりの平均コメント投稿数 **10件** 以上（「見るだけ」からの脱却）。
- **KPI 3**: 「興味あり」ボタンのマッチング成立数 **月間5件** 以上。

### 2.3 ビジネス上の制約
- **予算**: 初期開発は低コストで実施（SaaS無料枠の最大活用）。
- **開発期間**: 1〜2ヶ月でのMVPリリース。
- **法的要件**: 論文アブストラクトの利用における著作権法遵守（引用要件の充足、DOIリンク誘導）。

---

## 3. ユーザー要件

### 3.1 ユーザープロファイル / ペルソナ
**ペルソナA: 佐藤 健太 (32歳, 大学助教)**
- **属性**: 環境工学専門。地方国立大学勤務。博士（工学）。
- **状況**: 自分の専門分野だけでは解決できない地域課題に直面し、社会学や経済学の知見を持つパートナーを探している。
- **課題**: 学会は年数回しかなく、他分野の先生はいきなり訪問しにくい。ResearchGateは更新通知が来るだけで交流がない。
- **ニーズ**: 隙間時間にスマホで最新論文をチェックし、軽い気持ちで「これ面白いですね」とコメントしたい。

### 3.2 ユーザーストーリー
1. **情報収集**: 研究者として、移動中にスマホで自分の関心に近い他分野の論文のAI解説を読み、短時間で要点を把握したい。
2. **発信・議論**: 研究者として、興味深い論文に対して自分の専門的視点からのコメントを投稿し、他の研究者と意見交換したい。
3. **マッチング**: 研究者として、鋭いコメントをしているユーザーに「興味あり」を伝え、共同研究の可能性を探りたい。
4. **承認申請**: 新規ユーザーとして、自分の研究実績（ResearchGate URL等）を提示して登録申請を行い、信頼できるコミュニティに参加したい。

### 3.3 MVP（Minimum Viable Product）の定義
- **実装範囲**: 「論文を読む」「コメントする」「繋がる」の3点に集中。
- **除外機能**: 検索、詳細なプロフィール、DM、課金。
- **ゴール**: クローズドな招待制・承認制で運用し、コアバリュー（論文をネタに盛り上がれるか）を検証する。

---

## 4. 機能要件

### 4.1 機能一覧 / MoSCoW 分類

| 機能 ID | 機能名 | 要約 | Priority | MVP |
| :--- | :--- | :--- | :--- | :--- |
| **F-001** | **ユーザー登録・認証** | メール/パスワード登録、Clerk認証、プロフィール設定 | Must | Yes |
| **F-002** | **管理者承認フロー** | 管理画面での申請内容確認と承認操作 | Must | Yes |
| **F-003** | **論文クローラー** | 主要ジャーナルからのメタデータ自動取得バッチ | Must | Yes |
| **F-004** | **AI解説生成** | OpenAI APIによる要約・解説・タグ生成 | Must | Yes |
| **F-005** | **タイムライン表示** | 論文カードとコメントの時系列表示機能 | Must | Yes |
| **F-006** | **コメント投稿** | 論文に対する短文投稿、返信機能 | Must | Yes |
| **F-007** | **興味あり(Hi!)** | ユーザーへの関心通知機能 | Must | Yes |
| **F-008** | **通知機能** | アプリ内およびメールでのリアクション通知 | Must | Yes |
| F-009 | キーワード検索 | 論文やユーザーの検索 | Should | No |
| F-010 | DM機能 | ユーザー間の個別メッセージ | Could | No |

### 4.2 機能詳細仕様

#### 4.2.1 `<F-005 タイムライン表示 & F-004 AI解説>`
- **概要**: ログイン直後のホーム画面で、最新の論文とAI解説、それに対するユーザーのコメントを閲覧できる。
- **ユースケース**: 「隙間時間に最新動向をチェックする」
- **UI要件**:
    - 論文カードには「タイトル」「著者」「AIによる3行要約」「AI解説（新規性・議論点）」を表示。
    - アブストラクト全文はデフォルトでは折りたたみ、「もっと見る」で展開。
    - 論文カードの下部に、最新のコメント2〜3件をプレビュー表示。
- **ロジック**:
    - `papers` テーブルから作成日時降順で取得。
    - ユーザーのスクロールに合わせて無限スクロール（またはページネーション）で追加読み込み。

#### 4.2.2 `<F-006 コメント投稿>`
- **概要**: 論文に対して140〜200文字程度のコメントを投稿する。
- **ユースケース**: 「論文を読んで得た気づきや疑問を発信する」
- **正常系フロー**:
    1. 論文カードの「コメントする」ボタンを押下。
    2. モーダルまたはインライン入力欄が開く。
    3. テキストを入力し「投稿」ボタンを押下。
    4. バリデーション（文字数、空文字チェック）通過後、DBに保存。
    5. 画面リロードなしでタイムライン上の自分のコメント反映（Optimistic UI推奨）。
- **例外系**:
    - 禁止ワードが含まれる場合（将来対応）、エラー表示。
    - ネットワークエラー時、再試行を促す。

#### 4.2.3 `<F-007 興味あり(Hi!)>`
- **概要**: 気になるユーザーに対して「興味あり」の意志を伝えるワンタップアクション。
- **ユースケース**: 「共同研究のパートナー候補として繋がりたい」
- **正常系フロー**:
    1. ユーザーのプロフィールまたはコメント横の「興味あり」ボタン（アイコン: 👋 や 🤝）を押下。
    2. ボタンが「送信済み」状態に変化。
    3. 相手に通知レコードを作成し、メール送信トリガーを実行。
- **制約**:
    - 1人のユーザーに対して1日1回まで（スパム防止）。
    - 自分自身には押せない。

---

## 5. UI/UX設計

### 5.1 デザインコンセプト
- **テーマ**: **"Intellectual & Casual"**
- **カラーパレット**:
    - Primary: `#2C3E50` (Midnight Blue) - 知的、信頼
    - Secondary: `#27AE60` (Nephritis) - 環境、成長
    - Accent: `#E67E22` (Carrot) - 興味あり、アクション
    - Background: `#F8F9FA` (Off White) - 論文の読みやすさ
- **タイポグラフィ**:
    - 日本語: Noto Sans JP
    - 英数字: Inter または Roboto

### 5.2 画面一覧
1. **LP / 登録申請画面**: サービス説明と登録フォーム。
2. **審査待ち画面**: 審査中ステータスの表示。
3. **ログイン画面** (Clerk提供)
4. **ホーム（タイムライン）**: メイン機能。
5. **論文詳細画面**: アブストラクト全文と全コメント表示。
6. **ユーザープロフィール画面**: 自己紹介、投稿履歴。
7. **通知一覧画面**: 「興味あり」やリプライの履歴。
8. **管理者ダッシュボード**: ユーザー承認管理。

### 5.3 画面遷移図

```mermaid
graph TD
    LP[LP / 登録申請] -->|申請完了| Wait[審査待ち画面]
    LP -->|承認済みユーザー| Login[ログイン]
    Login --> Home[ホーム / タイムライン]
    
    Home --> PaperDetail[論文詳細]
    Home --> UserProfile[ユーザープロフィール]
    Home --> Notification[通知一覧]
    
    PaperDetail --> UserProfile
    
    subgraph Admin
    AdminLogin[管理者ログイン] --> AdminDash[管理ダッシュボード]
    AdminDash -->|承認操作| DB[(Database)]
    end
```

### 5.4 ワイヤーフレーム（主要画面）

**1. ホーム画面 (Timeline)**
```
[Header: Logo | Search(Disabled) | Avatar]
---------------------------------------------------------
[Left: Nav]      [Center: Feed]             [Right: Trend]
- Home           [Paper Card]               - Recommend Users
- Notifications  Title: Climate Change...   - Popular Tags
- Profile        Authors: Smith et al.      
                 [AI Badge] Summary...      
                 -----------------------    
                 (Icon) Comment (Icon) Like 
                 -----------------------
                 User A: This is interesting!
                 User B: I agree.
                 
                 [Paper Card] ...
---------------------------------------------------------
[Bottom Nav (Mobile only): Home | Notif | Profile]
```

---

## 6. 非機能要件

- **パフォーマンス**: Core Web Vitals を意識。LCP 2.5秒以内。Server Componentsの活用でJS転送量を削減。
- **セキュリティ**:
    - Supabase RLS (Row Level Security) により、承認済みユーザーのみがデータを読み書き可能に設定。
    - Clerkによるセキュアな認証管理。
- **運用性**:
    - ユーザー承認作業の負担軽減のため、管理画面でResearchGateリンクをワンクリックで開けるようにする。

---

## 7. データベース設計

### 7.1 ER図

```mermaid
erDiagram
    USERS ||--o{ PAPERS : "reads/likes"
    USERS ||--o{ COMMENTS : "writes"
    USERS ||--o{ INTERESTS : "sends/receives"
    PAPERS ||--o{ COMMENTS : "has"
    
    USERS {
        uuid id PK "Clerk User ID"
        string display_name
        string organization
        string expertise
        string research_gate_url
        boolean is_approved "Approval Status"
        timestamp created_at
    }
    
    PAPERS {
        uuid id PK
        string title
        text abstract
        string doi
        string url
        string journal_name
        jsonb authors
        text ai_summary "AI Generated"
        text ai_discussion_point "AI Generated"
        timestamp published_at
        timestamp created_at
    }
    
    COMMENTS {
        uuid id PK
        uuid user_id FK
        uuid paper_id FK
        text content
        uuid parent_id "For replies"
        timestamp created_at
    }
    
    INTERESTS {
        uuid id PK
        uuid sender_id FK
        uuid receiver_id FK
        timestamp created_at
    }
```

### 7.2 主要テーブル定義 (USERS)
- **id**: UUID (PK, Clerk IDと同期)
- **email**: String (Unique)
- **display_name**: String (Not Null)
- **is_approved**: Boolean (Default: false) - 管理者承認フラグ
- **role**: Enum ('admin', 'researcher')

---

## 8. インテグレーション要件

### 8.1 外部サービス
- **認証**: **Clerk** (Next.js App Router対応)
- **DB/Backend**: **Supabase** (PostgreSQL, Realtime)
- **AI**: **OpenAI API** (`gpt-4o-mini`) - 論文要約・解説生成用
- **Hosting**: **Vercel**

### 8.2 API仕様 (Internal API Routes / Server Actions)
- `GET /api/papers`: 論文フィード取得 (Query: page, limit)
- `POST /api/comments`: コメント投稿 (Body: paper_id, content)
- `POST /api/interests`: 興味あり送信 (Body: target_user_id)
- `POST /api/webhooks/clerk`: Clerkからのユーザー作成イベントハンドリング

---

## 9. 技術選定とアーキテクチャ

### 9.1 アーキテクチャ概要図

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

### 9.2 コンポーネント階層図 (App Router)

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
```

### 9.3 実装方針
- **Server Components**: 論文データ取得 (`PaperFeed`, `PaperCard`)、ユーザー情報取得など、データフェッチは原則サーバーコンポーネントで行う。
- **Client Components**: `onClick` イベントが必要な箇所（いいねボタン、コメント投稿フォーム、興味ありボタン）のみ、`'use client'` ディレクティブを使用してクライアントコンポーネント化する。
- **状態管理**: 複雑なグローバルステートは避け、React Query (TanStack Query) または Server Actions によるデータ更新と再検証 (`revalidatePath`) を基本とする。

---

## 10. リスクと課題

| No | リスク内容 | 対応策 |
| :--- | :--- | :--- |
| R1 | コンテンツ不足による過疎化 | クローラーによる自動投稿で、ユーザー投稿がなくても「見るもの」がある状態を維持する。 |
| R2 | 著作権侵害リスク | アブストラクトの表示は引用の範囲に留め、全文は必ずDOIリンクへ誘導する。 |
| R3 | スクレイピング不可 | RSSフィードを提供しているジャーナルを優先し、API利用も検討する。 |

---

## 11. ランニング費用と運用方針

### 11.1 概算費用 (月額)
- **Vercel**: Hobby Plan ($0)
- **Supabase**: Free Tier ($0)
- **Clerk**: Free Tier ($0, up to 10,000 MAUs)
- **OpenAI API**: 論文数 x 解説生成コスト。1日10論文程度なら月額 $5 未満。
- **合計**: **約 $5 / 月** (MVPフェーズ)

### 11.2 運用体制
- **開発・保守**: 1〜2名（エンジニア兼PM）
- **ユーザー承認**: 管理者が1日1回メール通知を確認し、管理画面で承認。

---

## 12. 変更管理
- GitHub Issues にて機能要望・バグを管理。
- 仕様変更時は、本ドキュメントおよび `system_requirements.md` を更新し、履歴を残す。

## 13. 参考資料
- [Supabase Documentation](https://supabase.com/docs)
- [Clerk Documentation](https://clerk.com/docs)
- [Next.js App Router Documentation](https://nextjs.org/docs)
