/* Conteúdo das lições, tópicos 107 e 108 (7 lições)
   Schema de lição (detalhes no CONTRATO da missão): id, title, etapa, etapaName, time, tags, tagline, intro,
   sections[{id,title,body}], examFocus[], commonMistakes[], tools[], refs[{type,title,url,author,note}].
   Campos de etapa, tempo e peso vêm do catálogo (lessons.js) quando omitidos. Blocos de código:
   <pre><code class="language-bash|console|text|ini">...</code></pre>. */
window.LESSON_CONTENT = window.LESSON_CONTENT || {};

window.LESSON_CONTENT['lpi-107-1-usuarios-grupos'] = {
  "id": "lpi-107-1-usuarios-grupos",
  "title": "Administrar contas de usuário, grupos e arquivos de sistema relacionados",
  "tagline": "Quem pode entrar no sistema e com quais privilégios: criar, alterar e remover usuários e grupos, e ler os arquivos onde tudo fica registrado.",
  "tags": [
    "useradd",
    "passwd",
    "shadow"
  ],
  "intro": "",
  "sections": [
    {
      "id": "bancos",
      "title": "Os bancos de dados de contas",
      "body": "<p>Linux guarda contas em arquivos de texto simples, um registro por linha, com campos separados por dois-pontos. Quatro arquivos formam o núcleo:</p>\n<table><thead><tr><th>Arquivo</th><th>Conteúdo</th><th>Quem lê</th></tr></thead><tbody>\n<tr><td><code>/etc/passwd</code></td><td>usuário, UID, GID principal, comentário, home e shell</td><td>todos</td></tr>\n<tr><td><code>/etc/shadow</code></td><td>hash da senha e prazos de validade (envelhecimento)</td><td>só root (e grupo shadow)</td></tr>\n<tr><td><code>/etc/group</code></td><td>nome do grupo, GID e membros</td><td>todos</td></tr>\n<tr><td><code>/etc/gshadow</code></td><td>senha do grupo e administradores do grupo</td><td>só root (e grupo shadow)</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ getent passwd ana\nana:x:1000:1000:Ana Souza:/home/ana:/bin/bash\n$ getent shadow ana\nana:!:20795:0:99999:7:::\n$ ls -l /etc/passwd /etc/shadow /etc/group /etc/gshadow\n-rw-r--r-- 1 root root   462 Dec  8 04:03 /etc/group\n-rw-r----- 1 root shadow 384 Dec  8 04:03 /etc/gshadow\n-rw-r--r-- 1 root root   875 Dec  8 04:03 /etc/passwd\n-rw-r----- 1 root shadow 504 Dec  8 04:03 /etc/shadow</code></pre>\n<p>O <code>/etc/passwd</code> tem sete campos. O <code>x</code> no segundo indica que a senha está em <code>/etc/shadow</code> (a senha ficou fora do arquivo legível por todos porque o hash permitiria ataques offline).</p>\n<table><thead><tr><th>Campo</th><th>Exemplo</th><th>Significado</th></tr></thead><tbody>\n<tr><td>1</td><td><code>ana</code></td><td>nome de login</td></tr>\n<tr><td>2</td><td><code>x</code></td><td>senha: <code>x</code> remete ao shadow</td></tr>\n<tr><td>3</td><td><code>1000</code></td><td>UID</td></tr>\n<tr><td>4</td><td><code>1000</code></td><td>GID do grupo principal</td></tr>\n<tr><td>5</td><td><code>Ana Souza</code></td><td>comentário (GECOS), nome completo</td></tr>\n<tr><td>6</td><td><code>/home/ana</code></td><td>diretório home</td></tr>\n<tr><td>7</td><td><code>/bin/bash</code></td><td>shell de login</td></tr>\n</tbody></table>\n<p>O <code>/etc/shadow</code> tem nove campos: nome, hash, data da última troca (em dias desde 1970-01-01), mínimo de dias entre trocas, máximo de dias de validade, dias de aviso antes de expirar, dias de tolerância após expirar (inatividade), data de expiração da conta (em dias desde 1970) e um campo reservado. Um <code>!</code> ou <code>*</code> no campo do hash significa conta sem senha utilizável (login por senha impossível).</p>\n<p>O <code>/etc/group</code> tem quatro campos (<code>nome:x:GID:membros</code>). Os membros listados ali são os <strong>grupos suplementares</strong> do usuário; o grupo principal vem do campo 4 do <code>/etc/passwd</code>.</p>\n<div class=\"callout tip\"><strong>DICA</strong>Para ler com segurança, use <code>getent passwd</code>, <code>getent group</code> e <code>getent shadow</code> (root). O <code>getent</code> consulta todas as fontes configuradas no <code>nsswitch.conf</code> (arquivos, LDAP e outras), não só o arquivo local. Para editar os arquivos à mão, use <code>vipw</code> e <code>vigr</code>, que travam o arquivo contra edição simultânea.</div>"
    },
    {
      "id": "useradd",
      "title": "Criar contas: useradd e /etc/skel",
      "body": "<p>O <code>useradd</code> cria o registro nos arquivos e, com <code>-m</code>, também o diretório home, copiando o conteúdo de <code>/etc/skel/</code> (o esqueleto: <code>.bashrc</code>, <code>.profile</code>, <code>.bash_logout</code> e o que mais o administrador colocar ali). Sem <code>-m</code>, o home não é criado, a menos que <code>CREATE_HOME yes</code> esteja no <code>/etc/login.defs</code>.</p>\n<pre><code class=\"language-console\">$ useradd -m -s /bin/bash -c \"Ana Souza\" -G users ana\n$ id ana\nuid=1000(ana) gid=1000(ana) groups=1000(ana),100(users)\n$ ls -A /etc/skel\n.bash_logout\n.bashrc\n.profile\n$ useradd -m -e 2027-12-31 -s /bin/bash -u 1500 -g users -G proj -d /home/bia bia\n$ id bia\nuid=1500(bia) gid=100(users) groups=100(users),1001(proj)</code></pre>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-m</code></td><td>cria o home e copia <code>/etc/skel</code></td></tr>\n<tr><td><code>-d DIR</code></td><td>define o home</td></tr>\n<tr><td><code>-s SHELL</code></td><td>define o shell de login</td></tr>\n<tr><td><code>-c TEXTO</code></td><td>comentário (nome completo)</td></tr>\n<tr><td><code>-u UID</code></td><td>UID explícito</td></tr>\n<tr><td><code>-g GRUPO</code></td><td>grupo principal (nome ou GID)</td></tr>\n<tr><td><code>-G LISTA</code></td><td>grupos suplementares, separados por vírgula</td></tr>\n<tr><td><code>-e AAAA-MM-DD</code></td><td>data de expiração da conta</td></tr>\n<tr><td><code>-r</code></td><td>conta de sistema (UID abaixo do mínimo de usuários comuns)</td></tr>\n</tbody></table>\n<p>Por padrão, a Debian cria um grupo privado com o mesmo nome do usuário (por isso <code>ana</code> tem <code>gid=1000(ana)</code>). Os valores padrão ficam em <code>/etc/default/useradd</code> (<code>useradd -D</code> mostra) e em <code>/etc/login.defs</code>, que define as faixas de UID (<code>UID_MIN</code>, <code>UID_MAX</code>) e o envelhecimento padrão de senhas (<code>PASS_MAX_DAYS</code> e afins).</p>\n<pre><code class=\"language-console\">$ useradd -D\nGROUP=100\nHOME=/home\nINACTIVE=-1\nEXPIRE=\nSHELL=/bin/sh\nSKEL=/etc/skel\nCREATE_MAIL_SPOOL=no\n$ grep -E '^(UID_MIN|UID_MAX|PASS_MAX_DAYS)' /etc/login.defs\nPASS_MAX_DAYS\t99999\nUID_MIN\t\t\t 1000\nUID_MAX\t\t\t60000</code></pre>\n<div class=\"callout\"><strong>NOTA</strong>O que valem as faixas: UID 0 é o root; UIDs baixos (em geral 1 a 999) são de contas de sistema; a partir de <code>UID_MIN</code> (1000 na maioria das distribuições) são usuários comuns. Em distribuições mais antigas da família Red Hat, o início era 500.</div>"
    },
    {
      "id": "usermod",
      "title": "Alterar contas: usermod, passwd e travamento",
      "body": "<p>O <code>usermod</code> altera uma conta existente com as mesmas opções do <code>useradd</code>, mais algumas. Cuidado com o <code>-G</code>: ele <strong>substitui</strong> a lista de grupos suplementares; para acrescentar, use <code>-aG</code> (append).</p>\n<pre><code class=\"language-console\">$ usermod -aG dev ana\n$ id ana\nuid=1000(ana) gid=1000(ana) groups=1000(ana),100(users),2000(dev)\n$ usermod -c 'Ana Maria' -g users ana\n$ usermod -s /sbin/nologin ana\n$ usermod -l ana2 -d /home/ana2 -m ana\n$ getent passwd ana2\nana2:x:1000:100:Ana Maria:/home/ana2:/sbin/nologin\n$ usermod -e 2027-01-31 ana2</code></pre>\n<table><thead><tr><th>Opção do usermod</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-l NOVO</code></td><td>renomeia o login (não mexe no home por si só)</td></tr>\n<tr><td><code>-d DIR -m</code></td><td>muda o home e move o conteúdo</td></tr>\n<tr><td><code>-aG GRUPO</code></td><td>acrescenta aos grupos suplementares</td></tr>\n<tr><td><code>-L</code> / <code>-U</code></td><td>trava / destrava a senha</td></tr>\n<tr><td><code>-e DATA</code></td><td>expiração da conta</td></tr>\n<tr><td><code>-s SHELL</code>, <code>-c</code>, <code>-g</code>, <code>-u</code></td><td>shell, comentário, grupo principal, UID</td></tr>\n</tbody></table>\n<p><strong>Senhas.</strong> O <code>passwd</code> troca a senha (o usuário comum troca a própria; o root troca a de qualquer um). Ele também administra o estado da conta:</p>\n<pre><code class=\"language-console\">$ echo 'ana:Senha123' | chpasswd\n$ passwd -S ana\nana P 2026-12-08 0 99999 7 -1\n$ passwd -l ana\npasswd: password changed.\n$ passwd -S ana\nana L 2026-12-08 0 99999 7 -1\n$ passwd -u ana\npasswd: password changed.\n$ passwd -e ana\npasswd: password changed.\n$ passwd -S ana\nana P 1970-01-01 0 99999 7 -1</code></pre>\n<p>O <code>-S</code> mostra o estado: <code>P</code> (senha válida), <code>L</code> (travada) ou <code>NP</code> (sem senha). Travar (<code>passwd -l</code> ou <code>usermod -L</code>) coloca um <code>!</code> na frente do hash; o hash fica preservado e o destravamento o restaura. O <code>-e</code> expira a senha imediatamente, forçando a troca no próximo login. O <code>chpasswd</code> recebe pares <code>usuario:senha</code> pela entrada padrão e serve para scripts.</p>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>Travar a senha não impede logins que não usam senha, como chave SSH. Para bloquear a conta de verdade, combine o travamento com expiração (<code>usermod -e 1</code>) ou troque o shell por <code>/sbin/nologin</code>.</div>"
    },
    {
      "id": "chage",
      "title": "Envelhecimento de senhas: chage",
      "body": "<p>O <code>chage</code> (change age) gerencia os prazos gravados no <code>/etc/shadow</code>. O <code>-l</code> lista; as opções em letras minúsculas alteram.</p>\n<pre><code class=\"language-console\">$ chage -M 90 -m 7 -W 14 ana\n$ chage -l ana\nLast password change\t\t\t\t\t: Dec 08, 2026\nPassword expires\t\t\t\t\t: Mar 08, 2027\nPassword inactive\t\t\t\t\t: never\nAccount expires\t\t\t\t\t\t: never\nMinimum number of days between password change\t\t: 7\nMaximum number of days between password change\t\t: 90\nNumber of days of warning before password expires\t: 14\n$ chage -d 0 ana\n$ chage -l ana | head -2\nLast password change\t\t\t\t\t: password must be changed\nPassword expires\t\t\t\t\t: password must be changed</code></pre>\n<table><thead><tr><th>Opção</th><th>Campo</th><th>Significado</th></tr></thead><tbody>\n<tr><td><code>-m</code></td><td>mínimo</td><td>dias mínimos entre trocas</td></tr>\n<tr><td><code>-M</code></td><td>máximo</td><td>dias de validade da senha</td></tr>\n<tr><td><code>-W</code></td><td>aviso</td><td>dias de aviso antes de expirar</td></tr>\n<tr><td><code>-I</code></td><td>inatividade</td><td>dias após expirar até bloquear a conta</td></tr>\n<tr><td><code>-E</code></td><td>expiração</td><td>data em que a conta deixa de valer (<code>-E -1</code> remove)</td></tr>\n<tr><td><code>-d</code></td><td>última troca</td><td><code>-d 0</code> obriga a trocar no próximo login</td></tr>\n</tbody></table>\n<p>O usuário comum só consegue usar <code>chage -l</code> na própria conta; o root altera tudo.</p>"
    },
    {
      "id": "remover",
      "title": "Remover contas e administrar grupos",
      "body": "<pre><code class=\"language-console\">$ userdel ana2\n$ find / -xdev -nouser 2&gt;/dev/null\n/home/ana2\n/home/ana2/.bash_logout\n/home/ana2/.bashrc\n/home/ana2/.profile\n$ userdel -r bia\n$ groupadd -g 2000 devs\n$ groupmod -n dev devs\n$ getent group dev\ndev:x:2000:\n$ gpasswd -a ana proj\nAdding user ana to group proj\n$ gpasswd -d ana proj\nRemoving user ana from group proj\n$ groupdel dev\n$ getent group dev; echo $?\n2</code></pre>\n<ul>\n<li><code>userdel</code> remove o registro, mas <strong>mantém o home e o spool de e-mail</strong> (arquivos que sobram ficam \"órfãos\", só com o UID numérico, e <code>find -nouser</code> os encontra). <code>userdel -r</code> remove também o home e o spool. <code>-f</code> força, mesmo com o usuário logado.</li>\n<li><code>groupadd</code> aceita <code>-g GID</code> e <code>-r</code> (grupo de sistema); <code>groupmod -n</code> renomeia e <code>-g</code> troca o GID; <code>groupdel</code> remove (e se recusa a apagar o grupo principal de um usuário existente).</li>\n<li><code>gpasswd -a</code> e <code>gpasswd -d</code> adicionam e removem um usuário de um grupo, e <code>newgrp GRUPO</code> troca o grupo principal da sessão atual. O <code>id</code> e o <code>groups</code> mostram a pertinência.</li>\n<li>O <code>getent</code> devolve código de saída 2 quando a chave não é encontrada.</li>\n</ul>"
    },
    {
      "id": "especiais",
      "title": "Contas de finalidade especial e limitadas",
      "body": "<p>Nem toda conta é de gente. Serviços (servidor web, banco de dados) rodam sob contas próprias, para que um comprometimento do serviço não dê acesso ao resto. Características dessas contas:</p>\n<pre><code class=\"language-console\">$ useradd -r -s /usr/sbin/nologin -d /var/lib/app app1\n$ getent passwd app1\napp1:x:999:999::/var/lib/app:/usr/sbin/nologin\n$ getent passwd nobody\nnobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin</code></pre>\n<ul>\n<li><strong>UID baixo</strong> (<code>-r</code>), fora da faixa dos usuários comuns.</li>\n<li><strong>Shell sem login</strong>: <code>/usr/sbin/nologin</code> (ou <code>/sbin/nologin</code>, <code>/bin/false</code>). O <code>nologin</code> recusa o login e mostra uma mensagem; o <code>/bin/false</code> simplesmente sai com falha.</li>\n<li><strong>Sem senha utilizável</strong> e, em geral, sem home de verdade.</li>\n<li>A conta <code>nobody</code> (UID 65534) existe para processos sem nenhum privilégio.</li>\n</ul>\n<p><strong>Contas limitadas</strong> são contas humanas com poderes reduzidos: shell restrito (<code>rbash</code>), cota de disco, expiração por data (<code>-e</code>), grupos mínimos e limites de recursos. O root (UID 0) é a única conta com poder total; nunca crie outra conta com UID 0.</p>"
    }
  ],
  "examFocus": [
    "Saber os sete campos do <code>/etc/passwd</code> e os nove do <code>/etc/shadow</code>, e o que significa o <code>x</code> no segundo campo de <code>passwd</code>.",
    "Diferenciar <code>usermod -G</code> (substitui) de <code>usermod -aG</code> (acrescenta).",
    "<code>useradd -m</code> cria o home e copia <code>/etc/skel</code>; <code>userdel -r</code> remove o home.",
    "<code>chage -l</code> lista, <code>-M</code> define o máximo, <code>-W</code> o aviso, <code>-d 0</code> força a troca da senha no próximo login.",
    "<code>passwd -l</code> / <code>-u</code> travam e destravam; <code>passwd -S</code> mostra o estado (<code>P</code>, <code>L</code>, <code>NP</code>).",
    "<code>getent passwd|group|shadow</code> consulta todas as fontes de contas, não só os arquivos.",
    "Contas de serviço usam UID baixo e shell <code>nologin</code> ou <code>/bin/false</code>."
  ],
  "commonMistakes": [
    "Usar <code>usermod -G grupo usuario</code> e perder os outros grupos suplementares (faltou o <code>-a</code>).",
    "Esquecer o <code>-m</code> no <code>useradd</code> e depois estranhar a ausência do diretório home.",
    "Achar que <code>userdel</code> apaga o home: só o <code>-r</code> apaga.",
    "Editar <code>/etc/passwd</code> com um editor comum em vez de <code>vipw</code>, correndo o risco de edição simultânea.",
    "Achar que travar a senha impede login por chave SSH.",
    "Confundir o grupo principal (campo 4 do passwd) com os suplementares (campo 4 do group)."
  ],
  "tools": [
    "/etc/passwd",
    "/etc/shadow",
    "/etc/group",
    "/etc/skel/",
    "chage",
    "getent",
    "groupadd",
    "groupdel",
    "groupmod",
    "passwd",
    "useradd",
    "userdel",
    "usermod"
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
      "title": "useradd(8)",
      "url": "https://manpages.debian.org/bookworm/passwd/useradd.8.en.html",
      "note": "Opções e arquivos de configuração."
    },
    {
      "type": "man",
      "title": "chage(1)",
      "url": "https://manpages.debian.org/bookworm/passwd/chage.1.en.html",
      "note": "Envelhecimento de senhas."
    },
    {
      "type": "man",
      "title": "shadow(5)",
      "url": "https://manpages.debian.org/bookworm/passwd/shadow.5.en.html",
      "note": "Formato do /etc/shadow."
    }
  ]
};

