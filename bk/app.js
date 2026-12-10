/**
 * WARVIDA · Pustaka Metode GT (TABRANIJ) — Application Engine
 * ---------------------------------------------------------------------------
 * - Sidebar otomatis dibangun dari `chapters-config.js`
 * - Konten dibaca langsung dari file Markdown murni (`bk/content/*.md`) atau
 *   hasil kompilasi Jekyll (`bk/content/*.html` via _layouts/raw.html)
 * - Mendukung pencarian global Ctrl+K, tombol Edit Bab di GitHub,
 *   toggle tema Obsidian/Gading Hangat, dan Simulator TARI interaktif.
 */

(function () {
  'use strict';

  const META = window.WARVIDA_BOOK_META || {};
  const CHAPTERS = window.WARVIDA_BOOK_CHAPTERS || [];
  const CHAPTER_MAP = {};
  CHAPTERS.forEach(ch => { CHAPTER_MAP[ch.id] = ch; });

  const BODY_CACHE = {};      // id -> rendered HTML
  const PLAINTEXT_CACHE = {}; // id -> plain text for search

  let currentChapterId = 'index';
  let activeCodeLang = 'javascript';
  let searchSelectedIdx = 0;

  const el = {
    progressBar: document.getElementById('progressBar'),
    sidebar: document.getElementById('sidebar'),
    sidebarNav: document.getElementById('sidebarNav'),
    codePanel: document.getElementById('codePanel'),
    drawerBackdrop: document.getElementById('drawerBackdrop'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mobileCodeBtn: document.getElementById('mobileCodeBtn'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    editChapterBtn: document.getElementById('editChapterBtn'),
    chapterBadge: document.getElementById('chapterBadge'),
    contentArea: document.getElementById('contentArea'),
    breadcrumbCategory: document.getElementById('breadcrumbCategory'),
    breadcrumbCurrent: document.getElementById('breadcrumbCurrent'),
    paginationContainer: document.getElementById('paginationContainer'),
    // Right Panel
    tabBtnSpec: document.getElementById('tabBtnSpec'),
    tabBtnCode: document.getElementById('tabBtnCode'),
    tabBtnSim: document.getElementById('tabBtnSim'),
    paneSpec: document.getElementById('paneSpec'),
    paneCode: document.getElementById('paneCode'),
    paneSim: document.getElementById('paneSim'),
    specContent: document.getElementById('specContent'),
    codeContent: document.getElementById('codeContent'),
    copyCodeBtn: document.getElementById('copyCodeBtn'),
    // Simulator
    simT: document.getElementById('simT'),
    simA: document.getElementById('simA'),
    simR: document.getElementById('simR'),
    simI: document.getElementById('simI'),
    valAtas: document.getElementById('valAtas'),
    valNeto: document.getElementById('valNeto'),
    valBawah: document.getElementById('valBawah'),
    valJulat: document.getElementById('valJulat'),
    biasCard: document.getElementById('biasCard'),
    biasText: document.getElementById('biasText'),
    identityBadge: document.getElementById('identityBadge'),
    candleSvg: document.getElementById('candleSvg'),
    // Search
    searchModal: document.getElementById('searchModal'),
    searchTrigger: document.getElementById('searchTrigger'),
    searchInput: document.getElementById('searchInput'),
    searchResults: document.getElementById('searchResults'),
    closeSearchModal: document.getElementById('closeSearchModal')
  };

  /* ==========================================================================
     CLEAN BUILT-IN MARKDOWN RENDERER (Fallback when serving raw .md locally)
     ========================================================================== */
  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatInline(text) {
    let s = text;
    // Inline code first (protect content)
    const codeTokens = [];
    s = s.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${escapeHtml(code)}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });
    // Links [label](url)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      const isExternal = /^https?:\/\//i.test(url);
      const attrs = isExternal ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${url}"${attrs}>${label}</a>`;
    });
    // Bold & Italic
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    // Restore inline code
    s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeTokens[Number(i)]);
    return s;
  }

  function renderMarkdown(md) {
    const lines = md.replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) { i++; continue; }

      // Fenced code block
      if (trimmed.startsWith('```')) {
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // skip closing fence
        out.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        continue;
      }

      // Raw HTML block (e.g. <div class="tabranij-letters">)
      if (/^<(div|p|table|section|details)\b/i.test(trimmed)) {
        const block = [line];
        if (!/<\/(div|p|table|section|details)>/i.test(trimmed)) {
          i++;
          while (i < lines.length && lines[i].trim() !== '') {
            block.push(lines[i]);
            i++;
          }
        }
        out.push(block.join('\n'));
        i++;
        continue;
      }

      // Headings
      const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        const lvl = hMatch[1].length;
        out.push(`<h${lvl}>${formatInline(hMatch[2])}</h${lvl}>`);
        i++;
        continue;
      }

      // Horizontal rule
      if (/^---+$/.test(trimmed)) {
        out.push('<hr />');
        i++;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('>')) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          qLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        out.push(`<blockquote><p>${formatInline(qLines.join(' '))}</p></blockquote>`);
        continue;
      }

      // GFM Table (ignores | inside backticks or escaped \|)
      if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|?$/.test(lines[i + 1].trim())) {
        const parseRow = (rowStr) => {
          const inner = rowStr.trim().replace(/^\|/, '').replace(/\|$/, '');
          const cells = [];
          let cur = '';
          let inCode = false;
          for (let k = 0; k < inner.length; k++) {
            const ch = inner[k];
            if (ch === '\\' && inner[k + 1] === '|') {
              cur += '|';
              k++;
            } else if (ch === '`') {
              inCode = !inCode;
              cur += ch;
            } else if (ch === '|' && !inCode) {
              cells.push(cur.trim());
              cur = '';
            } else {
              cur += ch;
            }
          }
          cells.push(cur.trim());
          return cells;
        };
        const headers = parseRow(trimmed);
        i += 2; // skip header & separator
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          rows.push(parseRow(lines[i]));
          i++;
        }
        const ths = headers.map(h => `<th>${formatInline(h)}</th>`).join('');
        const trs = rows.map(r => `<tr>${r.map(c => `<td>${formatInline(c)}</td>`).join('')}</tr>`).join('');
        out.push(`<table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`);
        continue;
      }

      // Unordered list
      if (/^[-*]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          items.push(`<li>${formatInline(lines[i].trim().replace(/^[-*]\s+/, ''))}</li>`);
          i++;
        }
        out.push(`<ul>${items.join('')}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(`<li>${formatInline(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
          i++;
        }
        out.push(`<ol>${items.join('')}</ol>`);
        continue;
      }

      // Paragraph (accumulate lines until blank or structural marker)
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !/^(#{1,4}\s|```|>|\||[-*]\s|\d+\.\s|---+$|<div\b)/i.test(lines[i].trim())
      ) {
        pLines.push(lines[i].trim());
        i++;
      }
      out.push(`<p>${formatInline(pLines.join('<br />'))}</p>`);
    }

    return out.join('\n');
  }

  /* ==========================================================================
     DUAL CONTENT LOADER (Jekyll Pre-compiled .html OR Raw .md)
     ========================================================================== */
  async function fetchChapterHtml(chapter) {
    if (BODY_CACHE[chapter.id]) return BODY_CACHE[chapter.id];

    const fileBase = chapter.file || chapter.id;
    let html = '';

    // 1. Try raw Markdown first (works on local servers and raw static hosts)
    try {
      const mdRes = await fetch(`content/${fileBase}.md`, { cache: 'no-cache' });
      if (mdRes.ok) {
        const text = await mdRes.text();
        if (text && !/^\s*<!DOCTYPE\s+html/i.test(text)) {
          html = renderMarkdown(text);
        }
      }
    } catch (_) {
      // Fallback below
    }

    // 2. Fallback to Jekyll-compiled HTML fragment (GitHub Pages with _layouts/raw.html)
    if (!html) {
      try {
        const htmlRes = await fetch(`content/${fileBase}.html`, { cache: 'no-cache' });
        if (htmlRes.ok) {
          const text = await htmlRes.text();
          // Strip outer wrapper if ever present
          const bodyMatch = text.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
          html = bodyMatch ? bodyMatch[1] : text;
        }
      } catch (_) {
        // Offline file:// fallback below
      }
    }

    if (!html) {
      const editUrl = `${META.githubEditBase || ''}${fileBase}.md`;
      html = `
        <h1>${escapeHtml(chapter.title)}</h1>
        <p>Konten bab ini tersimpan di <code>bk/content/${escapeHtml(fileBase)}.md</code>.</p>
        <blockquote>Jika membuka langsung lewat <code>file://</code> di komputer lokal, jalankan server lokal ringan (misal <code>python -m http.server</code>) atau buka versi online di <a href="https://warvida.github.io/bk/#${chapter.id}">warvida.github.io/bk/</a>.</blockquote>
        <p><a href="${editUrl}" target="_blank" rel="noopener">Buka &amp; edit file Markdown bab ini di GitHub →</a></p>
      `;
    }

    BODY_CACHE[chapter.id] = html;
    PLAINTEXT_CACHE[chapter.id] = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return html;
  }

  function preloadAllChaptersInBackground() {
    if (window.location.protocol === 'file:') return;
    setTimeout(() => {
      CHAPTERS.forEach(ch => {
        if (!BODY_CACHE[ch.id]) {
          fetchChapterHtml(ch).catch(() => {});
        }
      });
    }, 600);
  }

  /* ==========================================================================
     BUILD SIDEBAR AUTOMATICALLY FROM chapters-config.js
     ========================================================================== */
  function buildSidebar() {
    if (!el.sidebarNav) return;

    const groups = [];
    const groupMap = {};

    CHAPTERS.forEach(ch => {
      const cat = ch.category || 'Lainnya';
      if (!groupMap[cat]) {
        groupMap[cat] = { name: cat, items: [] };
        groups.push(groupMap[cat]);
      }
      groupMap[cat].items.push(ch);
    });

    el.sidebarNav.innerHTML = groups.map(g => `
      <div class="nav-group open">
        <button type="button" class="nav-group-title">
          <span>${escapeHtml(g.name)}</span>
          <span class="chevron">▶</span>
        </button>
        <div class="nav-group-items">
          ${g.items.map(ch => `
            <a href="#${ch.id}" class="nav-link" data-chapter="${ch.id}">
              <span>${escapeHtml(ch.title)}</span>
              <span class="nav-link-num">${escapeHtml(ch.num)}</span>
            </a>
          `).join('')}
        </div>
      </div>
    `).join('');

    el.sidebarNav.querySelectorAll('.nav-group-title').forEach(btn => {
      btn.addEventListener('click', () => {
        const group = btn.closest('.nav-group');
        if (group) group.classList.toggle('open');
      });
    });
  }

  /* ==========================================================================
     THEME MANAGEMENT (DARK OBSIDIAN / WARM IVORY LIGHT)
     ========================================================================== */
  function initTheme() {
    const saved = localStorage.getItem('warvida_bk_theme') || 'dark';
    setTheme(saved);

    if (el.themeToggleBtn) {
      el.themeToggleBtn.addEventListener('click', () => {
        const curr = document.documentElement.getAttribute('data-theme') || 'dark';
        setTheme(curr === 'dark' ? 'light' : 'dark');
      });
    }
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('warvida_bk_theme', theme);
    if (el.themeToggleBtn) {
      el.themeToggleBtn.textContent = theme === 'dark' ? 'Terang' : 'Gelap';
      el.themeToggleBtn.setAttribute('title', `Beralih ke mode ${theme === 'dark' ? 'terang (gading)' : 'gelap (obsidian)'}`);
    }
  }

  /* ==========================================================================
     DRAWERS & RESPONSIVE CONTROLS
     ========================================================================== */
  function initDrawers() {
    if (el.mobileMenuBtn) {
      el.mobileMenuBtn.addEventListener('click', () => {
        el.sidebar.classList.toggle('open');
        el.codePanel.classList.remove('open');
        updateBackdrop();
      });
    }

    if (el.mobileCodeBtn) {
      el.mobileCodeBtn.addEventListener('click', () => {
        el.codePanel.classList.toggle('open');
        el.sidebar.classList.remove('open');
        updateBackdrop();
      });
    }

    if (el.drawerBackdrop) {
      el.drawerBackdrop.addEventListener('click', closeDrawers);
    }
  }

  function closeDrawers() {
    if (el.sidebar) el.sidebar.classList.remove('open');
    if (el.codePanel) el.codePanel.classList.remove('open');
    updateBackdrop();
  }

  function updateBackdrop() {
    const isOpen = (el.sidebar && el.sidebar.classList.contains('open')) ||
                   (el.codePanel && el.codePanel.classList.contains('open'));
    if (el.drawerBackdrop) el.drawerBackdrop.classList.toggle('active', isOpen);
  }

  /* ==========================================================================
     ROUTER & CHAPTER RENDERING
     ========================================================================== */
  function initRouter() {
    window.addEventListener('hashchange', handleHash);
    handleHash();
  }

  function handleHash() {
    let raw = window.location.hash.replace(/^#\/?/, '').replace(/\.html$/, '').trim();
    if (!raw || !CHAPTER_MAP[raw]) raw = 'index';
    loadChapter(raw);
  }

  async function loadChapter(id) {
    const ch = CHAPTER_MAP[id];
    if (!ch) return;

    currentChapterId = id;

    if (el.breadcrumbCategory) el.breadcrumbCategory.textContent = ch.category;
    if (el.breadcrumbCurrent) el.breadcrumbCurrent.textContent = ch.title;
    if (el.chapterBadge) el.chapterBadge.textContent = ch.badge || 'METODE GT · WARVIDA';
    document.title = `${ch.title} — Warvida · Pustaka Metode GT`;

    if (el.editChapterBtn && META.githubEditBase) {
      el.editChapterBtn.href = `${META.githubEditBase}${ch.file}.md`;
    }

    // Active link highlight
    document.querySelectorAll('.nav-link').forEach(link => {
      const match = link.getAttribute('data-chapter') === id;
      link.classList.toggle('active', match);
      if (match) {
        const grp = link.closest('.nav-group');
        if (grp) grp.classList.add('open');
      }
    });

    renderPagination(id);
    updateRightPanel(ch);
    closeDrawers();

    if (el.contentArea) {
      el.contentArea.innerHTML = '<p class="loading-note">Memuat materi…</p>';
      const html = await fetchChapterHtml(ch);
      if (currentChapterId === id) {
        el.contentArea.innerHTML = html;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }

  function renderPagination(currentId) {
    if (!el.paginationContainer) return;
    const idx = CHAPTERS.findIndex(c => c.id === currentId);
    const prev = idx > 0 ? CHAPTERS[idx - 1] : null;
    const next = idx >= 0 && idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;

    el.paginationContainer.innerHTML = `
      ${prev ? `
        <a href="#${prev.id}" class="pagination-card prev">
          <span class="pagination-label">← Sebelumnya</span>
          <span class="pagination-title">${escapeHtml(prev.title)}</span>
        </a>
      ` : '<div></div>'}
      ${next ? `
        <a href="#${next.id}" class="pagination-card next">
          <span class="pagination-label">Selanjutnya →</span>
          <span class="pagination-title">${escapeHtml(next.title)}</span>
        </a>
      ` : '<div></div>'}
    `;
  }

  /* ==========================================================================
     RIGHT PANEL (SPEC, CODE, SIMULATOR)
     ========================================================================== */
  function initRightPanel() {
    const tabs = [
      { btn: el.tabBtnSpec, pane: el.paneSpec },
      { btn: el.tabBtnCode, pane: el.paneCode },
      { btn: el.tabBtnSim,  pane: el.paneSim }
    ];

    tabs.forEach(({ btn, pane }) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        tabs.forEach(t => {
          if (t.btn) t.btn.classList.remove('active');
          if (t.pane) t.pane.classList.remove('active');
        });
        btn.classList.add('active');
        if (pane) pane.classList.add('active');
      });
    });

    document.querySelectorAll('.lang-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.lang-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeCodeLang = pill.getAttribute('data-lang') || 'javascript';
        renderActiveCode();
      });
    });

    if (el.copyCodeBtn) {
      el.copyCodeBtn.addEventListener('click', () => {
        const text = el.codeContent ? el.codeContent.textContent : '';
        if (!text || !navigator.clipboard) return;
        navigator.clipboard.writeText(text).then(() => {
          el.copyCodeBtn.textContent = 'Tersalin';
          el.copyCodeBtn.style.color = '#34D399';
          setTimeout(() => {
            el.copyCodeBtn.textContent = 'Salin';
            el.copyCodeBtn.style.color = '';
          }, 1800);
        });
      });
    }
  }

  function updateRightPanel(ch) {
    if (el.specContent) {
      const s = ch.spec || {};
      let html = `
        <div class="spec-box">
          <div class="spec-title">Fokus Materi</div>
          <div class="spec-heading">${escapeHtml(ch.title)}</div>
          <div class="spec-desc">${escapeHtml(s.fokus || 'Kerangka kerja analitis Metode GT TABRANIJ.')}</div>
        </div>
      `;

      if (s.identitas) {
        html += `
          <div class="spec-box">
            <div class="spec-title">Rumus &amp; Kunci</div>
            <code class="spec-formula">${escapeHtml(s.identitas)}</code>
          </div>
        `;
      }

      if (s.sl_formula || s.tp_formula) {
        html += `
          <div class="spec-box">
            <div class="spec-title">Aturan Order &amp; Buffer</div>
            ${s.sl_formula ? `<code class="spec-formula">${escapeHtml(s.sl_formula)}</code>` : ''}
            ${s.tp_formula ? `<code class="spec-formula">${escapeHtml(s.tp_formula)}</code>` : ''}
          </div>
        `;
      }

      if (s.titik_tari) {
        html += `
          <div class="spec-box">
            <div class="spec-title">Empat Titik TARI</div>
            <div class="spec-list">
              <div>• T : Tinggi (High)</div>
              <div>• A : Awal (Open)</div>
              <div>• R : Rendah (Low)</div>
              <div>• I : Inti (Close / Live)</div>
            </div>
          </div>
        `;
      }

      html += `
        <div class="spec-box" style="margin-bottom:0">
          <div class="spec-title">Edit Mandiri</div>
          <div class="spec-desc">
            Isi bab ini berada di <code>bk/content/${escapeHtml(ch.file)}.md</code>. Gunakan tombol <strong>✎ Edit Bab</strong> di kanan atas untuk menyunting langsung lewat GitHub.
          </div>
        </div>
      `;

      el.specContent.innerHTML = html;
    }

    renderActiveCode();
  }

  function renderActiveCode() {
    if (!el.codeContent) return;
    const ch = CHAPTER_MAP[currentChapterId] || CHAPTERS[0] || {};
    const snippet = ch[activeCodeLang] || ch.javascript || '// Belum ada contoh kode untuk bab ini.';
    el.codeContent.textContent = snippet;
  }

  /* ==========================================================================
     LIVE INTERACTIVE TARI SIMULATOR
     ========================================================================== */
  function initSimulator() {
    const presets = {
      bullish: { T: 2680, A: 2650, R: 2646, I: 2676 },
      bearish: { T: 2682, A: 2675, R: 2640, I: 2643 },
      hammer:  { T: 2664, A: 2658, R: 2630, I: 2661 },
      doji:    { T: 2665, A: 2650, R: 2635, I: 2651 },
      star:    { T: 2686, A: 2650, R: 2648, I: 2652 }
    };

    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = presets[btn.getAttribute('data-preset')];
        if (!p) return;
        el.simT.value = p.T;
        el.simA.value = p.A;
        el.simR.value = p.R;
        el.simI.value = p.I;
        recalculateSim();
      });
    });

    [el.simT, el.simA, el.simR, el.simI].forEach(inp => {
      if (inp) inp.addEventListener('input', recalculateSim);
    });

    recalculateSim();
  }

  function recalculateSim() {
    const T = parseFloat(el.simT?.value) || 0;
    const A = parseFloat(el.simA?.value) || 0;
    const R = parseFloat(el.simR?.value) || 0;
    const I = parseFloat(el.simI?.value) || 0;

    const atas  = Math.max(0, +(T - Math.max(A, I)).toFixed(2));
    const bawah = Math.max(0, +(Math.min(A, I) - R).toFixed(2));
    const neto  = +(Math.abs(I - A)).toFixed(2);
    const julat = Math.max(0, +(T - R).toFixed(2));

    const isBullish = I >= A;
    const isValid = julat > 0 && T >= Math.max(A, I) && R <= Math.min(A, I) && Math.abs(julat - (atas + neto + bawah)) < 0.05;

    if (el.valAtas)  el.valAtas.textContent  = atas;
    if (el.valNeto)  el.valNeto.textContent  = neto;
    if (el.valBawah) el.valBawah.textContent = bawah;
    if (el.valJulat) el.valJulat.textContent = julat;

    if (el.biasCard && el.biasText) {
      el.biasCard.className = `bias-card ${isBullish ? 'bullish' : 'bearish'}`;
      el.biasText.textContent = isBullish
        ? `BIAS NAIK / BULLISH (Inti ${I} ≥ Awal ${A})`
        : `BIAS TURUN / BEARISH (Inti ${I} < Awal ${A})`;
    }

    if (el.identityBadge) {
      el.identityBadge.className = isValid ? 'identity-badge valid' : 'identity-badge';
      el.identityBadge.textContent = isValid
        ? `✓ Valid: ${atas} + ${neto} + ${bawah} = ${julat}`
        : 'Periksa Titik: T harus tertinggi & R harus terendah';
    }

    renderCandleSvg(T, A, R, I, julat, isBullish);
  }

  function renderCandleSvg(T, A, R, I, julat, isBullish) {
    if (!el.candleSvg) return;
    if (julat <= 0) {
      el.candleSvg.innerHTML = '<text x="140" y="76" fill="#71717A" text-anchor="middle" font-size="11.5" font-family="sans-serif">Nilai Tinggi (T) harus lebih besar dari Rendah (R)</text>';
      return;
    }

    const svgH = 148;
    const padY = 20;
    const availH = svgH - padY * 2;
    const getY = (val) => padY + availH * (1 - (val - R) / julat);

    const yT = getY(T);
    const yR = getY(R);
    const yA = getY(A);
    const yI = getY(I);

    const bodyTop = Math.min(yA, yI);
    const bodyBottom = Math.max(yA, yI);
    const bodyH = Math.max(4, bodyBottom - bodyTop);

    const fillColor = isBullish ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 113, 133, 0.85)';
    const strokeColor = isBullish ? '#34D399' : '#FB7185';

    el.candleSvg.innerHTML = `
      <line x1="140" y1="${yT}" x2="140" y2="${yR}" stroke="#D4AF37" stroke-width="2" stroke-linecap="round" />
      <rect x="114" y="${bodyTop}" width="52" height="${bodyH}" rx="4" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.4" />
      <text x="98" y="${yT + 4}" fill="#E5C76B" font-size="10" font-weight="600" text-anchor="end" font-family="monospace">T: ${T}</text>
      <text x="182" y="${bodyTop + 4}" fill="#F4F4F5" font-size="10" font-family="monospace">Atas: ${Math.max(A, I)}</text>
      <text x="182" y="${Math.min(svgH - 6, bodyBottom + 10)}" fill="#A1A1AA" font-size="10" font-family="monospace">Bawah: ${Math.min(A, I)}</text>
      <text x="98" y="${yR + 4}" fill="#A1A1AA" font-size="10" font-weight="600" text-anchor="end" font-family="monospace">R: ${R}</text>
    `;
  }

  /* ==========================================================================
     GLOBAL FULL-TEXT SEARCH (CTRL + K)
     ========================================================================== */
  function initSearch() {
    function openModal() {
      if (!el.searchModal) return;
      el.searchModal.classList.add('open');
      searchSelectedIdx = 0;
      if (el.searchInput) {
        el.searchInput.value = '';
        el.searchInput.focus();
      }
      renderSearchResults('');
    }

    function closeModal() {
      if (el.searchModal) el.searchModal.classList.remove('open');
    }

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openModal();
        return;
      }
      if (!el.searchModal?.classList.contains('open')) return;

      const items = el.searchResults.querySelectorAll('.search-result-item');
      if (e.key === 'Escape') {
        closeModal();
      } else if (e.key === 'ArrowDown' && items.length) {
        e.preventDefault();
        searchSelectedIdx = (searchSelectedIdx + 1) % items.length;
        highlightSearchItem(items);
      } else if (e.key === 'ArrowUp' && items.length) {
        e.preventDefault();
        searchSelectedIdx = (searchSelectedIdx - 1 + items.length) % items.length;
        highlightSearchItem(items);
      } else if (e.key === 'Enter' && items[searchSelectedIdx]) {
        e.preventDefault();
        items[searchSelectedIdx].click();
      }
    });

    if (el.searchTrigger) el.searchTrigger.addEventListener('click', openModal);
    if (el.closeSearchModal) el.closeSearchModal.addEventListener('click', closeModal);
    if (el.searchModal) {
      el.searchModal.addEventListener('click', (e) => {
        if (e.target === el.searchModal) closeModal();
      });
    }
    if (el.searchInput) {
      el.searchInput.addEventListener('input', (e) => {
        searchSelectedIdx = 0;
        renderSearchResults(e.target.value.trim());
      });
    }
  }

  function highlightSearchItem(items) {
    items.forEach((item, i) => item.classList.toggle('selected', i === searchSelectedIdx));
    if (items[searchSelectedIdx]) {
      items[searchSelectedIdx].scrollIntoView({ block: 'nearest' });
    }
  }

  function renderSearchResults(query) {
    if (!el.searchResults) return;
    const q = query.toLowerCase();
    const matches = [];

    CHAPTERS.forEach(ch => {
      const plain = PLAINTEXT_CACHE[ch.id] || '';
      const specText = JSON.stringify(ch.spec || '');
      const hayTitle = `${ch.title} ${ch.category} ${ch.badge}`.toLowerCase();
      const hayBody = `${plain} ${specText}`.toLowerCase();

      if (!q || hayTitle.includes(q) || hayBody.includes(q)) {
        let snippet = ch.spec?.fokus || ch.badge;
        if (q && plain.toLowerCase().includes(q)) {
          const idx = plain.toLowerCase().indexOf(q);
          const start = Math.max(0, idx - 36);
          const end = Math.min(plain.length, idx + 84);
          snippet = '…' + plain.substring(start, end).trim() + '…';
        }
        matches.push({ ch, snippet });
      }
    });

    if (!matches.length) {
      el.searchResults.innerHTML = `<div style="padding:1.8rem;text-align:center;color:#71717A;font-size:0.9rem;">Tidak ada hasil untuk "<strong>${escapeHtml(query)}</strong>". Coba kata kunci <em>TARI</em>, <em>Julat</em>, atau <em>Risiko</em>.</div>`;
      return;
    }

    el.searchResults.innerHTML = matches.slice(0, 10).map((m, i) => `
      <a href="#${m.ch.id}" class="search-result-item${i === 0 ? ' selected' : ''}">
        <div class="result-badge">${escapeHtml(m.ch.category)} · ${escapeHtml(m.ch.num)}</div>
        <div class="result-title">${escapeHtml(m.ch.title)}</div>
        <div class="result-snippet">${escapeHtml(m.snippet)}</div>
      </a>
    `).join('');

    el.searchResults.querySelectorAll('.search-result-item').forEach(item => {
      item.addEventListener('click', () => {
        if (el.searchModal) el.searchModal.classList.remove('open');
      });
    });
  }

  /* ==========================================================================
     SCROLL PROGRESS BAR
     ========================================================================== */
  function initProgressBar() {
    window.addEventListener('scroll', () => {
      if (!el.progressBar) return;
      const top = document.documentElement.scrollTop || document.body.scrollTop;
      const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      el.progressBar.style.width = (max > 0 ? (top / max) * 100 : 0) + '%';
    });
  }

  /* ==========================================================================
     BOOTSTRAP
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    buildSidebar();
    initTheme();
    initDrawers();
    initRightPanel();
    initSimulator();
    initSearch();
    initProgressBar();
    initRouter();
    preloadAllChaptersInBackground();
  });
})();
