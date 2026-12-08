/* Vektia LPI-1, blocos de código das páginas de lição
   - realçador leve de shell (bash/sh), de sessões de terminal (console) e de arquivos de configuração
     (ini/conf/text), sem dependência externa e com cores vindas dos tokens do tema (CSS)
   - rótulo de linguagem e botão de copiar em todo <pre><code class="language-*">
   - rolagem horizontal para tabelas

   Linguagens aceitas em class="language-X":
     bash, sh, shell   script ou comando de shell
     console           sessão de terminal: linhas com prompt ($ ou #) são comandos; o resto é saída e fica sem realce
     ini, conf, text   arquivo de configuração (comentários, [seções], chave=valor)
   Qualquer outro valor (ou nenhum) mostra o texto sem realce.
   O botão "copiar" de um bloco console copia só os comandos, sem prompt e sem saída. */
(function () {
  const KW = new Set(('if then else elif fi for while until do done case esac in function select time coproc').split(' '));
  const BI = new Set(('[ [[ alias bg bind break builtin cd command compgen complete continue declare dirs disown echo ' +
    'enable eval exec exit export false fc fg getopts hash help history jobs kill let local logout mapfile popd ' +
    'printf pushd pwd read readarray readonly return set shift shopt source suspend test times trap true type ' +
    'typeset ulimit umask unalias unset wait').split(' '));
  // palavras-chave e operadores após os quais a próxima palavra é um nome de comando
  const CMD_AFTER = new Set(['|', '||', '&&', ';', ';;', '&', '(', '!', 'if', 'elif', 'while', 'until', 'then', 'else', 'do', 'time']);

  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const span = (cls, t) => `<span class="${cls}">${esc(t)}</span>`;

  /* ---------- shell ---------- */
  const SH_TOKEN = new RegExp([
    '(#[^\\n]*)',                                                      // 1 comentário (ou shebang)
    '("(?:\\\\[\\s\\S]|[^"\\\\])*"|\'[^\']*\')',                       // 2 string
    '(\\$\\{[^}\\n]*\\}|\\$\\(\\(?|\\$[A-Za-z_]\\w*|\\$[0-9@*#?$!-])', // 3 variável ou início de $( )
    '(\\d*[<>]&?\\d*>?|&>>?|\\|&?|&&|;;|;|&|\\(|\\))',                 // 4 operador (pipe, redirecionamento, lista)
    '(--?[A-Za-z0-9][\\w-]*)',                                         // 5 opção
    '(\\d+(?:\\.\\d+)?)(?![\\w.-])',                                   // 6 número
    '([^\\s|&;<>()"\'$#]+)',                                           // 7 palavra
  ].join('|'), 'g');

  function highlightShell(src) {
    let out = '', last = 0, m;
    let cmdPos = true;       // a próxima palavra é um nome de comando?
    SH_TOKEN.lastIndex = 0;
    while ((m = SH_TOKEN.exec(src))) {
      const gap = src.slice(last, m.index);
      out += esc(gap);
      if (gap.indexOf('\n') !== -1) cmdPos = true;
      const tok = m[0];
      last = SH_TOKEN.lastIndex;
      if (m[1]) {
        out += span('tk-cm', tok);
      } else if (m[2]) {
        out += span('tk-str', tok);
        cmdPos = false;
      } else if (m[3]) {
        out += span('tk-var', tok);
        cmdPos = /^\$\(/.test(tok);
      } else if (m[4]) {
        out += span('tk-op', tok);
        if (CMD_AFTER.has(tok)) cmdPos = true;
      } else if (m[5]) {
        out += span('tk-opt', tok);
      } else if (m[6]) {
        out += span('tk-num', tok);
        cmdPos = false;
      } else if (m[7]) {
        if (KW.has(tok)) { out += span('tk-kw', tok); cmdPos = CMD_AFTER.has(tok); }
        else if (cmdPos && /^[A-Za-z_]\w*=/.test(tok)) { out += esc(tok); }          // VAR=valor antes do comando
        else if (cmdPos && BI.has(tok)) { out += span('tk-bi', tok); cmdPos = false; }
        else if (cmdPos) { out += span('tk-fn', tok); cmdPos = false; }
        else out += esc(tok);
      }
    }
    return out + esc(src.slice(last));
  }

  /* ---------- console ---------- */
  // prompt: "$ ", "# ", "user@host:~$ ", "[user@host dir]$ ", "(venv) user@host:~$ "
  const PROMPT = /^((?:\([^)\n]*\)\s*)?(?:\[[^\]\n]+\]|[\w.-]+@[\w.-]+(?::[^\s$#%]*)?\s*)?[$#])(?=\s|$)/;

  function unbalanced(cmd) {
    const noEsc = cmd.replace(/\\./g, '');
    const sq = (noEsc.match(/'/g) || []).length;
    const dq = (noEsc.match(/"/g) || []).length;
    return sq % 2 === 1 || dq % 2 === 1;
  }

  function parseConsole(src) {
    // devolve [{kind:'cmd'|'out', prompt, text}] por linha
    const rows = [];
    let cont = false, buf = '';
    src.split('\n').forEach(line => {
      if (cont) {
        const body = line.replace(/^>\s?/, '');
        rows.push({ kind: 'cmd', prompt: line.startsWith('>') ? '>' : '', text: body });
        buf += '\n' + body;
        cont = /\\$/.test(body) || unbalanced(buf);
        if (!cont) buf = '';
        return;
      }
      const pm = line.match(PROMPT);
      if (pm) {
        const text = line.slice(pm[1].length).replace(/^ /, '');
        rows.push({ kind: 'cmd', prompt: pm[1], text });
        buf = text;
        cont = /\\$/.test(text) || unbalanced(text);
        if (!cont) buf = '';
      } else {
        rows.push({ kind: 'out', text: line });
      }
    });
    return rows;
  }

  function highlightConsole(src) {
    return parseConsole(src).map(r => {
      if (r.kind === 'out') return esc(r.text);
      const head = r.prompt ? span('tk-prompt', r.prompt) + (r.text ? ' ' : '') : '';
      return head + highlightShell(r.text);
    }).join('\n');
  }

  function consoleCommands(src) {
    // só os comandos, sem prompt e sem saída (usado pelo botão copiar)
    return parseConsole(src).filter(r => r.kind === 'cmd').map(r => r.text).join('\n');
  }

  /* ---------- arquivos de configuração (ini, conf, text) ---------- */
  function highlightValue(v) {
    // comentário no fim da linha só depois de espaço e '#', para não quebrar URLs e cores
    let rest = v, tail = '';
    const ci = rest.search(/\s#/);
    if (ci !== -1) { tail = rest.slice(ci); rest = rest.slice(0, ci); }
    const re = /("(?:\\.|[^"\\])*"|'[^']*')|(\b\d+(?:\.\d+)?\b)/g;
    let out = '', last = 0, m;
    while ((m = re.exec(rest))) {
      out += esc(rest.slice(last, m.index));
      out += m[1] ? span('tk-str', m[0]) : span('tk-num', m[0]);
      last = re.lastIndex;
    }
    out += esc(rest.slice(last));
    return out + (tail ? span('tk-cm', tail) : '');
  }

  function highlightConfig(src) {
    return src.split('\n').map(line => {
      if (/^\s*[#;]/.test(line)) return span('tk-cm', line);
      let m = line.match(/^(\s*)(\[[^\]\n]+\])(.*)$/);
      if (m) return esc(m[1]) + span('tk-kw', m[2]) + highlightValue(m[3]);
      m = line.match(/^(\s*)([A-Za-z_][\w.-]*)(\s*[=:]\s*)(.*)$/);
      if (m) return esc(m[1]) + span('tk-fn', m[2]) + esc(m[3]) + highlightValue(m[4]);
      return highlightValue(line);
    }).join('\n');
  }

  const HIGHLIGHT = {
    bash: highlightShell, sh: highlightShell, shell: highlightShell, zsh: highlightShell,
    console: highlightConsole,
    ini: highlightConfig, conf: highlightConfig, text: highlightConfig,
  };

  function enhanceCode(root) {
    (root || document).querySelectorAll('.sb-body pre > code, .stage-body pre > code').forEach(code => {
      const pre = code.parentElement;
      if (pre.classList.contains('code-pre')) return;
      const lang = ((code.className.match(/language-(\w+)/) || [])[1] || '').toLowerCase();
      const raw = code.textContent.replace(/^\n/, '').replace(/\s+$/, '');
      const fn = HIGHLIGHT[lang];
      if (fn) code.innerHTML = fn(raw); else code.textContent = raw;
      const copyText = lang === 'console' ? consoleCommands(raw) : raw;
      pre.classList.add('code-pre');
      const bar = document.createElement('div');
      bar.className = 'code-bar';
      bar.innerHTML = `<span class="code-lang">${lang || 'code'}</span><button type="button" class="code-copy">copiar</button>`;
      pre.insertBefore(bar, code);
      bar.querySelector('.code-copy').addEventListener('click', async e => {
        const b = e.currentTarget;
        try { await navigator.clipboard.writeText(copyText); b.textContent = 'copiado ✓'; }
        catch (_) { b.textContent = 'falhou'; }
        setTimeout(() => { b.textContent = 'copiar'; }, 1400);
      });
    });
    (root || document).querySelectorAll('.sb-body table').forEach(t => {
      if (t.parentElement.classList.contains('table-wrap')) return;
      const w = document.createElement('div');
      w.className = 'table-wrap';
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
  }

  window.LessonCode = {
    highlightShell,
    highlightConsole,
    highlightConfig,
    consoleCommands,
    enhanceCode,
    REF_LABEL: { livro: 'Livro', curso: 'Curso', video: 'Vídeo', artigo: 'Artigo', doc: 'Documentação', man: 'Man page', lpi: 'LPI', wiki: 'Wiki', portal: 'Portal' },
  };
})();