window.LESSON_CONTENT['lpi-107-2-agendamento'] = {
  "id": "lpi-107-2-agendamento",
  "title": "Automatizar e agendar tarefas administrativas de sistema",
  "tagline": "Rodar comandos no horário certo: cron para o que se repete, at para o que acontece uma vez, e os timers do systemd como alternativa moderna.",
  "tags": [
    "cron",
    "at",
    "timers"
  ],
  "intro": "",
  "sections": [
    {
      "id": "cron",
      "title": "cron: o formato do crontab",
      "body": "<p>O serviço <code>cron</code> acorda a cada minuto, lê as tabelas de tarefas e executa as que vencem. Cada linha tem cinco campos de horário e depois o comando:</p>\n<pre><code class=\"language-text\"># .---------------- minuto (0 - 59)\n# |  .------------- hora (0 - 23)\n# |  |  .---------- dia do mês (1 - 31)\n# |  |  |  .------- mês (1 - 12) ou jan,feb,mar...\n# |  |  |  |  .---- dia da semana (0 - 7; 0 e 7 = domingo) ou sun,mon,tue...\n# |  |  |  |  |\n# *  *  *  *  *  comando</code></pre>\n<table><thead><tr><th>Escrita</th><th>Significado</th></tr></thead><tbody>\n<tr><td><code>*</code></td><td>todos os valores do campo</td></tr>\n<tr><td><code>1,15</code></td><td>lista (dias 1 e 15)</td></tr>\n<tr><td><code>1-5</code></td><td>intervalo (de segunda a sexta)</td></tr>\n<tr><td><code>*/5</code></td><td>passo (a cada 5 unidades)</td></tr>\n<tr><td><code>0 2 * * 1-5</code></td><td>02:00, de segunda a sexta</td></tr>\n<tr><td><code>@reboot</code>, <code>@daily</code>, <code>@hourly</code>, <code>@weekly</code>, <code>@monthly</code></td><td>atalhos (<code>@reboot</code> roda na inicialização do cron)</td></tr>\n</tbody></table>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>No crontab, o caractere <code>%</code> é especial: vira quebra de linha e o que vem depois é enviado como entrada padrão do comando. Para usar <code>date +%T</code>, escreva <code>date +\\%T</code>. Foi a pegadinha que testei: sem a barra, a tarefa não produz o resultado esperado.</div>\n<p><strong>Onde ficam as tabelas</strong></p>\n<table><thead><tr><th>Tipo</th><th>Local</th><th>Tem coluna de usuário?</th></tr></thead><tbody>\n<tr><td>Usuário</td><td><code>/var/spool/cron/</code> (na Debian, <code>/var/spool/cron/crontabs/NOME</code>)</td><td>não, roda como o dono</td></tr>\n<tr><td>Sistema</td><td><code>/etc/crontab</code></td><td>sim, o sexto campo é o usuário</td></tr>\n<tr><td>Sistema (pacotes)</td><td><code>/etc/cron.d/</code></td><td>sim</td></tr>\n<tr><td>Diretórios por periodicidade</td><td><code>/etc/cron.hourly/</code>, <code>cron.daily/</code>, <code>cron.weekly/</code>, <code>cron.monthly/</code></td><td>não: são scripts executáveis, rodados pelo <code>run-parts</code></td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ cat /etc/crontab\nSHELL=/bin/sh\nPATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin\n\n# m h dom mon dow user  command\n17 *\t* * *\troot\tcd / &amp;&amp; run-parts --report /etc/cron.hourly\n25 6\t* * *\troot\ttest -x /usr/sbin/anacron || { cd / &amp;&amp; run-parts --report /etc/cron.daily; }\n47 6\t* * 7\troot\ttest -x /usr/sbin/anacron || { cd / &amp;&amp; run-parts --report /etc/cron.weekly; }\n52 6\t1 * *\troot\ttest -x /usr/sbin/anacron || { cd / &amp;&amp; run-parts --report /etc/cron.monthly; }\n$ ls /etc/cron.daily\napt-compat  dpkg  logrotate  man-db\n$ cat /etc/cron.d/e2scrub_all\n30 3 * * 0 root test -e /run/systemd/system || SERVICE_MODE=1 /usr/lib/x86_64-linux-gnu/e2fsprogs/e2scrub_all_cron</code></pre>\n<p>O arquivo <code>/etc/crontab</code> e os de <code>/etc/cron.d/</code> incluem o <strong>usuário</strong> antes do comando. Já o crontab de usuário não tem essa coluna. Misturar os formatos é um erro clássico.</p>\n<div class=\"callout\"><strong>NOTA</strong>O <code>anacron</code> complementa o cron em máquinas que ficam desligadas: executa na próxima inicialização as tarefas diárias, semanais e mensais que foram perdidas. O cron puro simplesmente pula o horário se a máquina estava desligada.</div>"
    },
    {
      "id": "crontab",
      "title": "O comando crontab",
      "body": "<p>Nunca edite as tabelas de <code>/var/spool/cron/</code> diretamente. Use o <code>crontab</code>:</p>\n<pre><code class=\"language-console\">$ printf '*/5 * * * * /usr/bin/date &gt;&gt; /tmp/data.log\\n0 2 * * 1-5 /usr/local/bin/backup.sh\\n' | crontab -u ana -\n$ crontab -l -u ana\n*/5 * * * * /usr/bin/date &gt;&gt; /tmp/data.log\n0 2 * * 1-5 /usr/local/bin/backup.sh\n$ ls -l /var/spool/cron/crontabs/\ntotal 4\n-rw------- 1 ana crontab 255 Dec  8 04:11 ana\n$ crontab -r -u ana\n$ crontab -l -u ana\nno crontab for ana</code></pre>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-e</code></td><td>edita o seu crontab no editor de <code>$EDITOR</code> ou <code>$VISUAL</code></td></tr>\n<tr><td><code>-l</code></td><td>lista</td></tr>\n<tr><td><code>-r</code></td><td><strong>remove</strong> o crontab inteiro, sem pedir confirmação</td></tr>\n<tr><td><code>-i</code></td><td>com <code>-r</code>, pede confirmação</td></tr>\n<tr><td><code>-u USUARIO</code></td><td>opera no crontab de outro usuário (só root)</td></tr>\n<tr><td><code>crontab ARQUIVO</code></td><td>substitui o crontab pelo conteúdo do arquivo</td></tr>\n</tbody></table>\n<p>Dentro do crontab, as variáveis <code>SHELL</code>, <code>PATH</code> e <code>MAILTO</code> podem ser definidas no topo. Por padrão, a saída (stdout e stderr) do comando é enviada por e-mail ao dono; <code>MAILTO=\"\"</code> desliga o envio. O <code>PATH</code> do cron é mínimo: use caminhos absolutos nos comandos.</p>\n<p>Na execução real, uma tarefa em <code>/etc/cron.d/</code> com <code>* * * * * root date +\\%T &gt;&gt; /tmp/cronrun.log</code> gravou <code>04:12:01</code> no arquivo, confirmando a execução no minuto.</p>"
    },
    {
      "id": "acesso-cron",
      "title": "Controle de acesso: cron.allow e cron.deny",
      "body": "<p>Dois arquivos decidem quem pode usar o <code>crontab</code>:</p>\n<ul>\n<li>Se <code>/etc/cron.allow</code> existe, <strong>só</strong> os usuários listados nele podem usar o crontab (o <code>cron.deny</code> é ignorado).</li>\n<li>Se <code>cron.allow</code> não existe e <code>/etc/cron.deny</code> existe, todos podem, <strong>menos</strong> os listados no deny.</li>\n<li>Se nenhum existe, o comportamento depende da distribuição: na Debian, todos podem; em outras, só o root.</li>\n<li>O root sempre pode.</li>\n</ul>\n<pre><code class=\"language-console\">$ echo ana &gt; /etc/cron.deny\n$ crontab -l -u ana\nThe user ana cannot use this program (crontab)\n$ su ana -c 'crontab -l'\nYou (ana) are not allowed to use this program (crontab)\nSee crontab(1) for more information\n$ rm /etc/cron.deny; echo root &gt; /etc/cron.allow\n$ su ana -c 'crontab -l'\nYou (ana) are not allowed to use this program (crontab)\nSee crontab(1) for more information</code></pre>\n<p>No segundo caso, <code>ana</code> não está no <code>cron.deny</code> (que foi removido), mas existe um <code>cron.allow</code> sem o nome dela, e isso basta para bloquear.</p>"
    },
    {
      "id": "at",
      "title": "at: tarefa única",
      "body": "<p>O <code>at</code> agenda um comando para <strong>uma execução</strong>. Ele precisa do serviço <code>atd</code> rodando. O comando vem da entrada padrão (ou de <code>-f arquivo</code>), e o horário vem na linha de comando.</p>\n<pre><code class=\"language-console\">$ echo 'date &gt; /tmp/atout.txt' | at now + 1 minute\nwarning: commands will be executed using /bin/sh\njob 1 at Tue Dec  8 04:11:00 2026\n$ atq\n1\tTue Dec  8 04:11:00 2026 a root\n$ echo 'echo x' | at 23:59 tomorrow\njob 2 at Wed Dec  9 23:59:00 2026\n$ at -c 1 | tail -3\n}\ndate &gt; /tmp/atout.txt\n\n$ atrm 2\n$ atq\n1\tTue Dec  8 04:11:00 2026 a root\n$ cat /tmp/atout.txt\nTue Dec  8 04:11:00 UTC 2026</code></pre>\n<table><thead><tr><th>Comando</th><th>Função</th></tr></thead><tbody>\n<tr><td><code>at HORA</code></td><td>agenda (lê os comandos da entrada padrão)</td></tr>\n<tr><td><code>atq</code> ou <code>at -l</code></td><td>lista a fila (número do job, data, fila, dono)</td></tr>\n<tr><td><code>atrm N</code> ou <code>at -d N</code></td><td>remove o job N</td></tr>\n<tr><td><code>at -c N</code></td><td>mostra o conteúdo do job (o ambiente e o comando)</td></tr>\n<tr><td><code>batch</code></td><td>roda quando a carga do sistema estiver baixa</td></tr>\n</tbody></table>\n<p>Formatos de horário aceitos incluem <code>now + 1 minute</code>, <code>17:30</code>, <code>noon</code>, <code>midnight</code>, <code>teatime</code> (16:00), <code>tomorrow</code>, <code>10am next week</code> e datas como <code>12/25/2026</code>. Os jobs ficam em <code>/var/spool/cron/atjobs/</code> (na Debian).</p>\n<p>O controle de acesso é análogo: <code>/etc/at.allow</code> e <code>/etc/at.deny</code>. Se <code>at.allow</code> existe, só quem está nele usa o at. Se não existe, usa o <code>at.deny</code> (quem não está nele pode usar). Se nenhum existe, só o root (diferente do cron na Debian). Um <code>at.deny</code> vazio libera todos.</p>\n<pre><code class=\"language-console\">$ echo ana &gt; /etc/at.deny\n$ su ana -c 'echo true | at now'\nYou do not have permission to use at.</code></pre>"
    },
    {
      "id": "timers",
      "title": "Timers do systemd e systemd-run",
      "body": "<p>Em sistemas com systemd, um <strong>timer</strong> é uma unidade <code>.timer</code> que dispara uma unidade <code>.service</code> de mesmo nome. Vantagens sobre o cron: log no journal, dependências, <code>Persistent=true</code> (executa depois se a máquina estava desligada) e acompanhamento de estado.</p>\n<pre><code class=\"language-ini\"># /etc/systemd/system/backup.service\n[Unit]\nDescription=Backup diario\n\n[Service]\nType=oneshot\nExecStart=/usr/local/bin/backup.sh</code></pre>\n<pre><code class=\"language-ini\"># /etc/systemd/system/backup.timer\n[Unit]\nDescription=Agenda o backup diario\n\n[Timer]\nOnCalendar=*-*-* 02:00:00\nPersistent=true\n\n[Install]\nWantedBy=timers.target</code></pre>\n<p>Os dois arquivos acima passaram em <code>systemd-analyze verify</code> (código de saída 0). Depois de criá-los, recarregue o systemd e ative o timer (conceitual, exige systemd rodando):</p>\n<pre><code class=\"language-console\"># systemctl daemon-reload\n# systemctl enable --now backup.timer\n# systemctl list-timers\nNEXT                        LEFT     LAST  PASSED  UNIT          ACTIVATES\nWed 2026-12-09 02:00:00 UTC 21h left n/a   n/a     backup.timer  backup.service</code></pre>\n<p>A saída de <code>list-timers</code> acima é um exemplo típico. Existem dois tipos de gatilho: <strong>calendário</strong> (<code>OnCalendar=</code>) e <strong>relativo</strong> (<code>OnBootSec=</code>, <code>OnActiveSec=</code>, <code>OnUnitActiveSec=</code>). O <code>systemd-analyze calendar</code> traduz uma expressão e mostra a próxima execução:</p>\n<pre><code class=\"language-console\">$ systemd-analyze calendar 'Mon..Fri 02:00'\n  Original form: Mon..Fri 02:00\nNormalized form: Mon..Fri *-*-* 02:00:00\n    Next elapse: Wed 2026-12-09 02:00:00 UTC\n       From now: 21h left\n$ systemd-analyze calendar daily\nNormalized form: *-*-* 00:00:00</code></pre>\n<p>O <strong>systemd-run</strong> cria uma unidade transitória, sem arquivo, útil para tarefas pontuais:</p>\n<pre><code class=\"language-console\"># systemd-run --on-active=30m /usr/local/bin/backup.sh\n# systemd-run --on-calendar='*-*-* 03:00' --unit=meuteste /usr/local/bin/backup.sh\n# systemd-run --scope --user sleep 100</code></pre>\n<p><code>--on-active=</code> e <code>--on-calendar=</code> criam um timer transitório (opções confirmadas no manual do <code>systemd-run</code>); <code>--unit=</code> dá nome à unidade; <code>--scope</code> roda como escopo em vez de serviço; <code>--user</code> usa o gerenciador do usuário. Exemplos: marque como conceituais.</p>\n<table><thead><tr><th>Cron</th><th>Timer systemd</th></tr></thead><tbody>\n<tr><td><code>crontab -e</code></td><td>arquivos <code>.timer</code> e <code>.service</code></td></tr>\n<tr><td><code>* * * * *</code></td><td><code>OnCalendar=</code></td></tr>\n<tr><td>log por e-mail</td><td>log no journal (<code>journalctl -u backup.service</code>)</td></tr>\n<tr><td>não recupera execução perdida (exceto anacron)</td><td><code>Persistent=true</code></td></tr>\n</tbody></table>"
    }
  ],
  "examFocus": [
    "Ler as cinco colunas do crontab, incluindo <code>*/5</code>, listas e intervalos; saber que <code>0 2 * * 1-5</code> é 02:00 de segunda a sexta.",
    "Diferenciar crontab de usuário (sem coluna de usuário) de <code>/etc/crontab</code> e <code>/etc/cron.d/</code> (com coluna de usuário).",
    "<code>crontab -e</code>, <code>-l</code>, <code>-r</code> e <code>-u</code>; as tabelas de usuário ficam em <code>/var/spool/cron/</code>.",
    "Regras de <code>cron.allow</code> e <code>cron.deny</code> (allow vence); o mesmo vale para <code>at.allow</code> e <code>at.deny</code>.",
    "<code>at</code> (execução única), <code>atq</code>, <code>atrm</code> e o serviço <code>atd</code>; <code>batch</code> espera carga baixa.",
    "Um timer systemd é uma unidade <code>.timer</code> ligada a um <code>.service</code>; <code>OnCalendar=</code> e <code>Persistent=true</code>; <code>systemd-run</code> cria unidades transitórias."
  ],
  "commonMistakes": [
    "Usar <code>%</code> sem escapar dentro do crontab.",
    "Colocar a coluna de usuário no crontab pessoal, ou esquecê-la em <code>/etc/cron.d/</code>.",
    "Rodar <code>crontab -r</code> achando que remove só uma linha: apaga todo o crontab.",
    "Esperar que o <code>PATH</code> do cron seja o do shell interativo: use caminhos absolutos.",
    "Achar que o <code>cron.deny</code> vale quando já existe um <code>cron.allow</code>.",
    "Esquecer <code>systemctl daemon-reload</code> e <code>enable --now</code> depois de criar o timer."
  ],
  "tools": [
    "/etc/cron.{d,daily,hourly,monthly,weekly}/",
    "/etc/at.deny",
    "/etc/at.allow",
    "/etc/crontab",
    "/etc/cron.allow",
    "/etc/cron.deny",
    "/var/spool/cron/",
    "crontab",
    "at",
    "atq",
    "atrm",
    "systemctl",
    "systemd-run"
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
      "title": "crontab(5)",
      "url": "https://manpages.debian.org/bookworm/cron/crontab.5.en.html",
      "note": "Formato das tabelas."
    },
    {
      "type": "man",
      "title": "at(1)",
      "url": "https://manpages.debian.org/bookworm/at/at.1.en.html",
      "note": "at, atq, atrm e batch."
    },
    {
      "type": "man",
      "title": "systemd.timer(5)",
      "url": "https://manpages.debian.org/bookworm/systemd/systemd.timer.5.en.html",
      "note": "Unidades de timer."
    },
    {
      "type": "man",
      "title": "systemd-run(1)",
      "url": "https://manpages.debian.org/bookworm/systemd/systemd-run.1.en.html",
      "note": "Unidades transitórias."
    }
  ]
};

