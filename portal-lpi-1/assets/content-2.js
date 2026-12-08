/* Conteúdo das lições, tópico 103 (8 lições)
   Schema de lição (detalhes no CONTRATO da missão): id, title, tagline, tags[], intro, sections[{id,title,body}],
   examFocus[], commonMistakes[], tools[], refs[{type,title,url,author,note}]. Etapa, tempo e peso vêm do catálogo
   (lessons.js) quando omitidos. Blocos de código: <pre><code class="language-bash|console|text|ini">...</code></pre>.
   Lição ainda sem texto: { id, title, construction:'Em preparação...', sections:[] }. */
window.LESSON_CONTENT = window.LESSON_CONTENT || {};

window.LESSON_CONTENT['lpi-103-1-linha-de-comando'] = {
  "id": "lpi-103-1-linha-de-comando",
  "title": "Trabalhar na linha de comando",
  "tagline": "Do prompt ao ambiente do <em>shell</em>: comandos, variáveis, histórico e o caminho que o bash percorre para achar um programa.",
  "tags": [
    "bash",
    "ambiente",
    "histórico"
  ],
  "intro": "A prova trata o <strong>bash</strong> como o ponto de partida de tudo. Nesta lição você aprende a escrever comandos e sequências, a ler e alterar o ambiente (variáveis, <code>PATH</code>), a usar o histórico e a descobrir <em>onde</em> um comando mora. Os blocos marcados como executados foram rodados em um contêiner <code>debian:12</code>.",
  "sections": [
    {
      "id": "comandos",
      "title": "Comandos simples e sequências na mesma linha",
      "body": "<p>Um comando tem o nome, as opções e os argumentos. O bash lê a linha, separa em palavras e executa. Para colocar vários comandos na mesma linha, use um destes operadores:</p>\n<table><thead><tr><th>Operador</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>;</code></td><td>Executa o próximo comando sempre, qualquer que seja o resultado do anterior.</td></tr>\n<tr><td><code>&amp;&amp;</code></td><td>Executa o próximo só se o anterior terminar com sucesso (status 0).</td></tr>\n<tr><td><code>||</code></td><td>Executa o próximo só se o anterior falhar (status diferente de 0).</td></tr>\n</tbody></table>\n<p>Comandos úteis para se orientar: <code>pwd</code> mostra o diretório atual, <code>uname</code> identifica o sistema e <code>echo</code> imprime texto.</p>\n<pre><code class=\"language-console\">$ true &amp;&amp; echo A\nA\n$ false || echo B\nB\n$ echo um; echo dois\num\ndois\n$ cd /usr/share; pwd\n/usr/share\n$ uname -s\nLinux\n$ uname -m\nx86_64\n$ uname -o\nGNU/Linux</code></pre>\n<div class=\"callout tip\"><strong>DICA</strong>O resultado de <code>uname -m</code> depende da máquina. Em um computador ARM ele mostra, por exemplo, <code>aarch64</code>.</div>"
    },
    {
      "id": "aspas",
      "title": "Quoting: aspas e escape",
      "body": "<p>O <em>quoting</em> controla o que o shell interpreta antes de entregar os argumentos ao comando. São três ferramentas:</p>\n<table><thead><tr><th>Forma</th><th>O que faz</th></tr></thead><tbody>\n<tr><td><code>\"aspas duplas\"</code></td><td>Agrupam palavras, mas ainda expandem <code>$variável</code>, <code>$(comando)</code> e a crase.</td></tr>\n<tr><td><code>'aspas simples'</code></td><td>Tudo é literal. Nenhuma expansão acontece.</td></tr>\n<tr><td><code>\\</code> (barra invertida)</td><td>Escapa o próximo caractere, tirando o significado especial dele.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ NOME=Tux\n$ echo \"Olá, $NOME\"\nOlá, Tux\n$ echo 'Olá, $NOME'\nOlá, $NOME\n$ echo \"Custa \\$5\"\nCusta $5\n$ echo $((2+3))\n5\n$ echo -n sem-quebra; echo\nsem-quebra</code></pre>\n<p>O <code>echo -n</code> suprime a quebra de linha final. As expansões <code>$(comando)</code> e a crase <code>`comando`</code> substituem o trecho pela saída do comando; a forma <code>$(...)</code> é a preferida porque se aninha melhor.</p>\n<div class=\"callout warn\"><strong>ARMADILHA</strong>Aspas simples dentro de aspas duplas são literais, e o contrário também. Para imprimir uma aspa do mesmo tipo, use o escape com barra invertida (dentro de aspas duplas) ou feche e reabra as aspas.</div>"
    },
    {
      "id": "ambiente",
      "title": "O ambiente do shell: variáveis, set, env, export e unset",
      "body": "<p>Uma <strong>variável de shell</strong> existe só no shell em que foi criada. Para que os processos filhos a recebam, ela precisa ser <strong>exportada</strong> e passa a ser uma variável de ambiente.</p>\n<table><thead><tr><th>Comando</th><th>Para quê</th></tr></thead><tbody>\n<tr><td><code>VAR=valor</code></td><td>Cria ou altera a variável (sem espaços ao redor do <code>=</code>). Referencia-se com <code>$VAR</code>.</td></tr>\n<tr><td><code>export VAR</code></td><td>Marca a variável para ser herdada pelos processos filhos.</td></tr>\n<tr><td><code>unset VAR</code></td><td>Remove a variável.</td></tr>\n<tr><td><code>env</code></td><td>Lista as variáveis de ambiente (as exportadas). Também roda um comando com um ambiente alterado.</td></tr>\n<tr><td><code>set</code></td><td>Lista todas as variáveis e funções do shell, exportadas ou não.</td></tr>\n</tbody></table>\n<p>O teste abaixo mostra a diferença: um novo <code>bash</code> filho só enxerga a variável depois do <code>export</code>.</p>\n<pre><code class=\"language-console\">$ MEUVAR=oi\n$ bash -c 'echo [$MEUVAR]'\n[]\n$ export MEUVAR\n$ bash -c 'echo [$MEUVAR]'\n[oi]\n$ unset MEUVAR\n$ bash -c 'echo [$MEUVAR]'\n[]\n$ export FOO=bar\n$ env | grep ^FOO\nFOO=bar\n$ set | grep ^FOO\nFOO=bar</code></pre>\n<p>Variáveis que você encontra com frequência: <code>PATH</code> (onde procurar programas), <code>HOME</code>, <code>SHELL</code> e <code>PS1</code> (o formato do prompt).</p>\n<div class=\"callout\"><strong>NOTA</strong>O <code>export</code> vale para o shell atual e seus filhos. Para tornar uma variável permanente em todas as sessões, ela vai nos arquivos de inicialização do shell, assunto da lição 105.1.</div>"
    },
    {
      "id": "onde-mora",
      "title": "Dentro e fora do PATH: type, which e man",
      "body": "<p>A variável <code>PATH</code> é uma lista de diretórios, separados por dois-pontos. Para um nome sem barra, o bash procura nessa ordem: alias, função, comando interno (<em>builtin</em>) e, por fim, os diretórios do <code>PATH</code>. Um comando com barra (<code>./script</code> ou <code>/usr/bin/ls</code>) é executado direto, sem consultar o <code>PATH</code>.</p>\n<pre><code class=\"language-console\">$ echo $PATH\n/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\n$ type cd\ncd is a shell builtin\n$ type ls\nls is /usr/bin/ls\n$ type -t cd\nbuiltin\n$ type -t ls\nfile\n$ type -a echo\necho is a shell builtin\necho is /usr/bin/echo\necho is /bin/echo\n$ which bash\n/usr/bin/bash\n$ alias ll='ls -l'\n$ type ll\nll is aliased to `ls -l'\n$ type -t ll\nalias</code></pre>\n<p>O <code>type</code> é um comando interno do bash e enxerga aliases, funções e builtins. O <code>which</code> é um programa externo e só procura executáveis no <code>PATH</code>. Por isso, para saber como um nome será interpretado, prefira o <code>type</code>.</p>\n<p>Para ler a documentação, use o <code>man</code>. Ele só funciona se o pacote <code>man-db</code> e as páginas estiverem instalados; em imagens mínimas de contêiner, não estão. O <code>whatis</code> mostra a descrição de uma linha, e o <code>help</code> documenta os builtins do bash.</p>\n<pre><code class=\"language-console\">$ whatis ls\nls (1)               - list directory contents\n$ help -d type\ntype - Display information about command type.</code></pre>\n<div class=\"callout tip\"><strong>DICA</strong>As páginas do manual são divididas em seções numeradas, como <code>ls(1)</code>. A seção 1 traz os comandos, a 5 os formatos de arquivo e a 8 os comandos de administração. Use <code>man 5 passwd</code> para escolher a seção.</div>"
    },
    {
      "id": "historico",
      "title": "O histórico de comandos: history e .bash_history",
      "body": "<p>O bash guarda os comandos digitados na memória e os grava, ao fechar a sessão, no arquivo <code>~/.bash_history</code> (o nome vem da variável <code>HISTFILE</code>). O tamanho é controlado por <code>HISTSIZE</code> (linhas na memória) e <code>HISTFILESIZE</code> (linhas no arquivo).</p>\n<table><thead><tr><th>Comando ou atalho</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>history</code></td><td>Lista o histórico numerado.</td></tr>\n<tr><td><code>history 5</code></td><td>Lista os cinco últimos comandos.</td></tr>\n<tr><td><code>!!</code></td><td>Repete o último comando.</td></tr>\n<tr><td><code>!N</code></td><td>Repete o comando de número N do histórico.</td></tr>\n<tr><td><code>!texto</code></td><td>Repete o último comando que começa com <code>texto</code>.</td></tr>\n<tr><td><code>history -c</code></td><td>Limpa o histórico da memória.</td></tr>\n<tr><td><code>Ctrl+R</code></td><td>Busca incremental no histórico, de trás para frente.</td></tr>\n<tr><td>setas para cima e para baixo</td><td>Percorrem os comandos anteriores.</td></tr>\n</tbody></table>\n<p>Exemplo ilustrativo de uma sessão interativa. A numeração e o conteúdo mudam em cada máquina, então a saída abaixo é só um exemplo:</p>\n<pre><code class=\"language-console\">$ echo um\num\n$ echo dois\ndois\n$ history 3\n    7  echo um\n    8  echo dois\n    9  history 3\n$ !7\necho um\num</code></pre>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>O arquivo <code>~/.bash_history</code> só é atualizado quando a sessão termina. Outra sessão aberta ao mesmo tempo não enxerga os comandos novos até que a primeira feche.</div>\n<div class=\"callout warn\"><strong>SEGURANÇA</strong>Senhas digitadas em argumentos de comando ficam no histórico. Evite colocá-las na linha de comando.</div>"
    }
  ],
  "examFocus": [
    "Diferenciar variável de shell de variável de ambiente: só a exportada chega aos processos filhos.",
    "Saber a diferença entre <code>env</code> (exportadas) e <code>set</code> (todas).",
    "Reconhecer a ordem de resolução de um nome (alias, função, builtin, <code>PATH</code>) e usar <code>type</code> e <code>which</code>.",
    "Saber o efeito de aspas duplas, aspas simples e da barra invertida.",
    "Conhecer <code>history</code>, <code>!!</code>, <code>!N</code>, <code>HISTFILE</code>, <code>HISTSIZE</code> e <code>.bash_history</code>."
  ],
  "commonMistakes": [
    "Colocar espaços ao redor do <code>=</code> em <code>VAR = valor</code>: o bash entende <code>VAR</code> como um comando.",
    "Esperar que uma variável sem <code>export</code> apareça em um script ou subshell.",
    "Usar aspas simples quando se queria expandir a variável.",
    "Achar que o <code>which</code> enxerga aliases e builtins do bash."
  ],
  "tools": [
    "bash",
    "echo",
    "env",
    "export",
    "pwd",
    "set",
    "unset",
    "type",
    "which",
    "man",
    "uname",
    "history",
    ".bash_history",
    "quoting"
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
      "title": "bash(1), manual de referência",
      "url": "https://manpages.debian.org/bookworm/bash/bash.1.en.html",
      "note": "Seções Expansion, Quoting e HISTORY."
    },
    {
      "type": "doc",
      "title": "GNU Bash Reference Manual",
      "url": "https://www.gnu.org/software/bash/manual/bash.html",
      "author": "Projeto GNU"
    }
  ]
};

