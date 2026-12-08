(function (global) {
  'use strict';

  const TOOLS = Object.freeze([
    Object.freeze({
      id: 'furima-shipping-calc',
      status: 'active',
      title: 'フリマ送料 最安シミュレーター',
      url: 'https://minato-works-lab.github.io/furima-shipping-calc/',
      tags: Object.freeze(['フリマ', '送料比較', '無料']),
      updatedLabel: '2026/12/03 確認済',
      description:
        'メルカリ・楽天ラクマ・Yahoo!フリマの専用BOX代込み実質最安送料を3秒で判定。「あと少し薄くすると安くなる」節約アドバイス付き。'
    }),
    Object.freeze({
      id: 'furima-profit-calc',
      status: 'active',
      title: 'フリマ利益・売価逆算シミュレーター',
      url: 'https://minato-works-lab.github.io/furima-profit-calc/',
      tags: Object.freeze(['フリマ', '利益計算', '無料']),
      updatedLabel: '2026/12/06 確認済',
      description:
        '販売価格からの手取り計算（順算）と目標手取りからの出品価格逆算を3社一括比較。ラクマ6段階手数料・Yahoo!端数仕様・10%値下げ試算に対応。'
    }),
    Object.freeze({
      id: 'point-effective-price-checker',
      status: 'coming_soon',
      title: 'ポイント還元・実質価格チェッカー（企画中）',
      url: null,
      tags: Object.freeze(['お買い物', '実質価格', '企画中']),
      updatedLabel: '企画中',
      description:
        'ECモールやキャンペーンのポイント還元率・上限を加味した「実質負担額」を瞬時に比較できるツールを準備中です。'
    })
  ]);

  global.MINATO_PORTAL_DATA = Object.freeze({
    TOOLS
  });
})(typeof window !== 'undefined' ? window : globalThis);