window.LESSON_CONTENT['lpi-107-3-localizacao'] = {
  "id": "lpi-107-3-localizacao",
  "title": "Localização e internacionalização",
  "tagline": "Idioma, formato de datas e números, codificação de caracteres e fuso horário: o que as variáveis LANG, LC_* e TZ controlam.",
  "tags": [
    "locale",
    "timezone",
    "iconv"
  ],
  "intro": "",
  "sections": [
    {
      "id": "locale",
      "title": "Locale: LANG e as variáveis LC_*",
      "body": "<p>Um locale tem o formato <code>idioma_PAÍS.codificação</code>, como <code>pt_BR.UTF-8</code> ou <code>en_US.UTF-8</code>. O locale especial <code>C</code> (ou <code>POSIX</code>) é o neutro: ASCII, mensagens em inglês e ordenação por valor de byte.</p>\n<table><thead><tr><th>Variável</th><th>O que controla</th></tr></thead><tbody>\n<tr><td><code>LC_CTYPE</code></td><td>classificação e conversão de caracteres</td></tr>\n<tr><td><code>LC_NUMERIC</code></td><td>formato de números</td></tr>\n<tr><td><code>LC_TIME</code></td><td>formato de data e hora</td></tr>\n<tr><td><code>LC_COLLATE</code></td><td>ordem de ordenação</td></tr>\n<tr><td><code>LC_MONETARY</code></td><td>formato de moeda</td></tr>\n<tr><td><code>LC_MESSAGES</code></td><td>idioma das mensagens dos programas</td></tr>\n<tr><td><code>LC_PAPER</code>, <code>LC_NAME</code>, <code>LC_ADDRESS</code>, <code>LC_TELEPHONE</code>, <code>LC_MEASUREMENT</code>, <code>LC_IDENTIFICATION</code></td><td>papel, nomes, endereços, telefones, unidades, metadados do locale</td></tr>\n<tr><td><code>LANG</code></td><td>valor padrão para todas as categorias <code>LC_*</code> que não foram definidas</td></tr>\n<tr><td><code>LC_ALL</code></td><td><strong>sobrepõe tudo</strong>, incluindo <code>LANG</code> e as demais <code>LC_*</code></td></tr>\n</tbody></table>\n<p>A <strong>precedência</strong> é: <code>LC_ALL</code> &gt; <code>LC_*</code> específica &gt; <code>LANG</code>. Se nada estiver definido, vale o locale <code>C</code>.</p>\n<pre><code class=\"language-console\">$ locale\nLANG=\nLANGUAGE=\nLC_CTYPE=\"POSIX\"\nLC_NUMERIC=\"POSIX\"\nLC_TIME=\"POSIX\"\nLC_COLLATE=\"POSIX\"\nLC_MONETARY=\"POSIX\"\nLC_MESSAGES=\"POSIX\"\nLC_PAPER=\"POSIX\"\nLC_NAME=\"POSIX\"\nLC_ADDRESS=\"POSIX\"\nLC_TELEPHONE=\"POSIX\"\nLC_MEASUREMENT=\"POSIX\"\nLC_IDENTIFICATION=\"POSIX\"\nLC_ALL=\n$ LANG=pt_BR.UTF-8 date\nter 08 dez 2026 04:14:35 UTC\n$ LC_TIME=pt_BR.UTF-8 date +%A,%d/%B\nterça,08/dezembro\n$ LANG=pt_BR.UTF-8 LC_COLLATE=C locale | grep -E 'LANG|COLLATE|MESSAGES'\nLANG=pt_BR.UTF-8\nLC_COLLATE=C\nLC_MESSAGES=\"pt_BR.UTF-8\"\n$ LANG=en_US.UTF-8 LC_ALL=C locale | head -3\nLANG=en_US.UTF-8\nLANGUAGE=\nLC_CTYPE=\"C\"\n$ LANG=pt_BR.UTF-8 ls /nonexistent\nls: não foi possível acessar '/nonexistent': Arquivo ou diretório inexistente</code></pre>\n<p>O <code>locale</code> sem argumentos mostra os valores efetivos (as aspas indicam valores herdados de <code>LANG</code> ou do padrão). O <code>locale -a</code> lista os locales <strong>instalados</strong> (gerados) e o <code>locale -m</code> lista os mapas de caracteres disponíveis. O <code>locale</code> fica em <code>/usr/bin/locale</code>.</p>\n<pre><code class=\"language-console\">$ locale -a\nC\nC.utf8\nPOSIX\nen_US.utf8\npt_BR\npt_BR.iso88591\npt_BR.utf8\n$ locale charmap\nANSI_X3.4-1968\n$ LANG=pt_BR.UTF-8 locale charmap\nUTF-8\n$ LANG=pt_BR.ISO-8859-1 locale charmap\nISO-8859-1</code></pre>\n<p>O <code>ANSI_X3.4-1968</code> é o nome formal do ASCII, o mapa do locale <code>C</code>. A ordenação também muda com o locale:</p>\n<pre><code class=\"language-console\">$ LANG=C sort &lt;&lt;&lt; $'b\\nA\\na\\nB' | tr '\\n' ' '\nA B a b \n$ LANG=en_US.UTF-8 sort &lt;&lt;&lt; $'b\\nA\\na\\nB' | tr '\\n' ' '\na A b B </code></pre>\n<div class=\"callout tip\"><strong>DICA</strong>Para ter a saída previsível em scripts (ordenação e formato fixos), defina <code>LC_ALL=C</code> no comando. É por isso que muitos scripts começam com <code>export LC_ALL=C</code>.</div>\n<p><strong>Tornar permanente.</strong> Um locale só funciona se estiver <strong>gerado</strong>. Na Debian, descomente a linha em <code>/etc/locale.gen</code> e rode <code>locale-gen</code>; depois defina o padrão em <code>/etc/default/locale</code> (<code>update-locale LANG=pt_BR.UTF-8</code>). Em distribuições com systemd, <code>localectl set-locale LANG=pt_BR.UTF-8</code> grava <code>/etc/locale.conf</code>. Variáveis por usuário vão em <code>~/.bashrc</code> ou <code>~/.profile</code>.</p>"
    },
    {
      "id": "codificacao",
      "title": "Codificações: ASCII, ISO-8859, Unicode e UTF-8",
      "body": "<table><thead><tr><th>Nome</th><th>O que é</th></tr></thead><tbody>\n<tr><td><strong>ASCII</strong></td><td>7 bits, 128 caracteres: letras sem acento, dígitos e controle</td></tr>\n<tr><td><strong>ISO-8859-1</strong> (Latin-1)</td><td>8 bits, 1 byte por caractere; cobre o português e outras línguas da Europa Ocidental. A família ISO-8859 tem outras partes (ISO-8859-15 inclui o euro, por exemplo)</td></tr>\n<tr><td><strong>Unicode</strong></td><td>o repertório universal de caracteres (um número por caractere, o *code point*)</td></tr>\n<tr><td><strong>UTF-8</strong></td><td>uma codificação de Unicode de <strong>tamanho variável</strong> (1 a 4 bytes), compatível com ASCII; o padrão atual do Linux</td></tr>\n</tbody></table>\n<p>A diferença é visível nos bytes: o <code>ç</code> é 1 byte em ISO-8859-1 e 2 bytes em UTF-8.</p>\n<pre><code class=\"language-console\">$ echo 'ação' | od -c | head -2\n0000000   a 303 247 303 243   o  \\n\n$ echo 'ação' | iconv -f UTF-8 -t ISO-8859-1 | od -c | head -2\n0000000   a 347 343   o  \\n\n$ echo 'ação' | wc -c\n7\n$ echo 'ação' | wc -m\n5</code></pre>\n<p>No UTF-8 a palavra tem 7 bytes (<code>wc -c</code>) e 5 caracteres (<code>wc -m</code>), com o locale em UTF-8; no locale <code>C</code>, o <code>wc -m</code> contaria bytes.</p>"
    },
    {
      "id": "iconv",
      "title": "Converter arquivos com iconv",
      "body": "<p>O <code>iconv</code> converte o texto de uma codificação para outra: <code>-f</code> (de) e <code>-t</code> (para). Sem <code>-f</code>, assume a codificação do locale. O <code>-l</code> lista os nomes conhecidos.</p>\n<pre><code class=\"language-console\">$ file /tmp/latin1.txt\n/tmp/latin1.txt: ISO-8859 text\n$ iconv -f ISO-8859-1 -t UTF-8 /tmp/latin1.txt\nação café\n$ iconv -f ISO-8859-1 -t UTF-8 /tmp/latin1.txt -o /tmp/utf8.txt\n$ file /tmp/utf8.txt\n/tmp/utf8.txt: Unicode text, UTF-8 text\n$ echo 'ação café' | iconv -f UTF-8 -t ASCII\naiconv: sequência de entrada ilegal na posição 1\n$ echo 'ação café' | iconv -f UTF-8 -t ASCII//TRANSLIT\nacao cafe\n$ echo 'ação café' | iconv -f UTF-8 -t ASCII -c\nao caf</code></pre>\n<p>Os casos importam: sem opção, o <code>iconv</code> <strong>para</strong> no primeiro caractere sem equivalente (e imprime o erro). O sufixo <code>//TRANSLIT</code> substitui por um aproximado (acentos viram letras sem acento), e o <code>-c</code> descarta os caracteres que não convertem. O <code>file</code> ajuda a descobrir a codificação de um arquivo.</p>"
    },
    {
      "id": "fuso",
      "title": "Fuso horário: TZ, /etc/localtime e tzselect",
      "body": "<p>O sistema guarda o relógio em UTC e converte para a hora local usando o fuso. Os dados vêm do banco <strong>zoneinfo</strong>, em <code>/usr/share/zoneinfo/</code> (pastas por região e cidade).</p>\n<table><thead><tr><th>Item</th><th>Papel</th></tr></thead><tbody>\n<tr><td><code>/usr/share/zoneinfo/</code></td><td>banco de fusos (arquivos binários)</td></tr>\n<tr><td><code>/etc/localtime</code></td><td>o fuso do sistema: cópia ou link simbólico para um arquivo do zoneinfo</td></tr>\n<tr><td><code>/etc/timezone</code></td><td>nome do fuso em texto (Debian e derivadas; não existe no Red Hat)</td></tr>\n<tr><td><code>TZ</code></td><td>variável que sobrepõe o fuso <strong>só para o processo e seus filhos</strong></td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ ls /usr/share/zoneinfo | head -4\nAfrica\nAmerica\nAntarctica\nArctic\n$ ls -l /etc/localtime; cat /etc/timezone\nlrwxrwxrwx 1 root root 27 Nov 23 00:00 /etc/localtime -&gt; /usr/share/zoneinfo/Etc/UTC\nEtc/UTC\n$ ln -sf /usr/share/zoneinfo/America/Sao_Paulo /etc/localtime\n$ date\nTue Dec  8 01:14:36 -03 2026\n$ TZ=Asia/Tokyo date\nTue Dec  8 13:14:36 JST 2026\n$ TZ=America/New_York date '+%F %T %Z %z'\n2026-12-07 23:14:36 EST -0500</code></pre>\n<p>O <code>tzselect</code> é um assistente <strong>interativo</strong> que pergunta continente, país e região e, no final, <strong>só imprime</strong> o valor de <code>TZ</code> (como <code>America/Sao_Paulo</code>) e orienta como usá-lo; ele não altera <code>/etc/localtime</code>. O <code>date</code> mostra a hora local e <code>date -u</code> a hora UTC. Para ajustar de fato, na Debian use <code>dpkg-reconfigure tzdata</code>; em sistemas com systemd:</p>\n<pre><code class=\"language-console\"># timedatectl\n               Local time: Tue 2026-12-08 01:14:36 -03\n           Universal time: Tue 2026-12-08 04:14:36 UTC\n                 RTC time: Tue 2026-12-08 04:14:36\n                Time zone: America/Sao_Paulo (-03, -0300)\nSystem clock synchronized: yes\n              NTP service: active\n          RTC in local TZ: no\n# timedatectl list-timezones | grep Sao\n# timedatectl set-timezone America/Sao_Paulo</code></pre>\n<p>A saída do <code>timedatectl</code> acima é um exemplo típico (conceitual: o contêiner não tem systemd rodando). O <code>set-timezone</code> recria o link <code>/etc/localtime</code>.</p>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>O formato POSIX do <code>TZ</code> pode causar confusão: <code>TZ=EST5EDT</code> é lido como \"fuso EST, 5 horas atrás de UTC, com horário de verão EDT\". O sinal é invertido em relação ao que muitos esperam (o número é o que se <strong>soma</strong> à hora local para chegar em UTC).</div>"
    }
  ],
  "examFocus": [
    "Precedência: <code>LC_ALL</code> vence <code>LC_*</code>, que vence <code>LANG</code>. Sem nada definido, vale o locale <code>C</code>.",
    "<code>locale</code> mostra os valores, <code>locale -a</code> os locales instalados, e <code>locale -m</code> os mapas de caracteres.",
    "Locale <code>C</code> ou <code>POSIX</code> tem ordenação por byte; <code>LC_ALL=C</code> dá saída previsível em scripts.",
    "<code>iconv -f ORIGEM -t DESTINO</code>, com <code>//TRANSLIT</code>; UTF-8 tem tamanho variável e é compatível com ASCII.",
    "Fuso: <code>/etc/localtime</code> (link para <code>/usr/share/zoneinfo/</code>), <code>/etc/timezone</code> (Debian) e a variável <code>TZ</code> por processo.",
    "<code>tzselect</code> apenas pergunta e imprime o <code>TZ</code> sugerido; <code>timedatectl set-timezone</code> altera o fuso do sistema."
  ],
  "commonMistakes": [
    "Definir <code>LANG=pt_BR.UTF-8</code> sem gerar o locale com <code>locale-gen</code> e achar que o sistema ignora a variável.",
    "Esquecer que <code>LC_ALL</code> tem a prioridade máxima e anula as demais variáveis.",
    "Achar que o <code>tzselect</code> muda o fuso do sistema.",
    "Converter com <code>iconv</code> sem informar <code>-f</code> e obter caracteres quebrados.",
    "Confundir Unicode (o repertório) com UTF-8 (uma das codificações).",
    "Contar bytes (<code>wc -c</code>) em vez de caracteres (<code>wc -m</code>)."
  ],
  "tools": [
    "/etc/timezone",
    "/etc/localtime",
    "/usr/share/zoneinfo/",
    "LC_*",
    "LC_ALL",
    "LANG",
    "TZ",
    "/usr/bin/locale",
    "tzselect",
    "timedatectl",
    "date",
    "iconv",
    "UTF-8",
    "ISO-8859",
    "ASCII",
    "Unicode"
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
      "title": "locale(1)",
      "url": "https://manpages.debian.org/bookworm/manpages/locale.1.en.html",
      "note": "Comando locale."
    },
    {
      "type": "man",
      "title": "locale(7)",
      "url": "https://manpages.debian.org/bookworm/manpages/locale.7.en.html",
      "note": "Categorias e precedência."
    },
    {
      "type": "man",
      "title": "iconv(1)",
      "url": "https://manpages.debian.org/bookworm/manpages/iconv.1.en.html",
      "note": "Conversão de codificações."
    },
    {
      "type": "man",
      "title": "timedatectl(1)",
      "url": "https://manpages.debian.org/bookworm/systemd/timedatectl.1.en.html",
      "note": "Data, hora e fuso com systemd."
    }
  ]
};

