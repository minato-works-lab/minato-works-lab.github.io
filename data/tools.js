(function (global) {
  'use strict';

  const TOOLS = Object.freeze([
    Object.freeze({
      id: 'furima-shipping-calc',
      status: 'active',
      title: 'フリマ送料 最安シミュレーター',
      url: 'https://minato-works-lab.github.io/furima-shipping-calc/',
      tags: Object.freeze(['フリマ', '送料比較']),
      updatedLabel: '送料 2026/12/03 確認',
      description: '一番安い送り方を3社一括で探す（資材代込み）'
    }),
    Object.freeze({
      id: 'furima-profit-calc',
      status: 'active',
      title: 'フリマ利益シミュレーター',
      url: 'https://minato-works-lab.github.io/furima-profit-calc/',
      tags: Object.freeze(['フリマ', '利益計算']),
      updatedLabel: '手数料 2026/12/06・送料 12/03 確認',
      description: '手数料と送料を引いた手取り・逆算売価を見る'
    }),
    Object.freeze({
      id: 'point-effective-price-checker',
      status: 'coming_soon',
      title: 'ポイント還元・実質価格チェッカー',
      url: null,
      tags: Object.freeze(['お買い物', '実質価格']),
      updatedLabel: '準備中',
      description: 'ポイント還元率・上限を加味した実質負担額を比較できるツールを準備中です。'
    })
  ]);

  global.MINATO_PORTAL_DATA = Object.freeze({
    TOOLS
  });
})(typeof window !== 'undefined' ? window : globalThis);
