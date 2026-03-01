# UI/UXデザイン設計書

## 1. デザインコンセプト

**テーマ**: **「Intellectual & Casual（知的かつカジュアル）」**

### 1.1 カラーパレット
環境分野を想起させつつ、長時間の閲覧でも目が疲れない落ち着いた配色を採用します。

| 役割 | 色名 | HEXコード | 用途 |
| :--- | :--- | :--- | :--- |
| **Primary** | **Deep Navy** | `#2C3E50` | ヘッダー、フッター、強調テキスト、リンク色 |
| **Secondary** | **Forest Green** | `#27AE60` | ブランドロゴ、肯定的なアクション、成功メッセージ |
| **Accent** | **Coral Orange** | `#FF7F50` | 「興味あり」ボタン、通知バッジ、CTA (Call to Action) |
| **Background** | **Off White** | `#F9FAFB` | 全体の背景色（目が疲れない薄いグレー） |
| **Surface** | **White** | `#FFFFFF` | カード背景、モーダル、入力フォーム |
| **Text** | **Dark Gray** | `#333333` | 本文 |
| **Muted** | **Gray** | `#718096` | 補助テキスト、日付、著者名 |

### 1.2 タイポグラフィ
可読性を重視し、モダンなサンセリフ体を使用します。

- **和文フォント**: **Noto Sans JP** (Google Fonts)
  - ウェイト: 400 (Regular), 500 (Medium), 700 (Bold)
- **欧文フォント**: **Inter** または **Lato** (Google Fonts)
  - 論文タイトルや数値データに使用。

### 1.3 UIコンポーネントライブラリ
- **Tailwind CSS**: ユーティリティファーストなスタイリング。
- **shadcn/ui**: ラディックスUIベースのアクセシブルなコンポーネント集（ボタン、カード、ダイアログ等）。
- **Lucide React**: アイコンセット（シンプルで統一感がある）。

---

## 2. 画面遷移図 (Mermaid)

```mermaid
graph TD
    %% Public Pages
    LP[Landing Page (LP)]
    Register[新規登録 (Register)]
    Login[ログイン (Login)]
    Wait[審査待ち (Waitlist)]

    %% Private Pages (Authenticated)
    Feed[タイムライン (Feed)]
    PaperDetail[論文詳細 (Paper Detail)]
    UserProfile[ユーザープロフィール (Profile)]
    Notifications[通知一覧 (Notifications)]
    Settings[設定 (Settings)]

    %% Admin Pages
    AdminDash[管理ダッシュボード (Admin)]

    %% Transitions
    LP -->|登録申請| Register
    LP -->|ログイン| Login
    Register -->|完了| Wait
    Login -->|承認済み| Feed
    Login -->|未承認| Wait
    Login -->|管理者| AdminDash

    %% Main Navigation
    Feed -->|クリック| PaperDetail
    Feed -->|アバタークリック| UserProfile
    Feed -->|ベルアイコン| Notifications
    
    PaperDetail -->|戻る| Feed
    PaperDetail -->|著者/コメンター| UserProfile
    
    UserProfile -->|編集| Settings
    UserProfile -->|興味あり| UserProfile
    
    Notifications -->|タップ| PaperDetail
    Notifications -->|タップ| UserProfile
```

---

## 3. 主要画面ワイヤーフレーム

### 3.1 タイムライン (Feed) - `/feed`
ユーザーがログイン後に最初に訪れる画面です。

**レイアウト**: 1カラム（スマホ） / 3カラム（PC）

- **Header (Sticky)**
  - 左: ロゴ (`Co-Lab`)
  - 右: 通知ベルアイコン、ユーザーアバター（ドロップダウンメニュー）
- **Main Column (Center)**
  - **Tabs**: [おすすめ] [新着] [トレンド]
  - **Filter**: [分野で絞り込む]
  - **Paper List**: 無限スクロール
    - **Paper Card**:
      - ジャーナル名・発行日 (text-sm text-muted)
      - **論文タイトル** (font-bold text-lg leading-tight)
      - 著者名 (text-sm truncate)
      - **AI要約** (bg-slate-50 p-3 rounded-md text-sm): 「💡この論文は〜という点で新規性があり...」
      - **Actions**:
        - [💬 5 コメント]
        - [❤️ 12 いいね]
        - [📤 シェア]
- **Right Column (PC Only)**
  - **Profile Summary**: 自分の簡易情報
  - **Trending Topics**: 人気のタグ
  - **Who to Follow**: おすすめユーザー

### 3.2 論文詳細 (Paper Detail) - `/paper/[id]`
論文の全文（アブストラクト）と深い議論を表示する画面です。

- **Paper Header**
  - タイトル (h1)
  - 著者リスト、ジャーナル情報、DOIリンク (外部タブで開く)
- **Abstract Section**
  - アブストラクト全文 (text-justify)
  - **AI Analysis (Collapsible)**:
    - **「ここがすごい」**: 3点の箇条書き
    - **「議論のタネ」**: 問いかけ形式のテキスト
- **Comments Section**
  - **Input Area**: 固定フッター（スマホ）またはコンテンツ下部（PC）
    - テキストエリア (autosize)
    - 「投稿する」ボタン (Primary Color)
  - **Comment List**: ツリー構造表示
    - ユーザーアイコン、名前、所属
    - コメント本文
    - [返信] [いいね] ボタン

### 3.3 ユーザープロフィール (Profile) - `/user/[id]`
研究者の詳細情報と、これまでの活動履歴を表示します。

- **Profile Header**
  - 大きなアバター画像
  - 名前、所属、役職
  - **「興味あり (Hi!)」ボタン**: 
    - 未送信: `Coral Orange` 背景、「興味あり」テキスト
    - 送信済み: `Gray` 背景、「送信済み」テキスト
- **Bio Section**
  - 自己紹介文
  - 専門分野タグ (Badge)
  - ResearchGate / Google Scholar リンク
- **Activity Tabs**
  - [投稿したコメント]
  - [いいねした論文]

### 3.4 管理ダッシュボード (Admin) - `/admin`
ユーザー承認を行うための管理画面です。

- **Pending Users List**
  - テーブル表示: 名前、所属、メールアドレス、登録日
  - **Action**: [承認] [否認] ボタン
  - クリックで詳細モーダル表示（ResearchGateリンク等を確認）
