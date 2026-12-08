/* Conteúdo das lições, tópicos 105 e 106 (5 lições)
   Schema de lição (detalhes no CONTRATO da missão): id, title, etapa, etapaName, time, tags, tagline, intro,
   sections[{id,title,body}], examFocus[], commonMistakes[], tools[], refs[{type,title,url,author,note}].
   Campos de etapa, tempo e peso vêm do catálogo (lessons.js) quando omitidos. Blocos de código:
   <pre><code class="language-bash|console|text|ini">...</code></pre>. */
window.LESSON_CONTENT = window.LESSON_CONTENT || {};

window.LESSON_CONTENT['lpi-105-1-ambiente-shell'] = {
  "id": "lpi-105-1-ambiente-shell",
  "title": "Personalizar e trabalhar no ambiente shell",
  "tagline": "Quais arquivos o bash lê no login e em cada novo shell, como criar <em>aliases</em>, funções e variáveis permanentes, e o que é o <em>/etc/skel</em>.",
  "tags": [
    "bash",
    "profile",
    "bashrc",
    "skel"
  ],
  "intro": "O que você configura no shell (variáveis, <code>PATH</code>, atalhos, funções) só vale se estiver no arquivo certo, porque o bash lê arquivos <strong>diferentes</strong> dependendo de como foi iniciado. Esta lição ensina a distinguir os tipos de shell, a ordem dos arquivos de inicialização, a criar <em>aliases</em> e funções, a ajustar o <code>PATH</code> e a preparar o diretório-modelo <code>/etc/skel</code> para os novos usuários. Os blocos executados rodaram em um contêiner <code>debian:12</code>, com um usuário <code>tux</code>.",
  "sections": [
    {
      "id": "tipos",
      "title": "Tipos de shell: login, não login, interativo",
      "body": "<p>Dois critérios definem o que o bash lê ao iniciar:</p>\n<ul>\n<li><strong>Shell de login</strong>: o primeiro shell de uma sessão (console, SSH, <code>su -</code>, <code>bash -l</code>). Lê os arquivos de <em>profile</em>.</li>\n<li><strong>Shell interativo sem login</strong>: um terminal aberto dentro de uma sessão já iniciada (terminal gráfico, <code>bash</code> digitado em outro shell, <code>su</code> sem hífen). Lê o <em>bashrc</em>.</li>\n<li><strong>Shell não interativo</strong>: o que executa um script. Em geral, não lê nenhum dos dois (só o arquivo apontado por <code>BASH_ENV</code>, se existir).</li>\n</ul>\n<table><thead><tr><th>Arquivo</th><th>Quando é lido</th></tr></thead><tbody>\n<tr><td><code>/etc/profile</code></td><td>Shells de login, para todos os usuários. Em geral, também executa os scripts de <code>/etc/profile.d/</code>.</td></tr>\n<tr><td><code>~/.bash_profile</code></td><td>Login, por usuário. Tem prioridade sobre os dois seguintes.</td></tr>\n<tr><td><code>~/.bash_login</code></td><td>Login, só se <code>~/.bash_profile</code> <strong>não existir</strong>.</td></tr>\n<tr><td><code>~/.profile</code></td><td>Login, só se os dois anteriores <strong>não existirem</strong>. Também é lido por outros shells (sh, dash).</td></tr>\n<tr><td><code>/etc/bash.bashrc</code></td><td>Shells interativos sem login, para todos (nome usado no Debian; no Red Hat o equivalente é <code>/etc/bashrc</code>).</td></tr>\n<tr><td><code>~/.bashrc</code></td><td>Shells interativos sem login, por usuário.</td></tr>\n<tr><td><code>~/.bash_logout</code></td><td>Executado quando um shell de login termina (limpar tela, apagar temporários).</td></tr>\n</tbody></table>\n<p>O bash lê só <strong>o primeiro</strong> dos arquivos <code>~/.bash_profile</code>, <code>~/.bash_login</code> e <code>~/.profile</code> que encontrar, nessa ordem. É a pergunta clássica: se existirem os três, qual é lido?</p>"
    },
    {
      "id": "ordem",
      "title": "Vendo a ordem de leitura na prática",
      "body": "<p>Para enxergar a ordem, o laboratório abaixo coloca um <code>echo</code> no <code>/etc/profile</code> e nos arquivos do usuário <code>tux</code>. O <code>su - tux</code> inicia um shell de login (o comando <code>-c</code> roda e sai).</p>\n<pre><code class=\"language-console\">$ ls -a /home/tux | grep -E '^\\.(bash_|profile)'\n.bash_login\n.bash_logout\n.bash_profile\n.profile\n$ su - tux -c 'echo sessão de login pronta'\n  [lido: /etc/profile]\n  [lido: ~/.bash_profile]\nsessão de login pronta\n$ rm /home/tux/.bash_profile\n$ su - tux -c 'echo sem .bash_profile'\n  [lido: /etc/profile]\n  [lido: ~/.bash_login]\nsem .bash_profile\n$ rm /home/tux/.bash_login\n$ su - tux -c 'echo sem .bash_login'\n  [lido: /etc/profile]\n  [lido: ~/.profile]\nsem .bash_login</code></pre>\n<p>Primeiro o <code>/etc/profile</code> (global), depois só <strong>um</strong> arquivo do usuário. Ao remover o de maior prioridade, o seguinte da fila assume.</p>\n<p>Para um shell interativo <strong>sem login</strong>, o terminal abaixo (uma sessão real capturada) mostra o <code>~/.bashrc</code> sendo lido por <code>su tux</code>, mas o <code>/etc/profile</code> não, e o <code>~/.bash_logout</code> rodando só ao sair de um shell de login:</p>\n<pre><code class=\"language-console\">$ su tux\n  [lido: ~/.bashrc]\ntux@67763866c75d:/root$ exit\nexit\n$ su - tux\n  [lido: /etc/profile]\n  [lido: ~/.bashrc]\ntux@67763866c75d:~$ exit\nlogout\n  [lido: ~/.bash_logout]\n$</code></pre>\n<p>Repare que no <code>su - tux</code> o <code>~/.bashrc</code> também apareceu: o <code>~/.profile</code> padrão do Debian, copiado do <code>/etc/skel</code>, o carrega. O prompt muda porque o <code>.bashrc</code> padrão define o <code>PS1</code>.</p>\n<div class=\"callout tip\"><strong>DICA</strong>Como o <code>~/.bashrc</code> não é lido em um shell de login, os usuários costumam ter no <code>~/.profile</code> (ou <code>~/.bash_profile</code>) uma linha que o carrega, para que o terminal de login também fique com os mesmos <em>aliases</em>. É o que o <code>~/.profile</code> padrão do Debian faz, como mostra o <code>/etc/skel</code> mais adiante.</div>"
    },
    {
      "id": "source",
      "title": "Recarregar sem sair: source e ponto",
      "body": "<p>Depois de editar um arquivo de inicialização, não é preciso abrir outro shell: o comando <code>source arquivo</code> (ou seu sinônimo <code>. arquivo</code>) executa o arquivo <strong>no shell atual</strong>, e as variáveis e funções definidas nele continuam valendo. Executar o arquivo como programa (<code>bash arquivo</code> ou <code>./arquivo</code>) cria um processo filho, e tudo o que ele define morre com ele.</p>\n<pre><code class=\"language-console\">$ bash cfg.sh; echo \"depois de bash cfg.sh: [$SAUDACAO]\"\ndepois de bash cfg.sh: []\n$ source cfg.sh; echo \"depois de source: [$SAUDACAO]\"\ndepois de source: [ola]\n$ unset SAUDACAO; . ./cfg.sh; echo \"depois de . ./cfg.sh: [$SAUDACAO]\"\ndepois de . ./cfg.sh: [ola]</code></pre>\n<p>Note o <code>. ./cfg.sh</code>: sem a barra, o <code>source</code> também procura o nome no <code>PATH</code>.</p>"
    },
    {
      "id": "alias",
      "title": "Aliases",
      "body": "<p>Um <strong>alias</strong> é um apelido: o shell troca a palavra inicial do comando por outro texto. <code>alias nome='comando'</code> cria (sem espaços ao redor do <code>=</code>), <code>alias</code> sozinho lista, e <code>unalias nome</code> remove. Para torná-lo permanente, coloque a linha no <code>~/.bashrc</code>. Para ignorar um alias uma vez, use uma barra invertida na frente do nome (<code>\\ls</code>) ou o <code>command</code>.</p>\n<pre><code class=\"language-console\">$ alias ll='ls -l'\n$ alias gs='echo status simulado'\n$ alias\nalias gs='echo status simulado'\nalias ll='ls -l'\n$ type ll\nll is aliased to `ls -l'\n$ gs\nstatus simulado\n$ unalias gs\n$ type gs\nbash: type: gs: not found\n$ alias ls='echo apelido no lugar do ls'\n$ ls /etc/hostname\napelido no lugar do ls /etc/hostname\n$ \\ls /etc/hostname\n/etc/hostname</code></pre>\n<p>O alias é só substituição de texto: não aceita argumentos no meio (<code>alias f='echo $1'</code> não funciona como se espera). Para isso existem as funções.</p>"
    },
    {
      "id": "funcoes",
      "title": "Funções",
      "body": "<p>Uma <strong>função</strong> agrupa uma sequência de comandos sob um nome e aceita argumentos (<code>$1</code>, <code>$2</code>, <code>$@</code> e <code>$#</code>). Há duas sintaxes equivalentes: <code>nome() { comandos; }</code> e <code>function nome { comandos; }</code>. Uma função vale só no shell em que foi definida; <code>export -f nome</code> a passa para shells filhos do bash. Para listar as definidas, use <code>declare -f</code> (ou <code>declare -F</code>, só os nomes).</p>\n<pre><code class=\"language-console\">$ ola() { echo \"Olá, $1! Você passou $# argumento(s).\"; }\n$ ola Tux\nOlá, Tux! Você passou 1 argumento(s).\n$ function soma { echo $(( $1 + $2 )); }\n$ soma 2 3\n5\n$ type ola\nola is a function\nola () \n{ \n    echo \"Olá, $1! Você passou $# argumento(s).\"\n}\n$ declare -F | grep -E 'ola|soma'\ndeclare -f ola\ndeclare -f soma\n$ bash -c 'ola Ana' 2&gt;&amp;1\nbash: line 1: ola: command not found\n$ export -f ola\n$ bash -c 'ola Ana'\nOlá, Ana! Você passou 1 argumento(s).\n$ unset -f soma\n$ type soma\nbash: type: soma: not found</code></pre>\n<p>A resolução de nomes (lição 103.1) coloca alias antes de função e função antes de comando interno e de programa do <code>PATH</code>. As funções de uso diário ficam no <code>~/.bashrc</code>.</p>"
    },
    {
      "id": "path",
      "title": "Variáveis, export e PATH",
      "body": "<p>As variáveis de ambiente do usuário vão no <code>~/.profile</code> ou <code>~/.bash_profile</code> (uma vez por sessão) e as do sistema inteiro, em <code>/etc/profile</code> ou em um arquivo <code>/etc/profile.d/nome.sh</code>. Os comandos <code>env</code>, <code>set</code>, <code>export</code> e <code>unset</code> são os da lição 103.1. A variável mais ajustada é o <code>PATH</code>: acrescente diretórios <strong>sem apagar os existentes</strong>.</p>\n<pre><code class=\"language-console\">$ echo $PATH\n/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\n$ mkdir -p ~/bin; printf '#!/bin/sh\\necho meu script em ~/bin\\n' &gt; ~/bin/oi; chmod +x ~/bin/oi\n$ oi\nbash: oi: command not found\n$ export PATH=\"$HOME/bin:$PATH\"\n$ oi\nmeu script em /home/tux/bin\n$ type -a oi\noi is /home/tux/bin/oi\n$ PATH=\"$PATH:/opt/extra\"; echo $PATH | tr ':' '\\n' | tail -2\n/bin\n/opt/extra\n$ PATH=/opt/extra; ls\nbash: ls: command not found</code></pre>\n<p>Colocar o diretório no <strong>início</strong> do <code>PATH</code> faz os seus programas terem precedência sobre os do sistema; no <strong>fim</strong>, é o contrário. O último comando mostra o erro clássico de sobrescrever o <code>PATH</code>: o shell perdeu <code>/usr/bin</code> e o <code>ls</code> deixou de ser encontrado. Evite também colocar o diretório atual (<code>.</code>) no <code>PATH</code>, por risco de segurança. No Debian, o <code>~/.profile</code> padrão já adiciona <code>~/bin</code> e <code>~/.local/bin</code> ao <code>PATH</code> quando esses diretórios existem.</p>"
    },
    {
      "id": "skel",
      "title": "Diretório modelo: /etc/skel",
      "body": "<p>Quando o <code>useradd -m</code> (ou o <code>adduser</code>) cria o diretório pessoal de um usuário novo, ele copia o conteúdo do <strong><code>/etc/skel</code></strong> (de <em>skeleton</em>, esqueleto). Basta colocar ali os arquivos que todo usuário novo deve ter, como o <code>.bashrc</code>, o <code>.profile</code> e uma pasta de modelos. Os usuários que já existem <strong>não</strong> são alterados.</p>\n<pre><code class=\"language-console\">$ ls -A /etc/skel\n.bash_logout\n.bashrc\n.profile\n$ grep -n 'bashrc' /etc/skel/.profile\n13:    # include .bashrc if it exists\n14:    if [ -f \"$HOME/.bashrc\" ]; then\n15:\t. \"$HOME/.bashrc\"\n$ echo 'Bem-vindo ao servidor' &gt; /etc/skel/LEIAME.txt\n$ echo \"alias ll='ls -l'\" &gt;&gt; /etc/skel/.bashrc\n$ useradd -m novato\n$ ls -A /home/novato\n.bash_logout\n.bashrc\n.profile\nLEIAME.txt\n$ cat /home/novato/LEIAME.txt\nBem-vindo ao servidor\n$ tail -1 /home/novato/.bashrc\nalias ll='ls -l'\n$ ls -A /home/tux | grep LEIAME || echo \"tux não recebeu o LEIAME (já existia)\"\ntux não recebeu o LEIAME (já existia)</code></pre>\n<p>As opções <code>useradd -k dir</code> (usa outro diretório-modelo) e o parâmetro <code>SKEL</code> em <code>/etc/default/useradd</code> mudam a origem. O <code>/etc/skel</code> é o lugar de <em>personalizar os novos usuários</em>; para os atuais, copie os arquivos à mão.</p>"
    }
  ],
  "examFocus": [
    "Shell de login lê <code>/etc/profile</code> e um (<strong>só um</strong>) de <code>~/.bash_profile</code>, <code>~/.bash_login</code> e <code>~/.profile</code>, nessa ordem de prioridade.",
    "Shell interativo sem login lê <code>/etc/bash.bashrc</code> e <code>~/.bashrc</code>; <code>~/.bash_logout</code> roda ao sair do shell de login.",
    "<code>source arquivo</code> e <code>. arquivo</code> executam no shell atual; <code>bash arquivo</code> cria um filho.",
    "<code>alias</code>, <code>unalias</code>; função com <code>nome() { ...; }</code> ou <code>function nome</code>; <code>export -f</code>.",
    "<code>export PATH=\"$PATH:/novo\"</code> acrescenta; <code>PATH=/novo</code> substitui e quebra o shell.",
    "<code>/etc/skel</code> é copiado pelo <code>useradd -m</code> e <code>adduser</code> para o diretório pessoal novo; usuários antigos não mudam.",
    "<code>env</code>, <code>set</code>, <code>export</code> e <code>unset</code> como na lição 103.1."
  ],
  "commonMistakes": [
    "Pôr <em>aliases</em> no <code>~/.bash_profile</code> e achar que valem em todo terminal aberto (o terminal gráfico lê o <code>~/.bashrc</code>).",
    "Criar <code>~/.bash_profile</code> e perder a leitura do <code>~/.profile</code>, que passa a ser ignorado.",
    "Alterar o <code>/etc/skel</code> e esperar que usuários já existentes recebam os arquivos.",
    "Usar <code>bash script</code> para \"carregar\" variáveis no shell atual (use <code>source</code>).",
    "Escrever <code>PATH=novo</code> em vez de <code>PATH=$PATH:novo</code>.",
    "Esperar que uma função definida no shell funcione em um script ou filho sem <code>export -f</code>."
  ],
  "tools": [
    ".",
    "source",
    "/etc/bash.bashrc",
    "/etc/profile",
    "env",
    "export",
    "set",
    "unset",
    "~/.bash_profile",
    "~/.bash_login",
    "~/.profile",
    "~/.bashrc",
    "~/.bash_logout",
    "function",
    "alias"
  ],
  "refs": [
    {
      "type": "lpi",
      "title": "Objetivos do exame LPIC-1 101-500 e 102-500",
      "url": "https://www.lpi.org/our-certifications/exam-101-102-objectives/",
      "note": "Texto oficial dos objetivos."
    },
    {
      "type": "man",
      "title": "bash(1), seção INVOCATION",
      "url": "https://manpages.debian.org/bookworm/bash/bash.1.en.html",
      "note": "Arquivos de inicialização e tipos de shell."
    },
    {
      "type": "doc",
      "title": "GNU Bash Reference Manual, Bash Startup Files",
      "url": "https://www.gnu.org/software/bash/manual/html_node/Bash-Startup-Files.html",
      "note": "Ordem de leitura dos arquivos."
    },
    {
      "type": "man",
      "title": "useradd(8)",
      "url": "https://manpages.debian.org/bookworm/passwd/useradd.8.en.html",
      "note": "Opção -k e o diretório /etc/skel."
    }
  ]
};