window.LESSON_CONTENT['lpi-108-1-data-hora'] = {
  "id": "lpi-108-1-data-hora",
  "title": "Manutenção da data e hora do sistema",
  "tagline": "Relógio do sistema, relógio de hardware, fuso e sincronização por rede com NTP: date, hwclock, timedatectl, chrony e ntpd.",
  "tags": [
    "date",
    "hwclock",
    "ntp",
    "chrony"
  ],
  "intro": "",
  "sections": [
    {
      "id": "date",
      "title": "O relógio do sistema: date",
      "body": "<p>O <code>date</code> mostra e ajusta o relógio do sistema. Ajustar exige root (capacidade <code>CAP_SYS_TIME</code>).</p>\n<pre><code class=\"language-console\">$ date\nTue Dec  8 04:18:01 UTC 2026\n$ date -u '+%F %T %Z'\n2026-12-08 04:18:01 UTC\n$ date '+%d/%m/%Y %H:%M'\n08/12/2026 04:18\n$ date -d '2027-01-15 10:30' '+%F %T'\n2027-01-15 10:30:00\n$ date -d 'next friday' +%F\n2026-12-11\n$ date +%s\n1796703481\n$ date -d @0 -u\nThu Jan  1 00:00:00 UTC 1970\n$ date -s '2027-01-15 10:30:00'\ndate: cannot set date: Operation not permitted\nFri Jan 15 10:30:00 UTC 2027</code></pre>\n<p>O último comando, rodado dentro de um contêiner sem a capacidade de mexer no relógio, mostra a recusa; num sistema real, como root, ele ajusta a hora. O <code>date</code> também aceita a forma posicional <code>MMDDhhmm[[CC]YY][.ss]</code>, por exemplo <code>date 011510302027</code> para 15/01/2027 10:30.</p>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-s STRING</code></td><td>ajusta o relógio do sistema</td></tr>\n<tr><td><code>-u</code></td><td>trabalha em UTC</td></tr>\n<tr><td><code>-d STRING</code></td><td>mostra a data descrita (não altera nada)</td></tr>\n<tr><td><code>+FORMATO</code></td><td>formata a saída (<code>%F</code> data, <code>%T</code> hora, <code>%Z</code> fuso, <code>%s</code> segundos desde 1970)</td></tr>\n<tr><td><code>-R</code></td><td>formato RFC 5322</td></tr>\n</tbody></table>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>Acertar o relógio na mão com <code>date -s</code> é um ajuste pontual: o relógio volta a se desviar. A solução permanente é a sincronização por NTP. E, se o NTP estiver ativo, ele pode desfazer o ajuste manual.</div>"
    },
    {
      "id": "hwclock",
      "title": "O relógio de hardware: hwclock e UTC",
      "body": "<p>O RTC mantém a hora com o computador desligado. O <code>hwclock</code> lê e grava nele. O padrão recomendado no Linux é manter o RTC em <strong>UTC</strong> e deixar o sistema converter para o fuso local (assim a mudança de horário de verão não confunde). Sistemas que dividem a máquina com Windows costumam usar hora local no RTC.</p>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-r</code>, <code>--show</code></td><td>exibe a hora do RTC</td></tr>\n<tr><td><code>-s</code>, <code>--hctosys</code></td><td>copia a hora do RTC para o sistema (<strong>h</strong>ardware <strong>c</strong>lock <strong>to</strong> <strong>sys</strong>tem)</td></tr>\n<tr><td><code>-w</code>, <code>--systohc</code></td><td>copia a hora do sistema para o RTC (<strong>sys</strong>tem <strong>to</strong> <strong>h</strong>ardware <strong>c</strong>lock)</td></tr>\n<tr><td><code>-u</code>, <code>--utc</code></td><td>o RTC está em UTC</td></tr>\n<tr><td><code>-l</code>, <code>--localtime</code></td><td>o RTC está em hora local</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ hwclock --show\nhwclock: Cannot access the Hardware Clock via any known method.\nhwclock: Use the --verbose option to see the details of our search for an access method.\n# hwclock --systohc --utc\n# hwclock --show\n2026-12-08 04:18:01.482113+00:00</code></pre>\n<p>As duas primeiras linhas são reais: o contêiner não tem acesso ao RTC. As duas últimas são um exemplo típico de um sistema real. O arquivo <code>/etc/adjtime</code> guarda a correção de desvio do RTC e se o relógio está em UTC ou hora local (nas versões atuais, no fim do arquivo aparece <code>UTC</code> ou <code>LOCAL</code>).</p>\n<p>O fluxo clássico para acertar tudo é: ajustar o sistema (por NTP ou <code>date -s</code>), então <code>hwclock --systohc</code> para gravar no RTC. O inverso (<code>--hctosys</code>) acontece no boot.</p>"
    },
    {
      "id": "fuso",
      "title": "Fuso horário e timedatectl",
      "body": "<p>Os arquivos do fuso são os da lição 107.3: <code>/usr/share/zoneinfo/</code> (banco de fusos), <code>/etc/localtime</code> (link para o fuso ativo) e <code>/etc/timezone</code> (nome do fuso, em Debian e derivadas). O <code>timedatectl</code> (systemd) consulta e altera tudo isso, inclusive o NTP:</p>\n<pre><code class=\"language-console\"># timedatectl\n               Local time: Tue 2026-12-08 01:18:01 -03\n           Universal time: Tue 2026-12-08 04:18:01 UTC\n                 RTC time: Tue 2026-12-08 04:18:01\n                Time zone: America/Sao_Paulo (-03, -0300)\nSystem clock synchronized: yes\n              NTP service: active\n          RTC in local TZ: no\n# timedatectl set-timezone America/Sao_Paulo\n# timedatectl set-time '2027-01-15 10:30:00'\n# timedatectl set-ntp true\n# timedatectl set-local-rtc 0\n# timedatectl list-timezones | head -3</code></pre>\n<p>A saída acima é um exemplo típico (conceitual: o contêiner não tem systemd rodando). <code>set-ntp true</code> liga a sincronização automática; <code>set-local-rtc 0</code> mantém o RTC em UTC. Com o NTP ativo, <code>set-time</code> é recusado.</p>"
    },
    {
      "id": "ntp",
      "title": "NTP: pool.ntp.org, ntpd e chrony",
      "body": "<p>O <strong>NTP</strong> (Network Time Protocol, UDP porta 123) sincroniza o relógio com servidores de hora organizados em camadas (*stratum*): o stratum 0 são relógios de referência (GPS, atômicos), o stratum 1 se liga diretamente a eles, e assim por diante.</p>\n<p>O <strong>pool.ntp.org</strong> é um conjunto voluntário de milhares de servidores de hora, acessível por nomes DNS que devolvem servidores diferentes a cada consulta, como <code>pool.ntp.org</code>, <code>0.pool.ntp.org</code> ou os subdomínios por região (<code>br.pool.ntp.org</code>). Distribuições têm os seus subdomínios, como <code>2.debian.pool.ntp.org</code>.</p>\n<p>Dois programas implementam o cliente (e servidor) de NTP:</p>\n<table><thead><tr><th>Programa</th><th>Arquivo de configuração</th><th>Ferramenta de consulta</th></tr></thead><tbody>\n<tr><td><strong>ntpd</strong> (NTP clássico)</td><td><code>/etc/ntp.conf</code></td><td><code>ntpq -p</code>, <code>ntpdate</code></td></tr>\n<tr><td><strong>chrony</strong> (<code>chronyd</code>)</td><td><code>/etc/chrony.conf</code> (na Debian, <code>/etc/chrony/chrony.conf</code>)</td><td><code>chronyc</code></td></tr>\n</tbody></table>\n<p>O arquivo padrão do chrony na Debian 12, rodado no contêiner:</p>\n<pre><code class=\"language-console\">$ grep -v '^#' /etc/chrony/chrony.conf | grep -v '^$'\nconfdir /etc/chrony/conf.d\npool 2.debian.pool.ntp.org iburst\nsourcedir /run/chrony-dhcp\nsourcedir /etc/chrony/sources.d\nkeyfile /etc/chrony/chrony.keys\ndriftfile /var/lib/chrony/chrony.drift\nntsdumpdir /var/lib/chrony\nlogdir /var/log/chrony\nmaxupdateskew 100.0\nrtcsync\nmakestep 1 3\nleapsectz right/UTC</code></pre>\n<table><thead><tr><th>Diretiva</th><th>Significado</th></tr></thead><tbody>\n<tr><td><code>pool NOME</code></td><td>usa um nome de pool que resolve em vários servidores</td></tr>\n<tr><td><code>server NOME</code></td><td>um servidor específico</td></tr>\n<tr><td><code>iburst</code></td><td>no início, envia rajada de pacotes para sincronizar mais rápido</td></tr>\n<tr><td><code>driftfile</code></td><td>guarda a taxa de desvio do relógio, para corrigir mesmo sem rede</td></tr>\n<tr><td><code>makestep 1 3</code></td><td>nas 3 primeiras atualizações, se o erro passar de 1 segundo, <strong>salta</strong> o relógio em vez de ajustá-lo devagar</td></tr>\n<tr><td><code>rtcsync</code></td><td>mantém o RTC sincronizado pelo kernel</td></tr>\n</tbody></table>\n<p>No <strong>ntpd</strong>, o <code>/etc/ntp.conf</code> usa as mesmas palavras (<code>pool</code>, <code>server</code>, <code>driftfile</code>, <code>iburst</code>). Na Debian 12, o pacote <code>ntp</code> é transitório e instala o <code>ntpsec</code>, cujo arquivo é <code>/etc/ntpsec/ntp.conf</code>:</p>\n<pre><code class=\"language-text\">driftfile /var/lib/ntpsec/ntp.drift\npool 0.debian.pool.ntp.org iburst\npool 1.debian.pool.ntp.org iburst\npool 2.debian.pool.ntp.org iburst\npool 3.debian.pool.ntp.org iburst\nrestrict default kod nomodify nopeer noquery limited\nrestrict 127.0.0.1\nrestrict ::1</code></pre>\n<p><strong>Consultar e testar.</strong> O <code>chronyd -Q</code> (modo de teste, não altera o relógio) conferiu um servidor do pool:</p>\n<pre><code class=\"language-console\">$ chronyd -Q 'pool pool.ntp.org iburst'\n2026-12-08T04:18:33Z chronyd version 4.3 starting (+CMDMON +NTP +REFCLOCK +RTC +PRIVDROP +SCFILTER +SIGND +ASYNCDNS +NTS +SECHASH +IPV6 -DEBUG)\n2026-12-08T04:18:33Z Disabled control of system clock\n2026-12-08T04:18:37Z System clock wrong by -0.001113 seconds (ignored)\n2026-12-08T04:18:37Z chronyd exiting</code></pre>\n<p>Com o serviço em execução, os comandos de acompanhamento são (exemplo típico; sem o <code>chronyd</code> rodando, o <code>chronyc</code> responde <code>506 Cannot talk to daemon</code>, como ocorreu no contêiner):</p>\n<pre><code class=\"language-console\"># chronyc tracking\n# chronyc sources -v\n# chronyc sourcestats\n# chronyc makestep\n# ntpq -p\n     remote           refid      st t when poll reach   delay   offset  jitter\n==============================================================================\n*a.ntp.example   .GPS.            1 u   34   64  377   12.214   -0.412   0.288\n+b.ntp.example   200.160.0.8      2 u   29   64  377   18.907    0.231   0.401</code></pre>\n<p>No <code>ntpq -p</code>, o <code>*</code> marca o servidor escolhido como referência, o <code>+</code> os candidatos bons, <code>st</code> é o stratum e <code>reach</code> é um registro de 8 bits em octal das últimas tentativas (377 = as 8 responderam). O <strong>ntpdate</strong> (legado) ajusta o relógio uma vez; com <code>-q</code> só consulta:</p>\n<pre><code class=\"language-console\">$ ntpdate -q pool.ntp.org\n2026-12-08 04:18:25.622684 (+0000) -0.001305 +/- 0.024746 pool.ntp.org 200.25.72.82 s1 no-leap</code></pre>\n<p>O deslocamento (<code>-0.001305</code>) é a diferença para o servidor, em segundos. Em sistemas com systemd, existe ainda o <code>systemd-timesyncd</code>, um cliente SNTP simples (consultado com <code>timedatectl</code>), e só um sincronizador por vez deve estar ativo.</p>"
    }
  ],
  "examFocus": [
    "Dois relógios: sistema (kernel) e hardware (RTC); <code>hwclock --systohc</code> grava o sistema no RTC e <code>--hctosys</code> faz o inverso.",
    "Recomendado: RTC em UTC (<code>--utc</code>); <code>/etc/adjtime</code> indica UTC ou LOCAL.",
    "<code>date -s</code> ajusta o sistema; <code>date -u</code> mostra em UTC; <code>date +FORMATO</code>.",
    "Configuração do NTP: <code>/etc/ntp.conf</code> (ntpd) e <code>/etc/chrony.conf</code> (chrony); diretivas <code>server</code>, <code>pool</code>, <code>driftfile</code>, <code>iburst</code>.",
    "NTP usa UDP 123; <code>pool.ntp.org</code> é o pool público de servidores.",
    "<code>ntpq -p</code> lista os pares; <code>chronyc tracking</code> e <code>chronyc sources</code> mostram a sincronia; <code>ntpdate</code> é legado.",
    "<code>timedatectl</code> mostra e altera hora, fuso, NTP e RTC (<code>set-timezone</code>, <code>set-ntp</code>, <code>set-time</code>)."
  ],
  "commonMistakes": [
    "Trocar <code>--hctosys</code> por <code>--systohc</code> e gravar a hora errada no lugar errado.",
    "Usar <code>date -s</code> com o NTP ativo e esperar que o ajuste permaneça.",
    "Rodar dois sincronizadores ao mesmo tempo (ntpd e chronyd).",
    "Esquecer que <code>ntpq</code> pertence ao ntpd e <code>chronyc</code> ao chrony.",
    "Achar que o fuso é gravado no relógio de hardware: o RTC guarda só a hora (UTC ou local)."
  ],
  "tools": [
    "/usr/share/zoneinfo/",
    "/etc/timezone",
    "/etc/localtime",
    "/etc/ntp.conf",
    "/etc/chrony.conf",
    "date",
    "hwclock",
    "timedatectl",
    "ntpd",
    "ntpdate",
    "chronyc",
    "pool.ntp.org"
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
      "title": "hwclock(8)",
      "url": "https://manpages.debian.org/bookworm/util-linux/hwclock.8.en.html",
      "note": "Relógio de hardware."
    },
    {
      "type": "man",
      "title": "chrony.conf(5)",
      "url": "https://manpages.debian.org/bookworm/chrony/chrony.conf.5.en.html",
      "note": "Diretivas do chrony."
    },
    {
      "type": "doc",
      "title": "NTP Pool Project",
      "url": "https://www.ntppool.org/",
      "note": "O pool.ntp.org."
    },
    {
      "type": "man",
      "title": "timedatectl(1)",
      "url": "https://manpages.debian.org/bookworm/systemd/timedatectl.1.en.html",
      "note": "Data, hora e fuso com systemd."
    }
  ]
};

