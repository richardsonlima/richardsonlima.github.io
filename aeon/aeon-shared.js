/* Æon · shared bits: sitemap footer, copy-to-clipboard buttons, mobile menu,
   doc links that follow the language, and iOS/iPadOS layout fixes.
   Every page includes <footer id="aeon-footer"></footer> and this script.
   Language follows <html lang>, which each page's setLang() already updates.
   Footer options: data-theme="dark" for dark pages, data-compact="1" to drop the closing CTA band. */
(function () {
  var T = {
    en: {
      tag: 'Gate the actions of LLM agents and inject controlled faults to check that they fail safe.',
      closeH: 'Ship agents that fail safe.',
      closeP: 'Install the runtime, or put the gate around the agent stack you already run.',
      closeA: 'Start in 5 minutes', closeB: 'Read the docs',
      cProduct: 'Product', cLearn: 'Learn', cCommunity: 'Project',
      arch: 'Architecture', std: 'Standards', docs: 'Documentation', quick: 'Quickstart', changelog: 'Changelog',
      guide: 'Build guide', safety: 'Safety-critical', limits: 'Known limits',
      gh: 'GitHub', pypi: 'PyPI · aeon-core', propose: 'Propose an axiom', author: 'About the author',
      copied: 'Copied ✓', copy: 'Copy prompt', menu: 'Menu', start: 'Get started'
    },
    pt: {
      tag: 'Gate nas ações de agentes LLM e injeção de falhas controladas para conferir que eles falham com segurança.',
      closeH: 'Entregue agentes que falham com segurança.',
      closeP: 'Instale o runtime, ou ponha o gate em volta da stack de agentes que você já roda.',
      closeA: 'Comece em 5 minutos', closeB: 'Ler a documentação',
      cProduct: 'Produto', cLearn: 'Aprender', cCommunity: 'Projeto',
      arch: 'Arquitetura', std: 'Padrões', docs: 'Documentação', quick: 'Quickstart', changelog: 'Changelog',
      guide: 'Guia de construção', safety: 'Setores críticos', limits: 'Limites conhecidos',
      gh: 'GitHub', pypi: 'PyPI · aeon-core', propose: 'Propor um axioma', author: 'Sobre o autor',
      copied: 'Copiado ✓', copy: 'Copiar prompt', menu: 'Menu', start: 'Começar'
    }
  };
  var GH = 'https://github.com/richardsonlima/aeon-core';
  var PYPI = 'https://pypi.org/project/aeon-core/';
  var AUTHOR = 'https://www.richardsonlima.com.br/';

  function L() { return document.documentElement.lang === 'pt' ? 'pt' : 'en'; }
  function doc(p) { return 'docs/' + (L() === 'pt' ? 'pt/' : '') + (p || ''); }

  function a(href, text, ext) {
    return '<a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') +
      ' class="af-a">' + text + '</a>';
  }
  function col(title, links) {
    return '<div><div class="af-h">' + title + '</div>' + links.join('') + '</div>';
  }

  function renderFooter() {
    var el = document.getElementById('aeon-footer');
    if (!el) return;
    var t = T[L()];
    var dark = el.getAttribute('data-theme') === 'dark';
    var compact = el.getAttribute('data-compact') === '1';
    el.className = 'aeon-foot' + (dark ? ' af-dark' : '');
    el.innerHTML =
      (compact ? '' :
      '<div class="af-band"><div class="af-band-in">' +
        '<h2>' + t.closeH + '</h2><p>' + t.closeP + '</p>' +
        '<div class="af-cta">' +
          '<a href="' + doc('get-started/quickstart/') + '" class="btn btn-aurora af-btn">' + t.closeA + '</a>' +
          '<a href="' + doc() + '" class="btn btn-ghost af-btn" style="background:#fff">' + t.closeB + '</a>' +
        '</div>' +
        '<div class="af-pip"><code>$ pip install aeon-core</code> <a href="' + PYPI + '" target="_blank" rel="noopener">PyPI 0.7.0 ↗</a></div>' +
      '</div></div>') +
      '<div class="af-grid">' +
        '<div><div style="display:flex;align-items:center;gap:11px"><div class="af-mark"></div>' +
        '<span class="af-name">Æon</span></div>' +
        '<p class="af-tag">' + t.tag + '</p></div>' +
        col(t.cProduct, [a('index.html', 'Æon'), a('core.dc.html', t.arch), a('standards.dc.html', t.std), a('industrial.dc.html', t.safety)]) +
        col(t.cLearn, [a(doc(), t.docs), a(doc('get-started/quickstart/'), t.quick), a('personal-assistant.dc.html', t.guide), a(doc('known-limits/'), t.limits), a(doc('changelog/'), t.changelog)]) +
        col(t.cCommunity, [a(GH, t.gh, true), a(PYPI, t.pypi, true), a(GH + '/issues', t.propose, true), a(AUTHOR, t.author, true)]) +
      '</div>' +
      '<div class="af-bot"><span>Æon · aeon-core 0.7.0 · Apache-2.0</span><span>© 2026 Richardson Lima</span></div>';
  }

  // shared CSS: footer, copy buttons, mobile menu, iOS fixes
  var st = document.createElement('style');
  st.textContent =
    'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}' +
    'nav{-webkit-backdrop-filter:blur(14px)}' +
    'pre{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}.console,.cw{max-width:100%}' +
    '.grid-3>*,.grid-2>*,.grid-2c>*,.grid-uc>*,.grid-hero>*,#steps>*,.step>*,.layout>*,.doc-body>*{min-width:0}' +
    'video{max-width:100%}' +
    /* footer */
    '.aeon-foot{position:relative;z-index:1;border-top:1px solid var(--rl-line);background:#fff;padding-bottom:env(safe-area-inset-bottom)}' +
    '.af-band{background:linear-gradient(100deg,var(--rl-violet-100),var(--rl-cyan-100,#d6f7fa));border-bottom:1px solid var(--rl-line)}' +
    '.af-band-in{max-width:1180px;margin:0 auto;padding:56px max(24px,env(safe-area-inset-right)) 56px max(24px,env(safe-area-inset-left));text-align:center}' +
    '.af-band h2{font-family:var(--font-display);font-weight:800;font-size:clamp(1.8rem,3.2vw,2.6rem);letter-spacing:-.03em;margin:0}' +
    '.af-band p{font-size:1.02rem;color:var(--rl-ink-2);margin:12px auto 0;max-width:520px;line-height:1.6}' +
    '.af-cta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:26px}.af-btn{padding:15px 30px;font-size:1rem;min-height:48px}' +
    '.af-pip{margin-top:18px;font-family:var(--font-mono);font-size:.8rem;color:var(--rl-ink-3)}.af-pip code{color:var(--rl-ink)}.af-pip a{color:var(--rl-violet-700);font-weight:700;text-decoration:none;margin-left:8px}' +
    '.af-grid{max-width:1180px;margin:0 auto;padding:44px max(24px,env(safe-area-inset-right)) 28px max(24px,env(safe-area-inset-left));display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:28px}' +
    '.af-mark{width:26px;height:26px;border-radius:8px;background:var(--aurora);-webkit-mask:radial-gradient(circle at 50% 118%,transparent 56%,#000 57%);mask:radial-gradient(circle at 50% 118%,transparent 56%,#000 57%)}' +
    '.af-name{font-family:var(--font-display);font-weight:800;font-size:1.1rem;color:var(--rl-ink)}' +
    '.af-tag{font-size:.84rem;color:var(--rl-ink-3);line-height:1.55;margin:12px 0 0;max-width:280px}' +
    '.af-h{font-family:var(--font-mono);font-size:.64rem;letter-spacing:.14em;text-transform:uppercase;color:var(--rl-ink-4);font-weight:700;margin-bottom:10px}' +
    '.af-a{display:block;font-size:.88rem;color:var(--rl-ink-3);text-decoration:none;padding:7px 0}.af-a:hover{color:var(--rl-violet-700)}' +
    '.af-bot{max-width:1180px;margin:0 auto;padding:18px max(24px,env(safe-area-inset-right)) 36px max(24px,env(safe-area-inset-left));border-top:1px solid var(--rl-line);font-family:var(--font-mono);font-size:.72rem;color:var(--rl-ink-4);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}' +
    '.af-dark{background:#050507;border-top-color:rgba(255,255,255,.08)}.af-dark .af-a:hover{color:#fff}' +
    '@media(max-width:760px){.af-grid{grid-template-columns:1fr 1fr}.af-grid>div:first-child{grid-column:1/-1}}' +
    /* copy buttons */
    '.copy-btn{font-family:var(--font-mono);font-size:.7rem;font-weight:700;letter-spacing:.04em;cursor:pointer;border:1px solid var(--rl-line-strong);background:#fff;color:var(--rl-violet-700);border-radius:999px;padding:7px 14px;min-height:36px;transition:all .2s}' +
    '.copy-btn:hover{background:var(--rl-violet-100)}.copy-btn.ok{background:var(--rl-green-100,#e4f1e6);color:#3f8f54;border-color:#3f8f54}' +
    /* mobile menu for pages with a .navlinks bar */
    '.am-burger{display:none;width:44px;height:44px;border:1px solid var(--rl-line-strong);border-radius:12px;background:#fff;cursor:pointer;align-items:center;justify-content:center;flex:0 0 auto}' +
    '.am-burger span,.am-burger span:before,.am-burger span:after{display:block;width:18px;height:1.5px;background:var(--rl-ink);position:relative;transition:transform .3s,background .2s}' +
    '.am-burger span:before,.am-burger span:after{content:"";position:absolute;left:0}.am-burger span:before{top:-6px}.am-burger span:after{top:6px}' +
    '.am-open .am-burger span{background:transparent}.am-open .am-burger span:before{transform:translateY(6px) rotate(45deg)}.am-open .am-burger span:after{transform:translateY(-6px) rotate(-45deg)}' +
    '.am-drawer{position:fixed;left:0;right:0;bottom:0;z-index:49;background:#fff;padding:20px max(20px,env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));display:flex;flex-direction:column;gap:2px;overflow-y:auto;-webkit-overflow-scrolling:touch;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}' +
    '.am-open .am-drawer{opacity:1;visibility:visible}' +
    '.am-drawer a{font-family:var(--font-display);font-weight:700;font-size:1.5rem;letter-spacing:-.02em;color:var(--rl-ink);text-decoration:none;padding:12px 0;border-bottom:1px solid var(--rl-line)}' +
    '.am-drawer .am-x{margin-top:20px;display:flex;flex-direction:column;gap:10px}.am-drawer .am-x a{font-family:var(--font-body);font-size:1rem;font-weight:600;border:1px solid var(--rl-line-strong);border-radius:999px;padding:14px 20px;text-align:center}' +
    '@media(max-width:900px){.am-burger{display:inline-flex}nav .btn-ink,nav a.btn-ink{display:none!important}}' +
    '@media(min-width:901px){.am-drawer{display:none}}';
  document.head.appendChild(st);

  // mobile menu: subpages hide .navlinks under 900px and had no way back to them
  function buildMenu() {
    var nav = document.querySelector('nav');
    var links = nav && nav.querySelector('.navlinks');
    if (!links || nav.querySelector('.am-burger')) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'am-burger';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'am-drawer');
    btn.innerHTML = '<span></span>';
    var right = links.parentNode;
    right.appendChild(btn);
    var dr = document.createElement('div');
    dr.className = 'am-drawer'; dr.id = 'am-drawer'; dr.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dr);
    function fill() {
      var t = T[L()];
      var html = '';
      links.querySelectorAll('a').forEach(function (x) { html += '<a href="' + x.getAttribute('href') + '">' + x.textContent + '</a>'; });
      html += '<div class="am-x"><a href="' + doc('get-started/quickstart/') + '">' + t.start + '</a><a href="' + PYPI + '" target="_blank" rel="noopener">PyPI · aeon-core 0.7.0</a><a href="' + GH + '" target="_blank" rel="noopener">GitHub</a></div>';
      dr.innerHTML = html;
      btn.setAttribute('aria-label', t.menu);
    }
    function place() { dr.style.top = Math.round(nav.getBoundingClientRect().bottom) + 'px'; }
    function set(open) {
      if (open) { fill(); place(); }
      document.body.classList.toggle('am-open', open);
      btn.setAttribute('aria-expanded', open); dr.setAttribute('aria-hidden', !open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
    }
    btn.addEventListener('click', function () { set(!document.body.classList.contains('am-open')); });
    dr.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) set(false); else if (document.body.classList.contains('am-open')) place(); });
    fill();
  }

  // links to the docs: <a data-doc="get-started/install/"> points at /aeon/docs or /aeon/docs/pt
  function docLinks() {
    document.querySelectorAll('[data-doc]').forEach(function (x) { x.setAttribute('href', doc(x.getAttribute('data-doc'))); });
  }

  // copy buttons: <button class="copy-btn" data-copy="#elementId"></button>
  function labelButtons() {
    var t = T[L()];
    document.querySelectorAll('.copy-btn').forEach(function (b) {
      if (!b.classList.contains('ok')) b.textContent = t.copy;
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copy]');
    if (!b) return;
    var src = document.querySelector(b.getAttribute('data-copy'));
    if (!src) return;
    var text = src.innerText || src.textContent;
    var done = function () {
      var t = T[L()];
      var prev = b.textContent;
      b.classList.add('ok'); b.textContent = t.copied;
      setTimeout(function () { b.classList.remove('ok'); b.textContent = (b.classList.contains('copy-btn') ? T[L()].copy : prev); }, 1700);
    };
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  });
  function fallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
  }

  function refresh() {
    renderFooter(); labelButtons(); docLinks();
    try { localStorage.setItem('aeon-lang', L()); } catch (_) {}
  }
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function init() {
    buildMenu();
    // keep the language the visitor chose on another Æon page
    var saved = null;
    try { saved = localStorage.getItem('aeon-lang'); } catch (_) {}
    if (saved === 'pt' && L() !== 'pt' && typeof window.setLang === 'function') window.setLang('pt');
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
