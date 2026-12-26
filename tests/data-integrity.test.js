'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function loadToolsData() {
  const code = fs.readFileSync(path.join(ROOT, 'data', 'tools.js'), 'utf8');
  const ctx = { window: {} };
  ctx.globalThis = ctx.window;
  vm.runInNewContext(code, ctx);
  return ctx.window.MINATO_PORTAL_DATA;
}

test('tools.js: schema, active tools, and coming soon item integrity', () => {
  const data = loadToolsData();
  assert.ok(data, 'MINATO_PORTAL_DATA should be defined');
  assert.ok(Object.isFrozen(data), 'MINATO_PORTAL_DATA should be frozen');
  assert.equal(data.TOOLS.length, 3);

  const active = data.TOOLS.filter((t) => t.status === 'active');
  const coming = data.TOOLS.filter((t) => t.status === 'coming_soon');
  assert.equal(active.length, 3);
  assert.equal(coming.length, 0);

  assert.equal(active[0].url, 'https://minato-works-lab.github.io/furima-shipping-calc/');
  assert.equal(active[1].url, 'https://minato-works-lab.github.io/furima-profit-calc/');
  assert.equal(active[2].url, 'https://minato-works-lab.github.io/furima-template-maker/');
});

test('index.html & privacy.html: GSC, GTM (head+noscript), CSP, JSON-LD, and required texts', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const privacyHtml = fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8');

  for (const [name, html] of [
    ['index.html', indexHtml],
    ['privacy.html', privacyHtml]
  ]) {
    assert.ok(
      html.includes('<meta name="google-site-verification" content="q5-9e9ZIeL9qII5chOtDqOf5WzGTGsuzAVTVW-B_Khg" />'),
      `${name}: GSC tag missing`
    );
    assert.ok(
      html.includes('https://www.googletagmanager.com/gtm.js?id=GTM-KCWZ9M5N'),
      `${name}: GTM script missing`
    );
    assert.ok(
      html.includes('https://www.googletagmanager.com/ns.html?id=GTM-KCWZ9M5N'),
      `${name}: GTM noscript iframe missing`
    );
    assert.ok(
      html.includes('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8892239425269161'),
      `${name}: AdSense review script missing`
    );
    assert.ok(html.includes('http-equiv="Content-Security-Policy"'), `${name}: CSP missing`);
    for (const domain of [
      'https://pagead2.googlesyndication.com',
      'https://adservice.google.com',
      'https://tpc.googlesyndication.com',
      'https://googleads.g.doubleclick.net',
      'https://www.google.com',
      'https://ep1.adtrafficquality.google',
      'https://ep2.adtrafficquality.google',
      'https://csi.gstatic.com'
    ]) {
      assert.ok(html.includes(domain), `${name}: CSP missing AdSense domain ${domain}`);
    }
    assert.ok(!html.includes('cdn.tailwindcss.com'), `${name}: Tailwind CDN prohibited`);
    assert.ok(html.includes('https://x.com/minato_work_lab'), `${name}: X link missing`);
    assert.ok(html.includes('mailto:minato.works.lab@gmail.com'), `${name}: contact email missing`);
  }

  // index.html cross-tool flow hint & static fallback match data/tools.js & compact hub order
  assert.ok(indexHtml.includes('class="tools-flow-hint"'), 'index.html should include cross-tool workflow hint');
  assert.equal(indexHtml.includes('<nav class="header-nav"'), false, 'index.html should omit noisy top nav links');
  assert.equal(indexHtml.includes('id="active-tool-count"'), false, 'index.html should omit redundant tool count badge');
  assert.ok(indexHtml.includes('サイト内リンク'), 'index.html footer should label section as サイト内リンク');
  assert.ok(privacyHtml.includes('サイト内リンク'), 'privacy.html footer should label section as サイト内リンク');
  assert.ok(
    indexHtml.indexOf('id="tools-grid"') < indexHtml.indexOf('class="tools-flow-hint"'),
    'flow hint should appear below active tool cards'
  );
  assert.ok(
    indexHtml.indexOf('class="content-section principles-section"') < indexHtml.indexOf('id="coming-soon-list"'),
    'coming soon section should appear after operating policy at bottom'
  );
  const data = loadToolsData();
  for (const tool of data.TOOLS) {
    assert.ok(indexHtml.includes(tool.title), `index.html fallback should include tool title: ${tool.title}`);
  }

  // privacy.html URL parameter disclosure
  assert.ok(
    privacyHtml.includes('URLパラメータ'),
    'privacy.html Section 3 should disclose cross-tool URL parameters in GA4/GTM'
  );

  // CSS layout & accessibility invariants (mobile non-sticky header, desktop sticky, reduced motion)
  const css = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'styles.css'), 'utf8');
  assert.ok(css.includes('position: static;'), 'CSS should keep mobile .site-header non-sticky');
  assert.ok(css.includes('@media (min-width: 1024px)'), 'CSS should restore desktop sticky header at >= 1024px');
  assert.ok(css.includes('prefers-reduced-motion: reduce'), 'CSS should respect prefers-reduced-motion');

  // index.html JSON-LD WebSite & Organization
  const ldMatch = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, 'JSON-LD missing in index.html');
  const ld = JSON.parse(ldMatch[1]);
  assert.equal(ld['@graph'].length, 2);
  assert.equal(ld['@graph'][0]['@type'], 'WebSite');
  assert.equal(ld['@graph'][1]['@type'], 'Organization');

  // privacy.html required Amazon Associates statement and 6 sections
  assert.ok(
    privacyHtml.includes('Amazonのアソシエイトとして、Minato Worksは適格販売により収入を得ています。'),
    'Amazon Associates required text must match verbatim'
  );
  assert.ok(privacyHtml.includes('1. アクセス解析ツールについて'));
  assert.ok(privacyHtml.includes('2. 広告・アフィリエイトプログラムについて'));
  assert.ok(privacyHtml.includes('Google AdSense'));
  assert.ok(privacyHtml.includes('Cookie'));
  assert.ok(privacyHtml.includes('https://adssettings.google.com/'));
  assert.ok(privacyHtml.includes('3. 入力データの取り扱いについて'));
  assert.ok(privacyHtml.includes('4. 免責事項'));
  assert.ok(privacyHtml.includes('5. 著作権について'));
  assert.ok(privacyHtml.includes('6. 運営者情報・お問い合わせ窓口'));
  assert.ok(privacyHtml.includes('2026年12月'));

  // Zero innerHTML / eval in JS
  const appJs = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'app.js'), 'utf8');
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|\beval\s*\(|new Function/.test(appJs));
});