window.LESSON_CONTENT['lpi-103-2-filtros-texto'] = {
  "id": "lpi-103-2-filtros-texto",
  "title": "Processar fluxos de texto usando filtros",
  "tagline": "Os <em>filtros</em> do GNU textutils: programas pequenos que leem texto, transformam e passam adiante, prontos para encadear com pipes.",
  "tags": [
    "filtros",
    "textutils",
    "pipes"
  ],
  "intro": "Um <strong>filtro</strong> lê texto da entrada padrão (ou de arquivos), faz uma transformação simples e escreve na saída padrão. A prova cobra o conjunto clássico do pacote GNU textutils (hoje dentro do coreutils): ver (<code>cat</code>, <code>head</code>, <code>tail</code>, <code>less</code>, <code>nl</code>, <code>od</code>), cortar e juntar (<code>cut</code>, <code>paste</code>, <code>split</code>), ordenar e contar (<code>sort</code>, <code>uniq</code>, <code>wc</code>), converter (<code>tr</code>, <code>sed</code>), ler compactados (<code>zcat</code>, <code>bzcat</code>, <code>xzcat</code>) e conferir integridade (<code>md5sum</code>, <code>sha256sum</code>, <code>sha512sum</code>). Todos os blocos marcados como executados foram rodados em um contêiner <code>debian:12</code>. Cada filtro faz uma coisa só, e o poder vem de combiná-los (veja a lição 103.4).",
  "sections": [
    {
      "id": "ver",
      "title": "Ver o conteúdo: cat, head, tail, nl, less",
      "body": "<p>O <code>cat</code> concatena arquivos e imprime tudo. Com <code>-n</code> numera as linhas, e o <code>nl</code> faz a numeração com mais controle (por padrão, <code>nl</code> numera só as linhas que não estão vazias). <code>head</code> mostra o começo e <code>tail</code> mostra o fim; ambos usam 10 linhas por padrão e aceitam <code>-n</code> para mudar. O <code>tail -f</code> fica acompanhando um arquivo que cresce, muito usado em logs.</p>\n<pre><code class=\"language-console\">$ cat frutas.txt\nbanana\nmaca\n\nuva\nlaranja\nkiwi\n$ cat -n frutas.txt\n     1\tbanana\n     2\tmaca\n     3\t\n     4\tuva\n     5\tlaranja\n     6\tkiwi\n$ nl frutas.txt\n     1\tbanana\n     2\tmaca\n       \n     3\tuva\n     4\tlaranja\n     5\tkiwi\n$ head -n 2 frutas.txt\nbanana\nmaca\n$ tail -n 2 frutas.txt\nlaranja\nkiwi\n$ tail -n +5 frutas.txt\nlaranja\nkiwi</code></pre>\n<p>Note que <code>tail -n +5</code> mostra a partir da linha 5 (o sinal de mais muda o significado: \"comece em\"), enquanto <code>tail -n 2</code> mostra as duas últimas. Em <code>head</code>, um número negativo (<code>head -n -2</code>) imprime tudo, menos as duas últimas linhas.</p>\n<p>O <code>less</code> é um paginador: abre o arquivo e deixa você navegar sem carregar tudo na tela. Dentro dele, as setas e <code>Espaço</code> rolam, <code>/texto</code> busca para frente, <code>?texto</code> busca para trás, <code>n</code> repete a busca e <code>q</code> sai. O <code>more</code> é o antecessor mais simples dele (e a piada clássica diz que \"less is more\").</p>\n<div class=\"callout tip\"><strong>DICA</strong>O <code>cat</code> sem argumentos lê a entrada padrão até você teclar <code>Ctrl+D</code>. Aparece em questões que perguntam \"o que acontece com <code>cat</code> sozinho?\".</div>"
    },
    {
      "id": "cortar-juntar",
      "title": "Cortar, colar e dividir: cut, paste, split",
      "body": "<p>O <code>cut</code> extrai colunas. Com <code>-d</code> você define o delimitador (o padrão é TAB) e com <code>-f</code> escolhe os campos; com <code>-c</code> escolhe caracteres por posição. O <code>paste</code> faz o inverso: junta linhas de arquivos lado a lado (delimitador TAB por padrão, mudável com <code>-d</code>).</p>\n<pre><code class=\"language-console\">$ cut -d: -f1,7 passwd.txt\nroot:/bin/bash\ntux:/bin/sh\n$ cut -d: -f1 passwd.txt\nroot\ntux\n$ cut -c1-4 passwd.txt\nroot\ntux:\n$ paste a.txt b.txt\num\tA\ndois\tB\ntres\tC\n$ paste -d, a.txt b.txt\num,A\ndois,B\ntres,C\n$ paste -s -d' ' a.txt\num dois tres</code></pre>\n<p>O <code>split</code> corta um arquivo grande em pedaços. Por padrão gera arquivos de 1000 linhas chamados <code>xaa</code>, <code>xab</code> e assim por diante. Use <code>-l N</code> para linhas por pedaço, <code>-b</code> para bytes e o último argumento como prefixo.</p>\n<pre><code class=\"language-console\">$ split -l 10 numeros.txt parte_\n$ ls parte_*\nparte_aa\nparte_ab\nparte_ac\n$ wc -l parte_*\n10 parte_aa\n10 parte_ab\n 5 parte_ac\n25 total\n$ cat parte_aa parte_ab parte_ac | wc -l\n25\n$ split -b 20 numeros.txt pedaco_; ls pedaco_*\npedaco_aa\npedaco_ab\npedaco_ac\npedaco_ad</code></pre>\n<p>Para reconstruir o arquivo original basta concatenar os pedaços em ordem (<code>cat parte_* &gt; original</code>), porque os sufixos <code>aa</code>, <code>ab</code>... já saem em ordem alfabética.</p>"
    },
    {
      "id": "ordenar",
      "title": "Ordenar e contar: sort, uniq, wc",
      "body": "<p>O <code>sort</code> ordena linhas em ordem alfabética (que depende do <em>locale</em>). Opções que caem na prova: <code>-n</code> (numérica), <code>-r</code> (reversa), <code>-u</code> (elimina repetidas), <code>-k</code> (escolhe a chave, ou seja, o campo), <code>-t</code> (delimitador dos campos) e <code>-f</code> (ignora maiúsculas e minúsculas).</p>\n<pre><code class=\"language-console\">$ sort n.txt\n10\n100\n2\n9\n$ sort -n n.txt\n2\n9\n10\n100\n$ sort -nr n.txt\n100\n10\n9\n2\n$ sort -t: -k2 -n idades.txt\nana:25\ncarlos:30\nbia:41\n$ sort -t: -k1 -r idades.txt\ncarlos:30\nbia:41\nana:25</code></pre>\n<p>A primeira saída mostra a armadilha: sem <code>-n</code>, o <code>sort</code> compara texto, e <code>100</code> vem antes de <code>2</code>. O <code>uniq</code> remove repetições, mas <strong>só as adjacentes</strong>; por isso quase sempre se usa <code>sort | uniq</code>. Com <code>-c</code> ele conta as ocorrências, com <code>-d</code> mostra só as repetidas e com <code>-u</code> só as que aparecem uma vez.</p>\n<pre><code class=\"language-console\">$ uniq letras.txt\nb\na\nb\nc\na\nb\n$ sort letras.txt | uniq\na\nb\nc\n$ sort letras.txt | uniq -c\n      2 a\n      3 b\n      1 c\n$ sort letras.txt | uniq -d\na\nb\n$ sort letras.txt | uniq -u\nc</code></pre>\n<p>O <code>wc</code> conta: <code>-l</code> linhas, <code>-w</code> palavras, <code>-c</code> bytes e <code>-m</code> caracteres. Sem opção mostra linhas, palavras e bytes, nessa ordem.</p>\n<pre><code class=\"language-console\">$ wc frutas.txt\n 6  5 30 frutas.txt\n$ wc -l frutas.txt\n6 frutas.txt\n$ wc -w frutas.txt\n5 frutas.txt\n$ wc -c frutas.txt\n30 frutas.txt\n$ printf 'ação\\n' | wc -c\n7\n$ printf 'ação\\n' | LANG=C.UTF-8 wc -m\n5</code></pre>\n<p>O último par mostra a diferença entre bytes e caracteres: <code>ç</code> e <code>ã</code> ocupam 2 bytes cada em UTF-8, mas só valem 1 caractere (a contagem de <code>-m</code> depende do <em>locale</em>: no <code>LANG=C</code> padrão do contêiner ela devolveria bytes, por isso o exemplo define <code>LANG=C.UTF-8</code>).</p>"
    },
    {
      "id": "converter",
      "title": "Converter e substituir: tr e sed",
      "body": "<p>O <code>tr</code> traduz ou apaga caracteres. Ele <strong>só lê a entrada padrão</strong> (não aceita nome de arquivo), então você usa redirecionamento ou pipe. Opções: <code>-d</code> apaga, <code>-s</code> comprime repetições em uma só, <code>-c</code> usa o complemento do conjunto.</p>\n<pre><code class=\"language-console\">$ echo 'Linux e legal' | tr 'a-z' 'A-Z'\nLINUX E LEGAL\n$ echo 'a1b22c333' | tr -d '0-9'\nabc\n$ echo 'muitos     espacos' | tr -s ' '\nmuitos espacos\n$ echo 'a,b,c' | tr ',' '\\n'\na\nb\nc\n$ echo 'abc123' | tr -cd '0-9'; echo\n123\n$ tr 'a-z' 'A-Z' &lt; frutas.txt | head -2\nBANANA\nMACA</code></pre>\n<p>O <code>sed</code> é o <em>stream editor</em>: lê linha a linha, aplica comandos e imprime. A forma mais usada é a substituição <code>s/padrão/novo/</code>; com a flag <code>g</code> troca todas as ocorrências da linha (sem ela, só a primeira). Outros comandos básicos: <code>d</code> apaga linhas, <code>p</code> imprime (use com <code>-n</code>, que suprime a saída automática) e um endereço como <code>2d</code> ou <code>2,3p</code> limita a linhas. A opção <code>-i</code> edita o arquivo no lugar. A lição 103.7 aprofunda o <code>sed</code> com expressões regulares.</p>\n<pre><code class=\"language-console\">$ sed 's/a/A/' frutas.txt | head -2\nbAnana\nmAca\n$ sed 's/a/A/g' frutas.txt | head -2\nbAnAnA\nmAcA\n$ sed -n '2,3p' frutas.txt\nmaca\n\n$ sed '3d' frutas.txt\nbanana\nmaca\nuva\nlaranja\nkiwi\n$ sed -i 's/kiwi/pera/' frutas.txt; tail -1 frutas.txt\npera</code></pre>"
    },
    {
      "id": "od",
      "title": "Ver bytes: od",
      "body": "<p>O <code>od</code> (<em>octal dump</em>) mostra o conteúdo de um arquivo em octal por padrão, ou em outros formatos. É a ferramenta de filtro para descobrir caracteres invisíveis, como o fim de linha. As opções: <code>-c</code> mostra como caracteres (e escapes como <code>\\n</code>), <code>-x</code> em hexadecimal, <code>-t</code> escolhe o tipo (por exemplo <code>-t x1</code>, hexa de 1 byte) e <code>-A n</code> remove a coluna de endereços.</p>\n<pre><code class=\"language-console\">$ printf 'Oi\\n' | od -c\n0000000   O   i  \\n\n0000003\n$ printf 'Oi\\n' | od -t x1\n0000000 4f 69 0a\n0000003\n$ printf 'Oi\\n' | od -An -t x1\n 4f 69 0a\n$ printf 'Oi\\n' | od\n0000000 064517 000012\n0000003</code></pre>"
    },
    {
      "id": "compactados",
      "title": "Ler compactados sem descompactar: zcat, bzcat, xzcat",
      "body": "<p>Os três funcionam como o <code>cat</code>, mas para arquivos comprimidos: <code>zcat</code> lê <code>.gz</code> (gzip), <code>bzcat</code> lê <code>.bz2</code> (bzip2) e <code>xzcat</code> lê <code>.xz</code>. O arquivo original continua compactado; a saída vai para a tela e pode ir direto para um pipe.</p>\n<pre><code class=\"language-console\">$ ls texto.txt*\ntexto.txt\ntexto.txt.bz2\ntexto.txt.gz\ntexto.txt.xz\n$ zcat texto.txt.gz\nlinha 1\nlinha 2\n$ bzcat texto.txt.bz2\nlinha 1\nlinha 2\n$ xzcat texto.txt.xz\nlinha 1\nlinha 2\n$ zcat texto.txt.gz | wc -l\n2</code></pre>"
    },
    {
      "id": "somas",
      "title": "Somas de verificação: md5sum, sha256sum, sha512sum",
      "body": "<p>Uma <strong>soma de verificação</strong> (<em>checksum</em> ou <em>hash</em>) é uma impressão digital do conteúdo: se um único bit mudar, o resultado muda. Servem para confirmar que um arquivo baixado não foi corrompido. O <code>md5sum</code> gera 128 bits (32 dígitos hexa), o <code>sha256sum</code> gera 256 bits (64 dígitos) e o <code>sha512sum</code> gera 512 bits (128 dígitos). O MD5 é fraco contra ataques e só serve para detectar erros; para integridade confiável prefira SHA-256 ou SHA-512. Com <code>-c</code> o programa lê uma lista de somas e confere os arquivos.</p>\n<pre><code class=\"language-console\">$ md5sum a.bin\n0bee89b07a248e27c83fc3d5951213c1  a.bin\n$ sha256sum a.bin\nedeaaff3f1774ad2888673770c6d64097e391bc362d7d6fb34982ddf0efd18cb  a.bin\n$ sha512sum a.bin | cut -c1-40\n4f285d0c0cc77286d8731798b7aae2639e28270d\n$ sha256sum a.bin &gt; a.sha256\n$ sha256sum -c a.sha256\na.bin: OK\n$ echo x &gt;&gt; a.bin\n$ sha256sum -c a.sha256\na.bin: FAILED\nsha256sum: WARNING: 1 computed checksum did NOT match</code></pre>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>O <code>sha256sum -c</code> devolve status diferente de zero quando algum arquivo falha. Em scripts, é esse status que decide se o download é aceito.</div>"
    }
  ],
  "examFocus": [
    "Saber que <code>uniq</code> só junta linhas adjacentes e que o normal é <code>sort | uniq</code>; conhecer <code>-c</code>, <code>-d</code>, <code>-u</code>.",
    "Diferenciar <code>sort</code> alfabético de <code>sort -n</code> (numérico) e usar <code>-t</code> com <code>-k</code>.",
    "<code>cut -d</code> (delimitador) com <code>-f</code> (campo) e <code>-c</code> (posição); <code>paste</code> junta lado a lado.",
    "<code>head</code> e <code>tail</code> usam 10 linhas por padrão; <code>tail -n +N</code> começa na linha N; <code>tail -f</code> acompanha o arquivo.",
    "<code>tr</code> não lê arquivos, só a entrada padrão; <code>-d</code> apaga e <code>-s</code> comprime repetições.",
    "<code>wc -l</code>, <code>-w</code>, <code>-c</code> e <code>-m</code>; <code>split -l</code> e o prefixo <code>xaa</code>, <code>xab</code>.",
    "<code>zcat</code>, <code>bzcat</code> e <code>xzcat</code> leem gzip, bzip2 e xz; tamanhos de MD5 (128 bits), SHA-256 e SHA-512.",
    "<code>od -c</code> e <code>od -t x1</code> para ver bytes; <code>nl</code> numera só linhas não vazias por padrão."
  ],
  "commonMistakes": [
    "Usar <code>uniq</code> em dados sem ordenar e esperar que ele remova todas as repetidas.",
    "Ordenar números com <code>sort</code> puro e estranhar o <code>100</code> antes do <code>2</code>.",
    "Passar nome de arquivo ao <code>tr</code> (ele só aceita a entrada padrão).",
    "Esquecer o <code>g</code> no <code>sed 's/a/b/'</code> e achar que trocou todas as ocorrências da linha.",
    "Confundir <code>cut -f</code> (campos separados por delimitador) com <code>-c</code> (posição de caractere).",
    "Considerar o MD5 uma garantia contra adulteração: ele só detecta erros acidentais com confiança."
  ],
  "tools": [
    "cat",
    "cut",
    "head",
    "less",
    "md5sum",
    "nl",
    "od",
    "paste",
    "sed",
    "sha256sum",
    "sha512sum",
    "sort",
    "split",
    "tail",
    "tr",
    "uniq",
    "wc",
    "xzcat",
    "zcat",
    "bzcat"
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
      "title": "coreutils: sort, cut, uniq e demais filtros",
      "url": "https://manpages.debian.org/bookworm/coreutils/sort.1.en.html",
      "note": "Mesma coleção traz cut(1), uniq(1), wc(1), od(1) e outros."
    },
    {
      "type": "doc",
      "title": "GNU Coreutils Manual",
      "url": "https://www.gnu.org/software/coreutils/manual/coreutils.html",
      "note": "Capítulos sobre operações em arquivos de texto."
    }
  ]
};