window.LESSON_CONTENT['lpi-105-2-scripts'] = {
  "id": "lpi-105-2-scripts",
  "title": "Editar e escrever scripts simples",
  "tagline": "Shebang, permissões, <em>test</em>, <em>if</em>, <em>for</em>, <em>while</em>, <em>read</em>, <em>seq</em>, códigos de retorno e os operadores <em>&amp;&amp;</em> e <em>||</em>.",
  "tags": [
    "bash",
    "script",
    "test"
  ],
  "intro": "Um <strong>script</strong> é um arquivo de texto com comandos que o shell executa em sequência, e é a base da automação no Linux. O exame cobra o essencial: escolher o interpretador na primeira linha, deixar o arquivo executável, testar condições, repetir ações, ler dados, usar a substituição de comando e agir conforme o <strong>código de retorno</strong> dos comandos. Todos os blocos foram executados em um contêiner <code>debian:12</code> (bash 5.2).",
  "sections": [
    {
      "id": "estrutura",
      "title": "A estrutura: shebang, permissão e execução",
      "body": "<p>A primeira linha pode ter o <strong>shebang</strong> (<code>#!</code>) seguido do caminho do interpretador. O kernel o lê e inicia esse programa com o script como argumento. Sem ele, o script roda no shell que o chamou. As formas comuns:</p>\n<table><thead><tr><th>Primeira linha</th><th>Quando usar</th></tr></thead><tbody>\n<tr><td><code>#!/bin/bash</code></td><td>O script usa recursos do bash.</td></tr>\n<tr><td><code>#!/bin/sh</code></td><td>O script usa só a sintaxe POSIX (no Debian, <code>sh</code> é o dash, mais simples e rápido).</td></tr>\n<tr><td><code>#!/usr/bin/env python3</code></td><td>Acha o interpretador pelo <code>PATH</code>; vale para qualquer linguagem.</td></tr>\n</tbody></table>\n<p>Para executar o arquivo diretamente é preciso a permissão de execução (<code>chmod +x</code>). Sem ela, dá para chamar o interpretador à mão (<code>bash script.sh</code>), que só precisa de leitura.</p>\n<pre><code class=\"language-console\">$ cat ola.sh\n#!/bin/bash\n# primeiro script\necho \"Olá, ${1:-mundo}!\"\nexit 3\n$ ./ola.sh\nbash: ./ola.sh: Permission denied\n$ bash ola.sh Tux; echo \"código de retorno: $?\"\nOlá, Tux!\ncódigo de retorno: 3\n$ chmod +x ola.sh\n$ ./ola.sh Tux; echo \"código de retorno: $?\"\nOlá, Tux!\ncódigo de retorno: 3\n$ ls -l ola.sh | cut -c1-10\n-rwxr-xr-x</code></pre>\n<p>Sem o <code>+x</code>, o <code>./ola.sh</code> falha com <code>Permission denied</code>. O <code>#</code> inicia um comentário (a linha de shebang também é um comentário para o interpretador). O <code>exit N</code> encerra o script com o código N (0 a 255). Sem <code>exit</code>, vale o código do último comando.</p>\n<p>Os argumentos chegam em variáveis especiais:</p>\n<table><thead><tr><th>Variável</th><th>Conteúdo</th></tr></thead><tbody>\n<tr><td><code>$0</code></td><td>Nome do script.</td></tr>\n<tr><td><code>$1</code>, <code>$2</code>...</td><td>Primeiro, segundo argumento.</td></tr>\n<tr><td><code>$#</code></td><td>Quantidade de argumentos.</td></tr>\n<tr><td><code>$@</code> / <code>$*</code></td><td>Todos os argumentos (com aspas, <code>\"$@\"</code> mantém cada um separado).</td></tr>\n<tr><td><code>$?</code></td><td>Código de retorno do último comando.</td></tr>\n<tr><td><code>$$</code></td><td>PID do próprio shell.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ ./args.sh a \"b c\" d\nscript: ./args.sh, argumentos: 3\nprimeiro: a, todos: a b c d</code></pre>"
    },
    {
      "id": "retorno",
      "title": "Códigos de retorno e operadores de encadeamento",
      "body": "<p>Todo comando termina com um <strong>código de retorno</strong> (<em>exit status</em>): <strong>0 significa sucesso</strong>, qualquer outro valor significa falha ou uma condição especial. O valor do último comando fica em <code>$?</code>. Os operadores usam esse código:</p>\n<table><thead><tr><th>Operador</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>a ; b</code></td><td>Executa <code>b</code> depois de <code>a</code>, sempre.</td></tr>\n<tr><td><code>a &amp;&amp; b</code></td><td>Executa <code>b</code> só se <code>a</code> retornou 0.</td></tr>\n<tr><td><code>a || b</code></td><td>Executa <code>b</code> só se <code>a</code> retornou diferente de 0.</td></tr>\n<tr><td><code>! a</code></td><td>Inverte o resultado de <code>a</code>.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ true; echo \"true =&gt; $?\"\ntrue =&gt; 0\n$ false; echo \"false =&gt; $?\"\nfalse =&gt; 1\n$ ls /nao-existe 2&gt;/dev/null; echo \"ls falhou =&gt; $?\"\nls falhou =&gt; 2\n$ grep -q root /etc/passwd &amp;&amp; echo \"root existe\"\nroot existe\n$ grep -q fantasma /etc/passwd || echo \"fantasma não existe\"\nfantasma não existe\n$ grep -q root /etc/passwd &amp;&amp; echo achou || echo nao-achou\nachou\n$ ! grep -q fantasma /etc/passwd &amp;&amp; echo \"negado: ok\"\nnegado: ok\n$ cd /nao-existe 2&gt;/dev/null || echo \"não consegui entrar\" \nnão consegui entrar</code></pre>\n<p>No <code>grep</code>, <code>0</code> significa \"achou\", <code>1</code> \"não achou\" e <code>2</code> \"erro\" (por exemplo, arquivo ausente). A opção <code>-q</code> silencia a saída e só deixa o código. Cuidado com o padrão <code>a &amp;&amp; b || c</code>: ele <strong>não</strong> é um if/else completo, pois se <code>a</code> der certo e <code>b</code> falhar, o <code>c</code> também roda.</p>\n<pre><code class=\"language-console\">$ true &amp;&amp; false || echo \"c rodou, mesmo com a verdadeiro\"\nc rodou, mesmo com a verdadeiro</code></pre>"
    },
    {
      "id": "test",
      "title": "Testar condições: test e [ ]",
      "body": "<p>O comando <code>test expressão</code> (e a forma <code>[ expressão ]</code>, que é o mesmo programa/builtin) avalia uma condição e devolve 0 (verdadeira) ou 1 (falsa). Os <strong>espaços</strong> dentro dos colchetes são obrigatórios, porque <code>[</code> e <code>]</code> são comandos e argumentos.</p>\n<table><thead><tr><th>Tipo</th><th>Teste</th><th>Verdadeiro se...</th></tr></thead><tbody>\n<tr><td rowspan=\"6\">Arquivos</td><td><code>-e arq</code></td><td>existe</td></tr>\n<tr><td><code>-f arq</code> / <code>-d arq</code></td><td>é arquivo comum / é diretório</td></tr>\n<tr><td><code>-r</code> / <code>-w</code> / <code>-x</code></td><td>tem permissão de leitura / escrita / execução</td></tr>\n<tr><td><code>-s arq</code></td><td>existe e não está vazio</td></tr>\n<tr><td><code>-L arq</code></td><td>é link simbólico</td></tr>\n<tr><td><code>a -nt b</code> / <code>-ot</code></td><td>a é mais novo / mais velho que b</td></tr>\n<tr><td rowspan=\"4\">Textos</td><td><code>-z \"s\"</code> / <code>-n \"s\"</code></td><td>vazio / não vazio</td></tr>\n<tr><td><code>\"a\" = \"b\"</code></td><td>iguais</td></tr>\n<tr><td><code>\"a\" != \"b\"</code></td><td>diferentes</td></tr>\n<tr><td><code>\"a\" \\&lt; \"b\"</code></td><td>ordem alfabética (precisa escapar o <code>&lt;</code>)</td></tr>\n<tr><td rowspan=\"3\">Números</td><td><code>-eq</code> / <code>-ne</code></td><td>igual / diferente</td></tr>\n<tr><td><code>-lt</code> / <code>-le</code></td><td>menor / menor ou igual</td></tr>\n<tr><td><code>-gt</code> / <code>-ge</code></td><td>maior / maior ou igual</td></tr>\n</tbody></table>\n<p>Atenção: <code>=</code> compara <strong>texto</strong> e <code>-eq</code> compara <strong>números</strong>. Combinações: <code>-a</code> (e) e <code>-o</code> (ou) dentro de um único <code>[ ]</code>, ou, mais seguro, dois testes ligados com <code>&amp;&amp;</code> e <code>||</code>.</p>\n<pre><code class=\"language-console\">$ test -f /etc/passwd; echo \"arquivo: $?\"\narquivo: 0\n$ [ -d /etc/skel ] &amp;&amp; echo \"é diretório\"\né diretório\n$ [ -x /bin/ls ]; echo \"executável: $?\"\nexecutável: 0\n$ [ 5 -gt 3 ]; echo \"5 &gt; 3: $?\"\n5 &gt; 3: 0\n$ [ 5 = 5.0 ]; echo \"5 = 5.0 (texto): $?\"\n5 = 5.0 (texto): 1\n$ [ 5 -eq 5 ]; echo \"5 -eq 5: $?\"\n5 -eq 5: 0\n$ [ \"abc\" = \"abc\" ]; echo \"textos iguais: $?\"\ntextos iguais: 0\n$ [ -z \"\" ]; echo \"vazio: $?\"\nvazio: 0\n$ [ -f /etc/passwd ] &amp;&amp; [ -r /etc/passwd ] &amp;&amp; echo \"existe e é legível\"\nexiste e é legível\n$ V=; [ $V = x ]; echo \"sem aspas: $?\"\nbash: [: =: unary operator expected\nsem aspas: 2\n$ [ \"$V\" = x ]; echo \"com aspas: $?\"\ncom aspas: 1</code></pre>\n<div class=\"callout warn\"><strong>ARMADILHA</strong>Sem aspas, uma variável vazia desaparece e o teste vira <code>[ = x ]</code>, que é um erro de sintaxe (status 2). Sempre coloque <code>\"$VAR\"</code> entre aspas dentro de testes. O bash também oferece <code>[[ ... ]]</code>, mais tolerante, mas ele não é POSIX e não funciona em um <code>#!/bin/sh</code> estrito.</div>"
    },
    {
      "id": "if",
      "title": "Decisões: if, elif, else",
      "body": "<p>A estrutura <code>if</code> executa um <strong>comando</strong> e olha o código de retorno dele (qualquer comando, não só o <code>test</code>). Fecha-se com <code>fi</code>.</p>\n<pre><code class=\"language-console\">$ cat nota.sh\n#!/bin/bash\nnota=$1\nif [ -z \"$nota\" ]; then\n  echo \"uso: $0 NOTA\"\n  exit 1\nelif [ \"$nota\" -ge 7 ]; then\n  echo \"aprovado\"\nelif [ \"$nota\" -ge 5 ]; then\n  echo \"recuperação\"\nelse\n  echo \"reprovado\"\nfi\n$ ./nota.sh 8\naprovado\n$ ./nota.sh 6\nrecuperação\n$ ./nota.sh 2\nreprovado\n$ ./nota.sh; echo \"código: $?\"\nuso: ./nota.sh NOTA\ncódigo: 1\n$ if grep -q '^root' /etc/passwd; then echo \"tem root\"; else echo \"sem root\"; fi\ntem root</code></pre>\n<p>Para vários valores possíveis, o <code>case</code> é mais claro que muitos <code>elif</code>:</p>\n<pre><code class=\"language-console\">$ bash opcao.sh start\niniciando\n$ bash opcao.sh halt\nparando\n$ bash opcao.sh xyz\nuso: opcao.sh {start|stop}</code></pre>"
    },
    {
      "id": "loops",
      "title": "Repetição: for, while, until e seq",
      "body": "<p>O <code>for variável in lista; do ...; done</code> percorre uma lista de palavras. A lista pode ser literal, um glob (<code>*.txt</code>), a saída de um comando (<code>$(seq 1 5)</code>) ou a expansão <code>{1..5}</code>. O comando <code>seq</code> gera sequências numéricas: <code>seq FIM</code>, <code>seq INÍCIO FIM</code> e <code>seq INÍCIO PASSO FIM</code>; com <code>-s</code> troca o separador.</p>\n<pre><code class=\"language-console\">$ seq 3\n1\n2\n3\n$ seq 2 5\n2\n3\n4\n5\n$ seq 1 2 9\n1\n3\n5\n7\n9\n$ seq -s, 1 5\n1,2,3,4,5\n$ for fruta in maca uva pera; do echo \"gosto de $fruta\"; done\ngosto de maca\ngosto de uva\ngosto de pera\n$ for i in $(seq 1 3); do echo \"volta $i\"; done\nvolta 1\nvolta 2\nvolta 3\n$ for i in {1..3}; do echo -n \"$i \"; done; echo\n1 2 3 \n$ for f in /etc/host*; do echo \"arquivo: $f\"; done\narquivo: /etc/host.conf\narquivo: /etc/hostname\narquivo: /etc/hosts\n$ for ((i=0; i&lt;3; i++)); do echo \"i=$i\"; done\ni=0\ni=1\ni=2</code></pre>\n<p>O <code>while</code> repete <strong>enquanto</strong> a condição for verdadeira, e o <code>until</code>, <strong>até que</strong> ela se torne verdadeira. O comando <code>break</code> sai do laço e <code>continue</code> pula para a próxima volta.</p>\n<pre><code class=\"language-console\">$ n=1; while [ $n -le 3 ]; do echo \"n=$n\"; n=$((n+1)); done\nn=1\nn=2\nn=3\n$ n=3; until [ $n -eq 0 ]; do echo \"contagem $n\"; n=$((n-1)); done\ncontagem 3\ncontagem 2\ncontagem 1\n$ for i in $(seq 1 10); do [ $i -eq 2 ] &amp;&amp; continue; [ $i -gt 4 ] &amp;&amp; break; echo \"i=$i\"; done\ni=1\ni=3\ni=4</code></pre>"
    },
    {
      "id": "read",
      "title": "Ler dados: read",
      "body": "<p>O <code>read</code> lê uma linha da entrada padrão e a divide em palavras para as variáveis dadas (a última recebe o resto). Com <code>-p</code> mostra um prompt (quando a entrada é um terminal) e com <code>-r</code> não interpreta barras invertidas. O padrão profissional para processar um arquivo linha a linha é o <code>while read</code> com o redirecionamento no final do laço.</p>\n<pre><code class=\"language-console\">$ read -r a b c &lt;&lt;&lt; \"um dois tres quatro\"; echo \"a=$a b=$b c=$c\"\na=um b=dois c=tres quatro\n$ while IFS=: read -r nome x uid; do echo \"$nome tem UID $uid\"; done &lt; ids.txt\nroot tem UID 0\ntux tem UID 1000\nana tem UID 1001\n$ cat ids.txt | while read -r linha; do echo \"linha: $linha\"; done | head -2\nlinha: root:x:0\nlinha: tux:x:1000\n$ echo 'valor' | read V; echo \"V=[$V]\"\nV=[]</code></pre>\n<p>A <code>IFS</code> define o separador de campos (aqui, dois-pontos). No último comando, o pipe roda o <code>read</code> em um <em>subshell</em>, então a variável não existe depois (<code>V=[]</code>): use <code>read V &lt;&lt;&lt; \"valor\"</code> ou um redirecionamento.</p>"
    },
    {
      "id": "substituicao",
      "title": "Substituição de comando e aritmética",
      "body": "<p>A forma <code>$(comando)</code> (ou a crase) é trocada pela saída do comando, e <code>$(( expressão ))</code> faz aritmética inteira. Ambas podem ser usadas em atribuições, laços e argumentos.</p>\n<pre><code class=\"language-console\">$ QTD=$(ls -A /etc/skel | wc -l); echo \"o skel tem $QTD entradas\"\no skel tem 3 entradas\n$ ARQ=$(basename $(dirname /usr/share/doc/x)); echo $ARQ\ndoc\n$ echo \"soma: $((2 + 3 * 4)), resto: $((17 % 5)), potência: $((2 ** 8))\"\nsoma: 14, resto: 2, potência: 256\n$ echo \"crase também funciona: `echo oi`\"\ncrase também funciona: oi\n$ [ \"$(id -u)\" -eq 0 ] &amp;&amp; echo \"você é root\"\nvocê é root</code></pre>"
    },
    {
      "id": "exec",
      "title": "O comando exec",
      "body": "<p>O <code>exec comando</code> <strong>substitui</strong> o processo do shell pelo comando: o shell não volta, e o que vier depois nunca roda. Serve para iniciar um programa sem deixar um shell sobrando. Sem comando, <code>exec</code> só aplica os redirecionamentos ao shell atual.</p>\n<pre><code class=\"language-console\">$ bash -c 'echo antes; exec echo \"substituído\"; echo depois'\nantes\nsubstituído\n$ bash -c 'exec &gt; log.txt; echo \"vai para o arquivo\"; echo \"também\"'; cat log.txt\nvai para o arquivo\ntambém</code></pre>"
    },
    {
      "id": "seguranca",
      "title": "Local, dono e SUID dos scripts",
      "body": "<ul>\n<li><strong>Onde guardar</strong>: scripts de uso pessoal em <code>~/bin</code>; scripts do administrador para todos em <code>/usr/local/bin</code> (que já está no <code>PATH</code>). Para rodar por nome, o diretório precisa estar no <code>PATH</code>; caso contrário, use o caminho (<code>./script</code>).</li>\n<li><strong>Dono e permissões</strong>: um script do sistema deve pertencer ao <code>root</code> e não ser gravável por outros (<code>755</code> ou <code>700</code>). Um script que roda como root e pode ser alterado por um usuário comum é uma escalada de privilégio.</li>\n<li><strong>SUID em script</strong>: o bit SUID (<code>chmod u+s</code>) faria o programa rodar com os direitos do dono. Em programas binários funciona, mas o <strong>Linux ignora o SUID em scripts interpretados</strong>, por segurança (a janela entre o kernel abrir o arquivo e o interpretador relê-lo permitia ataques). O teste abaixo mostra isso.</li>\n</ul>\n<pre><code class=\"language-console\">$ ls -l /usr/local/bin/quem | cut -c1-10\n-rwsr-xr-x\n$ quem\nUID efetivo: 0\n$ su tux -c quem\nUID efetivo: 1000</code></pre>\n<p>O script pertence ao root e tem o <code>s</code> no lugar do <code>x</code> do dono. Mesmo assim, ao rodar como <code>tux</code>, o UID efetivo continua sendo o dele: o SUID foi ignorado. Para dar privilégio específico a um usuário comum, use o <code>sudo</code> com uma regra limitada ao script.</p>"
    },
    {
      "id": "email",
      "title": "Avisar o administrador por e-mail",
      "body": "<p>Um uso clássico é avisar o root quando algo falha. O comando <code>mail</code> (do pacote <code>mailutils</code>, <code>bsd-mailx</code> ou equivalente) envia a mensagem para o usuário <code>root</code>, que em um servidor costuma ser redirecionado para o administrador. Como o contêiner de testes não tem um servidor de e-mail, o exemplo abaixo é apenas ilustrativo e <strong>não foi executado</strong>:</p>\n<pre><code class=\"language-bash\">#!/bin/bash\n# backup noturno (exemplo)\nif ! tar -czf /backup/home.tar.gz /home 2&gt;/tmp/erro.txt; then\n    mail -s \"Backup falhou em $(hostname)\" root &lt; /tmp/erro.txt\n    exit 1\nfi</code></pre>\n<p>Observe os elementos cobrados: a condição pelo código de retorno do <code>tar</code> (negado com <code>!</code>), o assunto com <code>-s</code>, o corpo vindo por redirecionamento de entrada e o <code>exit 1</code> sinalizando a falha para quem chamou o script (o cron, por exemplo).</p>"
    }
  ],
  "examFocus": [
    "Shebang <code>#!/bin/bash</code>; script executável (<code>chmod +x</code>) ou chamado como <code>bash script</code>; SUID é ignorado em scripts.",
    "Código de retorno 0 = sucesso; <code>$?</code>; <code>&amp;&amp;</code> (só se deu certo), <code>||</code> (só se falhou), <code>;</code>, <code>!</code>.",
    "<code>test</code> e <code>[ ]</code>: <code>-f</code>, <code>-d</code>, <code>-e</code>, <code>-r</code>, <code>-w</code>, <code>-x</code>, <code>-s</code>, <code>-z</code>, <code>-n</code>, <code>=</code> e <code>!=</code> (texto), <code>-eq -ne -lt -le -gt -ge</code> (números).",
    "<code>if ... then ... elif ... else ... fi</code>; <code>for x in lista; do ...; done</code>; <code>while</code> e <code>until</code>; <code>seq</code> e suas formas.",
    "<code>read</code> com <code>IFS</code> e <code>while read</code>; <code>$(comando)</code> e <code>$(( ))</code>.",
    "<code>exec</code> substitui o shell; <code>$0 $1 $# $@ $?</code>; avisar o root com <code>mail</code>."
  ],
  "commonMistakes": [
    "Faltar espaço dentro dos colchetes: <code>[$a = b]</code> não é um teste.",
    "Comparar números com <code>=</code> ou textos com <code>-eq</code>.",
    "Esquecer as aspas na variável e quebrar o teste quando ela estiver vazia.",
    "Rodar <code>./script</code> sem permissão de execução (ou fora do <code>PATH</code> sem o <code>./</code>).",
    "Usar <code>a &amp;&amp; b || c</code> como se fosse um if/else completo.",
    "Confiar que o SUID funciona em script.",
    "Esperar que uma variável criada em <code>cmd | while read</code> exista depois do laço."
  ],
  "tools": [
    "for",
    "while",
    "test",
    "if",
    "read",
    "seq",
    "exec",
    "||",
    "&&"
  ],
  "refs": [
    {
      "type": "lpi",
      "title": "Objetivos do exame LPIC-1 101-500 e 102-500",
      "url": "https://www.lpi.org/our-certifications/exam-101-102-objectives/",
      "note": "Texto oficial dos objetivos."
    },
    {
      "type": "doc",
      "title": "GNU Bash Reference Manual, Shell Commands e Conditional Constructs",
      "url": "https://www.gnu.org/software/bash/manual/html_node/Shell-Commands.html",
      "note": "Estruturas for, while, if, case."
    },
    {
      "type": "man",
      "title": "test(1)",
      "url": "https://manpages.debian.org/bookworm/coreutils/test.1.en.html",
      "note": "Todos os operadores de arquivo, texto e número."
    },
    {
      "type": "man",
      "title": "seq(1)",
      "url": "https://manpages.debian.org/bookworm/coreutils/seq.1.en.html",
      "note": "Formas e a opção -s."
    }
  ]
};

