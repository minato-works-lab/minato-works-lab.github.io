# Minato Works 公式ポータル 画面仕様・システム設計書

- **公開URL:** `https://minato-works-lab.github.io/`
- **対象リポジトリ:** `minato-works-lab.github.io`
- **最終更新:** 2026年12月14日

---

## 1. 概要と目的

Minato Works が開発・公開する無料 Web ツール群（フリマ送料 最安シミュレーター、フリマ利益シミュレーター、フリマ出品文・取引メッセージ作成等）へ最短1タップで到達できるツールハブ兼公式ポータルサイト。公式 X（`@minato_work_lab`）からの導線を一本化し、あわせてプライバシーポリシー・免責事項（`privacy.html`）を提供する。

---

## 2. ディレクトリ構成と責務

```text
minato-works-lab.github.io/
├── .gitignore
├── index.html                  # ポータルトップ（最小ヘッダー・公開ツールハブ・方針・今後の開発予定）
├── privacy.html                # プライバシーポリシー・免責事項（GA4/GTM・URLパラメータ開示・アフィリエイト・運営者情報）
├── assets/
│   ├── css/styles.css          # 姉妹ツールと統一したコンパクト・フラットUIデザインシステム
│   └── js/app.js               # tools.js からのカード全体リンク描画・URL安全性検証
├── data/
│   └── tools.js                # 公開・準備中ツール一覧データ（window.MINATO_PORTAL_DATA）
├── docs/
│   └── design-spec.md          # 本設計書
├── favicon.svg                 # SVGファビコン
├── og-image.png                # 1200×630px OGPカード画像
├── robots.txt                  # クローラー制御
├── sitemap.xml                 # サイトマップ（index.html, privacy.html）
└── tests/
    ├── data-integrity.test.js  # スキーマ・メタタグ・SEO・CSS・ハブ構造・ポリシー検証
    └── portal.test.js          # カード全体<a>描画・準備中描画・XSS/不正URL防御テスト
```

---

## 3. データ・拡張設計（`data/tools.js`）

IIFE により `Object.freeze` された `window.MINATO_PORTAL_DATA` を公開しており、`TOOLS` 配列へ 1 オブジェクト追加するだけで新しい公開ツールまたは開発予定ツールを自動反映できる。

- **`status: 'active'`:** 公開中カードとして `#tools-grid` にカード全体がタップ可能な `<a class="tool-card">` として描画。`url` は `https://` スキームのみ許可。タイトル・1行説明（`.tool-desc`）・確認日チャンク（`.tool-meta` 内の `.tool-meta-chunk` により `送料 12/03 確認` 等が途中で割れないよう制御）・右矢印アイコン（`.tool-card-arrow`）の最小構成で1枚約100px前後に収める。
- **`status: 'coming_soon'`:** 最下部の控えめな「今後の開発予定」セクション（`#upcoming-section` / `#coming-soon-list`）にニュートラルな `.coming-card` として描画。`coming_soon` が 0件のときは `#upcoming-section` に `hidden` 属性を付与して非表示とする。

---

## 4. 画面構成・UI/UX仕様（コンパクト・ツールファースト・ハブ版）

- **デザインシステム:** 白サーフェス（`#ffffff`）主体＋薄いヘアライン区切り（`#eef0f4`）＋インディゴネイビー（`#1e3a5f`）＋文字濃度 `#374151`/`#4b5563`＋`tabular-nums`。フッター・補助要素には `#f5f6f8` / `#f8f9fb` を使用し、外部 CSS フレームワーク不使用。
- **レスポンシブヘッダー制御:**
  - モバイル（`< 1024px`）：`.site-header` は `position: static` とし、スクロールで自然に流す。
  - デスクトップ（`>= 1024px`）：`position: sticky; top: 0` を適用。
  - 上部ナビゲーション（`<nav class="header-nav">`）と大見出し導入ボックスを排し、`.brand-sub`（「登録不要・無料のWebツール集」）に `white-space: nowrap` を適用して `320px`〜`375px` 幅での文字割れを防止する。
- **`index.html`:**
  - **1stビュー最優先設計（`375×635` および `320×568` 両対応）：** ヘッダー直下に重複件数バッジを廃した `<h1>公開中のWebツール</h1>` と公開中カード3件（デスクトップ `>= 1024px` では3カラムグリッド、モバイルでは全カード全体タップ可・高さ ~100px のコンパクト配置）を配置し、どちらのモバイル画面幅でも**全3ツールの名称・説明・入口がファーストビュー内に収まる**高さ設計とする。
  - 連携案内（`.tools-flow-hint`：送料 → 利益・売価 → 出品文の3ツール連携導線）はツールカードの **下** に配置し、初見選択の邪魔をしない。
  - 簡潔な「Minato Works の方針」3項目（登録不要・端末内計算／公式料金の確認日掲載／少ない入力で比較）を配置する（準備中ツールが存在する場合のみ最下部に「今後の開発予定」を表示）。
  - 2グループ構造の統一フッター（`サイト内リンク` グループ / `運営・リンク` グループ）。`.footer-nowrap` により「`Minato Works`」の途中改行を防止。
- **`privacy.html`:**
  - 枠線を排したフラットな本文レイアウト（`.policy-article` `max-width: 760px`・行間 `1.8`）および `min-height: 44px` の戻りパンくずリンクを採用。
  - 第1弾〜第3弾の全3ツールに共通適用し、Section 3「入力データの取り扱いについて」にて、独自サーバーへの送信を行わない点に加え、**ツール間連携のURLパラメータ（送料区分・金額等）が GA4/GTM の閲覧URL情報に含まれる場合があること**、および `localStorage` のオプトイン保存仕様を正確に明記する。

---

## 5. セキュリティ・アクセシビリティ・SEO・テスト

- **XSS / CSP:** `innerHTML`・`eval` を一切使用せず、`createElement`＋`textContent` のみで DOM を構築。`<meta http-equiv="Content-Security-Policy">` を `index.html`・`privacy.html` の双方に設定。
- **アクセシビリティ:** `@media (prefers-reduced-motion: reduce)` を実装し、カード全体リンク・戻りリンク等のタップ領域・コントラストを確保。
- **計測・SEO:** 両ページに GTM（`GTM-KCWZ9M5N` の `<head>` スニペットおよび `<body>` 直後の `<noscript>`）・GSC 認証タグを配置し、`index.html` へ `WebSite` / `Organization` JSON-LD を埋め込み。
- **テスト実行:**
  ```bash
  node --test tests/*.test.js
  ```