window.LESSON_CONTENT['lpi-103-3-gerenciamento-arquivos'] = {
  "id": "lpi-103-3-gerenciamento-arquivos",
  "title": "Gerenciamento básico de arquivos",
  "tagline": "Copiar, mover, apagar, achar e empacotar: de <em>cp</em> e <em>rm</em> a <em>find</em>, <em>tar</em>, <em>cpio</em> e <em>dd</em>, mais os curingas do shell.",
  "tags": [
    "arquivos",
    "find",
    "tar"
  ],
  "intro": "Esta é uma das lições mais práticas do exame (peso 4). Você precisa dominar as operações do dia a dia com arquivos e diretórios, os curingas (<em>globbing</em>) que o shell expande antes do comando rodar, a busca com <code>find</code>, o empacotamento com <code>tar</code> e <code>cpio</code>, a cópia de baixo nível com <code>dd</code> e a compactação com <code>gzip</code>, <code>bzip2</code> e <code>xz</code>. Os blocos executados rodaram em um contêiner <code>debian:12</code>.",
  "sections": [
    {
      "id": "basico",
      "title": "Criar, copiar, mover e apagar: mkdir, touch, cp, mv, rm, rmdir, ls",
      "body": "<p>O <code>mkdir</code> cria diretórios (com <code>-p</code> cria os pais que faltam e não reclama se já existir). O <code>touch</code> cria um arquivo vazio ou atualiza a data de modificação dele. O <code>ls</code> lista; <code>-l</code> traz o formato longo, <code>-a</code> inclui os arquivos ocultos (que começam com ponto), <code>-h</code> usa tamanhos legíveis e <code>-d</code> lista o próprio diretório em vez do conteúdo.</p>\n<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>cp origem destino</code></td><td>Copia um arquivo. Para diretórios, é preciso <code>-r</code> (ou <code>-R</code>). <code>-a</code> copia recursivamente preservando permissões, donos, datas e links.</td></tr>\n<tr><td><code>mv origem destino</code></td><td>Move ou renomeia. Funciona em diretórios sem opção extra.</td></tr>\n<tr><td><code>rm arquivo</code></td><td>Apaga arquivos. Com <code>-r</code> apaga diretórios e o conteúdo; <code>-f</code> não pergunta nem reclama; <code>-i</code> pergunta antes.</td></tr>\n<tr><td><code>rmdir dir</code></td><td>Apaga só diretórios <strong>vazios</strong>.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ mkdir -p projeto/src projeto/doc\n$ touch projeto/src/a.c projeto/src/b.c projeto/doc/leia.txt\n$ ls -R projeto\nprojeto:\ndoc\nsrc\n\nprojeto/doc:\nleia.txt\n\nprojeto/src:\na.c\nb.c\n$ cp projeto/src/a.c projeto/src/c.c\n$ cp -r projeto copia\n$ mv copia/doc copia/docs\n$ ls copia\ndocs\nsrc\n$ mkdir vazio; rmdir vazio\n$ rm -r copia\n$ ls\nprojeto</code></pre>\n<p>Quando o <code>rmdir</code> encontra um diretório com conteúdo, recusa; o <code>rm -r</code> apaga tudo sem perguntar (mais ainda com <code>-f</code>), então não existe lixeira: apagou, perdeu.</p>\n<pre><code class=\"language-console\">$ rmdir cheio\nrmdir: failed to remove 'cheio': Directory not empty\n$ ls -ld cheio\ndrwxr-xr-x 2 root root 4096 Dec  8 04:11 cheio\n$ ls -la cheio\ntotal 8\ndrwxr-xr-x 2 root root 4096 Dec  8 04:11 .\ndrwx------ 1 root root 4096 Dec  8 04:11 ..\n-rw-r--r-- 1 root root    0 Dec  8 04:11 x</code></pre>\n<div class=\"callout warn\"><strong>ARMADILHA</strong>O <code>cp -r origem destino</code> tem um comportamento que depende de o destino já existir: se existir, a cópia vai para <code>destino/origem</code>; se não existir, o destino vira a cópia. Confira antes de rodar em scripts.</div>"
    },
    {
      "id": "curingas",
      "title": "Curingas (file globbing)",
      "body": "<p>O <em>globbing</em> é feito pelo <strong>shell</strong>, não pelo comando: o bash troca o padrão pela lista de nomes que combinam antes de chamar o programa. Por isso <code>ls *.txt</code> funciona com qualquer comando. Se nada combinar, o padrão é passado literalmente.</p>\n<table><thead><tr><th>Padrão</th><th>Combina com</th></tr></thead><tbody>\n<tr><td><code>*</code></td><td>Qualquer sequência de caracteres (inclusive nenhum). Não combina com ponto inicial.</td></tr>\n<tr><td><code>?</code></td><td>Exatamente um caractere.</td></tr>\n<tr><td><code>[abc]</code></td><td>Um caractere da lista. Aceita faixas: <code>[0-9]</code>, <code>[a-f]</code>.</td></tr>\n<tr><td><code>[!abc]</code> ou <code>[^abc]</code></td><td>Um caractere que <em>não</em> está na lista.</td></tr>\n<tr><td><code>{a,b,c}</code></td><td>Expansão de chaves (<em>brace expansion</em>): gera as alternativas, mesmo que os arquivos não existam.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ ls *.txt\na1.txt\na10.txt\na2.txt\nb1.txt\n$ ls a?.txt\na1.txt\na2.txt\n$ ls [ab]1.txt\na1.txt\nb1.txt\n$ ls [!a]*\nb1.txt\nc.log\n$ ls *\na1.txt\na10.txt\na2.txt\nb1.txt\nc.log\n$ echo {x,y,z}.dat\nx.dat y.dat z.dat\n$ echo arq{1..3}.txt\narq1.txt arq2.txt arq3.txt\n$ echo *.pdf\n*.pdf</code></pre>\n<p>O penúltimo caso mostra a chave se expandindo sem consultar o disco. O último mostra o padrão sem correspondência: o bash o deixa como está. Observe também que <code>*</code> não listou <code>.oculto</code>.</p>"
    },
    {
      "id": "find",
      "title": "Procurar e agir: find",
      "body": "<p>O <code>find caminho critérios ação</code> percorre a árvore a partir do caminho (a ordem em que ele lista os arquivos não é garantida; por isso alguns exemplos usam <code>sort</code>). Sem ação, imprime os nomes encontrados (<code>-print</code>). Critérios principais:</p>\n<table><thead><tr><th>Critério</th><th>Significado</th></tr></thead><tbody>\n<tr><td><code>-name 'padrão'</code></td><td>Nome combina com o glob (use aspas, para o shell não expandir antes). <code>-iname</code> ignora maiúsculas.</td></tr>\n<tr><td><code>-type f</code> / <code>d</code> / <code>l</code></td><td>Arquivo comum, diretório, link simbólico.</td></tr>\n<tr><td><code>-size +10k</code></td><td>Tamanho: <code>+</code> maior que, <code>-</code> menor que. Unidades: <code>c</code> bytes, <code>k</code>, <code>M</code>, <code>G</code>.</td></tr>\n<tr><td><code>-mtime -2</code></td><td>Modificado há <em>menos de</em> 2 dias. <code>+2</code> é mais de 2 dias; <code>2</code> é exatamente. Também <code>-atime</code> (acesso) e <code>-ctime</code> (mudança de inode); <code>-mmin</code> usa minutos.</td></tr>\n<tr><td><code>-newer arq</code></td><td>Modificado depois de <code>arq</code>.</td></tr>\n<tr><td><code>-user</code>, <code>-perm</code></td><td>Dono; permissões (<code>-perm /4000</code> acha SUID).</td></tr>\n<tr><td><code>-maxdepth N</code></td><td>Limita a profundidade da busca.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ find t -name '*.txt'\nt/velho.txt\nt/pequeno.txt\nt/novo.txt\n$ find t -type d\nt\nt/sub\n$ find t -type f -size +10k\nt/grande.bin\n$ find t -type f -mtime +5\nt/velho.txt\n$ find t -type f -mtime -1 | sort\nt/grande.bin\nt/novo.txt\nt/pequeno.txt\nt/sub/app.log\n$ find t -maxdepth 1 -type f -newer t/velho.txt | sort\nt/grande.bin\nt/novo.txt\nt/pequeno.txt</code></pre>\n<p>A ação mais importante é <code>-exec comando {} \\;</code>: roda o comando uma vez para cada arquivo, trocando <code>{}</code> pelo nome. Com <code>+</code> no fim (<code>{} +</code>) os nomes são agrupados em uma única chamada, como faz o <code>xargs</code>. Também existe <code>-delete</code> e <code>-ok</code> (pergunta antes de cada execução).</p>\n<pre><code class=\"language-console\">$ find t -name '*.tmp' -exec ls -l {} \\; | wc -l\n2\n$ find t -name '*.tmp' -exec wc -c {} +\n2 t/2.tmp\n2 t/1.tmp\n4 total\n$ find t -name '*.tmp' -delete\n$ ls t\n3.txt</code></pre>\n<div class=\"callout tip\"><strong>DICA</strong>Sempre coloque o padrão do <code>-name</code> entre aspas. Sem aspas, se houver um arquivo que combine no diretório atual, o shell expande o padrão e o <code>find</code> recebe um nome fixo em vez do padrão.</div>"
    },
    {
      "id": "tar",
      "title": "Empacotar: tar",
      "body": "<p>O <code>tar</code> (<em>tape archive</em>) junta vários arquivos em um só (o <em>tarball</em>), preservando permissões e a estrutura de diretórios. Ele não comprime sozinho; a compressão vem de uma opção extra. Uma operação principal é obrigatória:</p>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-c</code></td><td>Cria um arquivo (<em>create</em>).</td></tr>\n<tr><td><code>-x</code></td><td>Extrai (<em>extract</em>).</td></tr>\n<tr><td><code>-t</code></td><td>Lista o conteúdo (<em>test</em>/<em>list</em>) sem extrair.</td></tr>\n<tr><td><code>-f arquivo</code></td><td>Nome do arquivo do pacote. É a opção que mais se esquece.</td></tr>\n<tr><td><code>-v</code></td><td>Mostra os arquivos processados.</td></tr>\n<tr><td><code>-z</code> / <code>-j</code> / <code>-J</code></td><td>Comprime com gzip / bzip2 / xz.</td></tr>\n<tr><td><code>-C dir</code></td><td>Muda para o diretório antes de operar (útil para extrair em outro lugar).</td></tr>\n<tr><td><code>-r</code></td><td>Acrescenta arquivos a um pacote existente (<em>append</em>).</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ tar -cvf proj.tar proj\nproj/\nproj/README\nproj/src/\nproj/src/main.c\n$ tar -tf proj.tar\nproj/\nproj/README\nproj/src/\nproj/src/main.c\n$ tar -czf proj.tar.gz proj\n$ tar -cjf proj.tar.bz2 proj\n$ tar -cJf proj.tar.xz proj\n$ ls -l proj.tar* | awk '{print $5, $9}'\n10240 proj.tar\n221 proj.tar.bz2\n210 proj.tar.gz\n244 proj.tar.xz\n$ mkdir destino\n$ tar -xzf proj.tar.gz -C destino\n$ ls -R destino\ndestino:\nproj\n\ndestino/proj:\nREADME\nsrc\n\ndestino/proj/src:\nmain.c\n$ tar -cf absoluto.tar /root/proj\ntar: Removing leading `/' from member names</code></pre>\n<p>O tamanho de cada pacote depende do conteúdo; para arquivos de texto reais, em geral <code>xz</code> comprime mais que <code>bzip2</code>, e este mais que <code>gzip</code> (com custo crescente de tempo). O GNU <code>tar</code> detecta a compressão sozinho ao extrair (<code>tar -xf</code>), mas na criação você escolhe a letra.</p>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>O GNU <code>tar</code> remove a barra inicial de caminhos absolutos ao criar (a mensagem <code>Removing leading `/' from member names</code>, no último comando acima), para você não sobrescrever o sistema ao extrair.</div>"
    },
    {
      "id": "cpio",
      "title": "Empacotar com cpio",
      "body": "<p>O <code>cpio</code> (<em>copy in/out</em>) é outro empacotador. Ele <strong>lê a lista de arquivos pela entrada padrão</strong>, normalmente de um <code>find</code>, e tem três modos: <code>-o</code> (<em>copy-out</em>, cria o pacote), <code>-i</code> (<em>copy-in</em>, extrai) e <code>-p</code> (<em>pass-through</em>, copia uma árvore para outro diretório). O pacote sai na saída padrão, então se usa redirecionamento.</p>\n<pre><code class=\"language-console\">$ find proj | cpio -o &gt; proj.cpio\n1 block\n$ cpio -it &lt; proj.cpio\n1 block\nproj\nproj/README\nproj/dado\n$ mkdir novo; cd novo; cpio -id &lt; ../proj.cpio; ls -R\n1 block\n.:\nproj\n\n./proj:\nREADME\ndado\n$ cd ..; mkdir espelho; find proj | cpio -pd espelho; ls espelho\n1 block\nproj</code></pre>\n<p>Resumo dos modos: <code>-o</code> cria a partir de uma lista; <code>-i</code> extrai (<code>-t</code> só lista; <code>-d</code> cria diretórios que faltarem); <code>-p</code> copia árvores. O <code>initramfs</code> do Linux é um arquivo no formato cpio, o que explica por que ele cai em provas.</p>"
    },
    {
      "id": "dd",
      "title": "Copiar blocos: dd",
      "body": "<p>O <code>dd</code> copia dados cru, em blocos, de uma origem para um destino. A sintaxe é diferente dos outros comandos: usa pares <code>chave=valor</code>, sem hífen. <code>if=</code> é a entrada (<em>input file</em>), <code>of=</code> a saída (<em>output file</em>), <code>bs=</code> o tamanho do bloco, <code>count=</code> quantos blocos copiar e <code>skip=</code> quantos blocos pular da entrada. Serve para criar imagens de disco, copiar o MBR e gerar arquivos de tamanho fixo.</p>\n<pre><code class=\"language-console\">$ dd if=/dev/zero of=vazio.img bs=1k count=4\n4+0 records in\n4+0 records out\n4096 bytes (4.1 kB, 4.0 KiB) copied, 0.000137702 s, 29.7 MB/s\n$ ls -l vazio.img | awk '{print $5}'\n4096\n$ dd if=/dev/zero of=bloco.img bs=1M count=1 2&gt;&amp;1 | tail -1\n1048576 bytes (1.0 MB, 1.0 MiB) copied, 0.00317508 s, 330 MB/s\n$ head -c 1024 /dev/urandom &gt; aleatorio.bin\n$ dd if=aleatorio.bin of=copia.bin bs=512 2&gt;&amp;1 | head -2\n2+0 records in\n2+0 records out\n$ cmp aleatorio.bin copia.bin &amp;&amp; echo iguais\niguais</code></pre>\n<p>A saída de estatísticas do <code>dd</code> (registros lidos e escritos, bytes, tempo) vai para o erro padrão (<code>stderr</code>); os tempos e a velocidade mudam a cada execução. Exemplos clássicos, que <strong>não</strong> foram executados aqui porque mexem em disco real e são destrutivos (<em>exemplo</em>): <code>dd if=/dev/sda of=mbr.bak bs=512 count=1</code> salva o setor de boot; <code>dd if=imagem.iso of=/dev/sdb bs=4M</code> grava uma imagem em um pendrive. Trocar <code>if</code> e <code>of</code> por engano apaga dados.</p>"
    },
    {
      "id": "compressao",
      "title": "Compactar: gzip, bzip2, xz e file",
      "body": "<p>Os três compressores trabalham em um arquivo por vez e, por padrão, <strong>substituem</strong> o original pelo comprimido (<code>-k</code> mantém o original). Cada um tem um par para descompactar.</p>\n<table><thead><tr><th>Compactar</th><th>Descompactar</th><th>Extensão</th><th>Observação</th></tr></thead><tbody>\n<tr><td><code>gzip</code></td><td><code>gunzip</code> (ou <code>gzip -d</code>)</td><td><code>.gz</code></td><td>Mais rápido e mais comum.</td></tr>\n<tr><td><code>bzip2</code></td><td><code>bunzip2</code></td><td><code>.bz2</code></td><td>Comprime mais que o gzip, mais lento.</td></tr>\n<tr><td><code>xz</code></td><td><code>unxz</code></td><td><code>.xz</code></td><td>Em geral o que mais comprime, o mais lento.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ ls -l grande.txt | awk '{print $5}'\n108894\n$ gzip -k grande.txt; bzip2 -k grande.txt; xz -k grande.txt\n$ ls -l grande.txt* | awk '{print $5, $9}'\n108894 grande.txt\n25147 grande.txt.bz2\n45015 grande.txt.gz\n4948 grande.txt.xz\n$ rm grande.txt\n$ gunzip grande.txt.gz; ls grande.txt*\ngrande.txt\ngrande.txt.bz2\ngrande.txt.xz\n$ file grande.txt grande.txt.bz2 grande.txt.xz\ngrande.txt:     ASCII text\ngrande.txt.bz2: bzip2 compressed data, block size = 900k\ngrande.txt.xz:  XZ compressed data, checksum CRC64</code></pre>\n<p>O comando <code>file</code> identifica o tipo pelo <strong>conteúdo</strong> (os \"números mágicos\"), não pela extensão. Por isso ele reconhece um pacote mesmo com o nome trocado. Os níveis de compressão vão de <code>-1</code> (rápido) a <code>-9</code> (máximo) nos três programas.</p>"
    }
  ],
  "examFocus": [
    "<code>cp -r</code> para diretórios; <code>-a</code> preserva atributos; <code>rmdir</code> só apaga diretório vazio; <code>rm -r</code> apaga a árvore.",
    "Globbing: <code>*</code>, <code>?</code>, <code>[ ]</code>, <code>[! ]</code> e chaves <code>{a,b}</code>; quem expande é o shell.",
    "<code>find</code>: <code>-name</code>, <code>-type</code>, <code>-size +N</code>, <code>-mtime</code> (<code>+N</code>, <code>-N</code>, <code>N</code>), <code>-exec ... {} \\;</code>.",
    "<code>tar</code>: <code>-c</code>, <code>-x</code>, <code>-t</code>, <code>-f</code>, <code>-z</code>, <code>-j</code>, <code>-J</code>, <code>-C</code>; qual letra comprime com qual programa.",
    "<code>cpio</code>: <code>-o</code>, <code>-i</code>, <code>-p</code>, lista de arquivos vinda do <code>find</code> e pacote na saída padrão.",
    "<code>dd</code>: <code>if=</code>, <code>of=</code>, <code>bs=</code>, <code>count=</code>, sintaxe sem hífen.",
    "Pares <code>gzip/gunzip</code>, <code>bzip2/bunzip2</code>, <code>xz/unxz</code>; <code>file</code> identifica pelo conteúdo."
  ],
  "commonMistakes": [
    "Esquecer o <code>-f</code> no <code>tar</code> (ou colocar o nome do pacote antes dele em <code>tar -cfz</code>, que usa <code>z</code> como nome do arquivo).",
    "Usar <code>rm -r</code> ou <code>-f</code> sem conferir o caminho: não existe lixeira.",
    "Escrever <code>find -name *.txt</code> sem aspas e deixar o shell expandir o padrão.",
    "Trocar o sinal em <code>-mtime</code>: <code>-mtime +5</code> é \"mais de 5 dias\" e <code>-mtime -5</code> é \"menos de 5 dias\".",
    "Achar que o <code>cpio</code> recebe nomes de arquivo como argumentos: ele os lê da entrada padrão.",
    "Inverter <code>if=</code> e <code>of=</code> no <code>dd</code> e destruir o disco de origem."
  ],
  "tools": [
    "cp",
    "find",
    "mkdir",
    "mv",
    "ls",
    "rm",
    "rmdir",
    "touch",
    "tar",
    "cpio",
    "dd",
    "file",
    "gzip",
    "gunzip",
    "bzip2",
    "bunzip2",
    "xz",
    "unxz",
    "file globbing"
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
      "title": "find(1)",
      "url": "https://manpages.debian.org/bookworm/findutils/find.1.en.html",
      "note": "Critérios, ações e a seção sobre -exec."
    },
    {
      "type": "man",
      "title": "tar(1)",
      "url": "https://manpages.debian.org/bookworm/tar/tar.1.en.html",
      "note": "Operações, opções de compressão e -C."
    },
    {
      "type": "doc",
      "title": "GNU Tar Manual",
      "url": "https://www.gnu.org/software/tar/manual/tar.html",
      "note": "Referência do projeto GNU."
    }
  ]
};