window.LESSON_CONTENT['lpi-108-2-logs'] = {
  "id": "lpi-108-2-logs",
  "title": "Log do sistema",
  "tagline": "De onde vêm as mensagens do sistema e como lê-las: rsyslog e seus arquivos em /var/log, o journal do systemd e a rotação com logrotate.",
  "tags": [
    "rsyslog",
    "journald",
    "logrotate"
  ],
  "intro": "",
  "sections": [
    {
      "id": "facilities",
      "title": "Facilities, priorities e ações",
      "body": "<p>Cada mensagem de syslog tem uma <strong>facility</strong> (quem a gerou) e uma <strong>priority</strong> ou *severity* (a gravidade).</p>\n<table><thead><tr><th>Facility</th><th>Quem usa</th><th>Facility</th><th>Quem usa</th></tr></thead><tbody>\n<tr><td><code>kern</code></td><td>o kernel</td><td><code>auth</code>, <code>authpriv</code></td><td>login e autenticação (<code>authpriv</code> é a privada)</td></tr>\n<tr><td><code>user</code></td><td>programas de usuário (padrão do <code>logger</code>)</td><td><code>cron</code></td><td>cron e at</td></tr>\n<tr><td><code>mail</code></td><td>servidor de e-mail</td><td><code>daemon</code></td><td>serviços sem facility própria</td></tr>\n<tr><td><code>lpr</code></td><td>impressão</td><td><code>syslog</code></td><td>o próprio syslog</td></tr>\n<tr><td><code>news</code>, <code>uucp</code></td><td>notícias, UUCP</td><td><code>local0</code> a <code>local7</code></td><td>livres para uso de aplicações</td></tr>\n</tbody></table>\n<table><thead><tr><th>Priority</th><th>Número</th><th>Significado</th></tr></thead><tbody>\n<tr><td><code>emerg</code> (<code>panic</code>)</td><td>0</td><td>sistema inutilizável</td></tr>\n<tr><td><code>alert</code></td><td>1</td><td>ação imediata</td></tr>\n<tr><td><code>crit</code></td><td>2</td><td>condição crítica</td></tr>\n<tr><td><code>err</code> (<code>error</code>)</td><td>3</td><td>erro</td></tr>\n<tr><td><code>warning</code> (<code>warn</code>)</td><td>4</td><td>aviso</td></tr>\n<tr><td><code>notice</code></td><td>5</td><td>normal, mas significativo</td></tr>\n<tr><td><code>info</code></td><td>6</td><td>informativa</td></tr>\n<tr><td><code>debug</code></td><td>7</td><td>depuração</td></tr>\n</tbody></table>\n<p>Um <strong>seletor</strong> tem a forma <code>facility.priority</code>, e a prioridade citada inclui <strong>todas as mais graves</strong> que ela. A ação (destino) vem depois. O <code>/etc/rsyslog.conf</code> da Debian 12, sem comentários:</p>\n<pre><code class=\"language-text\">module(load=\"imuxsock\") # provides support for local system logging\nmodule(load=\"imklog\")   # provides kernel logging support\n$FileOwner root\n$FileGroup adm\n$FileCreateMode 0640\n$DirCreateMode 0755\n$Umask 0022\n$WorkDirectory /var/spool/rsyslog\n$IncludeConfig /etc/rsyslog.d/*.conf\n*.*;auth,authpriv.none\t\t-/var/log/syslog\nauth,authpriv.*\t\t\t/var/log/auth.log\ncron.*\t\t\t\t-/var/log/cron.log\nkern.*\t\t\t\t-/var/log/kern.log\nmail.*\t\t\t\t-/var/log/mail.log\nuser.*\t\t\t\t-/var/log/user.log\n*.emerg\t\t\t\t:omusrmsg:*</code></pre>\n<table><thead><tr><th>Escrita</th><th>Significado</th></tr></thead><tbody>\n<tr><td><code>*.*</code></td><td>todas as facilities, todas as prioridades</td></tr>\n<tr><td><code>mail.err</code></td><td><code>mail</code> com prioridade <code>err</code> ou mais grave</td></tr>\n<tr><td><code>mail.=err</code></td><td><strong>somente</strong> <code>err</code> (o <code>=</code> restringe)</td></tr>\n<tr><td><code>mail.!err</code></td><td>exclui <code>err</code> e as mais graves</td></tr>\n<tr><td><code>auth,authpriv.none</code></td><td><code>none</code> exclui a facility</td></tr>\n<tr><td><code>A;B</code></td><td>vários seletores, o seguinte pode anular o anterior</td></tr>\n</tbody></table>\n<table><thead><tr><th>Ação</th><th>Destino</th></tr></thead><tbody>\n<tr><td><code>/var/log/arquivo</code></td><td>grava em arquivo (o <code>-</code> antes do nome desliga a sincronização a cada linha, para desempenho)</td></tr>\n<tr><td><code>@servidor</code></td><td>envia por UDP a outro servidor de log (porta 514)</td></tr>\n<tr><td><code>@@servidor</code></td><td>envia por TCP</td></tr>\n<tr><td><code>:omusrmsg:*</code></td><td>escreve no terminal de todos os usuários logados</td></tr>\n<tr><td><code>:omusrmsg:root</code></td><td>escreve para o usuário indicado</td></tr>\n</tbody></table>\n<p>Para acrescentar uma regra, edite <code>/etc/rsyslog.conf</code> ou crie um arquivo em <code>/etc/rsyslog.d/*.conf</code>, e reinicie o serviço (<code>systemctl restart rsyslog</code>). Teste real, com uma regra <code>local5.*  /var/log/meuapp.log</code>:</p>\n<pre><code class=\"language-console\">$ logger -p local5.info 'teste local5'\n$ logger -t meuscript -p user.notice 'ola do script'\n$ logger -p auth.warning 'falha de auth simulada'\n$ cat /var/log/meuapp.log\n2026-12-08T04:19:17.903632+00:00 2b392bbc8af2 root: teste local5\n$ tail -2 /var/log/syslog\n2026-12-08T04:19:17.903632+00:00 2b392bbc8af2 root: teste local5\n2026-12-08T04:19:17.907501+00:00 2b392bbc8af2 meuscript: ola do script\n$ tail -1 /var/log/auth.log\n2026-12-08T04:19:17.911618+00:00 2b392bbc8af2 root: falha de auth simulada</code></pre>\n<p>Cada mensagem foi para o arquivo previsto pelos seletores: <code>local5</code> para o arquivo próprio e para o <code>syslog</code>; <code>auth.warning</code> só para o <code>auth.log</code> (o <code>syslog</code> exclui <code>auth</code> e <code>authpriv</code>).</p>"
    },
    {
      "id": "logs",
      "title": "Arquivos em /var/log e o logger",
      "body": "<table><thead><tr><th>Arquivo (Debian)</th><th>Conteúdo</th><th>Equivalente Red Hat</th></tr></thead><tbody>\n<tr><td><code>/var/log/syslog</code></td><td>mensagens gerais</td><td><code>/var/log/messages</code></td></tr>\n<tr><td><code>/var/log/auth.log</code></td><td>autenticação, sudo, ssh</td><td><code>/var/log/secure</code></td></tr>\n<tr><td><code>/var/log/kern.log</code></td><td>kernel</td><td></td></tr>\n<tr><td><code>/var/log/mail.log</code></td><td>servidor de e-mail</td><td><code>/var/log/maillog</code></td></tr>\n<tr><td><code>/var/log/dpkg.log</code>, <code>/var/log/apt/</code></td><td>instalação de pacotes</td><td><code>/var/log/dnf.log</code>, <code>yum.log</code></td></tr>\n<tr><td><code>/var/log/wtmp</code>, <code>btmp</code>, <code>lastlog</code></td><td>logins (binários: use <code>last</code>, <code>lastb</code>, <code>lastlog</code>)</td><td>iguais</td></tr>\n</tbody></table>\n<p>O <code>logger</code> envia mensagens ao log a partir do shell e de scripts. O padrão é <code>user.notice</code>.</p>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-p facility.level</code></td><td>facility e prioridade (<code>-p local0.info</code>)</td></tr>\n<tr><td><code>-t TAG</code></td><td>marca a mensagem com uma etiqueta (sem <code>-t</code>, vale o nome do usuário)</td></tr>\n<tr><td><code>-i</code></td><td>inclui o PID</td></tr>\n<tr><td><code>-f ARQUIVO</code></td><td>registra o conteúdo do arquivo</td></tr>\n</tbody></table>\n<p>Para ler logs em arquivo: <code>tail -f /var/log/syslog</code> (acompanha), <code>grep</code>, <code>less</code>, <code>dmesg</code> (buffer do kernel).</p>"
    },
    {
      "id": "journal",
      "title": "O journal do systemd: journalctl",
      "body": "<p>O <code>systemd-journald</code> coleta as mensagens do kernel, do syslog, da saída padrão e de erro dos serviços, e as guarda em formato <strong>binário</strong> e indexado, com campos como <code>_SYSTEMD_UNIT</code>, <code>PRIORITY</code> e <code>_HOSTNAME</code>. Leitura com <code>journalctl</code>.</p>\n<p>As saídas a seguir vieram de um arquivo de journal criado de verdade no contêiner com cinco entradas de exemplo, lido com <code>journalctl --file</code>; num sistema real, o comando sem <code>--file</code> lê o journal local.</p>\n<pre><code class=\"language-console\">$ journalctl --file demo.journal --no-pager\nDec 08 04:10:00 srv1 sshd: Accepted publickey for ana from 192.0.2.10 port 51234 ssh2\nDec 08 04:20:00 srv1 sshd: Failed password for invalid user admin from 192.0.2.99 port 40022 ssh2\nDec 08 04:30:00 srv1 CRON: (root) CMD (run-parts /etc/cron.hourly)\nDec 08 04:40:00 srv1 kernel: Out of memory: Killed process 4242 (java)\nDec 08 04:50:00 srv1 nginx: connect() failed (111: Connection refused) while connecting to upstream\n$ journalctl --file demo.journal -p err --no-pager\nDec 08 04:40:00 srv1 kernel: Out of memory: Killed process 4242 (java)\nDec 08 04:50:00 srv1 nginx: connect() failed (111: Connection refused) while connecting to upstream\n$ journalctl --file demo.journal -u sshd.service --no-pager\nDec 08 04:10:00 srv1 sshd: Accepted publickey for ana from 192.0.2.10 port 51234 ssh2\nDec 08 04:20:00 srv1 sshd: Failed password for invalid user admin from 192.0.2.99 port 40022 ssh2\n$ journalctl --file demo.journal -u sshd -p warning -o short-iso --no-pager\n2026-12-08T04:20:00+0000 srv1 sshd: Failed password for invalid user admin from 192.0.2.99 port 40022 ssh2\n$ journalctl --file demo.journal --since '2026-12-08 04:00' --until '2026-12-08 04:25' --no-pager\nDec 08 04:10:00 srv1 sshd: Accepted publickey for ana from 192.0.2.10 port 51234 ssh2\nDec 08 04:20:00 srv1 sshd: Failed password for invalid user admin from 192.0.2.99 port 40022 ssh2</code></pre>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-u UNIDADE</code></td><td>filtra por serviço (<code>-u sshd</code>)</td></tr>\n<tr><td><code>-p NIVEL</code></td><td>prioridade (nome ou número); inclui as mais graves (<code>-p err</code>)</td></tr>\n<tr><td><code>-S</code>, <code>--since</code> e <code>-U</code>, <code>--until</code></td><td>intervalo de datas (<code>'2026-12-08 04:00'</code>, <code>yesterday</code>, <code>-1h</code>)</td></tr>\n<tr><td><code>-b</code>, <code>-b -1</code></td><td>só o boot atual, ou o anterior; <code>--list-boots</code> lista</td></tr>\n<tr><td><code>-k</code></td><td>mensagens do kernel (como <code>dmesg</code>)</td></tr>\n<tr><td><code>-f</code></td><td>acompanha em tempo real (como <code>tail -f</code>)</td></tr>\n<tr><td><code>-n N</code></td><td>só as últimas N entradas</td></tr>\n<tr><td><code>-r</code></td><td>ordem inversa (mais recentes primeiro)</td></tr>\n<tr><td><code>-o FORMATO</code></td><td>formato: <code>short</code>, <code>short-iso</code>, <code>verbose</code>, <code>json</code>, <code>json-pretty</code>, <code>cat</code>...</td></tr>\n<tr><td><code>_COMM=sshd</code>, <code>_PID=123</code></td><td>filtros por campo (<code>VARIAVEL=valor</code>)</td></tr>\n<tr><td><code>--no-pager</code></td><td>sem paginador</td></tr>\n</tbody></table>\n<p>Combinar filtros é o dia a dia: <code>journalctl -u nginx -p err -b --since today</code>.</p>\n<p><strong>systemd-cat</strong> conecta a saída de um comando ao journal (como o <code>logger</code> faz com o syslog): <code>echo texto | systemd-cat -t etiqueta -p info</code>. Isso exige o journald em execução (no contêiner, sem ele, o comando falha com <code>Failed to create stream fd</code>).</p>"
    },
    {
      "id": "armazenamento",
      "title": "Persistência, tamanho e limpeza do journal",
      "body": "<p>Por padrão, em muitas distribuições o journal fica só em memória (<code>/run/log/journal/</code>) e some no reboot. O arquivo <code>/etc/systemd/journald.conf</code> controla isso. Valores padrão (comentados) no arquivo da Debian 12:</p>\n<pre><code class=\"language-ini\">[Journal]\n#Storage=auto\n#Compress=yes\n#SystemMaxUse=\n#RuntimeMaxUse=\n#MaxRetentionSec=\n#ForwardToSyslog=yes</code></pre>\n<table><thead><tr><th>Diretiva</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>Storage=volatile</code></td><td>só memória, em <code>/run/log/journal/</code></td></tr>\n<tr><td><code>Storage=persistent</code></td><td>grava em disco, em <code>/var/log/journal/</code> (cria o diretório se preciso)</td></tr>\n<tr><td><code>Storage=auto</code></td><td>persistente **se o diretório <code>/var/log/journal/</code> existir**, senão volátil</td></tr>\n<tr><td><code>Storage=none</code></td><td>descarta tudo</td></tr>\n<tr><td><code>SystemMaxUse=</code></td><td>espaço máximo em disco (persistente)</td></tr>\n<tr><td><code>RuntimeMaxUse=</code></td><td>espaço máximo em memória</td></tr>\n<tr><td><code>SystemKeepFree=</code></td><td>espaço a manter livre no disco</td></tr>\n<tr><td><code>MaxRetentionSec=</code></td><td>idade máxima das entradas</td></tr>\n<tr><td><code>ForwardToSyslog=</code></td><td>repassa as mensagens para um syslog (por exemplo, o rsyslog)</td></tr>\n</tbody></table>\n<p>Para ativar a persistência, de forma simples: <code>mkdir -p /var/log/journal</code> (com <code>Storage=auto</code>) e reiniciar o <code>systemd-journald</code>, ou definir <code>Storage=persistent</code> e reiniciar o serviço. O comando <code>journalctl --flush</code> passa o conteúdo de <code>/run</code> para <code>/var</code>.</p>\n<p><strong>Ver e limpar.</strong> O <code>--disk-usage</code> mostra o uso; <code>--vacuum-size</code>, <code>--vacuum-time</code> e <code>--vacuum-files</code> apagam o que passar do limite; <code>--rotate</code> fecha os arquivos ativos.</p>\n<pre><code class=\"language-console\">$ journalctl --file demo.journal --disk-usage\nArchived and active journals take up 8.0M in the file system.\n# journalctl --vacuum-size=500M\n# journalctl --vacuum-time=2weeks\n# journalctl --vacuum-files=5\n# journalctl --rotate</code></pre>\n<p>Os comandos <code>--vacuum-*</code> sem <code>--file</code> (no sistema) são exemplos; a varredura só remove <strong>arquivos arquivados</strong>, nunca o arquivo ativo.</p>\n<p><strong>Resgate.</strong> Quando o sistema não sobe, monte o disco numa máquina de resgate e leia o journal do disco sem iniciar nada:</p>\n<pre><code class=\"language-console\"># mount /dev/sda2 /mnt\n# journalctl --directory /mnt/var/log/journal\n# journalctl --root /mnt\n# journalctl --file /mnt/var/log/journal/&lt;id-da-maquina&gt;/system.journal</code></pre>\n<p><code>--directory</code> (ou <code>-D</code>) lê os arquivos de uma pasta, <code>--root</code> trata um diretório como a raiz (procura em <code>var/log/journal</code> e <code>run/log/journal</code>) e <code>--file</code> abre um arquivo específico. No contêiner, o <code>--directory</code> sobre a pasta do arquivo de demonstração devolveu a última entrada, confirmando a leitura.</p>"
    },
    {
      "id": "integracao",
      "title": "rsyslog e journald juntos",
      "body": "<p>Em sistemas com systemd, o journald é o <strong>primeiro</strong> a receber as mensagens (inclusive as que os programas enviam ao <code>/dev/log</code> do syslog). O rsyslog continua útil para gravar os arquivos de texto em <code>/var/log/</code>, filtrar por facility e enviar logs a um servidor remoto. A ligação pode ser feita de duas formas:</p>\n<ul>\n<li>O módulo <code>imuxsock</code> lê o socket do syslog (o journald repassa para ele se <code>ForwardToSyslog=yes</code>).</li>\n<li>O módulo <code>imjournal</code> lê diretamente do journal.</li>\n</ul>\n<p>O resultado prático é que um mesmo evento aparece no <code>journalctl</code> e em <code>/var/log/syslog</code>. Se um serviço novo não aparece no arquivo, olhe o journal primeiro; se não aparece no journal, o problema é de captura.</p>\n<p><strong>Awareness</strong> de outros: <strong>syslog</strong> é o nome do protocolo e do daemon original; o <strong>syslog-ng</strong> e o <strong>rsyslog</strong> são implementações modernas e compatíveis, com configuração diferente (o syslog-ng usa blocos <code>source</code>, <code>filter</code> e <code>destination</code>).</p>"
    },
    {
      "id": "logrotate",
      "title": "Rotação de logs: logrotate",
      "body": "<p>Sem rotação, os logs crescem até encher o disco. O <code>logrotate</code> gira, comprime e remove arquivos antigos. A configuração principal é <code>/etc/logrotate.conf</code>, que inclui os arquivos de <code>/etc/logrotate.d/</code> (um por serviço). Ele costuma rodar uma vez por dia pelo cron (<code>/etc/cron.daily/logrotate</code>) ou por um timer do systemd.</p>\n<pre><code class=\"language-console\">$ grep -vE '^#|^$' /etc/logrotate.conf\nweekly\nrotate 4\ncreate\ninclude /etc/logrotate.d\n$ cat /etc/logrotate.d/rsyslog\n/var/log/syslog\n/var/log/mail.log\n/var/log/kern.log\n/var/log/auth.log\n/var/log/user.log\n/var/log/cron.log\n{\n\trotate 4\n\tweekly\n\tmissingok\n\tnotifempty\n\tcompress\n\tdelaycompress\n\tsharedscripts\n\tpostrotate\n\t\t/usr/lib/rsyslog/rsyslog-rotate\n\tendscript\n}</code></pre>\n<table><thead><tr><th>Diretiva</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>daily</code>, <code>weekly</code>, <code>monthly</code></td><td>periodicidade</td></tr>\n<tr><td><code>rotate N</code></td><td>quantas cópias antigas manter</td></tr>\n<tr><td><code>size 10M</code></td><td>gira quando o arquivo passar do tamanho</td></tr>\n<tr><td><code>compress</code>, <code>delaycompress</code></td><td>comprime (a mais recente só no ciclo seguinte)</td></tr>\n<tr><td><code>missingok</code>, <code>notifempty</code></td><td>ignora se o log não existir ou estiver vazio</td></tr>\n<tr><td><code>create MODO DONO GRUPO</code></td><td>cria o novo arquivo vazio com essas permissões</td></tr>\n<tr><td><code>postrotate ... endscript</code></td><td>comando depois de girar (avisar o serviço para reabrir o log)</td></tr>\n</tbody></table>\n<p>Teste de uma regra nova (<code>/etc/logrotate.d/meuapp</code>): o <code>-d</code> simula sem mexer, e o <code>-f</code> força a rotação.</p>\n<pre><code class=\"language-console\">$ logrotate -d /etc/logrotate.d/meuapp\nreading config file /etc/logrotate.d/meuapp\nrotating pattern: /var/log/meuapp.log  weekly (4 rotations)\nempty log files are not rotated, old logs are removed\nconsidering log /var/log/meuapp.log\n  log does not need rotating (log has already been rotated)\n$ logrotate -f /etc/logrotate.d/meuapp\n$ ls -l /var/log/meuapp*\n-rw-r----- 1 root adm  0 Dec  8 04:19 /var/log/meuapp.log\n-rw-r----- 1 root adm 65 Dec  8 04:19 /var/log/meuapp.log.1</code></pre>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>Depois de girar, o serviço precisa reabrir o log. Sem o <code>postrotate</code>, o rsyslog continua escrevendo no arquivo antigo (renomeado para <code>.1</code>), e o novo <code>meuapp.log</code> fica vazio. Foi exatamente o que aconteceu no teste.</div>"
    }
  ],
  "examFocus": [
    "Seletor <code>facility.priority</code>: a prioridade inclui as mais graves; <code>=</code> restringe a uma só; <code>!</code> exclui; <code>none</code> anula a facility.",
    "Ordem das prioridades: debug (7), info, notice, warning, err, crit, alert, emerg (0).",
    "Ações: arquivo, <code>@host</code> (UDP), <code>@@host</code> (TCP), <code>:omusrmsg:</code>.",
    "<code>logger -p facility.level -t tag</code>; arquivos: <code>/var/log/syslog</code> ou <code>messages</code>, <code>auth.log</code> ou <code>secure</code>.",
    "<code>journalctl -u</code>, <code>-p</code>, <code>--since</code>, <code>--until</code>, <code>-b</code>, <code>-k</code>, <code>-f</code>, <code>-n</code>; <code>--list-boots</code>.",
    "<code>Storage=persistent</code> ou o diretório <code>/var/log/journal/</code> ativam o journal em disco; <code>SystemMaxUse=</code> limita; <code>--vacuum-size</code> e <code>--vacuum-time</code> apagam.",
    "Resgate: <code>journalctl --directory</code>, <code>--root</code> ou <code>--file</code>.",
    "<code>logrotate.conf</code> inclui <code>/etc/logrotate.d/</code>; <code>-d</code> simula e <code>-f</code> força."
  ],
  "commonMistakes": [
    "Esperar que o journal sobreviva ao reboot sem <code>Storage=persistent</code> ou o diretório <code>/var/log/journal/</code>.",
    "Escrever <code>mail.err</code> esperando só <code>err</code>: inclui as mais graves; para só <code>err</code>, <code>mail.=err</code>.",
    "Esquecer o <code>postrotate</code> e continuar gravando no arquivo rotacionado.",
    "Editar o <code>rsyslog.conf</code> e não reiniciar o rsyslog.",
    "Achar que o <code>journalctl -p warning</code> mostra só <code>warning</code>: mostra <code>warning</code> e acima.",
    "Confundir <code>-u</code> (unidade) com <code>-U</code> (<code>--until</code>) no <code>journalctl</code>."
  ],
  "tools": [
    "/etc/rsyslog.conf",
    "/var/log/",
    "logger",
    "logrotate",
    "/etc/logrotate.conf",
    "/etc/logrotate.d/",
    "journalctl",
    "systemd-cat",
    "/etc/systemd/journald.conf",
    "/var/log/journal/"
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
      "title": "rsyslog.conf(5)",
      "url": "https://manpages.debian.org/bookworm/rsyslog/rsyslog.conf.5.en.html",
      "note": "Seletores e ações."
    },
    {
      "type": "man",
      "title": "journalctl(1)",
      "url": "https://manpages.debian.org/bookworm/systemd/journalctl.1.en.html",
      "note": "Opções de consulta."
    },
    {
      "type": "man",
      "title": "journald.conf(5)",
      "url": "https://manpages.debian.org/bookworm/systemd/journald.conf.5.en.html",
      "note": "Armazenamento e limites."
    },
    {
      "type": "man",
      "title": "logrotate(8)",
      "url": "https://manpages.debian.org/bookworm/logrotate/logrotate.8.en.html",
      "note": "Rotação de logs."
    }
  ]
};

