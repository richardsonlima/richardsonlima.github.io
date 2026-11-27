/* Æon · shared bits: sitemap footer + copy-to-clipboard buttons.
   Every page includes <footer id="aeon-footer"></footer> and this script.
   Language follows <html lang>, which each page's setLang() already updates. */
(function () {
  var T = {
    en: {
      tag: 'Standards-first · safety-native · built by Richardson Lima',
      closeH: 'Ship agents that fail safe.',
      closeP: 'Install the runtime, or bolt the axiom engine onto the agent stack you already run.',
      closeA: 'Install Core', closeB: 'Read the docs',
      cProduct: 'Product', cLearn: 'Learn', cCommunity: 'Community',
      arch: 'Architecture', std: 'Standards', docs: 'Documentation',
      guide: 'Build guide', safety: 'Safety-critical', axioms: 'aeon-axioms module', compliance: 'Compliance & evidence',
      propose: 'Propose an axiom', author: 'About the author', copied: 'Copied ✓', copy: 'Copy prompt'
    },
    pt: {
      tag: 'Standards-first · safety-native · feito por Richardson Lima',
      closeH: 'Entregue agentes que falham com segurança.',
      closeP: 'Instale o runtime, ou acople o motor de axiomas à stack de agentes que você já roda.',
      closeA: 'Instalar Core', closeB: 'Ler a documentação',
      cProduct: 'Produto', cLearn: 'Aprender', cCommunity: 'Comunidade',
      arch: 'Arquitetura', std: 'Padrões', docs: 'Documentação',
      guide: 'Guia de construção', safety: 'Setores críticos', axioms: 'Módulo aeon-axioms', compliance: 'Conformidade & evidência',
      propose: 'Propor um axioma', author: 'Sobre o autor', copied: 'Copiado ✓', copy: 'Copiar prompt'
    }
  };
  var GH = 'https://github.com/richardsonlima'; // TODO: point to the Æon repo once public
  var AUTHOR = 'https://www.richardsonlima.com.br/';

  function L() { return document.documentElement.lang === 'pt' ? 'pt' : 'en'; }

  function a(href, text, ext) {
    return '<a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') +
      ' style="display:block;font-size:.88rem;color:var(--rl-ink-3);text-decoration:none;padding:5px 0">' + text + '</a>';
  }
  function col(title, links) {
    return '<div><div style="font-family:var(--font-mono);font-size:.64rem;letter-spacing:.14em;text-transform:uppercase;color:var(--rl-ink-4);font-weight:700;margin-bottom:10px">' +
      title + '</div>' + links.join('') + '</div>';
  }

  function renderFooter() {
    var el = document.getElementById('aeon-footer');
    if (!el) return;
    var t = T[L()];
    el.style.cssText = 'position:relative;z-index:1;border-top:1px solid var(--rl-line);background:#fff';
    el.innerHTML =
      '<div style="background:linear-gradient(100deg,var(--rl-violet-100),var(--rl-cyan-100));border-bottom:1px solid var(--rl-line)">' +
        '<div style="max-width:1180px;margin:0 auto;padding:56px 24px;text-align:center">' +
          '<h2 style="font-family:var(--font-display);font-weight:800;font-size:clamp(1.8rem,3.2vw,2.6rem);letter-spacing:-.03em;margin:0">' + t.closeH + '</h2>' +
          '<p style="font-size:1.02rem;color:var(--rl-ink-2);margin:12px auto 0;max-width:520px;line-height:1.6">' + t.closeP + '</p>' +
          '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:26px">' +
            '<a href="docs.dc.html#install" class="btn btn-aurora" style="padding:15px 30px;font-size:1rem">' + t.closeA + '</a>' +
            '<a href="docs.dc.html" class="btn btn-ghost" style="padding:15px 30px;font-size:1rem;background:#fff">' + t.closeB + '</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div style="max-width:1180px;margin:0 auto;padding:44px 24px 28px;display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:28px" class="aeon-foot-grid">' +
        '<div><div style="display:flex;align-items:center;gap:11px"><div style="width:26px;height:26px;border-radius:8px;background:var(--aurora);-webkit-mask:radial-gradient(circle at 50% 118%,transparent 56%,#000 57%);mask:radial-gradient(circle at 50% 118%,transparent 56%,#000 57%)"></div>' +
        '<span style="font-family:var(--font-display);font-weight:800;font-size:1.1rem;color:var(--rl-ink)">Æon</span></div>' +
        '<p style="font-size:.84rem;color:var(--rl-ink-3);line-height:1.55;margin:12px 0 0;max-width:260px">' + t.tag + '</p></div>' +
        col(t.cProduct, [a('core.dc.html', t.arch), a('standards.dc.html', t.std), a('index.html#oda', t.axioms)]) +
        col(t.cLearn, [a('docs.dc.html', t.docs), a('personal-assistant.dc.html', t.guide), a('industrial.dc.html', t.safety), a('industrial.dc.html#compliance', t.compliance)]) +
        col(t.cCommunity, [a(GH, t.propose, true), a(AUTHOR, t.author, true)]) +
      '</div>' +
      '<div style="max-width:1180px;margin:0 auto;padding:18px 24px 36px;border-top:1px solid var(--rl-line);font-family:var(--font-mono);font-size:.72rem;color:var(--rl-ink-4)">Æon · Chaos Engineering Runtime · 2026</div>';
  }

  // responsive footer grid
  var st = document.createElement('style');
  st.textContent = 'pre{max-width:100%;overflow-x:auto}.console,.cw{max-width:100%}.grid-3>*,.grid-2>*,.grid-2c>*,.grid-uc>*,.grid-hero>*,#steps>*,.step>*,.layout>*,.doc-body>*{min-width:0}@media(max-width:760px){.aeon-foot-grid{grid-template-columns:1fr 1fr!important}}' +
    '.copy-btn{font-family:var(--font-mono);font-size:.7rem;font-weight:700;letter-spacing:.04em;cursor:pointer;border:1px solid var(--rl-line-strong);background:#fff;color:var(--rl-violet-700);border-radius:999px;padding:7px 14px;transition:all .2s}' +
    '.copy-btn:hover{background:var(--rl-violet-100)}.copy-btn.ok{background:var(--rl-green-100,#e4f1e6);color:#3f8f54;border-color:#3f8f54}';
  document.head.appendChild(st);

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
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  });
  function fallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
  }

  function refresh() { renderFooter(); labelButtons(); }
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh); else refresh();
})();