test('static SEO & asset files: favicon.svg, og-image.png (1200x630), robots.txt, sitemap.xml', () => {
  const svg = fs.readFileSync(path.join(ROOT, 'favicon.svg'), 'utf8');
  assert.ok(svg.includes('<svg'));
  assert.ok(!/<script|onload=|javascript:|foreignObject/i.test(svg));

  const png = fs.readFileSync(path.join(ROOT, 'og-image.png'));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);

  const robots = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
  assert.ok(robots.includes('Allow: /'));
  assert.ok(robots.includes('Sitemap: https://minato-works-lab.github.io/sitemap.xml'));

  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('<loc>https://minato-works-lab.github.io/</loc>'));
  assert.ok(sitemap.includes('<loc>https://minato-works-lab.github.io/privacy.html</loc>'));
  const data = loadToolsData();
  for (const tool of data.TOOLS.filter((t) => t.status === 'active')) {
    assert.ok(
      sitemap.includes(`<loc>${tool.url}</loc>`),
      `sitemap.xml should include active tool URL: ${tool.url}`
    );
  }

  const adsTxt = fs.readFileSync(path.join(ROOT, 'ads.txt'), 'utf8').trim();
  assert.equal(adsTxt, 'google.com, pub-8892239425269161, DIRECT, f08c47fec0942fa0');
});