window.LESSON_CONTENT['lpi-108-3-mta'] = {
  "id": "lpi-108-3-mta",
  "title": "Fundamentos de MTA (Mail Transfer Agent)",
  "tagline": "Como o e-mail trafega entre servidores e como o administrador cria aliases, encaminhamentos e acompanha a fila de envio.",
  "tags": [
    "postfix",
    "aliases",
    "forward"
  ],
  "intro": "",
  "sections": [
    {
      "id": "conceito",
      "title": "MTA, MUA e o caminho de uma mensagem",
      "body": "<table><thead><tr><th>Sigla</th><th>Papel</th><th>Exemplos</th></tr></thead><tbody>\n<tr><td><strong>MUA</strong> (*Mail User Agent*)</td><td>o programa com que a pessoa lê e escreve</td><td><code>mail</code>, <code>mutt</code>, Thunderbird</td></tr>\n<tr><td><strong>MTA</strong></td><td>transporta e entrega entre servidores</td><td>Postfix, sendmail, Exim</td></tr>\n<tr><td><strong>MDA</strong> (*Mail Delivery Agent*)</td><td>grava na caixa postal final</td><td><code>local</code>, procmail, Dovecot LDA</td></tr>\n</tbody></table>\n<p>Uma mensagem sai do MUA, vai ao MTA local, que a entrega ao MTA de destino por SMTP, e este a entrega à caixa do destinatário (em <code>/var/mail/USUARIO</code> ou <code>/var/spool/mail/USUARIO</code>, no formato mbox). Os três MTAs que a prova pede reconhecer:</p>\n<table><thead><tr><th>MTA</th><th>Característica</th></tr></thead><tbody>\n<tr><td><strong>sendmail</strong></td><td>o mais antigo; configuração famosa pela complexidade (<code>sendmail.cf</code>, <code>sendmail.mc</code>)</td></tr>\n<tr><td><strong>Postfix</strong></td><td>modular, seguro e simples de configurar (<code>main.cf</code>, <code>master.cf</code>); padrão em muitas distribuições</td></tr>\n<tr><td><strong>Exim</strong></td><td>muito flexível; padrão da Debian por muito tempo (<code>exim4</code>)</td></tr>\n</tbody></table>\n<p>Todos oferecem a <strong>camada de emulação do sendmail</strong>: o binário <code>/usr/sbin/sendmail</code> e os comandos <code>mailq</code> e <code>newaliases</code>, que são links para ele, de modo que scripts e programas funcionem com qualquer MTA instalado.</p>\n<pre><code class=\"language-console\">$ ls -l /usr/sbin/sendmail /usr/bin/mailq /usr/bin/newaliases\nlrwxrwxrwx 1 root root    16 Mar  6  2024 /usr/bin/mailq -&gt; ../sbin/sendmail\nlrwxrwxrwx 1 root root    16 Mar  6  2024 /usr/bin/newaliases -&gt; ../sbin/sendmail\n-rwxr-xr-x 1 root root 31112 Mar  6  2024 /usr/sbin/sendmail</code></pre>\n<table><thead><tr><th>Comando de emulação</th><th>Equivalente sendmail</th><th>Função</th></tr></thead><tbody>\n<tr><td><code>mailq</code></td><td><code>sendmail -bp</code></td><td>mostra a fila de mensagens</td></tr>\n<tr><td><code>newaliases</code></td><td><code>sendmail -bi</code></td><td>reconstrói o banco de aliases</td></tr>\n<tr><td><code>sendmail</code></td><td>| entrega uma mensagem pela entrada padrão</td></tr>\n</tbody></table>"
    },
    {
      "id": "mail",
      "title": "Enviar e ler: o comando mail",
      "body": "<p>O <code>mail</code> (do pacote <code>bsd-mailx</code>, ou <code>mailx</code>) é um MUA simples de linha de comando. Enviar:</p>\n<pre><code class=\"language-console\">$ echo 'corpo da mensagem' | mail -s 'teste' ana</code></pre>\n<p><code>-s</code> define o assunto e <code>-c</code> e <code>-b</code> acrescentam cópia e cópia oculta. Para ler a caixa, rode <code>mail</code> sem argumentos (ou <code>mail -u usuario</code>, como root); o prompt <code>&amp;</code> aceita <code>h</code> (cabeçalhos), números (ler a mensagem), <code>d</code> (apagar), <code>q</code> (sair). O <code>mail -f ARQUIVO</code> abre outra caixa.</p>\n<pre><code class=\"language-console\">$ echo h | mail -N -u bob\nMail version 8.1.2 01/15/2001.  Type ? for help.\n\"/var/mail/bob\": 2 messages 2 new\n&gt;N  1 root@srv1.example  Tue Dec  8 04:20   17/563   chamado 1\n N  2 root@srv1.example  Tue Dec  8 04:20   20/683   via forward</code></pre>"
    },
    {
      "id": "aliases",
      "title": "Aliases: /etc/aliases e newaliases",
      "body": "<p>O arquivo <code>/etc/aliases</code> faz o MTA converter um nome local em um ou mais destinos. Formato: <code>nome: destino1, destino2</code>. Destinos podem ser usuários, outros aliases, endereços completos, arquivos (<code>/caminho</code>) ou programas (<code>|comando</code>).</p>\n<pre><code class=\"language-text\"># See man 5 aliases for format\npostmaster:    root\nsuporte: ana, bob</code></pre>\n<p>O MTA não lê o texto direto: lê um banco indexado (<code>/etc/aliases.db</code>). Depois de editar, <strong>é preciso reconstruí-lo</strong> com <code>newaliases</code>.</p>\n<pre><code class=\"language-console\">$ echo 'suporte: ana, bob' &gt;&gt; /etc/aliases\n$ newaliases\n$ postalias -q suporte /etc/aliases\nana, bob\n$ echo 'para o alias' | mail -s 'chamado 1' suporte\n$ ls -l /var/mail/\n-rw------- 1 ana mail 563 Dec  8 04:20 ana\n-rw------- 1 bob mail 563 Dec  8 04:20 bob</code></pre>\n<p>A mensagem enviada a <code>suporte</code> foi entregue às duas caixas. O alias <code>postmaster: root</code> é o padrão obrigatório, e muitas instalações têm <code>root: usuario</code> para que o e-mail do sistema chegue a uma pessoa de verdade.</p>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>Editar <code>/etc/aliases</code> sem rodar <code>newaliases</code> não tem efeito. O alias só vale depois de reconstruir o banco.</div>"
    },
    {
      "id": "forward",
      "title": "Encaminhamento por usuário: ~/.forward",
      "body": "<p>Cada usuário pode redirecionar o próprio e-mail sem ser administrador, com o arquivo <code>~/.forward</code> no home: uma lista de destinos (um por linha ou separados por vírgula).</p>\n<pre><code class=\"language-console\">$ echo 'bob' &gt; /home/ana/.forward\n$ echo 'forward test' | mail -s 'via forward' ana\n$ echo h | mail -N -u bob\n\"/var/mail/bob\": 2 messages 2 new\n&gt;N  1 root@srv1.example  Tue Dec  8 04:20   17/563   chamado 1\n N  2 root@srv1.example  Tue Dec  8 04:20   20/683   via forward</code></pre>\n<p>A mensagem enviada a <code>ana</code> chegou à caixa de <code>bob</code>. Para <strong>manter uma cópia</strong> local além de encaminhar, inclua o próprio usuário precedido de barra invertida (<code>\\ana, bob</code>). Diferença entre os dois mecanismos:</p>\n<table><thead><tr><th></th><th><code>/etc/aliases</code></th><th><code>~/.forward</code></th></tr></thead><tbody>\n<tr><td>Quem edita</td><td>administrador (root)</td><td>o próprio usuário</td></tr>\n<tr><td>Precisa <code>newaliases</code>?</td><td>sim</td><td>não</td></tr>\n<tr><td>Alcance</td><td>todo o sistema</td><td>só a caixa do dono</td></tr>\n</tbody></table>"
    },
    {
      "id": "fila",
      "title": "A fila de e-mail: mailq",
      "body": "<p>Mensagens que não podem ser entregues na hora ficam numa <strong>fila</strong> e o MTA tenta de novo em intervalos. O <code>mailq</code> a lista. Um destino inexistente demonstra:</p>\n<pre><code class=\"language-console\">$ echo x | mail -s fila ghost@invalid.invalid\n$ mailq\n-Queue ID-  --Size-- ----Arrival Time---- -Sender/Recipient-------\n1DDA2341B65     403 Tue Dec  8 04:20:31  root@srv1.example.com\n(Host or domain name not found. Name service error for name=invalid.invalid type=MX: Host not found, try again)\n                                         ghost@invalid.invalid\n\n-- 0 Kbytes in 1 Request.\n$ postqueue -f\n$ postsuper -d ALL\npostsuper: Deleted: 1 message\n$ mailq\nMail queue is empty</code></pre>\n<p>Com o Postfix, <code>postqueue -f</code> força nova tentativa de toda a fila e <code>postsuper -d ALL</code> apaga mensagens (cuidado: apaga <strong>tudo</strong>). Na fila vazia, o <code>mailq</code> responde <code>Mail queue is empty</code>. Outros comandos do Postfix úteis para conhecer (sem precisar configurar): <code>postconf</code> (mostra e altera parâmetros: <code>postconf -e 'inet_interfaces = loopback-only'</code>), <code>postfix start</code> e <code>postfix stop</code>.</p>"
    }
  ],
  "examFocus": [
    "Reconhecer postfix, sendmail e exim como MTAs; não é preciso saber configurá-los.",
    "MTA entrega por SMTP (porta 25); MUA é o programa do usuário (<code>mail</code>); MDA grava na caixa.",
    "<code>/etc/aliases</code> mapeia nome para destinos e **exige <code>newaliases</code>** depois de editar.",
    "<code>~/.forward</code> encaminha o e-mail do próprio usuário; não precisa de <code>newaliases</code>.",
    "<code>mailq</code> (equivale a <code>sendmail -bp</code>) lista a fila; <code>newaliases</code> equivale a <code>sendmail -bi</code>.",
    "Caixas ficam em <code>/var/mail/</code> ou <code>/var/spool/mail/</code> (mbox)."
  ],
  "commonMistakes": [
    "Editar <code>/etc/aliases</code> e esquecer o <code>newaliases</code>.",
    "Achar que <code>~/.forward</code> mantém uma cópia local: sem <code>\\usuario</code> na lista, a cópia não fica.",
    "Confundir MTA (transporta) com MUA (lê e escreve) e MDA (grava na caixa).",
    "Achar que <code>mailq</code> e <code>newaliases</code> são programas independentes do MTA: são links para o <code>sendmail</code> do MTA instalado."
  ],
  "tools": [
    "~/.forward",
    "sendmail emulation layer commands",
    "newaliases",
    "mail",
    "mailq",
    "postfix",
    "sendmail",
    "exim"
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
      "title": "aliases(5)",
      "url": "https://manpages.debian.org/bookworm/postfix/aliases.5.en.html",
      "note": "Formato do /etc/aliases."
    },
    {
      "type": "man",
      "title": "newaliases(1)",
      "url": "https://manpages.debian.org/bookworm/postfix/newaliases.1.en.html",
      "note": "Camada de emulação do sendmail no Postfix."
    },
    {
      "type": "doc",
      "title": "Postfix, documentação",
      "url": "https://www.postfix.org/documentation.html",
      "note": "Documentação oficial do Postfix."
    }
  ]
};