window.LESSON_CONTENT['lpi-103-4-fluxos-pipes'] = {
  "id": "lpi-103-4-fluxos-pipes",
  "title": "Fluxos, pipes (canalização) e redirecionamentos de saída",
  "tagline": "stdin, stdout e stderr, os operadores de redirecionamento, o pipe e os comandos <em>tee</em> e <em>xargs</em> que ligam um comando ao outro.",
  "tags": [
    "redirecionamento",
    "pipe",
    "xargs"
  ],
  "intro": "Todo processo Unix nasce com três canais abertos: <strong>entrada padrão</strong>, <strong>saída padrão</strong> e <strong>saída de erro padrão</strong>. A filosofia do sistema é ligar programas pequenos por esses canais. Esta lição mostra como redirecioná-los para arquivos, como encadear comandos com <code>|</code>, como gravar a saída em um arquivo e na tela ao mesmo tempo (<code>tee</code>) e como transformar a saída de um comando em argumentos de outro (<code>xargs</code>). Os blocos executados rodaram em um contêiner <code>debian:12</code>.",
  "sections": [
    {
      "id": "fluxos",
      "title": "Os três fluxos padrão e seus descritores",
      "body": "<p>Cada fluxo é identificado por um número, o <em>descritor de arquivo</em> (<em>file descriptor</em>). Por padrão, o teclado alimenta o stdin e a tela recebe stdout e stderr, o que explica por que erros e resultados aparecem misturados.</p>\n<table><thead><tr><th>Nome</th><th>Descritor</th><th>Padrão</th><th>Uso</th></tr></thead><tbody>\n<tr><td>stdin</td><td><code>0</code></td><td>teclado</td><td>Dados que o programa lê.</td></tr>\n<tr><td>stdout</td><td><code>1</code></td><td>tela</td><td>Resultado normal.</td></tr>\n<tr><td>stderr</td><td><code>2</code></td><td>tela</td><td>Mensagens de erro e diagnóstico.</td></tr>\n</tbody></table>\n<p>Os dois canais de saída são separados de propósito: dá para guardar o resultado em um arquivo e ainda ver os erros na tela, ou o contrário.</p>"
    },
    {
      "id": "redirecionar",
      "title": "Redirecionamentos de entrada e de saída",
      "body": "<table><thead><tr><th>Operador</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>&gt; arq</code></td><td>Envia o stdout para o arquivo, <strong>sobrescrevendo</strong> (cria se não existir).</td></tr>\n<tr><td><code>&gt;&gt; arq</code></td><td>Envia o stdout para o final do arquivo (<em>append</em>).</td></tr>\n<tr><td><code>&lt; arq</code></td><td>Usa o arquivo como stdin.</td></tr>\n<tr><td><code>2&gt; arq</code></td><td>Envia o stderr para o arquivo. <code>2&gt;&gt;</code> acrescenta.</td></tr>\n<tr><td><code>&amp;&gt; arq</code> ou <code>&gt; arq 2&gt;&amp;1</code></td><td>Envia stdout e stderr para o mesmo arquivo.</td></tr>\n<tr><td><code>2&gt;&amp;1</code></td><td>Faz o stderr seguir para onde o stdout está apontando.</td></tr>\n<tr><td><code>&lt;&lt; FIM</code></td><td><em>Here document</em>: o texto seguinte, até a linha <code>FIM</code>, vira o stdin.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ echo um &gt; saida.txt\n$ echo dois &gt;&gt; saida.txt\n$ cat saida.txt\num\ndois\n$ echo tres &gt; saida.txt\n$ cat saida.txt\ntres\n$ ls /nao-existe\nls: cannot access '/nao-existe': No such file or directory\n$ ls /nao-existe 2&gt; erros.txt\n$ cat erros.txt\nls: cannot access '/nao-existe': No such file or directory\n$ ls /nao-existe /root &gt; tudo.txt 2&gt;&amp;1\n$ cat tudo.txt\nls: cannot access '/nao-existe': No such file or directory\n/root:\nerros.txt\nsaida.txt\ntudo.txt\n$ ls /nao-existe /root 2&gt; /dev/null\n/root:\nerros.txt\nsaida.txt\ntudo.txt\n$ wc -l &lt; saida.txt\n1\n$ cat &lt;&lt; FIM\n&gt; linha do here document\n&gt; FIM\nlinha do here document</code></pre>\n<p>O arquivo <code>/dev/null</code> descarta tudo o que recebe (é o \"buraco negro\"); é o destino típico para silenciar mensagens. Já o <code>/dev/zero</code> fornece bytes zero sem parar.</p>\n<div class=\"callout warn\"><strong>ARMADILHA</strong>A <strong>ordem</strong> importa em <code>2&gt;&amp;1</code>. O correto para juntar tudo em um arquivo é <code>comando &gt; arq 2&gt;&amp;1</code>: primeiro o stdout vai para o arquivo, depois o stderr o segue. Escrito como <code>comando 2&gt;&amp;1 &gt; arq</code>, o stderr copia o stdout <em>antes</em> do desvio, e continua indo para a tela.</div>\n<pre><code class=\"language-console\">$ ls /nao-existe /root 2&gt;&amp;1 &gt; so_stdout.txt\nls: cannot access '/nao-existe': No such file or directory\n$ cat so_stdout.txt\n/root:\nso_stdout.txt</code></pre>\n<p>Perceba que a mensagem de erro apareceu na tela (o stderr copiou o destino antigo do stdout) e só a listagem de <code>/root</code> foi para o arquivo. Outro cuidado: <code>cmd &gt; arq</code> apaga o conteúdo do arquivo antes de o comando rodar, por isso <code>sort arq &gt; arq</code> deixa o arquivo vazio.</p>\n<pre><code class=\"language-console\">$ sort lista.txt &gt; lista.txt\n$ wc -c lista.txt\n0 lista.txt</code></pre>"
    },
    {
      "id": "pipe",
      "title": "Pipes: encadear comandos",
      "body": "<p>O <strong>pipe</strong> (<code>|</code>) liga o stdout do comando da esquerda ao stdin do comando da direita, sem arquivo intermediário. Só o stdout passa; o stderr continua indo para a tela, a menos que seja redirecionado antes (<code>2&gt;&amp;1 |</code>, ou <code>|&amp;</code> no bash). Todos os comandos do pipeline rodam ao mesmo tempo.</p>\n<pre><code class=\"language-console\">$ cat frutas.txt | sort | uniq -c | sort -nr\n      3 banana\n      2 maca\n      1 uva\n$ ls /nao-existe /root 2&gt;&amp;1 | wc -l\n3\n$ ls /nao-existe /root | wc -l\nls: cannot access '/nao-existe': No such file or directory\n2\n$ ps aux | grep -c bash\n2</code></pre>\n<p>No segundo exemplo, o <code>wc</code> contou 3 linhas (a mensagem de erro, o cabeçalho <code>/root:</code> e o arquivo) porque o stderr foi unido ao stdout antes do pipe; no terceiro, a mensagem de erro não entrou na contagem (2 linhas) e foi parar na tela. O último é só uma amostra: o número depende do que roda na máquina.</p>"
    },
    {
      "id": "tee",
      "title": "Gravar e ver ao mesmo tempo: tee",
      "body": "<p>O <code>tee</code> lê o stdin e escreve em <strong>dois lugares</strong>: no stdout e em um ou mais arquivos, como uma conexão em \"T\". Com <code>-a</code> ele acrescenta ao arquivo em vez de sobrescrever. É a saída para \"guardar um resultado intermediário sem quebrar o pipeline\".</p>\n<pre><code class=\"language-console\">$ sort frutas.txt | tee ordenado.txt | uniq\nbanana\nmaca\nuva\n$ cat ordenado.txt\nbanana\nbanana\nmaca\nuva\n$ echo extra | tee -a ordenado.txt &gt; /dev/null\n$ tail -1 ordenado.txt\nextra</code></pre>\n<div class=\"callout tip\"><strong>DICA</strong>O <code>tee</code> também resolve um clássico: <code>echo texto | sudo tee /etc/arquivo</code> grava em arquivo protegido, porque o <code>sudo</code> vale para o <code>tee</code>. Já em <code>sudo echo texto &gt; /etc/arquivo</code> o redirecionamento é feito pelo seu shell, sem privilégio, e falha.</div>"
    },
    {
      "id": "xargs",
      "title": "Saída vira argumento: xargs",
      "body": "<p>Alguns comandos, como <code>rm</code>, <code>cp</code> e <code>mkdir</code>, <strong>não leem</strong> nomes pelo stdin: querem argumentos. O <code>xargs</code> lê o stdin e monta a linha de comando de outro programa com o que leu. Sem comando, usa <code>echo</code>. Opções úteis: <code>-n N</code> (no máximo N argumentos por execução), <code>-I {}</code> (troca <code>{}</code> pelo item, um por vez), <code>-0</code> (entrada separada por caractere nulo, par do <code>find -print0</code>) e <code>-p</code> (pergunta antes).</p>\n<pre><code class=\"language-console\">$ echo a b c | xargs\na b c\n$ echo a b c | xargs -n 1\na\nb\nc\n$ echo a b c | xargs -n 2\na b\nc\n$ printf '1\\n2\\n3\\n' | xargs -I {} echo \"item {}\"\nitem 1\nitem 2\nitem 3\n$ mkdir lab; cd lab; printf 'x\\ny\\nz\\n' | xargs touch; ls\nx\ny\nz\n$ ls | xargs rm; ls | wc -l\n0</code></pre>\n<p>Para nomes com espaço, o par seguro é <code>find ... -print0 | xargs -0 ...</code>:</p>\n<pre><code class=\"language-console\">$ find d -name '*.txt' | xargs ls -1\nls: cannot access 'd/meu': No such file or directory\nls: cannot access 'arquivo.txt': No such file or directory\nd/b.txt\n$ find d -name '*.txt' -print0 | xargs -0 ls -1\nd/b.txt\nd/meu arquivo.txt</code></pre>\n<p>No primeiro caso, o <code>xargs</code> quebrou o nome com espaço em duas palavras e o <code>ls</code> reclamou de arquivos inexistentes; no segundo, com o separador nulo, funciona. Comparado ao <code>-exec</code> do <code>find</code>, o <code>xargs</code> agrupa vários nomes por execução, que costuma ser mais rápido.</p>"
    },
    {
      "id": "substituicao",
      "title": "Saída como argumento: substituição de comando",
      "body": "<p>Existe outro jeito de transformar saída em argumento: a substituição de comando <code>$(comando)</code> (ou a forma antiga com crase), feita pelo shell antes de executar a linha. É prática para poucos itens; para listas longas ou nomes estranhos, o <code>xargs</code> é mais seguro.</p>\n<pre><code class=\"language-console\">$ echo \"Hoje o diretório é $(pwd)\"\nHoje o diretório é /root\n$ echo $(ls /etc | head -3)\nX11 adduser.conf alternatives\n$ mkdir -p x; cd x; touch f1 f2; rm $(ls); ls | wc -l\n0</code></pre>"
    }
  ],
  "examFocus": [
    "Descritores: 0 stdin, 1 stdout, 2 stderr; <code>&gt;</code> sobrescreve, <code>&gt;&gt;</code> acrescenta, <code>&lt;</code> lê, <code>2&gt;</code> redireciona erros.",
    "<code>cmd &gt; arq 2&gt;&amp;1</code> e <code>&amp;&gt;</code> juntam stdout e stderr; a ordem do <code>2&gt;&amp;1</code> importa.",
    "<code>/dev/null</code> descarta a saída; o pipe liga só o stdout ao stdin do próximo.",
    "<code>tee</code> grava em arquivo e repassa à tela; <code>tee -a</code> acrescenta.",
    "<code>xargs</code> converte stdin em argumentos; <code>-n</code>, <code>-I {}</code>, <code>-0</code> com <code>find -print0</code>.",
    "Here document (<code>&lt;&lt; FIM</code>) e <code>&lt;</code> como entradas; <code>$(cmd)</code> como substituição de comando."
  ],
  "commonMistakes": [
    "Usar <code>&gt;</code> querendo acrescentar e perder o conteúdo do arquivo (o certo é <code>&gt;&gt;</code>).",
    "Escrever <code>2&gt;&amp;1 &gt; arq</code> na ordem errada e ainda ver os erros na tela.",
    "Achar que o pipe também leva o stderr.",
    "Ler e escrever o mesmo arquivo na mesma linha (<code>sort a &gt; a</code>), o que o deixa vazio.",
    "Esperar que <code>rm</code> ou <code>cp</code> aceitem nomes pelo stdin sem <code>xargs</code>.",
    "Usar <code>xargs</code> com nomes que têm espaço sem <code>-print0</code> e <code>-0</code>."
  ],
  "tools": [
    "tee",
    "xargs",
    "stdin",
    "stdout",
    "stderr",
    "pipe",
    "redirecionamento",
    "here document"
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
      "title": "bash(1), seção Redirection",
      "url": "https://manpages.debian.org/bookworm/bash/bash.1.en.html",
      "note": "Todos os operadores de redirecionamento e here document."
    },
    {
      "type": "man",
      "title": "xargs(1)",
      "url": "https://manpages.debian.org/bookworm/findutils/xargs.1.en.html",
      "note": "Opções -n, -I, -0 e -p."
    },
    {
      "type": "man",
      "title": "tee(1)",
      "url": "https://manpages.debian.org/bookworm/coreutils/tee.1.en.html",
      "note": "Opções -a e -p."
    }
  ]
};

