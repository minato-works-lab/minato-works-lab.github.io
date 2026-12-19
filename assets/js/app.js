(function (global) {
  'use strict';

  const DATA = global.MINATO_PORTAL_DATA;
  const ALLOWED_STATUSES = new Set(['active', 'coming_soon']);

  function isSafeHttpsUrl(url) {
    if (typeof url !== 'string') return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function validateToolsData(data) {
    if (!data || typeof data !== 'object' || !Array.isArray(data.TOOLS)) {
      return false;
    }
    for (const item of data.TOOLS) {
      if (!item || typeof item !== 'object') return false;
      if (typeof item.id !== 'string' || item.id.trim() === '') return false;
      if (!ALLOWED_STATUSES.has(item.status)) return false;
      if (typeof item.title !== 'string' || item.title.trim() === '') return false;
      if (typeof item.description !== 'string') return false;
      if (!Array.isArray(item.tags)) return false;
      if (item.status === 'active' && !isSafeHttpsUrl(item.url)) return false;
    }
    return true;
  }

  function createEl(tag, options) {
    const el = document.createElement(tag);
    if (!options) return el;
    if (options.className) el.className = options.className;
    if (options.text !== undefined) el.textContent = String(options.text);
    if (options.attrs) {
      for (const [k, v] of Object.entries(options.attrs)) {
        if (v !== undefined && v !== null) {
          el.setAttribute(k, String(v));
        }
      }
    }
    return el;
  }

  function clearChildren(el) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function buildActiveCard(tool) {
    const card = createEl('a', {
      className: 'tool-card',
      attrs: { href: tool.url }
    });

    const body = createEl('div', { className: 'tool-card-body' });
    body.appendChild(createEl('h3', { className: 'tool-title', text: tool.title }));
    body.appendChild(createEl('p', { className: 'tool-desc', text: tool.description }));

    if (tool.updatedLabel) {
      const metaEl = createEl('span', { className: 'tool-meta' });
      const chunks = String(tool.updatedLabel).split('・').map((c) => c.trim()).filter(Boolean);
      for (const chunk of chunks) {
        metaEl.appendChild(createEl('span', { className: 'tool-meta-chunk', text: chunk }));
      }
      body.appendChild(metaEl);
    }

    const arrow = createEl('span', {
      className: 'tool-card-arrow',
      text: '→',
      attrs: { 'aria-hidden': 'true' }
    });

    card.appendChild(body);
    card.appendChild(arrow);
    return card;
  }

  function buildComingSoonCard(tool) {
    const card = createEl('article', { className: 'coming-card' });
    const head = createEl('div', { className: 'coming-head' });

    head.appendChild(
      createEl('span', { className: 'coming-badge', text: tool.updatedLabel || '準備中' })
    );
    head.appendChild(createEl('h3', { className: 'coming-title', text: tool.title }));

    const desc = createEl('p', { className: 'coming-desc', text: tool.description });
    card.appendChild(head);
    card.appendChild(desc);
    return card;
  }

  function renderTools(data) {
    const elGrid = document.getElementById('tools-grid');
    const elComing = document.getElementById('coming-soon-list');
    const elUpcomingSection = document.getElementById('upcoming-section');
    const elCount = document.getElementById('active-tool-count');
    if (!elGrid) return;

    if (!validateToolsData(data)) {
      return;
    }

    const activeTools = data.TOOLS.filter((t) => t.status === 'active');
    const comingTools = data.TOOLS.filter((t) => t.status === 'coming_soon');

    clearChildren(elGrid);
    for (const tool of activeTools) {
      elGrid.appendChild(buildActiveCard(tool));
    }

    if (elCount) {
      elCount.textContent = `${activeTools.length}ツール公開中`;
    }

    if (elUpcomingSection) {
      elUpcomingSection.hidden = comingTools.length === 0;
    }

    if (elComing) {
      clearChildren(elComing);
      elComing.hidden = comingTools.length === 0;
      for (const tool of comingTools) {
        elComing.appendChild(buildComingSoonCard(tool));
      }
    }
  }

  global.MINATO_PORTAL_APP = Object.freeze({
    isSafeHttpsUrl,
    validateToolsData,
    renderTools
  });

  if (typeof document === 'undefined' || !DATA) {
    return;
  }

  function boot() {
    renderTools(DATA);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