window.LESSON_CONTENT['lpi-108-4-impressao'] = {
  "id": "lpi-108-4-impressao",
  "title": "Configurar impressoras e impressão",
  "tagline": "CUPS na prática: filas locais e remotas, comandos de usuário e de administrador, e a interface herdada do lpd (lpr, lpq, lprm).",
  "tags": [
    "cups",
    "lpr",
    "lpstat"
  ],
  "intro": "",
  "sections": [
    {
      "id": "conceito",
      "title": "Como o CUPS funciona",
      "body": "<p>O serviço <code>cupsd</code> recebe os trabalhos (*jobs*), guarda-os em <code>/var/spool/cups/</code>, passa o arquivo por <strong>filtros</strong> (que o convertem ao formato da impressora) e o envia a um <strong>backend</strong> (o canal: USB, rede, etc.). Cada impressora cadastrada é uma <strong>fila</strong> com nome próprio; o usuário imprime para a fila, não para o aparelho.</p>\n<table><thead><tr><th>Parte</th><th>Função</th></tr></thead><tbody>\n<tr><td><code>cupsd</code></td><td>o serviço (escuta em <code>localhost:631</code>, IPP e interface web)</td></tr>\n<tr><td>fila (*queue*)</td><td>nome lógico da impressora no sistema</td></tr>\n<tr><td>filtros</td><td>convertem o formato do documento</td></tr>\n<tr><td>backends</td><td>falam com o dispositivo: <code>usb</code>, <code>socket</code>, <code>ipp</code>, <code>lpd</code>, <code>http</code> e outros</td></tr>\n<tr><td>PPD</td><td>arquivo que descreve as capacidades da impressora</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ ls /usr/lib/cups/backend\nbeh  cups-brf  dnssd  driverless  driverless-fax  http  https  ipp  ipps  lpd  mdns  parallel  serial  snmp  socket  usb</code></pre>\n<p>Os <strong>URIs de dispositivo</strong> dizem como chegar à impressora: <code>usb://...</code> (local), <code>socket://IP:9100</code> (porta JetDirect, impressão direta), <code>ipp://servidor/printers/fila</code> (outro servidor CUPS ou impressora IPP), <code>lpd://servidor/fila</code> (lpd remoto).</p>"
    },
    {
      "id": "arquivos",
      "title": "Arquivos de configuração em /etc/cups/",
      "body": "<pre><code class=\"language-console\">$ ls /etc/cups\ncups-files.conf  cupsd.conf  interfaces  ppd  raw.convs  raw.types  snmp.conf  ssl</code></pre>\n<table><thead><tr><th>Arquivo</th><th>Conteúdo</th></tr></thead><tbody>\n<tr><td><code>cupsd.conf</code></td><td>configuração do serviço (portas, acesso, autenticação, log)</td></tr>\n<tr><td><code>cups-files.conf</code></td><td>caminhos de arquivos, usuários e grupos do serviço</td></tr>\n<tr><td><code>printers.conf</code></td><td>as impressoras cadastradas (gerado pelo CUPS)</td></tr>\n<tr><td><code>classes.conf</code></td><td>classes (grupos de impressoras)</td></tr>\n<tr><td><code>ppd/</code></td><td>um PPD por impressora configurada</td></tr>\n<tr><td><code>snmp.conf</code>, <code>ssl/</code></td><td>descoberta por SNMP e certificados</td></tr>\n</tbody></table>\n<p>Diretivas principais do <code>cupsd.conf</code> (padrão da Debian 12):</p>\n<pre><code class=\"language-ini\">LogLevel warn\nListen localhost:631\nListen /run/cups/cups.sock\nBrowsing Yes\nBrowseLocalProtocols dnssd\nDefaultAuthType Basic\nWebInterface Yes\n&lt;Location /&gt;\n  Order allow,deny\n&lt;/Location&gt;\n&lt;Location /admin&gt;\n  Order allow,deny\n&lt;/Location&gt;</code></pre>\n<p><code>Listen</code> define onde o serviço aceita conexões (para impressão em rede, adicione <code>Listen *:631</code>), <code>Browsing</code> anuncia as impressoras na rede e os blocos <code>&lt;Location&gt;</code> controlam quem acessa o quê (<code>/</code> é a impressão, <code>/admin</code> é a administração). O <code>cupsctl</code> mostra e altera as principais diretivas <strong>sem editar o arquivo</strong>, e o acesso web fica em <code>http://localhost:631</code>. Depois de mudar o <code>cupsd.conf</code>, reinicie o serviço.</p>\n<p>O <code>printers.conf</code> é escrito pelo CUPS (não o edite com o serviço rodando). Um trecho real, depois de cadastrar uma fila:</p>\n<pre><code class=\"language-text\">&lt;Printer laser1&gt;\nPrinterId 1\nInfo laser1\nDeviceURI socket://192.0.2.50:9100\nState Idle\nAccepting Yes\nShared Yes\nJobSheets none none\nOpPolicy default\nErrorPolicy retry-job\n&lt;/Printer&gt;</code></pre>"
    },
    {
      "id": "admin",
      "title": "Cadastrar impressoras: lpadmin",
      "body": "<p>O <code>lpadmin</code> cria, altera e remove filas. Opções principais: <code>-p</code> (nome da fila), <code>-v</code> (URI do dispositivo), <code>-m</code> (modelo ou driver), <code>-E</code> (habilitar e aceitar trabalhos), <code>-d</code> (fila padrão) e <code>-x</code> (remover).</p>\n<pre><code class=\"language-console\">$ lpadmin -p laser1 -E -v socket://192.0.2.50:9100 -m raw\nlpadmin: Raw queues are deprecated and will stop working in a future version of CUPS.\n$ lpadmin -p remota -E -v ipp://192.0.2.60/printers/fila -m raw\n$ lpadmin -d laser1\n$ lpstat -v\ndevice for laser1: socket://192.0.2.50:9100\ndevice for remota: ipp://192.0.2.60/printers/fila\n$ lpstat -d\nsystem default destination: laser1\n$ lpadmin -x remota</code></pre>\n<p>A fila <code>laser1</code> é <strong>local</strong> (a impressora está ligada diretamente, por USB ou porta de rede) e a <code>remota</code> aponta para <strong>outro servidor</strong> (o CUPS ou a impressora IPP faz a impressão final). O modelo <code>-m raw</code> (sem conversão) só serve para teste: em uso real, escolha o driver (<code>lpinfo -m</code> lista os modelos) ou deixe o CUPS usar a impressão sem driver (IPP Everywhere). O <code>lpinfo -v</code> lista os dispositivos detectados.</p>\n<p>Estado e controle de uma fila:</p>\n<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>cupsdisable FILA</code> / <code>cupsenable FILA</code></td><td>para / retoma a <strong>impressão</strong> (a fila ainda recebe trabalhos)</td></tr>\n<tr><td><code>cupsreject FILA</code> / <code>cupsaccept FILA</code></td><td>para / volta a <strong>aceitar</strong> novos trabalhos</td></tr>\n<tr><td><code>lpstat -p -d</code></td><td>estado das impressoras e a padrão</td></tr>\n<tr><td><code>lpstat -a</code></td><td>quais filas aceitam trabalhos</td></tr>\n<tr><td><code>lpstat -t</code></td><td>resumo completo</td></tr>\n<tr><td><code>lpoptions -d FILA</code></td><td>define a impressora padrão do usuário</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ cupsreject laser1; echo oi | lp -d laser1\nlp: Destination \"laser1\" is not accepting jobs.\n$ cupsaccept laser1\n$ lpstat -a laser1\nlaser1 accepting requests since Tue Dec  8 04:22:32 2026\n$ lpstat -p -d\nprinter laser1 is idle.  enabled since Tue Dec  8 04:22:32 2026\nprinter remota is idle.  enabled since Tue Dec  8 04:22:32 2026\nno system default destination</code></pre>\n<p>(No último bloco ainda não havia fila padrão definida, por isso a mensagem.)</p>"
    },
    {
      "id": "trabalhos",
      "title": "Imprimir e gerenciar trabalhos: lp, lpr, lpq, lprm, cancel",
      "body": "<p>O CUPS aceita dois conjuntos de comandos. O estilo <strong>System V</strong> (<code>lp</code>, <code>lpstat</code>, <code>cancel</code>) e o estilo <strong>BSD</strong> do lpd legado (<code>lpr</code>, <code>lpq</code>, <code>lprm</code>), mantido por compatibilidade.</p>\n<table><thead><tr><th>Tarefa</th><th>System V</th><th>BSD (lpd legado)</th></tr></thead><tbody>\n<tr><td>imprimir</td><td><code>lp -d FILA arquivo</code></td><td><code>lpr -P FILA arquivo</code></td></tr>\n<tr><td>número de cópias</td><td><code>lp -n 3</code></td><td><code>lpr -# 3</code></td></tr>\n<tr><td>título do trabalho</td><td><code>lp -t \"titulo\"</code></td><td><code>lpr -J titulo</code></td></tr>\n<tr><td>opção do trabalho</td><td><code>lp -o media=A4</code></td><td><code>lpr -o media=A4</code></td></tr>\n<tr><td>ver a fila</td><td><code>lpstat -o</code></td><td><code>lpq -P FILA</code> ou <code>lpq -a</code></td></tr>\n<tr><td>cancelar um trabalho</td><td><code>cancel N</code> ou <code>cancel FILA-N</code></td><td><code>lprm -P FILA N</code></td></tr>\n<tr><td>cancelar todos</td><td><code>cancel -a FILA</code></td><td><code>lprm -P FILA -</code></td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ cupsdisable laser1\n$ echo 'primeiro' | lp -d laser1 -n 2 -t doc1\nrequest id is laser1-1 (0 file(s))\n$ echo 'segundo' | lpr -P laser1 -#1 -J relatorio\n$ lpq -P laser1\nlaser1 is not ready\nRank    Owner   Job     File(s)                         Total Size\n1st     root    1       doc1                            1024 bytes\n2nd     root    2       relatorio                       1024 bytes\n$ lpstat -o\nlaser1-1                root              1024   Tue Dec  8 04:21:17 2026\nlaser1-2                root              1024   Tue Dec  8 04:21:17 2026\n$ lprm -P laser1 1\n$ lpq -P laser1\nlaser1 is not ready\nRank    Owner   Job     File(s)                         Total Size\n1st     root    2       relatorio                       1024 bytes\n$ cancel -a laser1\n$ lpq\nlaser1 is not ready\nno entries</code></pre>\n<p>A fila foi desabilitada antes (<code>cupsdisable</code>) justamente para que os trabalhos ficassem parados e fosse possível vê-los e removê-los. O usuário comum só cancela os próprios trabalhos; o root cancela qualquer um. O <code>lpc status</code> mostra um resumo do estado das filas.</p>\n<pre><code class=\"language-console\">$ lpc status\nlaser1:\n\tprinter is on device 'socket' speed -1\n\tqueuing is enabled\n\tprinting is enabled\n\tno entries\n\tdaemon present</code></pre>"
    },
    {
      "id": "problemas",
      "title": "Solução de problemas de impressão",
      "body": "<p>Roteiro simples, do mais externo ao mais interno:</p>\n<ol>\n<li>O serviço roda? <code>lpstat -r</code> deve dizer <code>scheduler is running</code> (e <code>systemctl status cups</code>).</li>\n<li>A fila existe e está habilitada? <code>lpstat -t</code>. Um estado <code>disabled</code> ou <code>not accepting</code> se corrige com <code>cupsenable</code> e <code>cupsaccept</code>.</li>\n<li>O trabalho está preso? <code>lpq</code> ou <code>lpstat -o</code> mostram a fila; <code>cancel</code> remove o que travou.</li>\n<li>O caminho até a impressora funciona? <code>lpstat -v</code> mostra o URI; teste a rede e a porta (<code>ping</code>, <code>nc -zv IP 9100</code>).</li>\n<li>O que diz o log? <code>/var/log/cups/error_log</code> (e <code>access_log</code>) trazem os motivos; aumente com <code>LogLevel debug</code> no <code>cupsd.conf</code> temporariamente.</li>\n<li>A interface web (<code>http://localhost:631</code>) permite ver os mesmos dados e reiniciar trabalhos.</li>\n</ol>\n<pre><code class=\"language-console\">$ tail -2 /var/log/cups/error_log\nE [08/Dec/2026:04:21:20 +0000] [CGI] ippfind (PID 1375) stopped with status 2!\nE [08/Dec/2026:04:21:20 +0000] [cups-deviced] PID 1370 (driverless) stopped with status 2!</code></pre>"
    }
  ],
  "examFocus": [
    "Configuração do CUPS em <code>/etc/cups/</code> (<code>cupsd.conf</code>, <code>printers.conf</code>, <code>ppd/</code>); interface web em <code>localhost:631</code>.",
    "<code>lpadmin -p FILA -v URI -E</code> cadastra; <code>-x</code> remove; <code>-d</code> define o padrão.",
    "<code>lp</code>, <code>lpstat</code> e <code>cancel</code> são o estilo System V; <code>lpr</code>, <code>lpq</code> e <code>lprm</code> são a interface BSD do lpd legado.",
    "<code>lpr -P FILA</code> escolhe a fila; <code>lpq -P FILA</code> mostra; <code>lprm -P FILA N</code> remove o trabalho N.",
    "<code>cupsenable</code> e <code>cupsdisable</code> (impressão) são diferentes de <code>cupsaccept</code> e <code>cupsreject</code> (recebimento).",
    "Os trabalhos esperam em <code>/var/spool/cups/</code>; os logs em <code>/var/log/cups/</code>."
  ],
  "commonMistakes": [
    "Confundir <strong>desabilitar</strong> a fila (não imprime, mas aceita) com <strong>rejeitar</strong> (não aceita novos).",
    "Editar <code>printers.conf</code> à mão com o <code>cupsd</code> rodando: o CUPS sobrescreve.",
    "Esquecer que o usuário comum só cancela os próprios trabalhos.",
    "Usar <code>lpr -p</code> (minúsculo) em vez de <code>lpr -P</code> (maiúsculo) para escolher a fila.",
    "Esquecer de reiniciar o <code>cupsd</code> depois de editar o <code>cupsd.conf</code>."
  ],
  "tools": [
    "CUPS configuration files, tools and utilities",
    "/etc/cups/",
    "lpd legacy interface (lpr, lprm, lpq)"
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
      "title": "OpenPrinting CUPS",
      "url": "https://openprinting.github.io/cups/",
      "note": "Documentação oficial do CUPS."
    },
    {
      "type": "man",
      "title": "lpadmin(8)",
      "url": "https://manpages.debian.org/bookworm/cups-client/lpadmin.8.en.html",
      "note": "Administração de filas."
    },
    {
      "type": "man",
      "title": "lpr(1)",
      "url": "https://manpages.debian.org/bookworm/cups-bsd/lpr.1.en.html",
      "note": "Comando lpr (interface BSD)."
    },
    {
      "type": "man",
      "title": "cupsd.conf(5)",
      "url": "https://manpages.debian.org/bookworm/cups-common/cupsd.conf.5.en.html",
      "note": "Diretivas do servidor."
    }
  ]
};