window.LESSON_CONTENT['lpi-103-5-processos'] = {
  "id": "lpi-103-5-processos",
  "title": "Criar, monitorar e finalizar processos",
  "tagline": "Jobs em primeiro e segundo plano, <em>nohup</em>, <em>ps</em>, <em>top</em>, sinais com <em>kill</em>, e sessões persistentes com <em>screen</em> e <em>tmux</em>.",
  "tags": [
    "processos",
    "jobs",
    "sinais"
  ],
  "intro": "Todo programa em execução é um <strong>processo</strong>, com um número (<strong>PID</strong>), um pai (<strong>PPID</strong>) e um estado. O shell também controla <strong>jobs</strong>, que são os processos que ele iniciou: dá para rodá-los em primeiro plano, mandá-los para o segundo plano, suspendê-los e retomá-los. Aqui você aprende a iniciar, acompanhar e encerrar processos, e a manter trabalhos vivos depois que a sessão termina. As sessões interativas abaixo foram capturadas de um terminal real, dentro de um contêiner <code>debian:12</code> (nelas, o bash imprime coisas como <code>[1] 20</code>, que não aparecem em scripts).",
  "sections": [
    {
      "id": "jobs",
      "title": "Primeiro e segundo plano: &amp;, jobs, fg, bg",
      "body": "<p>Um comando em <strong>primeiro plano</strong> ocupa o terminal até terminar. Colocar <code>&amp;</code> no fim da linha o inicia em <strong>segundo plano</strong> (<em>background</em>) e devolve o prompt na hora. O bash numera os jobs de 1 em diante e imprime <code>[número] PID</code>. O <code>Ctrl+Z</code> <em>suspende</em> o job em primeiro plano (envia <code>SIGTSTP</code>), e o <code>Ctrl+C</code> o interrompe (<code>SIGINT</code>).</p>\n<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>cmd &amp;</code></td><td>Inicia <code>cmd</code> em segundo plano.</td></tr>\n<tr><td><code>jobs</code></td><td>Lista os jobs da sessão (<code>-l</code> mostra os PIDs).</td></tr>\n<tr><td><code>fg %N</code></td><td>Traz o job N (ou o atual, sem argumento) para o primeiro plano.</td></tr>\n<tr><td><code>bg %N</code></td><td>Retoma em segundo plano um job suspenso.</td></tr>\n<tr><td><code>Ctrl+Z</code> / <code>Ctrl+C</code></td><td>Suspende / interrompe o job em primeiro plano.</td></tr>\n<tr><td><code>$!</code></td><td>PID do último processo enviado ao segundo plano.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ sleep 300 &amp;\n[1] 20\n$ sleep 400 &amp;\n[2] 24\n$ jobs\n[1]-  Running                 sleep 300 &amp;\n[2]+  Running                 sleep 400 &amp;\n$ sleep 2\n^Z\n[3]+  Stopped                 sleep 2\n$ jobs\n[1]   Running                 sleep 300 &amp;\n[2]-  Running                 sleep 400 &amp;\n[3]+  Stopped                 sleep 2\n$ bg %3\n[3]+ sleep 2 &amp;\n$ fg %1\nsleep 300\n^C\n[3]   Done                    sleep 2\n$ jobs\n[2]+  Running                 sleep 400 &amp;\n$ echo \"último PID em segundo plano: $!\"\núltimo PID em segundo plano: 31\n$</code></pre>\n<p>O sinal de mais em <code>[2]+</code> marca o job <em>atual</em> (o que o <code>fg</code> sem argumento traz) e o de menos, o anterior. O <code>jobs</code> só enxerga os jobs <strong>do próprio shell</strong>; processos de outras sessões aparecem no <code>ps</code>.</p>"
    },
    {
      "id": "nohup",
      "title": "Sobreviver ao logout: nohup",
      "body": "<p>Quando o terminal fecha, o shell manda <code>SIGHUP</code> (<em>hangup</em>) aos seus jobs, e eles morrem. O <code>nohup</code> executa o comando <strong>ignorando o SIGHUP</strong> e, se a saída padrão for um terminal, grava a saída em <code>nohup.out</code> no diretório atual. Combine com <code>&amp;</code> para o job continuar em segundo plano depois do logout.</p>\n<pre><code class=\"language-console\">$ nohup sleep 300 &amp;\n[1] 20\n$ nohup: ignoring input and appending output to 'nohup.out'\nls -l nohup.out\n-rw------- 1 root root 0 Dec  8 04:12 nohup.out\n$ pgrep -a -f 'sleep 300'\n20 sleep 300\n$ grep SigIgn /proc/$(pgrep -f 'sleep 300')/status\nSigIgn: 0000000000000001\n$</code></pre>\n<p>A linha <code>SigIgn</code> do <code>/proc/PID/status</code> é uma máscara de bits dos sinais ignorados; o bit menos significativo ligado (<code>...0001</code>) é o SIGHUP, ou seja, o processo realmente ignora o hangup.</p>\n<p>Alternativas que a prova também considera: <code>disown</code> (builtin do bash que tira o job da lista, para o shell não enviar o HUP) e as sessões persistentes <code>screen</code> e <code>tmux</code> (seção final).</p>"
    },
    {
      "id": "ps",
      "title": "Listar processos: ps",
      "body": "<p>O <code>ps</code> mostra uma <em>fotografia</em> dos processos no momento. Ele aceita dois estilos de opção, e os dois estão no exame: o estilo <strong>BSD</strong> (sem hífen, <code>ps aux</code>) e o estilo <strong>UNIX/POSIX</strong> (com hífen, <code>ps -ef</code>). Sem opções, mostra só os processos do terminal atual.</p>\n<table><thead><tr><th>Forma</th><th>O que mostra</th></tr></thead><tbody>\n<tr><td><code>ps</code></td><td>Processos do terminal atual.</td></tr>\n<tr><td><code>ps aux</code></td><td>Todos os processos, com usuário, %CPU, %MEM e comando completo (BSD).</td></tr>\n<tr><td><code>ps -ef</code></td><td>Todos os processos, no formato UNIX, com PPID.</td></tr>\n<tr><td><code>ps -u usuario</code></td><td>Processos de um usuário.</td></tr>\n<tr><td><code>ps -o campos</code></td><td>Escolhe as colunas (<code>pid,ppid,stat,ni,comm</code>).</td></tr>\n<tr><td><code>ps --sort=-%mem</code></td><td>Ordena (o <code>-</code> é decrescente).</td></tr>\n<tr><td><code>ps -C nome</code></td><td>Seleciona pelo nome do comando.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ ps\n    PID TTY          TIME CMD\n      1 ?        00:00:00 bash\n      7 ?        00:00:00 sleep\n      8 ?        00:00:00 sleep\n      9 ?        00:00:00 ps\n$ ps -ef\nUID          PID    PPID  C STIME TTY          TIME CMD\nroot           1       0 28 04:12 ?        00:00:00 bash\nroot           7       1  0 04:12 ?        00:00:00 sleep 300\nroot           8       1  0 04:12 ?        00:00:00 sleep 400\nroot          10       1  0 04:12 ?        00:00:00 ps -ef\n$ ps aux | head -3\nUSER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\nroot           1 27.2  0.0   3940  2892 ?        Ss   04:12   0:00 bash\nroot           7  0.0  0.0   2500  1420 ?        S    04:12   0:00 sleep 300\n$ ps -o pid,ppid,stat,ni,comm\n    PID    PPID STAT  NI COMMAND\n      1       0 Ss     0 bash\n      7       1 S      0 sleep\n      8       1 S      0 sleep\n     13       1 R      0 ps\n$ ps -C sleep -o pid,etime,comm\n    PID     ELAPSED COMMAND\n      7       00:00 sleep\n      8       00:00 sleep\n$ ps -eo pid,pcpu,comm --sort=-pcpu | head -3\n    PID %CPU COMMAND\n      1 25.0 bash\n      7  0.0 sleep</code></pre>\n<p>A coluna <code>STAT</code> (ou <code>S</code>) traz o estado: <code>R</code> executando ou pronto, <code>S</code> dormindo (espera interrompível, o mais comum), <code>D</code> dormindo sem poder ser interrompido (em geral, espera de E/S), <code>T</code> parado (suspenso com Ctrl+Z ou SIGSTOP) e <code>Z</code> <em>zumbi</em> (terminou, mas o pai ainda não coletou o status). Letras extras indicam, por exemplo, <code>s</code> líder de sessão e <code>+</code> primeiro plano. Os PIDs e tempos mudam a cada execução.</p>"
    },
    {
      "id": "top",
      "title": "Monitorar em tempo real: top, free e uptime",
      "body": "<p>O <code>top</code> atualiza a lista continuamente (a cada 3 segundos, por padrão). No topo, resume a carga, as tarefas, a CPU e a memória; abaixo, lista os processos. Como o <code>top</code> redesenha a tela, para capturá-lo em texto usa-se o modo em lote (<code>-b</code>) com uma só iteração (<code>-n 1</code>).</p>\n<pre><code class=\"language-console\">$ top -b -n 1 | head -12\ntop - 04:13:00 up  1:22,  0 user,  load average: 7.55, 4.56, 2.56\nTasks:   3 total,   1 running,   2 sleeping,   0 stopped,   0 zombie\n%Cpu(s): 50.0 us, 50.0 sy,  0.0 ni,  0.0 id,  0.0 wa,  0.0 hi,  0.0 si,  0.0 st \nMiB Mem :   7267.4 total,    721.8 free,   3285.7 used,   3700.5 buff/cache     \nMiB Swap:   4096.0 total,   4037.0 free,     59.0 used.   3981.8 avail Mem \n\n    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND\n      1 root      20   0    3940   2892   2632 S   0.0   0.0   0:00.07 bash\n      7 root      20   0    8444   4924   2944 R   0.0   0.1   0:00.00 top\n      8 root      20   0    2508   1304   1204 S   0.0   0.0   0:00.00 head</code></pre>\n<p>Isso é uma amostra: os números mudam a cada execução. Teclas dentro do <code>top</code> interativo:</p>\n<table><thead><tr><th>Tecla</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>q</code></td><td>Sai.</td></tr>\n<tr><td><code>k</code></td><td>Pede um PID e envia um sinal (<em>kill</em>).</td></tr>\n<tr><td><code>r</code></td><td>Pede um PID e muda o valor <em>nice</em> (<em>renice</em>, lição 103.6).</td></tr>\n<tr><td><code>P</code> / <code>M</code> / <code>T</code></td><td>Ordena por CPU / memória / tempo de CPU.</td></tr>\n<tr><td><code>1</code></td><td>Mostra cada CPU separadamente.</td></tr>\n<tr><td><code>h</code></td><td>Ajuda.</td></tr>\n</tbody></table>\n<p>O <code>uptime</code> diz há quanto tempo o sistema está ligado, quantos usuários há e a <strong>carga média</strong> (<em>load average</em>) dos últimos 1, 5 e 15 minutos. O <code>free</code> mostra a memória: <code>-h</code> usa unidades legíveis, <code>-m</code> megabytes. A coluna <code>available</code> estima quanto dá para usar sem trocar para o disco, e <code>buff/cache</code> é memória usada como cache, devolvida quando algum programa precisa.</p>\n<pre><code class=\"language-console\">$ uptime\n 04:13:01 up  1:22,  0 user,  load average: 7.55, 4.56, 2.56\n$ free -m\n               total        used        free      shared  buff/cache   available\nMem:            7267        3294         861         138        3552        3973\nSwap:           4095          59        4036\n$ free -h\n               total        used        free      shared  buff/cache   available\nMem:           7.1Gi       3.2Gi       873Mi       138Mi       3.5Gi       3.9Gi\nSwap:          4.0Gi        59Mi       3.9Gi</code></pre>\n<p>Para repetir um comando e ver a saída mudar, use o <code>watch</code>: ele executa o comando a cada 2 segundos (ou o valor de <code>-n</code>) e redesenha a tela. Sai com <code>Ctrl+C</code>.</p>\n<pre><code class=\"language-console\">[tela do watch]\nEvery 1.0s: date                          982b194a40a4: Tue Dec  8 04:13:07 2026\n\nTue Dec  8 04:13:07 UTC 2026</code></pre>"
    },
    {
      "id": "sinais",
      "title": "Sinais: kill, pkill, killall e pgrep",
      "body": "<p>Um <strong>sinal</strong> é uma mensagem curta enviada a um processo. O <code>kill</code> envia sinais (apesar do nome, o padrão <code>SIGTERM</code> só <em>pede</em> que o processo termine). O programa pode capturar a maioria dos sinais, exceto <code>SIGKILL</code> e <code>SIGSTOP</code>.</p>\n<table><thead><tr><th>Número</th><th>Nome</th><th>Efeito</th></tr></thead><tbody>\n<tr><td>1</td><td><code>SIGHUP</code></td><td>Desligamento do terminal; muitos serviços releem a configuração ao recebê-lo.</td></tr>\n<tr><td>2</td><td><code>SIGINT</code></td><td>Interrupção (<code>Ctrl+C</code>).</td></tr>\n<tr><td>9</td><td><code>SIGKILL</code></td><td>Morte imediata, não pode ser capturada nem ignorada; o processo não limpa nada.</td></tr>\n<tr><td>15</td><td><code>SIGTERM</code></td><td>Pedido educado de término (o padrão do <code>kill</code>).</td></tr>\n<tr><td>18</td><td><code>SIGCONT</code></td><td>Continua um processo parado.</td></tr>\n<tr><td>19</td><td><code>SIGSTOP</code></td><td>Para o processo (não pode ser capturado).</td></tr>\n<tr><td>20</td><td><code>SIGTSTP</code></td><td>Suspensão pelo terminal (<code>Ctrl+Z</code>).</td></tr>\n</tbody></table>\n<p>Os números acima valem para o Linux em x86 e ARM (alguns, como o 18 a 20, variam em outras arquiteturas); o <code>kill -l</code> lista todos.</p>\n<pre><code class=\"language-console\">$ kill -l | head -3\n 1) SIGHUP\t 2) SIGINT\t 3) SIGQUIT\t 4) SIGILL\t 5) SIGTRAP\n 6) SIGABRT\t 7) SIGBUS\t 8) SIGFPE\t 9) SIGKILL\t10) SIGUSR1\n11) SIGSEGV\t12) SIGUSR2\t13) SIGPIPE\t14) SIGALRM\t15) SIGTERM\n$ bash -c 'sleep 300 &amp; kill $!; wait $!; echo \"status: $?\"'\nstatus: 143\n$ bash -c 'sleep 300 &amp; kill -9 $!; wait $!; echo \"status: $?\"' 2&gt;/dev/null\nstatus: 137\n$ sleep 300 &amp; sleep 0.3; kill -SIGSTOP $!; ps -o pid,stat,comm -p $!; kill -CONT $!; ps -o pid,stat,comm -p $!; kill $!\n    PID STAT COMMAND\n     13 T    sleep\n    PID STAT COMMAND\n     13 S    sleep</code></pre>\n<p>O status de saída de um processo morto por sinal é 128 + o número do sinal: 143 para SIGTERM e 137 para SIGKILL. Sintaxes aceitas: <code>kill -9 PID</code>, <code>kill -KILL PID</code>, <code>kill -s KILL PID</code>. Para o <code>kill</code>, os alvos podem ser PIDs ou jobs (<code>kill %1</code>).</p>\n<p>Quando você só sabe o nome do programa, use as variantes: <code>pgrep</code> <strong>procura</strong> processos pelo nome e imprime os PIDs (<code>-l</code> mostra o nome, <code>-a</code> a linha de comando completa, <code>-u</code> filtra por usuário), <code>pkill</code> envia o sinal aos que combinam e <code>killall</code> faz o mesmo exigindo o nome exato do processo.</p>\n<pre><code class=\"language-console\">$ pgrep sleep | wc -l\n3\n$ pgrep -a sleep\n7 sleep 300\n8 sleep 301\n9 sleep 302\n$ pkill -f 'sleep 301'\n$ pgrep -a sleep\n7 sleep 300\n9 sleep 302\n$ killall sleep\n$ pgrep sleep; echo \"status: $?\"\nstatus: 1</code></pre>\n<div class=\"callout warn\"><strong>ARMADILHA</strong>O <code>pkill</code> casa por <em>padrão</em> (expressão regular no nome), então <code>pkill sh</code> pode atingir muito mais do que se queria. O <code>killall</code> casa o nome exato; no Solaris, porém, o <code>killall</code> antigo derruba <em>todos</em> os processos, o que a prova eventualmente lembra.</div>"
    },
    {
      "id": "persistentes",
      "title": "Sessões que sobrevivem: screen e tmux",
      "body": "<p>O <code>screen</code> e o <code>tmux</code> são <strong>multiplexadores de terminal</strong>: criam sessões que continuam rodando no servidor mesmo que a conexão (por exemplo, o SSH) caia, e que você pode <em>desanexar</em> e reanexar depois. Dentro de uma sessão cabem várias janelas. Para a prova, os dois comandos que importam são criar e reanexar:</p>\n<table><thead><tr><th>Ação</th><th>screen</th><th>tmux</th></tr></thead><tbody>\n<tr><td>Nova sessão nomeada</td><td><code>screen -S nome</code></td><td><code>tmux new -s nome</code></td></tr>\n<tr><td>Desanexar</td><td><code>Ctrl+A</code> depois <code>d</code></td><td><code>Ctrl+B</code> depois <code>d</code></td></tr>\n<tr><td>Listar sessões</td><td><code>screen -ls</code></td><td><code>tmux ls</code></td></tr>\n<tr><td>Reanexar</td><td><code>screen -r nome</code></td><td><code>tmux attach -t nome</code></td></tr>\n<tr><td>Nova janela</td><td><code>Ctrl+A</code> depois <code>c</code></td><td><code>Ctrl+B</code> depois <code>c</code></td></tr>\n</tbody></table>\n<p>O prefixo (<code>Ctrl+A</code> no screen, <code>Ctrl+B</code> no tmux) avisa o programa de que a próxima tecla é um comando dele. Sessões criadas já desanexadas, como em um script:</p>\n<pre><code class=\"language-console\">$ tmux new-session -d -s trabalho 'sleep 300'\n$ tmux ls | sed 's/ (created.*//'\ntrabalho: 1 windows\n$ screen -dmS outro sleep 300\n$ screen -ls | grep -v Socket\nThere is a screen on:\n\t15.outro\t(12/08/26 04:13:10)\t(Detached)</code></pre>"
    }
  ],
  "examFocus": [
    "Sintaxe de jobs: <code>&amp;</code>, <code>jobs</code>, <code>fg %N</code>, <code>bg %N</code>, <code>Ctrl+Z</code> (suspende) e <code>Ctrl+C</code> (interrompe).",
    "<code>nohup</code> ignora SIGHUP e grava em <code>nohup.out</code>; <code>disown</code> e multiplexadores são alternativas.",
    "<code>ps aux</code> (BSD) e <code>ps -ef</code> (UNIX): saber as colunas e os estados R, S, D, T, Z.",
    "Teclas do <code>top</code>: <code>k</code> mata, <code>r</code> muda o nice, <code>P</code> e <code>M</code> ordenam; <code>free</code>, <code>uptime</code> e carga média.",
    "Sinais: 1 HUP, 2 INT, 9 KILL, 15 TERM (padrão), 18 CONT, 19 STOP; SIGKILL e SIGSTOP não podem ser capturados.",
    "<code>pgrep</code>, <code>pkill</code> e <code>killall</code> trabalham por nome; <code>pgrep -a</code> mostra a linha de comando.",
    "<code>screen</code> e <code>tmux</code>: criar, desanexar, listar e reanexar sessões."
  ],
  "commonMistakes": [
    "Achar que <code>kill</code> sempre mata: o padrão é SIGTERM, que o programa pode ignorar; <code>kill -9</code> é o último recurso.",
    "Esquecer o <code>&amp;</code> em <code>nohup comando</code> e ficar com o terminal preso.",
    "Esperar que <code>jobs</code> liste processos de outros terminais ou usuários.",
    "Confundir <code>Ctrl+Z</code> (suspende o job, que continua na memória) com <code>Ctrl+C</code> (interrompe).",
    "Usar <code>kill -9</code> como primeira opção: o processo não faz limpeza e pode deixar arquivos temporários e travas.",
    "Esquecer que o <code>pkill</code> casa por padrão e derrubar processos além do desejado."
  ],
  "tools": [
    "&",
    "bg",
    "fg",
    "jobs",
    "kill",
    "nohup",
    "ps",
    "top",
    "free",
    "uptime",
    "pgrep",
    "pkill",
    "killall",
    "watch",
    "screen",
    "tmux"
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
      "title": "ps(1)",
      "url": "https://manpages.debian.org/bookworm/procps/ps.1.en.html",
      "note": "Estilos BSD e UNIX, campos de saída e estados."
    },
    {
      "type": "man",
      "title": "signal(7)",
      "url": "https://manpages.debian.org/bookworm/manpages/signal.7.en.html",
      "note": "Lista de sinais e seus números."
    },
    {
      "type": "man",
      "title": "tmux(1)",
      "url": "https://manpages.debian.org/bookworm/tmux/tmux.1.en.html",
      "note": "Sessões, janelas e painéis."
    }
  ]
};