window.LESSON_CONTENT['lpi-106-1-x11'] = {
  "id": "lpi-106-1-x11",
  "title": "Instalar e configurar o X11",
  "tagline": "Cliente e servidor X, <em>xorg.conf.d</em>, <em>DISPLAY</em>, <em>xhost</em>, <em>xauth</em>, display managers, window managers e a noção de Wayland.",
  "tags": [
    "x11",
    "xorg",
    "display",
    "xhost"
  ],
  "intro": "O <strong>X Window System</strong> (X11) é o sistema gráfico clássico do Linux, e sua arquitetura tem uma peculiaridade cobrada no exame: o <strong>servidor X</strong> é o programa que controla a tela, o teclado e o mouse do usuário, e os aplicativos gráficos são <strong>clientes</strong> que se conectam a ele, até pela rede. Esta lição cobre a arquitetura, os arquivos de configuração, a variável <code>DISPLAY</code>, o controle de acesso com <code>xhost</code> e <code>xauth</code> e os componentes do desktop. Os blocos marcados foram executados em um contêiner <code>debian:12</code> com os pacotes <code>xauth</code> e <code>x11-xserver-utils</code>; o que exige uma tela de verdade está marcado como <strong>exemplo</strong>.",
  "sections": [
    {
      "id": "arquitetura",
      "title": "Arquitetura: servidor e clientes",
      "body": "<p>No X11, o papel de \"servidor\" e \"cliente\" é o inverso do que muitos esperam:</p>\n<ul>\n<li><strong>Servidor X</strong> (X.Org Server, o programa <code>Xorg</code>): roda na máquina que tem a tela, o teclado e o mouse. Desenha na tela e entrega os eventos de entrada.</li>\n<li><strong>Cliente X</strong>: qualquer aplicativo gráfico (<code>xterm</code>, <code>firefox</code>, <code>gimp</code>). Conecta-se ao servidor e pede para desenhar. O cliente pode rodar em <strong>outra máquina</strong>.</li>\n<li><strong>Protocolo X11</strong>: a conversa entre os dois, por soquete Unix local ou por TCP (porta 6000 + número do display).</li>\n</ul>\n<p>Os componentes que formam um desktop completo ficam em camadas:</p>\n<table><thead><tr><th>Componente</th><th>Função</th><th>Exemplos</th></tr></thead><tbody>\n<tr><td>Servidor X</td><td>Acesso à tela e aos dispositivos de entrada.</td><td>Xorg, Xvfb (virtual)</td></tr>\n<tr><td>Display manager</td><td>Tela gráfica de login; inicia a sessão do usuário.</td><td>GDM, SDDM, LightDM, XDM</td></tr>\n<tr><td>Window manager</td><td>Bordas, títulos, mover, redimensionar e empilhar janelas.</td><td>Openbox, i3, Metacity, KWin</td></tr>\n<tr><td>Ambiente de desktop</td><td>Pacote integrado: window manager, painel, aplicativos, configurações.</td><td>GNOME, KDE Plasma, Xfce</td></tr>\n</tbody></table>\n<p>O X.Org Server é a implementação livre do X11, mantida pelo projeto X.Org. O servidor também aceita processos de um <em>compositor</em>, que cuida de transparências e sombras.</p>\n<div class=\"callout tip\"><strong>DICA</strong>Pense em um quiosque: o servidor X é o balcão com a tela do usuário. O aplicativo, esteja na mesma máquina ou em um servidor distante, é o cliente que pede ao balcão para desenhar.</div>"
    },
    {
      "id": "display",
      "title": "A variável DISPLAY",
      "body": "<p>A variável <code>DISPLAY</code> diz ao cliente <strong>onde</strong> está o servidor X. O formato é <code>host:display.tela</code>:</p>\n<table><thead><tr><th>Valor</th><th>Significado</th></tr></thead><tbody>\n<tr><td><code>:0</code></td><td>Display 0 da máquina local (soquete Unix). Forma mais comum.</td></tr>\n<tr><td><code>:0.1</code></td><td>Display 0, tela (screen) 1.</td></tr>\n<tr><td><code>servidor:0</code></td><td>Display 0 da máquina <code>servidor</code>, por TCP (porta 6000).</td></tr>\n<tr><td><code>192.168.1.5:1</code></td><td>Display 1 em outro IP (porta 6001).</td></tr>\n</tbody></table>\n<p>Sem um servidor X acessível, os aplicativos gráficos falham. O contêiner de teste é um exemplo real:</p>\n<pre><code class=\"language-console\">$ echo \"DISPLAY=[$DISPLAY]\"\nDISPLAY=[]\n$ xhost\nxhost:  unable to open display \"\"\n$ export DISPLAY=:0\n$ xhost\nxhost:  unable to open display \":0\"\n$ xset q 2&gt;&amp;1 | head -3\nxset:  unable to open display \":0\"</code></pre>\n<p>Sem <code>DISPLAY</code> o cliente nem sabe aonde ir; com ele, a falha passa a ser \"não consegui conectar\", pois não há nenhum servidor rodando no contêiner. Em uma sessão gráfica normal, o display manager já exporta o <code>DISPLAY</code> para você.</p>"
    },
    {
      "id": "config",
      "title": "Configuração do servidor: xorg.conf e xorg.conf.d",
      "body": "<p>Os servidores X modernos <strong>detectam o hardware sozinhos</strong> (por <code>udev</code> e <code>libinput</code>) e normalmente não precisam de nenhum arquivo. Quando é preciso forçar algo, a configuração segue um formato de seções e fica em:</p>\n<table><thead><tr><th>Caminho</th><th>Uso</th></tr></thead><tbody>\n<tr><td><code>/etc/X11/xorg.conf</code></td><td>Arquivo único tradicional, lido primeiro. Em geral não existe nas distribuições atuais.</td></tr>\n<tr><td><code>/etc/X11/xorg.conf.d/*.conf</code></td><td>Fragmentos do administrador, lidos em ordem alfabética (por isso o prefixo numérico, como <code>20-</code>, <code>90-</code>).</td></tr>\n<tr><td><code>/usr/share/X11/xorg.conf.d/</code></td><td>Fragmentos da distribuição e dos pacotes. Os do administrador (<code>/etc</code>) têm prioridade.</td></tr>\n</tbody></table>\n<p>O arquivo é dividido em <code>Section \"Tipo\" ... EndSection</code>. As seções principais:</p>\n<table><thead><tr><th>Seção</th><th>Define</th></tr></thead><tbody>\n<tr><td><code>Files</code></td><td>Caminhos de fontes e módulos.</td></tr>\n<tr><td><code>ServerFlags</code></td><td>Opções globais do servidor.</td></tr>\n<tr><td><code>InputDevice</code> / <code>InputClass</code></td><td>Teclado, mouse e touchpad.</td></tr>\n<tr><td><code>Device</code></td><td>A placa de vídeo e seu driver.</td></tr>\n<tr><td><code>Monitor</code></td><td>O monitor e suas frequências.</td></tr>\n<tr><td><code>Screen</code></td><td>Liga um <code>Device</code> a um <code>Monitor</code>, com profundidade de cor e resolução.</td></tr>\n<tr><td><code>ServerLayout</code></td><td>Reúne telas e dispositivos de entrada.</td></tr>\n</tbody></table>\n<p>O caso de uso mais cobrado é <strong>sobrescrever o layout do teclado</strong> para todo o servidor. Cria-se um fragmento em <code>/etc/X11/xorg.conf.d/</code> usando a seção <code>InputClass</code>. O exemplo abaixo foi criado no contêiner (como arquivo, pois a leitura exige o <code>Xorg</code> instalado e uma tela):</p>\n<pre><code class=\"language-console\">$ ls /etc/X11/xorg.conf.d\n90-teclado.conf\n$ cat /etc/X11/xorg.conf.d/90-teclado.conf\nSection \"InputClass\"\n    Identifier \"teclado-br\"\n    MatchIsKeyboard \"on\"\n    Option \"XkbLayout\" \"br\"\n    Option \"XkbVariant\" \"abnt2\"\nEndSection</code></pre>\n<p>O <code>MatchIsKeyboard</code> aplica a seção a todos os teclados, e as opções <code>XkbLayout</code> e <code>XkbVariant</code> escolhem o mapa (<code>br</code>, variante <code>abnt2</code>). O mesmo se faz com <code>localectl set-x11-keymap br pc105 abnt2</code> em sistemas com systemd, que gera esse arquivo (<code>00-keyboard.conf</code>). A mudança só vale <strong>depois de reiniciar o servidor X</strong>. Para uma troca temporária dentro da sessão, o comando <code>setxkbmap br</code> aplica o mapa na hora (exige um servidor ativo).</p>\n<p>Para gerar um <code>xorg.conf</code> completo e diagnosticar problemas, o servidor oferece <code>Xorg -configure</code>, e o log fica em <code>/var/log/Xorg.0.log</code> (ou no journal, em sessões sem root). Para rodar dentro de uma sessão, o <code>X</code> é o atalho para o servidor (um link para <code>Xorg</code>).</p>"
    },
    {
      "id": "acesso",
      "title": "Controlar o acesso: xhost e xauth",
      "body": "<p>Um servidor X aberto a qualquer um permitiria espionar teclas e a tela. Há dois mecanismos de controle:</p>\n<ul>\n<li><strong><code>xhost</code></strong>: lista de <strong>máquinas</strong> autorizadas. Simples e fraco (todo usuário da máquina autorizada passa).</li>\n<li><strong><code>xauth</code></strong> (MIT-MAGIC-COOKIE-1): um segredo (<em>cookie</em>) guardado em <code>~/.Xauthority</code> ou em um arquivo de sessão. Só quem tem o cookie conecta. É o mecanismo padrão.</li>\n</ul>\n<p>O <code>xhost</code> libera ou bloqueia hosts: <code>xhost +host</code> autoriza, <code>xhost -host</code> remove, <code>xhost +</code> desliga o controle para <strong>todos</strong> (perigoso) e <code>xhost -</code> o religa. Sem argumentos, mostra o estado. O <code>xhost</code> precisa falar com um servidor X, e o resultado abaixo (a falha do contêiner sem tela) é real:</p>\n<pre><code class=\"language-console\">$ xhost +192.168.1.10\nxhost:  unable to open display \"\"</code></pre>\n<p>Exemplo (em uma sessão gráfica, não executável no contêiner):</p>\n<pre><code class=\"language-text\">$ xhost +192.168.1.10\n192.168.1.10 being added to access control list\n$ xhost\naccess control enabled, only authorized clients can connect\nINET:192.168.1.10\n$ xhost -192.168.1.10\n192.168.1.10 being removed from access control list</code></pre>\n<p>Já o <code>xauth</code> funciona sem tela, porque só edita o arquivo de cookies. O contêiner mostra o ciclo completo (os avisos <code>file ... does not exist</code> são normais na primeira gravação): criar, listar, extrair e mesclar em outra conta.</p>\n<pre><code class=\"language-console\">$ xauth -f ~/.Xauthority add :0 . $(head -c 16 /dev/urandom | xxd -p)\nxauth:  file /home/tux/.Xauthority does not exist\n$ xauth list\nd2a3ccdeae32/unix:0  MIT-MAGIC-COOKIE-1  5775f6a4b97fb626aa051b48ab4eac8a\n$ xauth -f ~/.Xauthority list | wc -l\n1\n$ xauth extract /tmp/cookie.xa :0\n$ xauth -f /tmp/cookie.xa list | awk '{print $1, $2}'\nd2a3ccdeae32/unix:0 MIT-MAGIC-COOKIE-1\n$ XAUTHORITY=/tmp/outro xauth merge /tmp/cookie.xa; XAUTHORITY=/tmp/outro xauth list | awk '{print $1, $2}'\nxauth:  file /tmp/outro does not exist\nd2a3ccdeae32/unix:0 MIT-MAGIC-COOKIE-1\n$ xauth remove :0; xauth list; echo \"(lista vazia depois do remove)\"\n(lista vazia depois do remove)</code></pre>\n<p>Cada linha tem o <strong>display</strong>, o <strong>protocolo</strong> (<code>MIT-MAGIC-COOKIE-1</code>) e o <strong>cookie</strong> em hexadecimal. O <code>extract</code> e o <code>merge</code> servem para passar a autorização a outro usuário (por exemplo, ao rodar um aplicativo gráfico como outra conta com <code>su</code>/<code>sudo</code>).</p>"
    },
    {
      "id": "remoto",
      "title": "Exibir aplicativos em um servidor X remoto",
      "body": "<p>Como o cliente sabe onde está o servidor pelo <code>DISPLAY</code>, dá para rodar um programa em uma máquina e ver a janela em outra. Há dois caminhos (exemplos, pois exigem duas máquinas e uma tela):</p>\n<pre><code class=\"language-text\"># 1) Direto, só em rede confiável: o servidor X do notebook libera o host remoto\nnotebook$ xhost +servidor.exemplo.com\nservidor$ DISPLAY=notebook.exemplo.com:0 xclock &amp;\n\n# 2) Recomendado: túnel SSH com encaminhamento do X11\nnotebook$ ssh -X usuario@servidor.exemplo.com\nservidor$ echo $DISPLAY\nlocalhost:10.0\nservidor$ xclock &amp;</code></pre>\n<p>No <code>ssh -X</code> (ou <code>-Y</code>, mais permissivo), o SSH cria um display local na ponta remota (<code>localhost:10.0</code>), grava o cookie para você e leva o tráfego <strong>cifrado</strong>. O servidor precisa ter <code>X11Forwarding yes</code> no <code>sshd_config</code>. A porta 6000 TCP direta não tem criptografia e, por isso, costuma vir desligada (o Xorg moderno usa <code>-nolisten tcp</code>).</p>"
    },
    {
      "id": "sessao",
      "title": "Sessão, erros e o Wayland",
      "body": "<p>Quem inicia a sessão gráfica é o <strong>display manager</strong> ou, no console, o comando <code>startx</code> (que executa o <code>~/.xinitrc</code>). Os erros dos aplicativos da sessão são gravados em <strong><code>~/.xsession-errors</code></strong>, o primeiro lugar para olhar quando \"o desktop não sobe\" ou um programa fecha sozinho. Em sistemas recentes, essa saída pode ir para o journal.</p>\n<p><strong>Wayland</strong> é o protocolo que está substituindo o X11. Os pontos que o exame espera que você conheça:</p>\n<ul>\n<li>O <strong>compositor</strong> (Mutter no GNOME, KWin no KDE, Sway) faz o papel de servidor de tela e de window manager ao mesmo tempo, o que simplifica a pilha.</li>\n<li>É mais seguro: um aplicativo não vê nem captura as janelas dos outros, ao contrário do X11, em que todo cliente conectado enxerga tudo.</li>\n<li>O <strong>XWayland</strong> executa aplicativos X11 antigos dentro de uma sessão Wayland.</li>\n<li>O <code>xhost</code>, o <code>xauth</code> e o encaminhamento remoto do X11 não valem do mesmo jeito: a rede é feita por outras ferramentas (por exemplo, o PipeWire e o RDP).</li>\n</ul>\n<table><thead><tr><th></th><th>X11</th><th>Wayland</th></tr></thead><tbody>\n<tr><td>Arquitetura</td><td>Servidor X + window manager separados</td><td>Compositor único</td></tr>\n<tr><td>Janelas remotas</td><td>Nativo (<code>DISPLAY</code>, <code>ssh -X</code>)</td><td>Não nativo</td></tr>\n<tr><td>Isolamento entre aplicativos</td><td>Fraco</td><td>Forte</td></tr>\n<tr><td>Configuração</td><td><code>xorg.conf.d</code></td><td>Do compositor</td></tr>\n</tbody></table>"
    }
  ],
  "examFocus": [
    "Servidor X (tela, teclado, mouse) e clientes (aplicativos); o cliente pode estar em outra máquina.",
    "Arquivos: <code>/etc/X11/xorg.conf</code> e <code>/etc/X11/xorg.conf.d/*.conf</code>; seções <code>InputClass</code>, <code>Device</code>, <code>Monitor</code>, <code>Screen</code>, <code>ServerLayout</code>.",
    "Layout de teclado no X: <code>Option \"XkbLayout\"</code> em um <code>InputClass</code>; <code>setxkbmap</code> é temporário.",
    "<code>DISPLAY=host:display.tela</code>; porta TCP 6000 + display.",
    "<code>xhost +/-host</code> controla por máquina; <code>xauth</code> gerencia cookies em <code>~/.Xauthority</code>.",
    "<code>ssh -X</code> (cifrado) é o modo seguro de exibir um aplicativo remoto.",
    "<code>~/.xsession-errors</code> guarda erros da sessão.",
    "Display managers: GDM, SDDM, LightDM, XDM; window managers e ambientes de desktop.",
    "Wayland: compositor único, mais isolamento, XWayland para aplicativos X11."
  ],
  "commonMistakes": [
    "Inverter servidor e cliente: o servidor X fica na máquina da <strong>tela</strong>.",
    "Usar <code>xhost +</code> como solução rápida, deixando o servidor aberto a todos.",
    "Esquecer que a mudança em <code>xorg.conf.d</code> só vale depois de reiniciar o servidor X.",
    "Editar <code>/usr/share/X11/xorg.conf.d</code> (do pacote) em vez de <code>/etc/X11/xorg.conf.d</code>.",
    "Esperar que <code>xhost</code> e <code>xauth</code> funcionem como no X11 em uma sessão Wayland pura.",
    "Esquecer <code>X11Forwarding yes</code> ao usar <code>ssh -X</code>."
  ],
  "tools": [
    "/etc/X11/xorg.conf",
    "/etc/X11/xorg.conf.d/",
    "~/.xsession-errors",
    "xhost",
    "xauth",
    "DISPLAY",
    "X"
  ],
  "refs": [
    {
      "type": "lpi",
      "title": "Objetivos do exame LPIC-1 101-500 e 102-500",
      "url": "https://www.lpi.org/our-certifications/exam-101-102-objectives/",
      "note": "Texto oficial dos objetivos."
    },
    {
      "type": "man",
      "title": "xorg.conf(5)",
      "url": "https://manpages.debian.org/bookworm/xorg-docs-core/xorg.conf.5.en.html",
      "note": "Formato e seções do arquivo de configuração."
    },
    {
      "type": "man",
      "title": "xauth(1)",
      "url": "https://manpages.debian.org/bookworm/xauth/xauth.1.en.html",
      "note": "Cookies de autorização."
    },
    {
      "type": "man",
      "title": "xhost(1)",
      "url": "https://manpages.debian.org/bookworm/x11-xserver-utils/xhost.1.en.html",
      "note": "Controle de acesso por máquina."
    },
    {
      "type": "doc",
      "title": "Wayland",
      "url": "https://wayland.freedesktop.org/",
      "note": "Documentação do protocolo."
    }
  ]
};

