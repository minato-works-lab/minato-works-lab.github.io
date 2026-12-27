(function (global) {
  'use strict';

  const TOOLS = Object.freeze([
    Object.freeze({
      id: 'furima-shipping-calc',
      status: 'active',
      title: 'フリマ送料 最安シミュレーター',
      url: 'https://minato-works-lab.github.io/furima-shipping-calc/',
      tags: Object.freeze(['フリマ', '送料比較']),
      updatedLabel: '送料 2026/12/28 確認',
      description: '一番安い送り方を3社一括で探す（資材代込み）'
    }),
    Object.freeze({
      id: 'furima-profit-calc',
      status: 'active',
      title: 'フリマ利益シミュレーター',
      url: 'https://minato-works-lab.github.io/furima-profit-calc/',
      tags: Object.freeze(['フリマ', '利益計算']),
      updatedLabel: '手数料 2026/12/06・送料 12/28 確認',
      description: '手取りと、必要な売価を計算'
    }),
    Object.freeze({
      id: 'furima-template-maker',
      status: 'active',
      title: 'フリマ出品文・取引メッセージ作成',
      url: 'https://minato-works-lab.github.io/furima-template-maker/',
      tags: Object.freeze(['フリマ', '出品文・メッセージ']),
      updatedLabel: '出品文・返信・取引文',
      description: '商品説明文・値下げ返信・取引文をワンタップ作成'
    })
  ]);

  global.MINATO_PORTAL_DATA = Object.freeze({
    TOOLS
  });
})(typeof window !== 'undefined' ? window : globalThis);