window.LESSON_CONTENT['lpi-103-6-prioridades'] = {
  "id": "lpi-103-6-prioridades",
  "title": "Modificar a prioridade de execução de um processo",
  "tagline": "O valor <em>nice</em> de -20 a 19, o padrão 0, e como mudar a prioridade de um processo novo (<em>nice</em>) ou já em execução (<em>renice</em> e <em>top</em>).",
  "tags": [
    "nice",
    "renice",
    "prioridade"
  ],
  "intro": "Quando vários processos disputam a CPU, o escalonador do kernel decide quem roda. Você influencia essa decisão com o valor <strong>nice</strong> (\"gentileza\") do processo: quanto <em>maior</em> o número, mais gentil o processo e <em>menor</em> a prioridade dele. Os blocos executados rodaram em um contêiner <code>debian:12</code>. Nota: por padrão, o Docker não dá ao root a capacidade <code>CAP_SYS_NICE</code>, necessária para valores negativos, então o bloco do root liga essa capacidade (em um Linux comum, o root já tem esse poder).",
  "sections": [
    {
      "id": "nice",
      "title": "O valor nice e a prioridade padrão",
      "body": "<p>Todo processo tem um valor nice de <strong>-20</strong> (prioridade máxima, \"menos gentil\") até <strong>19</strong> (prioridade mínima, \"mais gentil\"). O padrão de um processo novo é <strong>0</strong>: ele <em>herda</em> o valor do processo pai, e o shell normalmente tem nice 0.</p>\n<table><thead><tr><th>Nice</th><th>Significado</th></tr></thead><tbody>\n<tr><td><code>-20</code></td><td>Prioridade mais alta (só o root pode usar valores negativos).</td></tr>\n<tr><td><code>0</code></td><td>Padrão.</td></tr>\n<tr><td><code>19</code></td><td>Prioridade mais baixa: roda quando ninguém mais precisa da CPU.</td></tr>\n</tbody></table>\n<div class=\"callout warn\"><strong>ARMADILHA</strong>Nice <strong>baixo</strong> (negativo) significa prioridade <strong>alta</strong>. A intuição de \"número maior, mais importante\" está invertida aqui.</div>"
    },
    {
      "id": "iniciar",
      "title": "Iniciar com outra prioridade: nice",
      "body": "<p>O <code>nice -n valor comando</code> inicia o comando com o nice do shell <strong>somado</strong> ao valor. Sem <code>-n</code> e sem comando, o <code>nice</code> apenas imprime o valor atual. Sem <code>-n</code>, mas com comando, o incremento padrão é <strong>10</strong>.</p>\n<pre><code class=\"language-console\">$ nice\n0\n$ nice -n 5 nice\n5\n$ nice nice\n10\n$ nice -n 19 nice\n19\n$ nice -10 nice\n10</code></pre>\n<p>Observe: <code>nice nice</code> mostra 10, ou seja, o incremento padrão. A forma antiga <code>nice -10 comando</code> também <strong>soma 10</strong> (o hífen faz parte do número, e não é um sinal negativo). Para um valor negativo, escreve-se <code>nice -n -10 comando</code> (a forma antiga é <code>nice --10 comando</code>, com dois hifens), e só o root consegue:</p>\n<pre><code class=\"language-console\">$ nice -n -10 nice\n-10\n$ nice -n -20 nice\n-20\n$ nice --10 nice\n-10</code></pre>\n<p>Se um usuário comum tentar, o comando falha com <code>Permission denied</code>, mas ainda executa o programa com o valor possível:</p>\n<pre><code class=\"language-console\">$ nice -n -5 nice\nnice: cannot set niceness: Permission denied\n0</code></pre>"
    },
    {
      "id": "renice",
      "title": "Mudar um processo em execução: renice",
      "body": "<p>O <code>renice</code> muda o nice de processos que já estão rodando. Diferente do <code>nice -n</code>, o valor do <code>renice</code> é <strong>absoluto</strong>: <code>renice -n 5</code> deixa o processo com nice 5, qualquer que fosse o anterior. Escolhe-se o alvo com <code>-p</code> (PID, o padrão), <code>-g</code> (grupo de processos) ou <code>-u</code> (todos os processos de um usuário).</p>\n<pre><code class=\"language-console\">$ sleep 300 &amp;\n$ ps -o pid,ni,comm -p $!\n    PID  NI COMMAND\n      7   0 sleep\n$ renice -n 5 -p $!\n7 (process ID) old priority 0, new priority 5\n$ ps -o pid,ni,comm -p $!\n    PID  NI COMMAND\n      7   5 sleep\n$ renice -n -2 -p $!\n7 (process ID) old priority 5, new priority -2\n$ renice 10 $!\n7 (process ID) old priority -2, new priority 10\n$ ps -o pid,ni,comm -p $!\n    PID  NI COMMAND\n      7  10 sleep</code></pre>\n<p>A forma antiga <code>renice 10 PID</code> (sem <code>-n</code> e <code>-p</code>) continua valendo. Já as regras de permissão são parte da prova:</p>\n<ul>\n<li>Um usuário comum pode <strong>aumentar</strong> o nice dos <em>próprios</em> processos (ficar mais gentil), mas <strong>não pode diminuí-lo</strong>, nem voltar atrás depois de aumentar.</li>\n<li>Só o root pode usar valores negativos e mexer em processos de outros usuários.</li>\n</ul>\n<pre><code class=\"language-console\">$ sleep 300 &amp;\n$ renice -n 5 -p $!\n7 (process ID) old priority 0, new priority 5\n$ renice -n 3 -p $!\nrenice: failed to set priority for 7 (process ID): Permission denied\n$ renice -n 5 -u tux\n1000 (user ID) old priority 0, new priority 5</code></pre>\n<p>Na saída acima, o primeiro <code>renice</code> funciona, e o segundo (de 5 para 3, ou seja, menos gentil) é recusado. O <code>-u tux</code> mexe em todos os processos do usuário, inclusive no shell, que passa para o nice 5 e é o pai de tudo o que for iniciado depois.</p>"
    },
    {
      "id": "ver",
      "title": "Ver e mudar pelo ps e pelo top",
      "body": "<p>O <code>ps</code> mostra o valor nice com <code>-l</code> (coluna <code>NI</code>) ou com <code>-o ni</code>. O <code>top</code> tem duas colunas ligadas ao tema: <code>NI</code> (o nice) e <code>PR</code> (a prioridade interna do escalonador). Para processos normais, <code>PR = 20 + NI</code>; assim, o nice 0 aparece como <code>PR 20</code> e o nice 10 como <code>PR 30</code>. Processos de tempo real aparecem com <code>PR</code> negativo ou <code>rt</code>.</p>\n<pre><code class=\"language-console\">$ ps -l -C sleep\nF S   UID     PID    PPID  C PRI  NI ADDR SZ WCHAN  TTY          TIME CMD\n4 S     0       8       1  0  90  10 -   625 hrtime ?        00:00:00 sleep\n$ top -b -n 1 -p $(pgrep -f 'sleep 300') | tail -2\n    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND\n      8 root      30  10    2500   1428   1328 S   0.0   0.0   0:00.00 sleep</code></pre>\n<p>Os números absolutos da coluna <code>PRI</code> do <code>ps</code> mudam conforme o formato escolhido (o <code>ps -l</code> e o <code>ps -o pri</code> usam escalas diferentes); por isso a prova sempre se apoia no <code>NI</code> e na regra <code>PR = 20 + NI</code> do <code>top</code>. Dentro do <code>top</code> interativo, a tecla <code>r</code> pede o PID e o novo nice, como um <code>renice</code> embutido.</p>"
    }
  ],
  "examFocus": [
    "O nice vai de -20 a 19; o padrão é 0; menor nice significa maior prioridade.",
    "<code>nice -n N comando</code> soma N ao nice atual; sem <code>-n</code> o incremento é 10; <code>nice</code> sozinho imprime o valor atual.",
    "<code>renice -n N -p PID</code> define o valor absoluto; <code>-u</code> atua por usuário, <code>-g</code> por grupo.",
    "Usuário comum só aumenta o nice dos próprios processos; negativos e processos alheios são do root.",
    "Colunas <code>NI</code> e <code>PR</code> do <code>top</code> (<code>PR = 20 + NI</code>), <code>ps -l</code> e a tecla <code>r</code> do <code>top</code>."
  ],
  "commonMistakes": [
    "Achar que valor maior de nice dá mais prioridade (é o contrário).",
    "Esperar que <code>nice -n 5</code> <em>defina</em> o valor 5: ele <em>soma</em> 5 ao atual; quem define é o <code>renice</code>.",
    "Escrever <code>nice -10 comando</code> querendo prioridade alta: isso soma 10 (use <code>-n -10</code>, como root).",
    "Tentar diminuir o nice de um processo sendo usuário comum.",
    "Confundir o nice com o <code>PR</code> do <code>top</code>."
  ],
  "tools": [
    "nice",
    "ps",
    "renice",
    "top"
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
      "title": "nice(1)",
      "url": "https://manpages.debian.org/bookworm/coreutils/nice.1.en.html",
      "note": "Incremento padrão e faixa de valores."
    },
    {
      "type": "man",
      "title": "renice(1)",
      "url": "https://manpages.debian.org/bookworm/bsdextrautils/renice.1.en.html",
      "note": "Opções -n, -p, -g, -u e as regras de permissão."
    }
  ]
};