window.LESSON_CONTENT['lpi-106-2-desktops'] = {
  "id": "lpi-106-2-desktops",
  "title": "Desktops gráficos",
  "tagline": "GNOME, KDE e Xfce, mais os protocolos de desktop remoto XDMCP, VNC, Spice e RDP.",
  "tags": [
    "desktop",
    "gnome",
    "kde",
    "vnc",
    "rdp"
  ],
  "intro": "Esta lição é de <strong>conhecimento</strong>: o exame pede que você reconheça os principais ambientes de desktop e os protocolos de acesso gráfico remoto, com suas portas e diferenças. Nada aqui depende de um comando específico, mas verificamos em um contêiner <code>debian:12</code> o que dá para checar (pacotes, portas e metadados). O que exigiria uma tela está marcado como <strong>exemplo</strong>.",
  "sections": [
    {
      "id": "desktops",
      "title": "Os principais ambientes de desktop",
      "body": "<p>Um <strong>ambiente de desktop</strong> junta window manager, painel, gerenciador de arquivos, configurações e aplicativos em um conjunto coerente. O X11 (ou o Wayland) é só a base, e o ambiente é o que o usuário vê. Os três que o exame cita:</p>\n<table><thead><tr><th>Ambiente</th><th>Toolkit</th><th>Perfil</th><th>Componentes marcantes</th></tr></thead><tbody>\n<tr><td><strong>GNOME</strong></td><td>GTK</td><td>Moderno, minimalista, voltado a um fluxo simples.</td><td>Mutter (compositor), GDM (login), Nautilus (arquivos), GNOME Shell.</td></tr>\n<tr><td><strong>KDE Plasma</strong></td><td>Qt</td><td>Muito configurável, visual completo.</td><td>KWin (compositor), SDDM (login), Dolphin (arquivos), Plasma.</td></tr>\n<tr><td><strong>Xfce</strong></td><td>GTK</td><td>Leve, para hardware modesto, tradicional.</td><td>Xfwm4 (window manager), Thunar (arquivos), LightDM ou outro login.</td></tr>\n</tbody></table>\n<p>Há outros, como o MATE, o Cinnamon e o LXQt, e os <strong>window managers</strong> avulsos (Openbox, i3), que dispensam um ambiente completo. A escolha do <em>toolkit</em> (GTK ou Qt) afeta a aparência, mas qualquer aplicativo roda em qualquer ambiente, desde que as bibliotecas estejam instaladas.</p>\n<p>No Debian, cada ambiente vem em uma <strong>tarefa</strong> do <code>tasksel</code> e em metapacotes; o contêiner mostra os pacotes disponíveis (o nome dos metapacotes é real, e a instalação não foi feita por ser grande):</p>\n<pre><code class=\"language-console\">$ apt-cache policy task-gnome-desktop task-kde-desktop task-xfce-desktop 2&gt;/dev/null | grep -E '^task|Candidate'\ntask-gnome-desktop:\n  Candidate: 3.73\ntask-kde-desktop:\n  Candidate: 3.73\ntask-xfce-desktop:\n  Candidate: 3.73\n$ apt-cache show task-xfce-desktop 2&gt;/dev/null | grep -m1 '^Description'\nDescription: Xfce</code></pre>\n<p>A sessão é escolhida no display manager (um seletor na tela de login) ou, no console, pelo <code>~/.xinitrc</code> usado pelo <code>startx</code>, por exemplo <code>exec startxfce4</code>. No Debian e derivados, <code>update-alternatives --config x-session-manager</code> define o padrão.</p>"
    },
    {
      "id": "remoto",
      "title": "Protocolos de acesso gráfico remoto",
      "body": "<p>Quando o usuário não está diante da máquina, ele precisa ver a tela dela. Os protocolos cobrados:</p>\n<table><thead><tr><th>Protocolo</th><th>Porta padrão</th><th>O que é</th><th>Pontos de prova</th></tr></thead><tbody>\n<tr><td><strong>XDMCP</strong></td><td>UDP 177</td><td>X Display Manager Control Protocol: o servidor X pede a um display manager remoto uma tela de login.</td><td>Sem criptografia; legado; compartilha a sessão do <em>X</em>, não a tela existente. O display manager precisa permitir o acesso remoto.</td></tr>\n<tr><td><strong>VNC</strong></td><td>TCP 5900 + display (5901, 5902...)</td><td>Virtual Network Computing: transmite a tela como imagem (protocolo RFB) e devolve teclas e mouse.</td><td>Independe do sistema; senha fraca, sem cifra por padrão (use túnel SSH). Servidores: TigerVNC, x11vnc.</td></tr>\n<tr><td><strong>Spice</strong></td><td>definida pelo hipervisor (comum 5900 e seguintes)</td><td>Protocolo de máquinas virtuais (KVM/QEMU): vídeo, áudio, USB e área de transferência.</td><td>Feito para virtualização; clientes <code>virt-viewer</code> e <code>remote-viewer</code>.</td></tr>\n<tr><td><strong>RDP</strong></td><td>TCP 3389 (e UDP)</td><td>Remote Desktop Protocol, da Microsoft.</td><td>Padrão no Windows; no Linux, <code>xrdp</code> e o RDP do GNOME. Clientes: <code>xfreerdp</code>, Remmina.</td></tr>\n</tbody></table>\n<p>Uma diferença conceitual: o X11 remoto tradicional (<code>DISPLAY</code>, <code>ssh -X</code>) leva só <strong>uma janela</strong> do aplicativo; o VNC e o RDP levam a <strong>área de trabalho inteira</strong>.</p>\n<p>Os pacotes existem no Debian e dá para conferir os nomes no contêiner (a execução depende de uma tela, então são só consultas de pacote):</p>\n<pre><code class=\"language-console\">$ for p in tigervnc-standalone-server x11vnc xrdp freerdp2-x11 virt-viewer; do printf '%-30s' $p; apt-cache show $p 2&gt;/dev/null | grep -m1 '^Description' | cut -c14-; done\ntigervnc-standalone-server    Standalone virtual network computing server\nx11vnc                        VNC server to allow remote access to an existing X session\nxrdp                          Remote Desktop Protocol (RDP) server\nfreerdp2-x11                  RDP client for Windows Terminal Services (X11 client)\nvirt-viewer                   Displaying the graphical console of a virtual machine</code></pre>\n<p>Exemplo de uso, que depende de uma máquina com tela e portanto <strong>não foi executado</strong>:</p>\n<pre><code class=\"language-text\"># servidor: abre um desktop virtual no display :1 (porta 5901)\nservidor$ vncserver :1\n\n# túnel SSH para proteger o VNC, e depois o cliente conecta em localhost\ncliente$ ssh -L 5901:localhost:5901 usuario@servidor.exemplo.com\ncliente$ vncviewer localhost:1\n\n# RDP para um servidor Windows ou xrdp\ncliente$ xfreerdp /v:servidor.exemplo.com /u:usuario</code></pre>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>VNC, XDMCP e o RDP simples não são seguros pela rede aberta. Em produção, coloque-os atrás de um túnel SSH ou de uma VPN, e libere as portas só para quem precisa.</div>"
    }
  ],
  "examFocus": [
    "Ambientes: GNOME (GTK), KDE Plasma (Qt), Xfce (GTK, leve); X11 e Wayland são a base.",
    "XDMCP: UDP 177, login remoto no display manager; VNC: TCP 5900 + display; RDP: TCP 3389; Spice: protocolo de virtualização.",
    "X11 remoto leva uma janela; VNC e RDP levam a área de trabalho inteira.",
    "Segurança: use túnel SSH ou VPN para VNC e XDMCP."
  ],
  "commonMistakes": [
    "Confundir ambiente de desktop (GNOME) com display manager (GDM) e com window manager (Mutter).",
    "Achar que o VNC é cifrado por padrão.",
    "Trocar as portas: VNC 5900, RDP 3389, XDMCP 177 (UDP).",
    "Associar o Spice a servidores comuns: ele é voltado a máquinas virtuais."
  ],
  "tools": [
    "KDE",
    "Gnome",
    "Xfce",
    "X11",
    "XDMCP",
    "VNC",
    "Spice",
    "RDP"
  ],
  "refs": [
    {
      "type": "lpi",
      "title": "Objetivos do exame LPIC-1 101-500 e 102-500",
      "url": "https://www.lpi.org/our-certifications/exam-101-102-objectives/",
      "note": "Texto oficial dos objetivos."
    },
    {
      "type": "doc",
      "title": "Debian Wiki, Desktop Environment",
      "url": "https://wiki.debian.org/DesktopEnvironment",
      "note": "Ambientes disponíveis e como instalá-los."
    },
    {
      "type": "doc",
      "title": "Protocolo RFB (VNC)",
      "url": "https://www.rfc-editor.org/rfc/rfc6143",
      "note": "Especificação."
    },
    {
      "type": "doc",
      "title": "SPICE",
      "url": "https://www.spice-space.org/",
      "note": "Projeto e clientes."
    }
  ]
};

