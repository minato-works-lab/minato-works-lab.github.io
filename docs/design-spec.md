# Minato Works 公式ポータル 画面仕様・システム設計書

- **公開URL:** `https://minato-works-lab.github.io/`
- **対象リポジトリ:** `minato-works-lab.github.io`
- **最終更新:** 2026年12月12日

---

## 1. 概要と目的

Minato Works が開発・公開する無料 Web ツール群（フリマ送料 最安シミュレーター、フリマ利益シミュレーター等）を一箇所に集約する公式ポータルサイト。公式 X（`@minato_work_lab`）からの導線を一本化し、あわせてプライバシーポリシー・免責事項（`privacy.html`）を提供する。

---

## 2. ディレクトリ構成と責務

```text
minato-works-lab.github.io/
├── .gitignore
├── index.html                  # ポータルトップ（GTM・GSC・CSP・JSON-LD・ツール一覧・運営3原則）
├── privacy.html                # プライバシーポリシー・免責事項（GA4/GTM・アフィリエイト・運営者情報等6項目）
├── assets/
│   ├── css/styles.css          # 姉妹ツールと統一したフラットUIデザインシステム
│   └── js/app.js               # tools.js からのカード描画・URL安全性検証
├── data/
│   └── tools.js                # 公開・企画中ツール一覧データ（window.MINATO_PORTAL_DATA）
├── docs/
│   └── design-spec.md          # 本設計書
├── favicon.svg                 # SVGファビコン
├── og-image.png                # 1200×630px OGPカード画像
├── robots.txt                  # クローラー制御
├── sitemap.xml                 # サイトマップ（index.html, privacy.html）
└── tests/
    ├── data-integrity.test.js  # スキーマ・メタタグ・SEO・CSS・ポリシー必須文言検証
    └── portal.test.js          # カード描画・ピル削減構造・XSS/不正URL防御テスト
```

---

## 3. データ・拡張設計（`data/tools.js`）

IIFE により `Object.freeze` された `window.MINATO_PORTAL_DATA` を公開しており、`TOOLS` 配列へ 1 オブジェクト追加するだけで新しい公開ツールまたは企画中ツールを自動反映できる。

- **`status: 'active'`:** 公開中カードとして `#tools-grid` に描画。`url` は `https://` スキームのみ許可。`tags` は枠線ピルの乱立を避けるため単一テキスト `.tool-category`（`・` 区切り）として表示し、`updatedLabel` は `tabular-nums` の `.tool-verified-date` として右端に表示する。
- **`status: 'coming_soon'`:** 次回予告枠として `#coming-soon-list` に控えめな破線カードで描画（タイトルへの重複 `（企画中）` 付与を廃し、バッジ側に集約）。

---

## 4. 画面構成・UI/UX仕様（2026年12月 姉妹ツール統一版）

- **デザインシステム:** 白サーフェス（`#ffffff`）主体＋薄いヘアライン区切り（`#eef0f4`）＋インディゴネイビー（`#1e3a5f`）＋文字濃度 `#374151`/`#4b5563`（13px以上中心）＋`tabular-nums`。フッター・補助要素には `#f5f6f8` / `#f8f9fb` を使用し、外部 CSS フレームワーク不使用。
- **レスポンシブヘッダー制御:**
  - モバイル（`< 1024px`）：`.site-header` は `position: static` とし、スクロールで自然に流すことで可視域を確保する。
  - デスクトップ（`>= 1024px`）：`position: sticky; top: 0` を適用し、`#tools-section` に `scroll-margin-top: 84px`（モバイル `16px`）を設定する。
- **`index.html`:**
  - 統一ヘッダー（`32×32` ロゴ・ブランド名・ツール一覧・プライバシーポリシー・X）
  - 枠なしフラット導入エリア `.portal-intro`（英字キッカーを削除し、SP `375×635` ファーストビュー内に公開ツール1件目とCTAボタン `ツールを開く →` が収まる高さ設計）
  - 公開中のWebツール一覧（PC 2列 / SP 1列・連携ヒント `.tools-flow-hint`・`min-height: 44px` の主CTAボタン）＋ 企画中予告枠
  - フラットな `Minato Works 運営ポリシー` セクション（①登録不要・ブラウザ完結 / ②一次情報ベースの定期保守 / ③3秒で完結するシンプルUI）
  - 2グループ構造の統一フッター（`公開ツール` グループ / `運営情報・リンク` グループ）
- **`privacy.html`:**
  - 枠線を排したフラットな本文レイアウト（`.policy-article` `max-width: 760px`・行間 `1.8`）および `min-height: 44px` の戻りパンくずリンクを採用。
  - アクセス解析（GA4/GTM）、広告・アフィリエイトプログラム（Amazonアソシエイト必須文言等）、入力データの取り扱い、免責事項、著作権、運営者情報・問い合わせ窓口の6項目を記載。

---

## 5. セキュリティ・アクセシビリティ・SEO・テスト

- **XSS / CSP:** `innerHTML`・`eval` を一切使用せず、`createElement`＋`textContent` のみで DOM を構築。`<meta http-equiv="Content-Security-Policy">` を `index.html`・`privacy.html` の双方に設定。
- **アクセシビリティ:** `@media (prefers-reduced-motion: reduce)` を実装し、各種ボタン・リンクのタップ領域・コントラストを確保。
- **計測・SEO:** 両ページに GTM（`GTM-KCWZ9M5N` の `<head>` スニペットおよび `<body>` 直後の `<noscript>`）・GSC 認証タグを配置し、`index.html` へ `WebSite` / `Organization` JSON-LD を埋め込み。
- **テスト実行:**
  ```bash
  node --test tests/*.test.js
  ```