window.LESSON_CONTENT['lpi-103-7-regex'] = {
  "id": "lpi-103-7-regex",
  "title": "Procurar em arquivos de texto usando expressões regulares",
  "tagline": "<em>grep</em>, <em>egrep</em>, <em>fgrep</em> e <em>sed</em> com expressões regulares básicas e estendidas: âncoras, classes, quantificadores e substituição.",
  "tags": [
    "regex",
    "grep",
    "sed"
  ],
  "intro": "Uma <strong>expressão regular</strong> (<em>regex</em>) é um padrão que descreve conjuntos de textos. Com ela, o <code>grep</code> procura linhas e o <code>sed</code> troca ou apaga trechos. A prova cobra os elementos da notação (âncoras, classes, quantificadores), a diferença entre as expressões <strong>básicas</strong> (BRE) e as <strong>estendidas</strong> (ERE), e o uso dessas ferramentas em arquivos e árvores de diretórios. O manual de referência é o <code>regex(7)</code>. Os blocos executados rodaram em um contêiner <code>debian:12</code> (GNU grep 3.8 e GNU sed 4.9).",
  "sections": [
    {
      "id": "elementos",
      "title": "Os elementos da notação",
      "body": "<table><thead><tr><th>Elemento</th><th>Significado</th></tr></thead><tbody>\n<tr><td><code>.</code></td><td>Qualquer caractere (um só).</td></tr>\n<tr><td><code>^</code></td><td>Âncora: início da linha.</td></tr>\n<tr><td><code>$</code></td><td>Âncora: fim da linha.</td></tr>\n<tr><td><code>[abc]</code></td><td>Um dos caracteres da lista. Faixas: <code>[a-z]</code>, <code>[0-9]</code>.</td></tr>\n<tr><td><code>[^abc]</code></td><td>Qualquer caractere <em>fora</em> da lista.</td></tr>\n<tr><td><code>[[:digit:]]</code></td><td>Classes POSIX: <code>[:alpha:]</code>, <code>[:digit:]</code>, <code>[:alnum:]</code>, <code>[:upper:]</code>, <code>[:lower:]</code>, <code>[:space:]</code>, <code>[:punct:]</code>. Valem <em>dentro</em> dos colchetes.</td></tr>\n<tr><td><code>*</code></td><td>Quantificador: zero ou mais do item anterior.</td></tr>\n<tr><td><code>\\&lt;</code> e <code>\\&gt;</code></td><td>Início e fim de palavra (extensão GNU). O <code>\\b</code> marca qualquer limite de palavra.</td></tr>\n<tr><td><code>\\</code></td><td>Escapa o próximo caractere (<code>\\.</code> é um ponto literal).</td></tr>\n</tbody></table>\n<p>Atenção: as expressões regulares <strong>não</strong> são curingas do shell. No shell, <code>*</code> significa \"qualquer coisa\"; na regex, <code>*</code> repete o item anterior, e o \"qualquer coisa\" é <code>.*</code>. Por isso as regex devem ir entre aspas simples, para o shell não as interpretar.</p>"
    },
    {
      "id": "bre-ere",
      "title": "Básicas e estendidas",
      "body": "<p>Os dois dialetos têm o mesmo poder, mas diferem em <strong>quais símbolos precisam de barra invertida</strong>. Nas BRE (padrão do <code>grep</code> e do <code>sed</code>), os operadores <code>? + | ( ) { }</code> são <em>literais</em> a menos que escapados (no GNU). Nas ERE (<code>grep -E</code>, <code>egrep</code>, <code>sed -E</code>), eles já são operadores.</p>\n<table><thead><tr><th>Função</th><th>BRE (GNU)</th><th>ERE</th></tr></thead><tbody>\n<tr><td>Uma ou mais vezes</td><td><code>a\\+</code></td><td><code>a+</code></td></tr>\n<tr><td>Zero ou uma vez</td><td><code>a\\?</code></td><td><code>a?</code></td></tr>\n<tr><td>Alternativa (ou)</td><td><code>a\\|b</code></td><td><code>a|b</code></td></tr>\n<tr><td>Grupo</td><td><code>\\(ab\\)</code></td><td><code>(ab)</code></td></tr>\n<tr><td>Repetição exata</td><td><code>a\\{2,3\\}</code></td><td><code>a{2,3}</code></td></tr>\n<tr><td>Referência ao grupo</td><td><code>\\1</code></td><td><code>\\1</code></td></tr>\n</tbody></table>\n<p>Em uma BRE, <code>*</code> no começo da expressão ou depois de <code>\\(</code> é literal. Em qualquer dialeto, as âncoras <code>^</code> e <code>$</code> só têm esse papel nas pontas (em uma BRE, no meio da expressão elas são literais).</p>"
    },
    {
      "id": "grep",
      "title": "grep, egrep e fgrep",
      "body": "<p>O <code>grep</code> imprime as linhas que casam com o padrão. As variantes: <code>grep -E</code> (equivale ao <code>egrep</code>) usa ERE, e <code>grep -F</code> (equivale ao <code>fgrep</code>) trata o padrão como texto <strong>fixo</strong>, sem regex, o que é rápido e seguro para buscar pontos e colchetes literais. As opções mais cobradas:</p>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-i</code></td><td>Ignora maiúsculas e minúsculas.</td></tr>\n<tr><td><code>-v</code></td><td>Inverte: mostra as linhas que <em>não</em> casam.</td></tr>\n<tr><td><code>-n</code></td><td>Mostra o número da linha.</td></tr>\n<tr><td><code>-c</code></td><td>Só conta as linhas que casam.</td></tr>\n<tr><td><code>-o</code></td><td>Mostra só o trecho que casou.</td></tr>\n<tr><td><code>-w</code> / <code>-x</code></td><td>Casa palavra inteira / linha inteira.</td></tr>\n<tr><td><code>-r</code></td><td>Recursivo: percorre os diretórios. <code>-l</code> lista só os nomes dos arquivos que casam.</td></tr>\n<tr><td><code>-e padrão</code></td><td>Define o padrão (útil para vários, ou quando começa com hífen).</td></tr>\n<tr><td><code>-A N</code>, <code>-B N</code>, <code>-C N</code></td><td>Mostra N linhas depois, antes ou em volta.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ grep root passwd.txt\nroot:x:0:0:root:/root:/bin/bash\n$ grep -c bash passwd.txt\n2\n$ grep -v nologin passwd.txt | head -2\nroot:x:0:0:root:/root:/bin/bash\ntux:x:1000:1000:Tux:/home/tux:/bin/bash\n$ grep -n '^tux' passwd.txt\n3:tux:x:1000:1000:Tux:/home/tux:/bin/bash\n$ grep 'sh$' passwd.txt\nroot:x:0:0:root:/root:/bin/bash\ntux:x:1000:1000:Tux:/home/tux:/bin/bash\nana:x:1001:1001:Ana:/home/ana:/bin/sh\n$ grep -i 'ANA' passwd.txt\nana:x:1001:1001:Ana:/home/ana:/bin/sh\n$ grep -o '[0-9][0-9]*' passwd.txt | head -4\n0\n0\n1\n1\n$ grep '^[a-z]*:x:100[01]' passwd.txt\ntux:x:1000:1000:Tux:/home/tux:/bin/bash\nana:x:1001:1001:Ana:/home/ana:/bin/sh\n$ grep -w 'daemon' passwd.txt | cut -d: -f1\ndaemon</code></pre>\n<p>Com ERE, a alternativa e as repetições ficam mais legíveis:</p>\n<pre><code class=\"language-console\">$ grep -E 'tux|ana' passwd.txt | cut -d: -f1\ntux\nana\n$ grep 'tux\\|ana' passwd.txt | cut -d: -f1\ntux\nana\n$ grep -E '^[a-z]+:x:[0-9]{4}:' passwd.txt | cut -d: -f1\ntux\nana\n$ grep -E '(bash|sh)$' passwd.txt | cut -d: -f1\nroot\ntux\nana\n$ grep -E 'root' passwd.txt | wc -l\n1</code></pre>\n<p>O <code>egrep</code> e o <code>fgrep</code> ainda existem no Debian 12, mas o projeto GNU os considera obsoletos. Na prova, eles aparecem como sinônimos de <code>grep -E</code> e <code>grep -F</code>.</p>\n<pre><code class=\"language-console\">$ egrep 'a.b' pt.txt\na.b\naxb\n$ grep -F 'a.b' pt.txt\na.b\n$ grep 'a\\.b' pt.txt\na.b</code></pre>\n<p>O <code>-F</code> e o escape <code>\\.</code> encontram só o ponto literal, enquanto <code>a.b</code> como regex casa também <code>axb</code>.</p>"
    },
    {
      "id": "arvore",
      "title": "Buscar em arquivos e diretórios",
      "body": "<p>Com <code>-r</code> (ou <code>-R</code>) o <code>grep</code> desce a árvore, e <code>-l</code> mostra só o nome dos arquivos. Isso o torna a ferramenta para \"em que arquivo de configuração aparece esta opção?\". Para decidir <em>quais</em> arquivos olhar, combine com <code>find</code> e <code>xargs</code>. As opções <code>--include</code> e <code>--exclude</code> filtram por nome.</p>\n<pre><code class=\"language-console\">$ grep -r 'Port' cfg\ncfg/notas.txt:Port 99\ncfg/sshd.conf:Port 22\n$ grep -rl 'Port' cfg\ncfg/notas.txt\ncfg/sshd.conf\n$ grep -rli 'port' cfg --include='*.conf'\ncfg/sshd.conf\ncfg/sub/web.conf\n$ grep -rc 'port' cfg\ncfg/notas.txt:0\ncfg/sshd.conf:0\ncfg/sub/web.conf:1\n$ find cfg -name '*.conf' | xargs grep -h '^Port'\nPort 22</code></pre>\n<p>Observe que o <code>-i</code> fez o <code>port=80</code> aparecer, e que o <code>grep -rc</code> conta por arquivo (alguns com zero). A ordem de listagem de <code>-r</code> segue o diretório e pode variar.</p>"
    },
    {
      "id": "sed",
      "title": "Substituir e apagar com sed",
      "body": "<p>O <code>sed 's/regex/novo/flags'</code> substitui. Flags importantes: <code>g</code> (todas as ocorrências da linha), <code>I</code> (ignora maiúsculas, GNU), <code>p</code> (imprime, com <code>-n</code>) e um número (só a N-ésima ocorrência). No texto novo, <code>&amp;</code> representa o trecho casado e <code>\\1</code>, <code>\\2</code>... os grupos. O separador não precisa ser <code>/</code>: <code>s|/usr|/opt|</code> evita escapar barras. <code>-E</code> liga as ERE. Endereços limitam onde o comando atua: <code>3d</code> (linha 3), <code>/regex/d</code> (linhas que casam), <code>2,4p</code>, <code>$d</code> (última linha).</p>\n<pre><code class=\"language-console\">$ sed 's/bash/zsh/' passwd.txt | cut -d: -f1,7\nroot:/bin/zsh\ntux:/bin/zsh\nana:/bin/sh\n$ sed 's/root/RAIZ/' passwd.txt | head -1\nRAIZ:x:0:0:root:/root:/bin/bash\n$ sed 's/root/RAIZ/g' passwd.txt | head -1\nRAIZ:x:0:0:RAIZ:/RAIZ:/bin/bash\n$ sed '/^tux/d' passwd.txt | cut -d: -f1\nroot\nana\n$ sed -n '/^ana/p' passwd.txt | cut -d: -f1\nana\n$ sed -n '2p' passwd.txt | cut -d: -f1\ntux\n$ sed -E 's/^([a-z]+):.*:(.*)$/\\1 usa \\2/' passwd.txt\nroot usa /bin/bash\ntux usa /bin/bash\nana usa /bin/sh\n$ sed 's|/home|/dados|' passwd.txt | cut -d: -f6\n/root\n/dados/tux\n/dados/ana\n$ sed 's/[0-9]\\+/N/g' passwd.txt | head -1\nroot:x:N:N:root:/root:/bin/bash\n$ sed -E 's/[0-9]+/N/g' passwd.txt | head -1\nroot:x:N:N:root:/root:/bin/bash\n$ sed 's/a/[&amp;]/' passwd.txt | head -1\nroot:x:0:0:root:/root:/bin/b[a]sh</code></pre>\n<p>A opção <code>-i</code> edita o arquivo no lugar. Com um sufixo (<code>-i.bak</code>), o sed guarda uma cópia do original:</p>\n<pre><code class=\"language-console\">$ sed -i.bak 's/^Port 22/Port 2222/' conf.txt\n$ cat conf.txt\nPort 2222\n#Banner x\nPort 80\n$ cat conf.txt.bak\nPort 22\n#Banner x\nPort 80\n$ sed -i '/^#/d' conf.txt; cat conf.txt\nPort 2222\nPort 80</code></pre>"
    },
    {
      "id": "armadilhas",
      "title": "Cuidados: ganância e dialeto",
      "body": "<p>Os quantificadores são <strong>gananciosos</strong>: pegam o máximo possível. <code>.*</code> em <code>a.*b</code> vai até o <em>último</em> <code>b</code> da linha. E, como as regex vão para o shell antes de ir para o programa, aspas simples são quase obrigatórias.</p>\n<pre><code class=\"language-console\">$ echo 'foo bar boo' | sed 's/f.*o/X/'\nX\n$ echo 'foo bar boo' | sed 's/fo*/X/'\nX bar boo\n$ echo 'a+b' | grep -E 'a+b'\n$ echo 'a+b' | grep 'a+b'\na+b\n$ echo 'aab' | grep 'a\\+b'\naab\n$ echo 'aab' | grep -E 'a+b'\naab</code></pre>\n<p>No primeiro caso, o <code>.*</code> engoliu tudo até o <em>último</em> <code>o</code> da linha e sobrou só o <code>X</code>; no segundo, <code>o*</code> parou no primeiro grupo de <code>o</code>. Nos quatro últimos comandos, repare no dialeto: em ERE, <code>a+b</code> quer um ou mais <code>a</code> seguidos de <code>b</code>, por isso não casa o texto literal <code>a+b</code>; em BRE, o mesmo <code>a+b</code> é o texto literal, e o operador exige <code>\\+</code>.</p>"
    }
  ],
  "examFocus": [
    "Âncoras <code>^</code> e <code>$</code>; o ponto <code>.</code>; listas <code>[abc]</code>, negação <code>[^abc]</code> e classes <code>[[:digit:]]</code>.",
    "BRE exige barra em <code>\\+ \\? \\| \\( \\) \\{ \\}</code>; ERE (<code>grep -E</code>, <code>egrep</code>, <code>sed -E</code>) usa sem barra.",
    "<code>egrep</code> é <code>grep -E</code>; <code>fgrep</code> é <code>grep -F</code> (texto fixo, sem regex).",
    "Opções do grep: <code>-i -v -n -c -o -w -x -r -l -e -A -B -C</code>.",
    "<code>sed 's/a/b/g'</code>, <code>&amp;</code> e <code>\\1</code> no texto novo, <code>d</code> e <code>p</code> com endereços, <code>-i</code> e <code>-n</code>.",
    "Regex não é glob: <code>*</code> repete o item anterior; o equivalente a \"qualquer coisa\" é <code>.*</code>. Consulte o <code>regex(7)</code>."
  ],
  "commonMistakes": [
    "Esquecer as aspas simples e deixar o shell expandir <code>*</code>, <code>$</code> ou <code>?</code>.",
    "Usar <code>+</code>, <code>?</code> ou <code>|</code> em BRE sem a barra e estranhar que não funcionam (ou esquecer <code>-E</code>).",
    "Trocar glob por regex: <code>grep *.txt</code> não faz o que parece.",
    "Esquecer o <code>g</code> no <code>s///</code> e substituir só a primeira ocorrência.",
    "Esquecer de escapar o ponto: <code>a.b</code> casa também <code>axb</code>.",
    "Não lembrar que o <code>.*</code> é ganancioso."
  ],
  "tools": [
    "grep",
    "egrep",
    "fgrep",
    "sed",
    "regex(7)"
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
      "title": "regex(7)",
      "url": "https://manpages.debian.org/bookworm/manpages/regex.7.en.html",
      "note": "Descrição das expressões regulares básicas e estendidas."
    },
    {
      "type": "man",
      "title": "grep(1)",
      "url": "https://manpages.debian.org/bookworm/grep/grep.1.en.html",
      "note": "Opções e a seção sobre expressões regulares."
    },
    {
      "type": "doc",
      "title": "GNU sed manual",
      "url": "https://www.gnu.org/software/sed/manual/sed.html",
      "note": "Comando s, endereços e a opção -i."
    }
  ]
};