window.LESSON_CONTENT['lpi-106-3-acessibilidade'] = {
  "id": "lpi-106-3-acessibilidade",
  "title": "Acessibilidade",
  "tagline": "Temas de alto contraste, leitor de tela, lupa, teclado virtual, teclas de aderência e demais recursos de tecnologia assistiva.",
  "tags": [
    "acessibilidade",
    "a11y",
    "orca",
    "gnome"
  ],
  "intro": "A <strong>acessibilidade</strong> reúne recursos que tornam o computador utilizável por pessoas com baixa visão, cegueira, limitações motoras ou auditivas. O exame pede que você conheça as categorias e o nome de cada recurso. Quase tudo é configurado em uma tela gráfica, portanto esta lição é <strong>conceitual</strong>, e o que foi possível verificar em um contêiner <code>debian:12</code> (pacotes, ferramentas e a configuração do X11 para teclas) está indicado. O que depende de uma tela está marcado como <strong>exemplo</strong>.",
  "sections": [
    {
      "id": "visual",
      "title": "Ajustes visuais e temas",
      "body": "<p>Para quem tem baixa visão ou sensibilidade à luz, o desktop oferece:</p>\n<ul>\n<li><strong>Temas de alto contraste</strong> (<em>High Contrast</em>): cores com contraste máximo entre texto e fundo, geralmente preto e branco ou amarelo sobre preto, com bordas marcadas.</li>\n<li><strong>Tema de texto grande</strong> (<em>Large Print Desktop Theme</em>): fontes, ícones e cursores ampliados em todo o sistema.</li>\n<li><strong>Escala de fonte e do cursor</strong>: ajustar o tamanho do texto sem trocar de tema.</li>\n<li><strong>Modo escuro</strong> e filtros de cor, que ajudam em sensibilidade à luz e em daltonismo.</li>\n</ul>\n<p>No GNOME, ficam em <em>Configurações, Acessibilidade</em>; no KDE, em <em>Configurações do sistema, Acessibilidade</em>. No GNOME também se escolhe o tema de alto contraste pelo <code>gsettings</code> (exemplo, exige uma sessão):</p>\n<pre><code class=\"language-text\">$ gsettings set org.gnome.desktop.interface gtk-theme 'HighContrast'\n$ gsettings set org.gnome.desktop.interface text-scaling-factor 1.5</code></pre>"
    },
    {
      "id": "assistivos",
      "title": "Tecnologias assistivas",
      "body": "<table><thead><tr><th>Recurso</th><th>Para quem</th><th>O que faz</th><th>Exemplo no Linux</th></tr></thead><tbody>\n<tr><td><strong>Leitor de tela</strong> (<em>Screen Reader</em>)</td><td>Cegueira, baixa visão</td><td>Lê em voz sintetizada o que está na tela e o que é digitado.</td><td>Orca (GNOME), Speakup (console), Brltty</td></tr>\n<tr><td><strong>Display Braille</strong> (<em>Braille Display</em>)</td><td>Cegueira</td><td>Dispositivo com pinos que formam o texto em Braille, linha a linha.</td><td>Brltty</td></tr>\n<tr><td><strong>Lupa</strong> (<em>Screen Magnifier</em>)</td><td>Baixa visão</td><td>Amplia a região da tela, com seguimento do cursor.</td><td>Lupa do GNOME, KMag, ampliação do KWin</td></tr>\n<tr><td><strong>Teclado virtual</strong> (<em>On-Screen Keyboard</em>)</td><td>Limitação motora</td><td>Teclado desenhado na tela, usado com mouse, toque ou dispositivo alternativo.</td><td>Onboard, Caribou, KDE Virtual Keyboard</td></tr>\n<tr><td><strong>Reconhecimento de voz</strong> (<em>Voice recognition</em>)</td><td>Limitação motora, ditado</td><td>Converte fala em texto ou em comandos.</td><td>Ferramentas de ditado e de comando por voz (Vosk, Julius)</td></tr>\n<tr><td><strong>Gestos</strong> (<em>Gestures</em>)</td><td>Usuários de toque e touchpad</td><td>Movimentos dos dedos ou do mouse que executam ações (alternar janelas, ampliar).</td><td>libinput-gestures, gestos do desktop</td></tr>\n</tbody></table>\n<p>Alguns desses programas estão no repositório do Debian. O contêiner confirma a existência dos pacotes:</p>\n<pre><code class=\"language-console\">$ for p in orca brltty onboard kmag speakup-tools; do printf '%-15s' $p; apt-cache show $p 2&gt;/dev/null | grep -m1 '^Description' | cut -c14-; done\norca           Scriptable screen reader\nbrltty         Access software for a blind person using a braille display\nonboard        Simple On-screen Keyboard\nkmag           screen magnifier tool\nspeakup-tools  Tools to customize speakup module</code></pre>"
    },
    {
      "id": "teclado",
      "title": "Ajustes de teclado e mouse",
      "body": "<p>Pessoas com tremor ou que digitam com uma mão só precisam de ajustes na maneira como o teclado e o mouse respondem. São chamadas de <strong>AccessX</strong> as funções abaixo:</p>\n<table><thead><tr><th>Recurso</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><strong>Sticky keys</strong> (teclas de aderência)</td><td>Os modificadores (Shift, Ctrl, Alt) ficam \"presos\" até a próxima tecla, para combinar teclas sem segurá-las ao mesmo tempo.</td></tr>\n<tr><td><strong>Repeat keys</strong> (repetição)</td><td>Controla o atraso e a velocidade com que uma tecla segurada se repete (ou a desliga).</td></tr>\n<tr><td><strong>Slow keys</strong> (teclas lentas)</td><td>A tecla só vale depois de ficar pressionada por um tempo, o que ignora toques acidentais.</td></tr>\n<tr><td><strong>Bounce keys</strong> (teclas de repique)</td><td>Ignora pressionamentos repetidos da mesma tecla em um intervalo curto (tremor).</td></tr>\n<tr><td><strong>Toggle keys</strong> (teclas de alternância)</td><td>Emite um som quando Caps Lock, Num Lock ou Scroll Lock são ligados ou desligados.</td></tr>\n<tr><td><strong>Mouse keys</strong> (teclas do mouse)</td><td>Move o ponteiro e clica com o teclado numérico, sem usar o mouse.</td></tr>\n</tbody></table>\n<p>Em um desktop, o ajuste está em <em>Acessibilidade</em> (abas de digitação e de ponteiro). Em uma sessão X11, a repetição de teclas também se ajusta pelo <code>xset</code>: <code>xset r rate 300 40</code> define atraso de 300 ms e 40 repetições por segundo (<em>Repeat keys</em>), e <code>xset -r</code> desliga a repetição. O <code>xset</code> só responde com uma tela, então o exemplo abaixo mostra o que ocorre sem ela:</p>\n<pre><code class=\"language-console\">$ xset r rate 300 40\nxset:  unable to open display \"\"</code></pre>\n<div class=\"callout tip\"><strong>DICA</strong>No GNOME, segurar a tecla Shift por 8 segundos liga as <em>Slow keys</em> e apertar Shift cinco vezes seguidas liga as <em>Sticky keys</em>. A prova costuma perguntar qual recurso resolve cada situação, e não o atalho exato.</div>"
    },
    {
      "id": "escolher",
      "title": "Qual recurso resolve qual problema",
      "body": "<table><thead><tr><th>Situação</th><th>Recurso</th></tr></thead><tbody>\n<tr><td>Não consegue ver a tela</td><td>Leitor de tela e Display Braille</td></tr>\n<tr><td>Enxerga pouco; letras pequenas</td><td>Lupa, tema de texto grande, alto contraste</td></tr>\n<tr><td>Não consegue usar o mouse</td><td>Mouse keys, teclado virtual com varredura, voz</td></tr>\n<tr><td>Não consegue segurar duas teclas</td><td>Sticky keys</td></tr>\n<tr><td>Tremor, toques repetidos sem querer</td><td>Bounce keys e Slow keys</td></tr>\n<tr><td>Quer saber se o Caps Lock está ligado sem olhar</td><td>Toggle keys</td></tr>\n<tr><td>Não consegue digitar</td><td>Reconhecimento de voz, teclado virtual</td></tr>\n</tbody></table>"
    }
  ],
  "examFocus": [
    "Visual: tema de alto contraste, tema de texto grande, escala de fonte.",
    "Leitor de tela (Orca), Display Braille (Brltty), lupa, teclado virtual (Onboard), reconhecimento de voz, gestos.",
    "AccessX: Sticky, Repeat, Slow, Bounce, Toggle e Mouse keys, e a função de cada uma.",
    "Ajustes de repetição de teclas: <code>xset r rate</code>."
  ],
  "commonMistakes": [
    "Confundir Slow keys (exige tempo pressionada) com Bounce keys (ignora repiques).",
    "Confundir Sticky keys (modificadores presos) com Toggle keys (aviso sonoro de Caps Lock).",
    "Achar que o leitor de tela e o Display Braille são o mesmo recurso (o segundo é um dispositivo físico, e o primeiro fala)."
  ],
  "tools": [
    "High Contrast/Large Print Desktop Themes",
    "Screen Reader",
    "Braille Display",
    "Screen Magnifier",
    "On-Screen Keyboard",
    "Sticky/Repeat keys",
    "Slow/Bounce/Toggle keys",
    "Mouse keys",
    "Gestures",
    "Voice recognition"
  ],
  "refs": [
    {
      "type": "lpi",
      "title": "Objetivos do exame LPIC-1 101-500 e 102-500",
      "url": "https://www.lpi.org/our-certifications/exam-101-102-objectives/",
      "note": "Texto oficial dos objetivos."
    },
    {
      "type": "doc",
      "title": "Orca, leitor de tela",
      "url": "https://help.gnome.org/users/orca/stable/",
      "note": "Documentação do leitor de tela do GNOME."
    },
    {
      "type": "doc",
      "title": "Debian Accessibility",
      "url": "https://wiki.debian.org/accessibility",
      "note": "Ferramentas assistivas no Debian."
    },
    {
      "type": "doc",
      "title": "BRLTTY",
      "url": "https://brltty.app/",
      "note": "Suporte a displays Braille."
    }
  ]
};
