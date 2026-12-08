# Minato Works 公式ポータル 画面仕様・システム設計書

- **公開URL:** `https://minato-works-lab.github.io/`
- **対象リポジトリ:** `minato-works-lab.github.io`
- **最終更新:** 2026年12月8日

---

## 1. 概要と目的

Minato Works が開発・公開する無料 Web ツール群（フリマ送料最安シミュレーター、フリマ利益・売価逆算シミュレーター等）を一箇所に集約する公式ポータルサイト。公式 X（`@minato_work_lab`）からの導線を一本化し、あわせてプライバシーポリシー・免責事項（`privacy.html`）を提供する。

---

## 2. ディレクトリ構成と責務

```text
minato-works-lab.github.io/
├── .gitignore
├── index.html                  # ポータルトップ（GTM・GSC・CSP・JSON-LD・ツール一覧・運営3原則）
├── privacy.html                # プライバシーポリシー・免責事項（GA4/GTM・アフィリエイト・運営者情報等6項目）
├── assets/
│   ├── css/styles.css          # 既存ツール群と統一したデザインシステム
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
    ├── data-integrity.test.js  # スキーマ・メタタグ・SEO・ポリシー必須文言検証
    └── portal.test.js          # カード描画・XSS/不正URL防御テスト
```

---

## 3. データ・拡張設計（`data/tools.js`）

IIFE により `Object.freeze` された `window.MINATO_PORTAL_DATA` を公開しており、`TOOLS` 配列へ 1 オブジェクト追加するだけで新しい公開ツールまたは企画中ツールを自動反映できる。

- **`status: 'active'`:** 公開中カードとして `#tools-grid` に描画。`url` は `https://` スキームのみ許可。
- **`status: 'coming_soon'`:** 次回予告枠として `#coming-soon-list` に控えめな破線カードで描画。

---

## 4. 画面構成・UI/UX仕様

- **デザインシステム:** `#f5f6f8` 背景＋白サーフェス＋1px罫線（`#dfe3e8`）＋インディゴネイビー（`#1e3a5f`）＋`tabular-nums`。外部 CSS フレームワーク不使用。
- **`index.html`:**
  - ヘッダー（ブランド表示・ツール一覧・プライバシーポリシー・X）
  - コンパクトなヒーローエリア（SP 375px でもファーストビュー内に公開ツール一覧の一部が収まる高さ設計）
  - 公開中のWebツール一覧（PC 2列 / SP 1列・見出し直下に姉妹ツール間の連携フローヒントを配置）＋ 企画中予告枠
  - Minato Works 運営ポリシー（①登録不要・ブラウザ完結 / ②一次情報ベースの定期保守 / ③3秒で完結するシンプルUI）
- **`privacy.html`:**
  - アクセス解析（GA4/GTM）、広告・アフィリエイトプログラム（Amazonアソシエイト必須文言等）、入力データの取り扱い、免責事項、著作権、運営者情報・問い合わせ窓口の6項目を記載。

---

## 5. セキュリティ・SEO・テスト

- **XSS / CSP:** `innerHTML`・`eval` を一切使用せず、`createElement`＋`textContent` のみで DOM を構築。`<meta http-equiv="Content-Security-Policy">` を `index.html`・`privacy.html` の双方に設定。
- **計測・SEO:** 両ページに GTM（`GTM-TTFPQK7Z` の `<head>` スニペットおよび `<body>` 直後の `<noscript>`）・GSC 認証タグを配置し、`index.html` へ `WebSite` / `Organization` JSON-LD を埋め込み。
- **テスト実行:**
  ```bash
  node --test tests/*.test.js
  ```