window.LESSON_CONTENT['lpi-103-8-vi'] = {
  "id": "lpi-103-8-vi",
  "title": "Edição básica de arquivos com o vi",
  "tagline": "Os modos do vi (comando, inserção e última linha), a navegação, a edição, a busca e a variável <em>EDITOR</em>, com telas reais capturadas.",
  "tags": [
    "vi",
    "editor",
    "vim"
  ],
  "intro": "O <strong>vi</strong> está presente em praticamente todo sistema Unix, inclusive nos que não têm mais nada para editar texto. Por isso a prova cobra o básico: saber <em>entrar</em> e <em>sair</em> do editor, mover o cursor, inserir, apagar, copiar, colar e buscar. A chave para o vi é entender que ele tem <strong>modos</strong>, e que a mesma tecla faz coisas diferentes em cada um. Nas distribuições atuais, o <code>vi</code> costuma ser o <strong>vim</strong>. As telas abaixo foram capturadas de um terminal real (com 8 linhas de altura, para ficar curto) em um contêiner <code>debian:12</code>, com <code>vi -u NONE -N</code> (sem configuração pessoal), e o cursor, que o texto capturado não mostra, é descrito na frase seguinte.",
  "sections": [
    {
      "id": "modos",
      "title": "Os modos do vi",
      "body": "<table><thead><tr><th>Modo</th><th>Como entrar</th><th>Para quê</th></tr></thead><tbody>\n<tr><td><strong>Comando</strong> (ou normal)</td><td>É o modo inicial. De qualquer outro, <code>Esc</code>.</td><td>Mover, apagar, copiar, colar, desfazer. As teclas são comandos, e não texto.</td></tr>\n<tr><td><strong>Inserção</strong></td><td>Teclas <code>i</code>, <code>a</code>, <code>o</code> etc. (veja abaixo).</td><td>Digitar texto de verdade.</td></tr>\n<tr><td><strong>Última linha</strong> (<em>ex</em>)</td><td>No modo comando, digite <code>:</code> (ou <code>/</code> e <code>?</code> para buscar).</td><td>Gravar, sair, buscar e substituir. Termina com <code>Enter</code>.</td></tr>\n</tbody></table>\n<div class=\"callout tip\"><strong>DICA</strong>Em dúvida sobre o modo em que está, aperte <code>Esc</code> uma ou duas vezes: isso sempre leva ao modo comando. É o primeiro reflexo a criar.</div>\n<pre><code class=\"language-console\">[ao abrir (modo comando)]\nprimeira linha\nsegunda linha\nterceira linha\nquarta linha\nquinta linha\n~\n~\n\"exemplo.txt\" 5L, 70B\n[depois de i (modo inserção)]\nprimeira linha\nsegunda linha\nterceira linha\nquarta linha\nquinta linha\n~\n~\n-- INSERT --\n[depois de Esc]\nprimeira linha\nsegunda linha\nterceira linha\nquarta linha\nquinta linha\n~\n~</code></pre>\n<p>Na primeira tela o vi está no modo comando, com o cursor no início da primeira linha. Depois do <code>i</code> aparece <code>-- INSERT --</code> na última linha; ao voltar com <code>Esc</code>, a marca some.</p>"
    },
    {
      "id": "navegar",
      "title": "Navegar no documento",
      "body": "<table><thead><tr><th>Tecla</th><th>Movimento</th></tr></thead><tbody>\n<tr><td><code>h</code> <code>j</code> <code>k</code> <code>l</code></td><td>Esquerda, baixo, cima, direita (as setas também costumam funcionar).</td></tr>\n<tr><td><code>w</code> / <code>b</code></td><td>Próxima palavra / palavra anterior.</td></tr>\n<tr><td><code>0</code> / <code>^</code> / <code>$</code></td><td>Início da linha / primeiro caractere não branco / fim da linha.</td></tr>\n<tr><td><code>gg</code> / <code>G</code></td><td>Primeira linha / última linha do arquivo (<code>5G</code> ou <code>:5</code> vai para a linha 5).</td></tr>\n<tr><td><code>Ctrl+F</code> / <code>Ctrl+B</code></td><td>Uma tela para frente / para trás.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">[3j desce 3 linhas, x apaga, w pula a palavra, $ vai ao fim]\nprimeira linha\nsegunda linha\nterceira linha\nuarta inh\nquinta linha\n~\n~\n\"exemplo.txt\" 5L, 70B</code></pre>\n<p>A linha 4 era <code>quarta linha</code>: o primeiro <code>x</code> apagou o <code>q</code>, o <code>w</code> foi para <code>linha</code>, o segundo <code>x</code> apagou o <code>l</code> e, depois do <code>$</code> (fim da linha), o último <code>x</code> apagou o <code>a</code>, sobrando <code>uarta inh</code>.</p>\n<p>Quase todo movimento aceita um <strong>contador</strong> antes: <code>3j</code> desce três linhas, <code>2w</code> avança duas palavras. Esse mesmo contador funciona nos comandos de edição (<code>3dd</code> apaga três linhas).</p>"
    },
    {
      "id": "inserir",
      "title": "Inserir texto: i, a, o e variações",
      "body": "<table><thead><tr><th>Tecla</th><th>Onde começa a inserção</th></tr></thead><tbody>\n<tr><td><code>i</code> / <code>I</code></td><td>Antes do cursor / no início da linha.</td></tr>\n<tr><td><code>a</code> / <code>A</code></td><td>Depois do cursor / no fim da linha.</td></tr>\n<tr><td><code>o</code> / <code>O</code></td><td>Em uma <strong>linha nova</strong> abaixo / acima da atual.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">[A no fim da primeira linha]\nprimeira linha (fim)\nsegunda linha\nterceira linha\nquarta linha\nquinta linha\n~\n~\n[o abre linha abaixo da segunda]\nprimeira linha (fim)\nsegunda linha\nlinha nova\nterceira linha\nquarta linha\nquinta linha\n~</code></pre>\n<p>Aqui o <code>A</code> pulou para o fim da linha 1 e inseriu <code> (fim)</code>; depois, o <code>j</code> desceu para a linha 2 e o <code>o</code> abriu uma linha nova abaixo dela, onde foi digitado o texto.</p>"
    },
    {
      "id": "editar",
      "title": "Apagar, copiar, colar e desfazer",
      "body": "<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>x</code></td><td>Apaga o caractere sob o cursor.</td></tr>\n<tr><td><code>dd</code></td><td>Apaga (recorta) a linha inteira. <code>3dd</code> apaga três.</td></tr>\n<tr><td><code>dw</code></td><td>Apaga até o fim da palavra. O <code>d</code> combina com qualquer movimento: <code>d$</code> até o fim da linha, <code>dG</code> até o fim do arquivo.</td></tr>\n<tr><td><code>yy</code></td><td>Copia (<em>yank</em>) a linha inteira. <code>yw</code> copia uma palavra.</td></tr>\n<tr><td><code>p</code> / <code>P</code></td><td>Cola depois (ou abaixo) / antes (ou acima) do cursor, o que foi apagado ou copiado por último.</td></tr>\n<tr><td><code>u</code> / <code>Ctrl+R</code></td><td>Desfaz / refaz.</td></tr>\n<tr><td><code>r</code> / <code>cw</code></td><td>Troca um caractere / troca uma palavra (apaga e entra em modo inserção).</td></tr>\n<tr><td><code>J</code></td><td>Junta a linha seguinte à atual.</td></tr>\n</tbody></table>\n<p>Perceba que <code>dd</code> e <code>yy</code> usam o mesmo mecanismo: o texto apagado também vai para o <em>registrador</em>, e o <code>p</code> o cola, o que torna <code>ddp</code> uma troca de duas linhas.</p>\n<pre><code class=\"language-console\">[dd apagou a segunda linha]\nprimeira linha\nterceira linha\nquarta linha\nquinta linha\n~\n~\n~\n[p colou abaixo da terceira]\nprimeira linha\nterceira linha\nsegunda linha\nquarta linha\nquinta linha\n~\n~\n[u desfez a colagem]\nprimeira linha\nterceira linha\nquarta linha\nquinta linha\n~\n~\n~\n1 line less; before #2  0 seconds ago\n[yy na última, P antes da primeira]\nquinta linha\nprimeira linha\nterceira linha\nquarta linha\nquinta linha\n~\n~\n1 line less; before #2  0 seconds ago</code></pre>\n<p>Passo a passo: <code>jdd</code> apaga a linha 2 e o cursor fica na antiga linha 3 (agora a segunda); o <code>p</code> a cola <em>depois</em> dela; o <code>u</code> desfaz a colagem; <code>Gyy</code> copia a última linha, <code>gg</code> volta ao topo e <code>P</code> cola a cópia <em>antes</em> da linha 1.</p>"
    },
    {
      "id": "buscar",
      "title": "Buscar e substituir",
      "body": "<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>/texto</code></td><td>Busca para frente. <code>Enter</code> confirma.</td></tr>\n<tr><td><code>?texto</code></td><td>Busca para trás.</td></tr>\n<tr><td><code>n</code> / <code>N</code></td><td>Próxima ocorrência / ocorrência anterior (na direção oposta).</td></tr>\n<tr><td><code>:%s/velho/novo/g</code></td><td>Substitui em todo o arquivo (<code>%</code> = todas as linhas; <code>g</code> = todas as ocorrências por linha). Sem <code>%</code>, só a linha atual. Com <code>c</code> no fim, pede confirmação.</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">[dd logo após a busca apagou a linha \"quarta\"]\nprimeira linha\nsegunda linha\nterceira linha\nquinta linha\n~\n~\n~\n[substituição em todo o arquivo]\nprimeira LINHA\nsegunda LINHA\nterceira LINHA\nquinta LINHA\n~\n~\n~\n4 substitutions on 4 lines</code></pre>"
    },
    {
      "id": "sair",
      "title": "Gravar e sair",
      "body": "<p>Os comandos de gravar e sair são os que mais caem. Todos começam com <code>:</code> e terminam com <code>Enter</code>, exceto <code>ZZ</code>.</p>\n<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>:w</code></td><td>Grava (<em>write</em>) e continua editando. <code>:w nome</code> grava com outro nome. <code>:w!</code> força a gravação (por exemplo, em arquivo somente leitura que você possa alterar).</td></tr>\n<tr><td><code>:q</code></td><td>Sai, se não houver alterações pendentes.</td></tr>\n<tr><td><code>:q!</code></td><td>Sai <strong>descartando</strong> as alterações.</td></tr>\n<tr><td><code>:wq</code> ou <code>ZZ</code></td><td>Grava e sai. (<code>:x</code> faz o mesmo e só grava se houve mudança.)</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">[:q com alteração pendente é recusado]\nsegunda linha\nterceira linha\nquarta linha\nquinta linha\n~\n~\n~\nE37: No write since last change (add ! to override)\n[depois de :q! e depois de dd mais ZZ]\n$ head -2 exemplo.txt\nprimeira linha\nsegunda linha\n$ vi -u NONE -N exemplo.txt\n$ head -2 exemplo.txt\nsegunda linha\nterceira linha\n$</code></pre>\n<p>Na tela final, os dois <code>head</code> mostram o resultado: depois do <code>:q!</code> o arquivo continuou com a primeira linha original; depois do <code>dd</code> e <code>ZZ</code> a primeira linha é a antiga segunda. No primeiro caso, o <code>:q</code> avisa <code>E37: No write since last change (add ! to override)</code>, e o <code>:q!</code> descarta a edição.</p>"
    },
    {
      "id": "outros",
      "title": "Vim, Emacs, nano e o editor padrão (EDITOR)",
      "body": "<p>O <strong>vim</strong> (<em>Vi IMproved</em>) é a versão moderna e compatível com o vi, com desfazer múltiplo, realce de sintaxe e muito mais; na maioria das distribuições, o comando <code>vi</code> chama o vim. O <strong>nano</strong> é um editor simples, com as teclas listadas na parte de baixo da tela (<code>Ctrl+O</code> grava e <code>Ctrl+X</code> sai). O <strong>Emacs</strong> é um editor extensível e muito grande, sem modos como o vi (<code>Ctrl+X Ctrl+S</code> grava e <code>Ctrl+X Ctrl+C</code> sai).</p>\n<p>Programas que precisam abrir um editor (como o <code>crontab -e</code>, o <code>visudo</code> e o <code>git commit</code>) consultam as variáveis de ambiente <code>VISUAL</code> e <code>EDITOR</code>. Para fixar o editor padrão de um usuário, exporta-se a variável no arquivo de inicialização do shell:</p>\n<pre><code class=\"language-console\">$ echo \"EDITOR=${EDITOR:-não definido}\"\nEDITOR=não definido\n$ export EDITOR=nano\n$ echo $EDITOR\nnano\n$ bash -c 'echo \"um processo filho enxerga: $EDITOR\"'\num processo filho enxerga: nano\n$ vi --version | head -1\nVIM - Vi IMproved 9.0 (2022 Jun 28, compiled Feb 16 2025 05:23:41)\n$ ls -l $(command -v vi) /etc/alternatives/vi | awk '{print $9, $10, $11}'\n/etc/alternatives/vi -&gt; /usr/bin/vim.basic\n/usr/bin/vi -&gt; /etc/alternatives/vi</code></pre>\n<p>Em sistemas Debian e derivados, o comando <code>update-alternatives --config editor</code> escolhe o editor padrão do sistema, e <code>select-editor</code> o faz por usuário.</p>"
    }
  ],
  "examFocus": [
    "Os três modos: comando, inserção e última linha (<code>:</code>); <code>Esc</code> volta ao modo comando.",
    "Navegação: <code>h j k l</code>, <code>w b</code>, <code>0 $</code>, <code>gg G</code>; contadores como <code>3j</code> e <code>3dd</code>.",
    "Inserção: <code>i a o</code> (e <code>I A O</code>). Edição: <code>x dd dw yy p P u</code>.",
    "Busca: <code>/texto</code> para frente, <code>?texto</code> para trás, <code>n</code> repete; <code>:%s/a/b/g</code> substitui.",
    "Sair: <code>:w</code>, <code>:w!</code>, <code>:q</code>, <code>:q!</code>, <code>:wq</code> e <code>ZZ</code>.",
    "Variável <code>EDITOR</code> (e <code>VISUAL</code>) define o editor chamado por outros programas; vim, nano e Emacs."
  ],
  "commonMistakes": [
    "Digitar texto sem estar no modo inserção (as teclas viram comandos e embaralham o arquivo).",
    "Esquecer o <code>Esc</code> antes de teclar <code>:wq</code> (ele vira texto).",
    "Achar que <code>dd</code> só apaga: ele também copia para o registrador, e o <code>p</code> o cola.",
    "Confundir <code>p</code> (depois do cursor) com <code>P</code> (antes) e <code>:q</code> (recusa se houver alteração) com <code>:q!</code> (descarta).",
    "Esquecer que o <code>EDITOR</code> precisa ser <em>exportado</em> para chegar aos outros programas."
  ],
  "tools": [
    "vi",
    "/, ?",
    "h,j,k,l",
    "i, o, a",
    "d, p, y, dd, yy",
    "ZZ, :w!, :q!",
    "EDITOR"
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
      "title": "vim(1)",
      "url": "https://manpages.debian.org/bookworm/vim/vim.1.en.html",
      "note": "Modos, opções de linha de comando e o modo vi."
    },
    {
      "type": "doc",
      "title": "Vim, documentação de usuário",
      "url": "https://vimhelp.org/",
      "note": "Ajuda do Vim em HTML (vimtutor é o roteiro prático)."
    }
  ]
};
