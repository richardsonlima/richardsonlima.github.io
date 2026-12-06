/* Æon site · shared runtime for every page under /aeon.
   - theme: system (default), light or dark; saved in localStorage "aeon-theme"
   - language: saved choice, else the browser's (pt for Portuguese), else English
   - nav: solid on scroll, mobile drawer
   - copy buttons ([data-cp="#id"]), reveal on scroll (.rv), footer (#aeon-footer)
   A page defines a global I18N = {en:{...}, pt:{...}} for its own data-i18n keys and may call
   AEON.onLang(fn) to re-render its dynamic parts. Load this script before the page script. */
(function () {
  var VERSION = '0.7.2';
  var GH = 'https://github.com/richardsonlima/aeon-core';
  var PYPI = 'https://pypi.org/project/aeon-core/';
  var AUTHOR = 'https://www.richardsonlima.com.br/';
  var root = document.documentElement;

  var T = {
    en: {
      nProduct: 'Product', nDocs: 'Docs', nArch: 'Architecture', nStd: 'Standards', nUse: 'Build guide', nSafety: 'Safety-critical', nScen: 'Scenarios',
      nStart: 'Get started', nTheme: 'Theme', nLang: 'Language', thSystem: 'System', thLight: 'Light', thDark: 'Dark', menu: 'Menu',
      copy: 'Copy', copied: 'Copied ✓',
      tag: 'Gate every tool call an LLM agent makes, inject controlled faults, and keep a verifiable record of each decision.',
      cProduct: 'Product', cLearn: 'Learn', cProject: 'Project',
      fDocs: 'Documentation', fQuick: 'Quickstart', fLimits: 'Known limits', fChangelog: 'Changelog', fBench: 'Benchmarks',
      fPropose: 'Propose an axiom', fAuthor: 'About the author', fState: 'Alpha · not certified · Apache-2.0'
    },
    pt: {
      nProduct: 'Produto', nDocs: 'Docs', nArch: 'Arquitetura', nStd: 'Padrões', nUse: 'Guia de construção', nSafety: 'Setores críticos', nScen: 'Cenários',
      nStart: 'Começar', nTheme: 'Tema', nLang: 'Idioma', thSystem: 'Sistema', thLight: 'Claro', thDark: 'Escuro', menu: 'Menu',
      copy: 'Copiar', copied: 'Copiado ✓',
      tag: 'Gate em cada chamada de ferramenta de um agente LLM, falhas controladas e um registro verificável de cada decisão.',
      cProduct: 'Produto', cLearn: 'Aprender', cProject: 'Projeto',
      fDocs: 'Documentação', fQuick: 'Início rápido', fLimits: 'Limites conhecidos', fChangelog: 'Changelog', fBench: 'Benchmarks',
      fPropose: 'Propor um axioma', fAuthor: 'Sobre o autor', fState: 'Alpha · sem certificação · Apache-2.0'
    }
  };

  var ICONS = {
    system: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
  };

  var lang = 'en';
  var hooks = [];
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (_) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
  function t(k) { return T[lang][k]; }
  function doc(p) { return 'docs/' + (lang === 'pt' ? 'pt/' : '') + (p || ''); }

  /* ---------- theme ---------- */
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  function themePref() { var p = read('aeon-theme'); return p === 'light' || p === 'dark' ? p : 'system'; }
  function resolved(p) { return p === 'system' ? (mq && mq.matches ? 'light' : 'dark') : p; }
  function applyTheme() {
    var p = themePref(), r = resolved(p);
    root.setAttribute('data-theme', r);
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', r === 'light' ? '#fbfbfd' : '#050507');
    $$('.theme-btn').forEach(function (b) {
      b.innerHTML = ICONS[p];
      var label = t('nTheme') + ': ' + t(p === 'system' ? 'thSystem' : p === 'light' ? 'thLight' : 'thDark');
      b.setAttribute('aria-label', label); b.title = label;
    });
    $$('[data-theme-set]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-theme-set') === p); });
    hooksTheme.forEach(function (fn) { try { fn(r); } catch (_) {} });
  }
  var hooksTheme = [];
  function setTheme(p) { store('aeon-theme', p === 'system' ? null : p); applyTheme(); }
  if (mq) { var onMq = function () { if (themePref() === 'system') applyTheme(); }; if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq); }
  window.addEventListener('storage', function (e) { if (e.key === 'aeon-theme') applyTheme(); if (e.key === 'aeon-lang' && e.newValue) setLang(e.newValue); });

  /* ---------- language ---------- */
  function setLang(l) {
    lang = l === 'pt' ? 'pt' : 'en';
    root.lang = lang === 'pt' ? 'pt-BR' : 'en';
    var page = (window.I18N && window.I18N[lang]) || {};
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      var v = page[k] != null ? page[k] : T[lang][k];
      if (v != null) el.textContent = v;
    });
    $$('[data-i18n-html]').forEach(function (el) { var v = page[el.getAttribute('data-i18n-html')]; if (v != null) el.innerHTML = v; });
    $$('[data-doc]').forEach(function (a) { a.setAttribute('href', doc(a.getAttribute('data-doc'))); });
    $$('[data-lang]').forEach(function (b) { var on = b.getAttribute('data-lang') === lang; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('.burger').forEach(function (b) { b.setAttribute('aria-label', t('menu')); });
    hooks.forEach(function (fn) { try { fn(lang); } catch (e) { if (window.console) console.error(e); } });
    renderFooter();
    applyTheme();
    store('aeon-lang', lang);
  }
  function initialLang() {
    var s = read('aeon-lang');
    if (s === 'pt' || s === 'en') return s;
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < list.length; i++) { var x = String(list[i]).toLowerCase(); if (x.indexOf('pt') === 0) return 'pt'; if (x.indexOf('en') === 0) return 'en'; }
    return 'en';
  }

  /* ---------- footer ---------- */
  function a(href, text, ext) { return '<a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + ' class="af-a">' + text + '</a>'; }
  function col(title, links) { return '<div><div class="af-h">' + title + '</div>' + links.join('') + '</div>'; }
  function renderFooter() {
    var el = document.getElementById('aeon-footer');
    if (!el) return;
    el.className = 'aeon-foot';
    el.innerHTML =
      '<div class="af-grid">' +
        '<div><div style="display:flex;align-items:center;gap:11px"><div class="af-mark"></div><span class="af-name">Æon</span></div>' +
        '<p class="af-tag">' + t('tag') + '</p></div>' +
        col(t('cProduct'), [a('./', 'Æon'), a('core.dc.html', t('nArch')), a('standards.dc.html', t('nStd')), a('industrial.dc.html', t('nSafety')), a('scenarios.dc.html', t('nScen'))]) +
        col(t('cLearn'), [a(doc(), t('fDocs')), a(doc('get-started/quickstart/'), t('fQuick')), a('personal-assistant.dc.html', t('nUse')), a(doc('evidence/benchmarks/'), t('fBench')), a(doc('known-limits/'), t('fLimits')), a(doc('changelog/'), t('fChangelog'))]) +
        col(t('cProject'), [a(GH, 'GitHub', true), a(PYPI, 'PyPI · aeon-core ' + VERSION, true), a(GH + '/issues', t('fPropose'), true), a(AUTHOR, t('fAuthor'), true)]) +
      '</div>' +
      '<div class="af-bot"><span>Æon · aeon-core ' + VERSION + ' · ' + t('fState') + '</span><span>© 2026 Richardson Lima</span></div>';
  }

  /* ---------- nav and drawer ---------- */
  function initNav() {
    var nav = $('#nav'), burger = $('#burger'), drawer = $('#drawer');
    if (!nav) return;
    function onScroll() { nav.classList.toggle('solid', window.scrollY > 20 || document.body.classList.contains('menu-open')); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (!burger || !drawer) return;
    function menu(open) {
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open); drawer.setAttribute('aria-hidden', !open);
      if ('inert' in drawer) drawer.inert = !open;
      root.style.overflow = open ? 'hidden' : '';
      onScroll();
    }
    if ('inert' in drawer) drawer.inert = true;
    burger.addEventListener('click', function () { menu(!document.body.classList.contains('menu-open')); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
    if (window.matchMedia) { var w = window.matchMedia('(min-width:1181px)'); var f = function (e) { if (e.matches) menu(false); }; if (w.addEventListener) w.addEventListener('change', f); }
  }

  /* ---------- copy ---------- */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-cp]'); if (!b) return;
    var src = $(b.getAttribute('data-cp')); if (!src) return;
    var text = (src.innerText || src.textContent).replace(/^\$\s*/gm, '');
    if (b._busy) return; b._busy = true;
    var prev = b.textContent;
    var done = function () { b.classList.add('ok'); b.textContent = t('copied'); setTimeout(function () { b.classList.remove('ok'); b.textContent = prev; b._busy = false; }, 1600); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    else { fallbackCopy(text); done(); }
  });

  /* ---------- clicks: theme and language ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.theme-btn,[data-theme-set],[data-lang]'); if (!b) return;
    if (b.classList.contains('theme-btn')) { var order = ['system', 'light', 'dark']; setTheme(order[(order.indexOf(themePref()) + 1) % 3]); }
    else if (b.hasAttribute('data-theme-set')) setTheme(b.getAttribute('data-theme-set'));
    else setLang(b.getAttribute('data-lang'));
  });

  /* ---------- reveal ---------- */
  function initTabs(){document.querySelectorAll('.tabs').forEach(function(g){var bs=g.querySelectorAll('button[data-tab]');bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){var on=x===b;x.setAttribute('aria-selected',on?'true':'false');x.tabIndex=on?0:-1;var p=document.getElementById(x.getAttribute('data-tab'));if(p)p.hidden=!on;});});b.addEventListener('keydown',function(e){if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;var a=Array.prototype.slice.call(bs),i=a.indexOf(b)+(e.key==='ArrowRight'?1:-1);i=(i+a.length)%a.length;a[i].focus();a[i].click();});});});}
function initReveal() {
    var els = $$('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  window.setLang = setLang;
  window.AEON = {
    version: VERSION,
    lang: function () { return lang; },
    t: function (k) { return T[lang][k]; },
    doc: doc,
    onLang: function (fn) { hooks.push(fn); },
    onTheme: function (fn) { hooksTheme.push(fn); },
    setTheme: setTheme
  };

  function start() { applyTheme(); initNav(); initTabs(); initReveal(); setLang(initialLang()); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
})();
