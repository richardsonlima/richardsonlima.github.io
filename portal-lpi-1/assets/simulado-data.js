/* Dados do simulado (interview.html).
   Formato: window.SIMULADO_QUESTIONS = [ { id, obj, exam, type, q, options, answer, explain } ]
     id       texto único e estável, ex.: 'sim-103-1-01' (o número do objetivo mais um sequencial)
     obj      número do objetivo cobrado, ex.: '103.1' (precisa existir em objectives.js)
     exam     '101-500' ou '102-500' (o mesmo do tópico do objetivo)
     type     'single' (uma resposta), 'multi' (várias respostas) ou 'fill' (completar)
     q        enunciado; aceita HTML simples (<code>, <strong>); comandos entram em <code>
     options  só em single e multi: lista de textos (HTML simples), de 4 a 6 itens
     answer   single: índice (a partir de 0) da opção certa; multi: lista de índices certos;
              fill: texto esperado ou lista de textos aceitos (compara sem espaços nas pontas e com espaços internos
              reduzidos a um; maiúsculas e minúsculas contam, porque comandos do Linux diferenciam)
     explain  por que a resposta está certa e, se couber, por que as outras erram; aceita HTML simples
   Toda afirmação foi conferida em um contêiner (debian:12 ou rockylinux:9) ou na documentação oficial. As estatísticas
   (vistas, acertos, erros) ficam no navegador, na chave lpi1_portal_sim_stats_v1. A tradução EN do texto fixo da página
   está em i18n-interview.js; as questões ficam em português. */
window.SIMULADO_QUESTIONS = [
  {
    "id":"sim-101-1-01","obj":"101.1","exam":"101-500","type":"single",
    "q":"Em qual diretório ficam os arquivos que representam dispositivos, como <code>/dev/sda</code> (primeiro disco SCSI/SATA)?",
    "options":["<code>/media</code>","<code>/sys</code>","<code>/proc</code>","<code>/dev</code>"],
    "answer":3,
    "explain":"Os arquivos de dispositivo de bloco e de caractere ficam em <code>/dev</code>, e o <code>udev</code> os cria conforme o kernel detecta o hardware. <code>/proc</code> traz informações do kernel e dos processos, <code>/sys</code> expõe a estrutura de dispositivos e drivers (sysfs) e <code>/media</code> é ponto de montagem de mídias removíveis."},
  {
    "id":"sim-101-1-02","obj":"101.1","exam":"101-500","type":"multi",
    "q":"Quais dois comandos listam dispositivos de hardware conectados aos barramentos do sistema? (escolha duas respostas)",
    "options":["<code>lsusb</code>","<code>lspci</code>","<code>lsmod</code>","<code>modprobe</code>"],
    "answer":[0,1],
    "explain":"<code>lspci</code> lista os dispositivos PCI e <code>lsusb</code> lista os dispositivos USB. <code>lsmod</code> lista módulos do kernel carregados e <code>modprobe</code> carrega ou remove módulos, não lista hardware."},
  {
    "id":"sim-101-2-01","obj":"101.2","exam":"101-500","type":"single",
    "q":"Qual é a ordem correta das etapas do boot de um PC moderno?",
    "options":["kernel, firmware (BIOS/UEFI), carregador de boot, init","carregador de boot, firmware (BIOS/UEFI), init, kernel","init, kernel, carregador de boot, firmware (BIOS/UEFI)","firmware (BIOS/UEFI), carregador de boot, kernel, init"],
    "answer":3,
    "explain":"O firmware faz o teste inicial e entrega o controle ao carregador de boot (como o GRUB), que carrega o kernel (com o initramfs). O kernel inicia o primeiro processo, o <code>init</code> (hoje normalmente o systemd). As outras ordens invertem etapas que dependem umas das outras."},
  {
    "id":"sim-101-2-02","obj":"101.2","exam":"101-500","type":"fill",
    "q":"Complete o comando que mostra o buffer de mensagens do kernel, útil para ver o hardware detectado no boot: <code>____</code>",
    "answer":["dmesg"],
    "explain":"<code>dmesg</code> imprime o buffer circular de mensagens do kernel. Em sistemas com systemd, <code>journalctl -k</code> mostra as mesmas mensagens a partir do journal."},
  {
    "id":"sim-101-3-01","obj":"101.3","exam":"101-500","type":"single",
    "q":"No systemd, qual target corresponde tradicionalmente ao runlevel 5 (multiusuário com interface gráfica)?",
    "options":["<code>multi-user.target</code>","<code>poweroff.target</code>","<code>graphical.target</code>","<code>rescue.target</code>"],
    "answer":2,
    "explain":"No Debian, <code>runlevel5.target</code> é um link para <code>graphical.target</code>. <code>multi-user.target</code> equivale ao runlevel 3, <code>rescue.target</code> ao 1 e <code>poweroff.target</code> ao 0."},
  {
    "id":"sim-101-3-02","obj":"101.3","exam":"101-500","type":"fill",
    "q":"Complete o comando que define o target padrão de boot no systemd: <code>systemctl ____ multi-user.target</code>",
    "answer":["set-default"],
    "explain":"<code>systemctl set-default TARGET</code> grava o target padrão e <code>systemctl get-default</code> mostra o atual. <code>isolate</code> troca de target na hora, mas não altera o padrão do próximo boot."},
  {
    "id":"sim-102-1-01","obj":"102.1","exam":"101-500","type":"single",
    "q":"Qual partição é obrigatória no disco de um sistema que dá boot por UEFI, é formatada em FAT e costuma ser montada em <code>/boot/efi</code>?",
    "options":["Partição <code>/home</code>","Partição de swap","Partição <code>/var</code>","Partição ESP (EFI System Partition)"],
    "answer":3,
    "explain":"A ESP é a partição FAT em que o firmware UEFI encontra os carregadores de boot. Swap, <code>/var</code> e <code>/home</code> têm outras funções e não são lidas pelo firmware."},
  {
    "id":"sim-102-2-01","obj":"102.2","exam":"101-500","type":"single",
    "q":"Qual comando gera o arquivo de configuração <code>grub.cfg</code> do GRUB 2 a partir de <code>/etc/default/grub</code> e dos scripts de <code>/etc/grub.d/</code>?",
    "options":["<code>mkinitramfs -o /boot/grub/grub.cfg</code>","<code>grub-install /dev/sda</code>","<code>grub-mkconfig -o /boot/grub/grub.cfg</code>","<code>update-rc.d grub defaults</code>"],
    "answer":2,
    "explain":"<code>grub-mkconfig</code> monta o <code>grub.cfg</code>, que não deve ser editado à mão. <code>grub-install</code> instala o carregador no disco e não gera o menu. Os outros dois comandos não têm relação com o GRUB."},
  {
    "id":"sim-102-2-02","obj":"102.2","exam":"101-500","type":"fill",
    "q":"Complete o comando que instala o GRUB 2 no primeiro disco: <code>____ /dev/sda</code>",
    "answer":["grub-install","grub2-install"],
    "explain":"<code>grub-install</code> grava o carregador no disco (ou na ESP em UEFI). Em distribuições da família Red Hat e SUSE o nome é <code>grub2-install</code>, e as duas respostas valem."},
  {
    "id":"sim-102-3-01","obj":"102.3","exam":"101-500","type":"single",
    "q":"Depois de criar <code>/etc/ld.so.conf.d/meuapp.conf</code> com um diretório de bibliotecas, qual comando atualiza o cache usado pelo carregador dinâmico?",
    "options":["<code>depmod -a</code>","<code>modprobe</code>","<code>ldconfig</code>","<code>ldd</code>"],
    "answer":2,
    "explain":"<code>ldconfig</code> reconstrói <code>/etc/ld.so.cache</code> a partir de <code>/etc/ld.so.conf</code> e dos diretórios incluídos (<code>include /etc/ld.so.conf.d/*.conf</code>). <code>ldd</code> apenas lista as bibliotecas de um executável."},
  {
    "id":"sim-102-4-01","obj":"102.4","exam":"101-500","type":"single",
    "q":"Qual comando informa a qual pacote Debian pertence o arquivo <code>/bin/ls</code>?",
    "options":["<code>dpkg -L /bin/ls</code>","<code>dpkg -l /bin/ls</code>","<code>dpkg -S /bin/ls</code>","<code>apt-cache show /bin/ls</code>"],
    "answer":2,
    "explain":"<code>dpkg -S caminho</code> procura o dono do arquivo e, no Debian 12, responde <code>coreutils: /bin/ls</code>. <code>dpkg -L pacote</code> faz o contrário (lista os arquivos de um pacote), e <code>dpkg -l</code> lista pacotes instalados pelo nome."},
  {
    "id":"sim-102-4-02","obj":"102.4","exam":"101-500","type":"multi",
    "q":"Quais dois itens configuram as fontes (repositórios) do APT? (escolha duas respostas)",
    "options":["<code>/etc/apt/sources.list</code>","<code>/etc/dpkg/dpkg.cfg</code>","<code>/etc/apt/sources.list.d/</code>","<code>/etc/yum.repos.d/</code>"],
    "answer":[0,2],
    "explain":"O APT lê o <code>sources.list</code> e os arquivos de <code>sources.list.d/</code>. <code>/etc/yum.repos.d/</code> é do YUM e do DNF (família Red Hat) e <code>dpkg.cfg</code> ajusta o <code>dpkg</code>, não os repositórios."},
  {
    "id":"sim-102-4-03","obj":"102.4","exam":"101-500","type":"fill",
    "q":"Complete o comando para repetir as perguntas de configuração do pacote de fuso horário já instalado: <code>dpkg-reconfigure ____</code>",
    "answer":["tzdata"],
    "explain":"O pacote <code>tzdata</code> guarda o banco de fusos horários, e <code>dpkg-reconfigure tzdata</code> executa de novo suas perguntas de configuração."},
  {
    "id":"sim-102-5-01","obj":"102.5","exam":"101-500","type":"single",
    "q":"Num sistema RPM, qual comando mostra a qual pacote pertence o arquivo <code>/bin/bash</code>?",
    "options":["<code>rpm -qf /bin/bash</code>","<code>rpm -V /bin/bash</code>","<code>rpm -ql /bin/bash</code>","<code>rpm -qa /bin/bash</code>"],
    "answer":0,
    "explain":"<code>rpm -qf arquivo</code> responde o pacote dono (no Rocky Linux 9: <code>bash-5.1.8-9.el9.x86_64</code>). <code>-ql</code> lista os arquivos de um pacote, <code>-qa</code> lista todos os pacotes instalados e <code>-V</code> verifica a integridade de um pacote."},
  {
    "id":"sim-102-5-02","obj":"102.5","exam":"101-500","type":"single",
    "q":"Qual pipeline extrai o conteúdo de <code>pacote.rpm</code> para o diretório atual, sem instalar o pacote?",
    "options":["<code>rpm -i pacote.rpm | tar -x</code>","<code>cpio -idmv pacote.rpm | rpm2cpio</code>","<code>yum extract pacote.rpm</code>","<code>rpm2cpio pacote.rpm | cpio -idmv</code>"],
    "answer":3,
    "explain":"<code>rpm2cpio</code> converte o RPM em um arquivo cpio escrito na saída padrão, e <code>cpio -idmv</code> extrai (<code>-i</code>), criando diretórios (<code>-d</code>) e preservando datas (<code>-m</code>), em modo detalhado (<code>-v</code>). Não existe <code>yum extract</code>, e <code>rpm -i</code> instala o pacote."},
  {
    "id":"sim-102-6-01","obj":"102.6","exam":"101-500","type":"single",
    "q":"Qual característica diferencia um contêiner Linux de uma máquina virtual completa?",
    "options":["O contêiner emula o hardware e roda o próprio kernel","O contêiner compartilha o kernel do hospedeiro","O contêiner exige um hipervisor de tipo 1","O contêiner não pode isolar processos"],
    "answer":1,
    "explain":"O contêiner usa os recursos de isolamento do kernel (namespaces e cgroups) e compartilha o kernel do hospedeiro, por isso <code>uname -r</code> dentro dele mostra o kernel do hospedeiro. Emular hardware e rodar o próprio kernel é o que a máquina virtual faz."},
  {
    "id":"sim-103-1-01","obj":"103.1","exam":"101-500","type":"single",
    "q":"Qual comando informa se <code>ls</code> é um alias, uma função, uma builtin do shell ou um arquivo externo?",
    "options":["<code>set ls</code>","<code>type ls</code>","<code>env ls</code>","<code>man ls</code>"],
    "answer":1,
    "explain":"<code>type</code> é uma builtin do Bash que mostra como o nome seria interpretado (no Debian 12, <code>type ls</code> responde <code>ls is /usr/bin/ls</code>). <code>man</code> abre a página de manual, <code>env</code> lista ou altera o ambiente e <code>set</code> mexe nas opções e variáveis do shell."},
  {
    "id":"sim-103-1-02","obj":"103.1","exam":"101-500","type":"single",
    "q":"No Bash, você executa <code>v=1</code> e depois <code>bash -c 'echo \"[$v]\"'</code>. O que aparece?",
    "options":["<code>[v]</code>","<code>[1]</code>","Um erro de variável indefinida","<code>[]</code> (vazio entre os colchetes)"],
    "answer":3,
    "explain":"Sem <code>export</code>, <code>v</code> é uma variável só do shell atual e o processo filho não a recebe, então imprime <code>[]</code>. Depois de <code>export v</code>, o filho imprimiria <code>[1]</code>."},
  {
    "id":"sim-103-1-03","obj":"103.1","exam":"101-500","type":"single",
    "q":"Qual é a saída de <code>x=5; echo \"$x\" '$x'</code>?",
    "options":["<code>$x $x</code>","<code>x $x</code>","<code>5 5</code>","<code>5 $x</code>"],
    "answer":3,
    "explain":"Aspas duplas permitem a expansão de variáveis, então <code>\"$x\"</code> vira <code>5</code>. Aspas simples preservam o texto literal, então <code>'$x'</code> continua <code>$x</code>."},
  {
    "id":"sim-103-1-04","obj":"103.1","exam":"101-500","type":"fill",
    "q":"Complete a opção que faz <code>uname</code> mostrar a versão (release) do kernel: <code>uname ____</code>",
    "answer":["-r","--kernel-release"],
    "explain":"<code>uname -r</code> (ou <code>--kernel-release</code>) mostra a versão do kernel. <code>-s</code> mostra o nome do kernel, <code>-m</code> a arquitetura e <code>-a</code> tudo."},
  {
    "id":"sim-103-2-01","obj":"103.2","exam":"101-500","type":"single",
    "q":"Qual pipeline conta quantas vezes cada linha aparece em um arquivo, mesmo quando as repetições não são adjacentes?",
    "options":["<code>wc -l arquivo</code>","<code>cat -n arquivo | uniq</code>","<code>sort arquivo | uniq -c</code>","<code>uniq -c arquivo</code>"],
    "answer":2,
    "explain":"<code>uniq</code> só compara linhas adjacentes, por isso é preciso ordenar antes com <code>sort</code>. <code>uniq -c</code> prefixa cada linha com o número de ocorrências. <code>wc -l</code> só conta as linhas do arquivo."},
  {
    "id":"sim-103-2-02","obj":"103.2","exam":"101-500","type":"single",
    "q":"O que o comando <code>cut -d: -f1 /etc/passwd</code> mostra?",
    "options":["O UID de cada conta","O nome de usuário (primeiro campo) de cada conta","O primeiro caractere de cada linha","Só a primeira linha do arquivo"],
    "answer":1,
    "explain":"<code>-d:</code> define o dois-pontos como delimitador e <code>-f1</code> seleciona o primeiro campo, que em <code>/etc/passwd</code> é o nome da conta. O UID é o terceiro campo e a seleção por caracteres seria <code>-c</code>."},
  {
    "id":"sim-103-2-03","obj":"103.2","exam":"101-500","type":"fill",
    "q":"Complete a opção que faz o <code>wc</code> contar apenas as linhas de um arquivo: <code>wc ____ arquivo</code>",
    "answer":["-l","--lines"],
    "explain":"<code>wc -l</code> conta linhas. <code>-w</code> conta palavras, <code>-c</code> bytes e <code>-m</code> caracteres."},
  {
    "id":"sim-103-3-01","obj":"103.3","exam":"101-500","type":"single",
    "q":"Qual comando extrai <code>dados.tar.gz</code> dentro do diretório <code>/tmp/dest</code>, que já existe?",
    "options":["<code>tar -czf dados.tar.gz -C /tmp/dest</code>","<code>tar -xzf dados.tar.gz -C /tmp/dest</code>","<code>tar -tzf dados.tar.gz -C /tmp/dest</code>","<code>gunzip dados.tar.gz /tmp/dest</code>"],
    "answer":1,
    "explain":"<code>-x</code> extrai, <code>-z</code> trata como gzip, <code>-f</code> indica o arquivo e <code>-C</code> troca de diretório antes de extrair. <code>-c</code> cria um arquivo novo e <code>-t</code> apenas lista o conteúdo."},
  {
    "id":"sim-103-3-02","obj":"103.3","exam":"101-500","type":"multi",
    "q":"Quais dois comandos descompactam um arquivo <code>.gz</code>, substituindo-o pelo original descompactado? (escolha duas respostas)",
    "options":["<code>bunzip2 arquivo.gz</code>","<code>gzip -d arquivo.gz</code>","<code>xz -d arquivo.gz</code>","<code>gunzip arquivo.gz</code>"],
    "answer":[1,3],
    "explain":"<code>gunzip</code> equivale a <code>gzip -d</code>. <code>bunzip2</code> trata arquivos <code>.bz2</code> e <code>xz -d</code> trata arquivos <code>.xz</code>, então não reconhecem o formato gzip."},
  {
    "id":"sim-103-3-03","obj":"103.3","exam":"101-500","type":"fill",
    "q":"Complete o teste do <code>find</code> que seleciona arquivos modificados há mais de 5 dias: <code>find . -type f ____ +5</code>",
    "answer":["-mtime"],
    "explain":"<code>-mtime +5</code> casa arquivos cuja modificação foi há mais de 5 períodos de 24 horas. <code>-atime</code> usa o acesso e <code>-ctime</code> a mudança do inode."},
  {
    "id":"sim-103-4-01","obj":"103.4","exam":"101-500","type":"single",
    "q":"Qual comando grava a saída padrão e a saída de erro de <code>ls /x</code> no mesmo arquivo <code>saida.txt</code>?",
    "options":["<code>ls /x &gt;&amp; 2 saida.txt</code>","<code>ls /x &gt; saida.txt 2&gt;&amp;1</code>","<code>ls /x 2&gt;&amp;1 &gt; saida.txt</code>","<code>ls /x | saida.txt</code>"],
    "answer":1,
    "explain":"Os redirecionamentos são lidos da esquerda para a direita: <code>&gt; saida.txt</code> aponta o descritor 1 para o arquivo e <code>2&gt;&amp;1</code> aponta o 2 para o mesmo lugar. Na ordem inversa, o erro vai para o terminal, porque o descritor 1 ainda apontava para ele quando o 2 foi copiado. No Bash também vale <code>&amp;&gt; saida.txt</code>."},
  {
    "id":"sim-103-4-02","obj":"103.4","exam":"101-500","type":"single",
    "q":"Qual comando lê a entrada padrão, mostra na saída padrão e <em>acrescenta</em> ao final de <code>log.txt</code> sem apagar o conteúdo anterior?",
    "options":["<code>cat &gt; log.txt</code>","<code>tee log.txt</code>","<code>tee -a log.txt</code>","<code>xargs -a log.txt</code>"],
    "answer":2,
    "explain":"<code>tee</code> duplica o fluxo, e a opção <code>-a</code> faz acrescentar em vez de sobrescrever. Sem <code>-a</code>, o arquivo é truncado, assim como em <code>cat &gt; log.txt</code>."},
  {
    "id":"sim-103-4-03","obj":"103.4","exam":"101-500","type":"fill",
    "q":"Complete o comando que transforma a lista de arquivos recebida pelo pipe em argumentos de <code>rm</code>: <code>find . -name '*.tmp' | ____ rm</code>",
    "answer":["xargs"],
    "explain":"<code>xargs</code> lê itens da entrada padrão e monta a linha de comando do programa indicado. Para nomes com espaços, o mais seguro é <code>find ... -print0 | xargs -0 rm</code>."},
  {
    "id":"sim-103-5-01","obj":"103.5","exam":"101-500","type":"single",
    "q":"Qual sinal o comando <code>kill 1234</code> envia por padrão?",
    "options":["SIGKILL (9)","SIGTERM (15)","SIGHUP (1)","SIGSTOP (19)"],
    "answer":1,
    "explain":"Sem a opção de sinal, <code>kill</code> envia SIGTERM (15), que o processo pode tratar e encerrar com limpeza. SIGKILL (9) só é enviado com <code>kill -9</code> e não pode ser tratado."},
  {
    "id":"sim-103-5-02","obj":"103.5","exam":"101-500","type":"single",
    "q":"Você suspendeu um programa com Ctrl+Z. Qual comando o retoma <em>em segundo plano</em>?",
    "options":["<code>jobs</code>","<code>bg</code>","<code>nohup</code>","<code>fg</code>"],
    "answer":1,
    "explain":"<code>bg</code> continua o job parado em segundo plano. <code>fg</code> o traz para o primeiro plano, <code>jobs</code> apenas lista os jobs e <code>nohup</code> inicia um comando imune ao fechamento do terminal."},
  {
    "id":"sim-103-5-03","obj":"103.5","exam":"101-500","type":"multi",
    "q":"Quais dois comandos enviam um sinal a processos escolhidos pelo <em>nome</em>, sem que você informe o PID? (escolha duas respostas)",
    "options":["<code>pkill</code>","<code>killall</code>","<code>renice</code>","<code>pgrep</code>"],
    "answer":[0,1],
    "explain":"<code>pkill</code> e <code>killall</code> enviam sinais por nome. <code>pgrep</code> apenas imprime os PIDs encontrados e <code>renice</code> muda a prioridade de um processo."},
  {
    "id":"sim-103-5-04","obj":"103.5","exam":"101-500","type":"fill",
    "q":"Complete o comando que mantém <code>./script.sh</code> rodando mesmo depois que o terminal for fechado (imune ao SIGHUP): <code>____ ./script.sh &amp;</code>",
    "answer":["nohup"],
    "explain":"<code>nohup</code> ignora o SIGHUP e, se a saída não for redirecionada, grava em <code>nohup.out</code>. O <code>&amp;</code> final coloca o comando em segundo plano."},
  {
    "id":"sim-103-6-01","obj":"103.6","exam":"101-500","type":"single",
    "q":"Executando <code>nice comando</code> sem a opção <code>-n</code>, qual valor nice o comando recebe, partindo de um shell com valor 0?",
    "options":["10","-10","0","19"],
    "answer":0,
    "explain":"Sem <code>-n</code>, o <code>nice</code> soma 10 ao valor atual (confirmado: <code>nice nice</code> imprime 10). O intervalo é de -20 (maior prioridade) a 19 (menor), e só o root pode usar valores negativos."},
  {
    "id":"sim-103-7-01","obj":"103.7","exam":"101-500","type":"single",
    "q":"Um arquivo tem as linhas <code>cat</code>, <code>cart</code>, <code>ca.t</code>, <code>CAT</code> e <code>dog</code>. Quais linhas casa <code>grep 'ca.t' arquivo</code>?",
    "options":["Apenas <code>ca.t</code>","<code>cat</code> e <code>CAT</code>","<code>cart</code> e <code>ca.t</code>","<code>cat</code>, <code>cart</code> e <code>ca.t</code>"],
    "answer":2,
    "explain":"O ponto casa exatamente um caractere qualquer: em <code>cart</code> casa o <code>r</code> e em <code>ca.t</code> casa o próprio ponto. <code>cat</code> não casa, porque falta um caractere entre o <code>a</code> e o <code>t</code>, e <code>CAT</code> está em maiúsculas (sem <code>-i</code> a busca diferencia). Só <code>grep -F</code> traria apenas <code>ca.t</code>."},
  {
    "id":"sim-103-7-02","obj":"103.7","exam":"101-500","type":"fill",
    "q":"Complete a opção do <code>grep</code> que trata o padrão como texto literal, sem metacaracteres: <code>grep ____ 'a.b' arquivo</code>",
    "answer":["-F","--fixed-strings"],
    "explain":"<code>grep -F</code> (equivalente ao antigo <code>fgrep</code>) procura o texto exato, então o ponto de <code>a.b</code> não vale como curinga."},
  {
    "id":"sim-103-8-01","obj":"103.8","exam":"101-500","type":"single",
    "q":"No <code>vi</code>, qual comando sai do editor <em>descartando</em> as alterações não salvas?",
    "options":["<code>:w!</code>","<code>ZZ</code>","<code>:wq</code>","<code>:q!</code>"],
    "answer":3,
    "explain":"<code>:q!</code> sai sem gravar. <code>:wq</code> e <code>ZZ</code> gravam e saem, e <code>:w!</code> grava forçando, sem sair."},
  {
    "id":"sim-104-1-01","obj":"104.1","exam":"101-500","type":"single",
    "q":"Qual comando prepara uma partição ou um arquivo para ser usado como área de swap?",
    "options":["<code>swapon</code>","<code>mkfs.swap</code>","<code>fdisk -s</code>","<code>mkswap</code>"],
    "answer":3,
    "explain":"<code>mkswap</code> escreve a assinatura de swap no dispositivo, e depois <code>swapon</code> o ativa. O <code>swapon</code> sozinho não formata, e <code>mkfs.swap</code> não existe."},
  {
    "id":"sim-104-1-02","obj":"104.1","exam":"101-500","type":"fill",
    "q":"Complete o comando que cria um sistema de arquivos ext4 em <code>/dev/sdb1</code>: <code>____ /dev/sdb1</code>",
    "answer":["mkfs.ext4","mkfs -t ext4","mkfs --type ext4","mke2fs -t ext4"],
    "explain":"<code>mkfs.ext4</code> é o mesmo que <code>mkfs -t ext4</code> e <code>mke2fs -t ext4</code>. Formatar apaga o conteúdo da partição, então confira o dispositivo antes (por exemplo com <code>lsblk</code>)."},
  {
    "id":"sim-104-2-01","obj":"104.2","exam":"101-500","type":"single",
    "q":"Qual comando mostra o uso de <em>inodes</em> (e não de blocos) dos sistemas de arquivos montados?",
    "options":["<code>df -h</code>","<code>du -s</code>","<code>df -i</code>","<code>tune2fs -l</code>"],
    "answer":2,
    "explain":"<code>df -i</code> mostra Inodes, IUsed, IFree e IUse%. <code>df -h</code> mostra blocos em unidades legíveis, <code>du</code> soma o espaço usado por arquivos e <code>tune2fs -l</code> lista os parâmetros do superbloco de um único sistema ext (inclui <em>Inode count</em> e <em>Free inodes</em>), sem varrer os sistemas montados."},
  {
    "id":"sim-104-3-01","obj":"104.3","exam":"101-500","type":"single",
    "q":"Quantos campos tem cada linha do <code>/etc/fstab</code>?",
    "options":["6","5","7","4"],
    "answer":0,
    "explain":"São seis: dispositivo (ou UUID), ponto de montagem, tipo, opções, dump e ordem de verificação do <code>fsck</code> (<code>fs_passno</code>)."},
  {
    "id":"sim-104-3-02","obj":"104.3","exam":"101-500","type":"fill",
    "q":"Complete o comando que desmonta o sistema de arquivos montado em <code>/mnt</code>: <code>____ /mnt</code>",
    "answer":["umount"],
    "explain":"O comando é <code>umount</code>, sem o <em>n</em> de <em>unmount</em>. Ele falha se algum processo estiver usando o ponto de montagem, o que <code>fuser -vm /mnt</code> ou <code>lsof</code> ajudam a descobrir."},
  {
    "id":"sim-104-5-01","obj":"104.5","exam":"101-500","type":"single",
    "q":"Com <code>umask 027</code>, quais permissões recebem um arquivo e um diretório novos?",
    "options":["Arquivo 755 e diretório 644","Arquivo 027 e diretório 027","Arquivo 640 e diretório 750","Arquivo 750 e diretório 640"],
    "answer":2,
    "explain":"A máscara remove permissões do padrão (666 para arquivos e 777 para diretórios): 666 sem 027 dá 640, e 777 sem 027 dá 750. Confirmado: <code>-rw-r-----</code> no arquivo e <code>drwxr-x---</code> no diretório."},
  {
    "id":"sim-104-5-02","obj":"104.5","exam":"101-500","type":"single",
    "q":"Que permissões <code>ls -l</code> mostra depois de <code>chmod 4755 programa</code>?",
    "options":["<code>-rwxr-sr-x</code>","<code>-rwsr-xr-x</code>","<code>-rwxr-xr-t</code>","<code>-rwSr-xr-x</code>"],
    "answer":1,
    "explain":"O 4 inicial liga o bit SUID, que aparece como <code>s</code> no lugar do <code>x</code> do dono: <code>-rwsr-xr-x</code>. O SGID (2) apareceria no grupo (<code>-rwxr-sr-x</code>) e o sticky (1) no último campo (<code>t</code>). O <code>S</code> maiúsculo indica SUID sem execução do dono."},
  {
    "id":"sim-104-5-03","obj":"104.5","exam":"101-500","type":"multi",
    "q":"Quais dois comandos mudam <em>apenas o grupo</em> dono de <code>arq</code> para <code>devs</code>? (escolha duas respostas)",
    "options":["<code>chmod g=devs arq</code>","<code>chown devs arq</code>","<code>chown :devs arq</code>","<code>chgrp devs arq</code>"],
    "answer":[2,3],
    "explain":"<code>chgrp devs arq</code> e <code>chown :devs arq</code> alteram só o grupo. <code>chown devs arq</code> muda o <em>dono</em> para o usuário devs e <code>chmod</code> altera permissões, não donos."},
  {
    "id":"sim-104-6-01","obj":"104.6","exam":"101-500","type":"single",
    "q":"Você cria <code>ln orig duro</code> e <code>ln -s orig simb</code>, e depois executa <code>rm orig</code>. O que acontece?",
    "options":["<code>cat duro</code> ainda mostra o conteúdo, e <code>cat simb</code> falha","Os dois links continuam funcionando","<code>cat simb</code> ainda mostra o conteúdo, e <code>cat duro</code> falha","Os dois links deixam de funcionar"],
    "answer":0,
    "explain":"O hard link é outro nome para o mesmo inode, então o dado só some quando o último nome é removido. O link simbólico guarda o caminho <code>orig</code>, que deixou de existir, e fica quebrado (<code>No such file or directory</code>)."},
  {
    "id":"sim-104-7-01","obj":"104.7","exam":"101-500","type":"single",
    "q":"Qual comando localiza o executável, os arquivos de manual e o código-fonte de um programa?",
    "options":["<code>type</code>","<code>which</code>","<code>locate -b</code>","<code>whereis</code>"],
    "answer":3,
    "explain":"<code>whereis ls</code> mostra o binário e as páginas de manual (<code>/usr/bin/ls /usr/share/man/man1/ls.1.gz</code>). <code>which</code> só mostra qual executável o PATH escolheria e <code>type</code> diz como o shell interpreta o nome."},
  {
    "id":"sim-105-1-01","obj":"105.1","exam":"102-500","type":"single",
    "q":"Num shell de login, o Bash lê <code>/etc/profile</code> e depois qual arquivo do usuário?",
    "options":["Apenas <code>~/.bash_logout</code>","Apenas <code>~/.bashrc</code>","Apenas o primeiro que existir entre <code>~/.bash_profile</code>, <code>~/.bash_login</code> e <code>~/.profile</code>","Todos: <code>~/.bash_profile</code>, <code>~/.bash_login</code> e <code>~/.profile</code>, nessa ordem"],
    "answer":2,
    "explain":"O Bash procura <code>~/.bash_profile</code>, <code>~/.bash_login</code> e <code>~/.profile</code>, nessa ordem, e executa só o primeiro que existir e puder ser lido. O <code>~/.bashrc</code> é lido em shells interativos que não são de login, e o <code>~/.bash_logout</code> roda ao sair."},
  {
    "id":"sim-105-1-02","obj":"105.1","exam":"102-500","type":"single",
    "q":"Um arquivo <code>conf.sh</code> contém <code>V=valor</code>. Qual comando deixa a variável <code>V</code> definida no seu shell atual?",
    "options":["<code>exec ./conf.sh</code>","<code>bash ./conf.sh</code>","<code>sh ./conf.sh</code>","<code>source ./conf.sh</code>"],
    "answer":3,
    "explain":"<code>source</code> (ou o ponto: <code>. ./conf.sh</code>) executa o arquivo no próprio shell. <code>bash</code> e <code>sh</code> iniciam um processo filho, cujas variáveis somem ao terminar, e <code>exec</code> substitui o shell pelo programa."},
  {
    "id":"sim-105-1-03","obj":"105.1","exam":"102-500","type":"fill",
    "q":"Complete o comando que cria o atalho <code>ll</code> para <code>ls -l</code>: <code>____ ll='ls -l'</code>",
    "answer":["alias"],
    "explain":"<code>alias nome='comando'</code> define o apelido na sessão. Para torná-lo permanente, coloque a linha em <code>~/.bashrc</code>."},
  {
    "id":"sim-105-2-01","obj":"105.2","exam":"102-500","type":"single",
    "q":"Qual variável do shell guarda o código de saída do último comando executado?",
    "options":["<code>$#</code>","<code>$?</code>","<code>$0</code>","<code>$$</code>"],
    "answer":1,
    "explain":"<code>$?</code> vale 0 quando o comando teve sucesso e outro valor quando falhou. <code>$#</code> é o número de argumentos, <code>$$</code> é o PID do shell e <code>$0</code> é o nome do script."},
  {
    "id":"sim-105-2-02","obj":"105.2","exam":"102-500","type":"single",
    "q":"Qual é a saída de <code>[ -f /etc/passwd ] &amp;&amp; echo sim || echo nao</code> num sistema em que <code>/etc/passwd</code> existe?",
    "options":["<code>nao</code>","<code>sim</code> e depois <code>nao</code>","Nada","<code>sim</code>"],
    "answer":3,
    "explain":"O teste <code>-f</code> é verdadeiro, então o <code>&amp;&amp;</code> executa o <code>echo sim</code>. Como ele tem sucesso, o <code>||</code> não executa o <code>echo nao</code>."},
  {
    "id":"sim-105-2-03","obj":"105.2","exam":"102-500","type":"fill",
    "q":"Complete o comando que imprime os números de 1 a 5, um por linha: <code>____ 5</code>",
    "answer":["seq","seq 1"],
    "explain":"<code>seq 5</code> imprime de 1 a 5. Também aceita início, passo e fim: <code>seq 2 2 8</code> imprime 2, 4, 6 e 8."},
  {
    "id":"sim-106-1-01","obj":"106.1","exam":"102-500","type":"single",
    "q":"Qual variável de ambiente indica a um programa gráfico em qual servidor X e tela ele deve abrir suas janelas?",
    "options":["<code>WINDOW</code>","<code>XAUTHORITY</code>","<code>TERM</code>","<code>DISPLAY</code>"],
    "answer":3,
    "explain":"<code>DISPLAY</code> tem o formato <code>host:display.tela</code>, por exemplo <code>:0</code> para a tela local. <code>XAUTHORITY</code> aponta o arquivo do cookie de autorização e <code>TERM</code> descreve o terminal de texto."},
  {
    "id":"sim-106-2-01","obj":"106.2","exam":"102-500","type":"multi",
    "q":"Quais dois itens são protocolos de acesso remoto a uma área de trabalho gráfica? (escolha duas respostas)",
    "options":["VNC","RDP","KDE","Xfce"],
    "answer":[0,1],
    "explain":"VNC e RDP transmitem a área de trabalho pela rede. KDE e Xfce são ambientes de desktop, não protocolos."},
  {
    "id":"sim-106-3-01","obj":"106.3","exam":"102-500","type":"single",
    "q":"Qual recurso de acessibilidade permite digitar atalhos como Ctrl+Alt+Del pressionando uma tecla de cada vez?",
    "options":["Sticky keys","Bounce keys","Slow keys","Toggle keys"],
    "answer":0,
    "explain":"Sticky keys mantêm as teclas modificadoras (Shift, Ctrl, Alt) ativas depois de soltas. Slow keys exigem segurar a tecla por um tempo, bounce keys ignoram pressionamentos repetidos acidentais e toggle keys emitem som ao mudar Caps Lock e Num Lock."},
  {
    "id":"sim-107-1-01","obj":"107.1","exam":"102-500","type":"single",
    "q":"Quantos campos separados por dois-pontos tem cada linha de <code>/etc/passwd</code>?",
    "options":["7","9","6","5"],
    "answer":0,
    "explain":"São sete: nome, <code>x</code> (a senha fica no shadow), UID, GID, comentário (GECOS), diretório pessoal e shell. O <code>/etc/shadow</code> tem nove campos e o <code>/etc/group</code> tem quatro."},
  {
    "id":"sim-107-1-02","obj":"107.1","exam":"102-500","type":"single",
    "q":"O que o comando <code>useradd -m -s /bin/bash ana</code> faz além de criar a conta?",
    "options":["Adiciona a conta ao grupo sudo","Apaga o diretório pessoal se já existir","Define uma senha vazia","Cria o diretório pessoal copiando os arquivos de <code>/etc/skel</code> e define o shell"],
    "answer":3,
    "explain":"<code>-m</code> cria <code>/home/ana</code> e o preenche com os arquivos de <code>/etc/skel</code> (como <code>.bashrc</code> e <code>.profile</code>), e <code>-s</code> define o shell de login. A conta nasce sem senha utilizável (campo <code>!</code> no shadow) e nenhum grupo adicional é associado sem <code>-G</code>."},
  {
    "id":"sim-107-1-03","obj":"107.1","exam":"102-500","type":"single",
    "q":"Qual comando adiciona a conta <code>ana</code> ao grupo <code>dev</code> <em>sem remover</em> os outros grupos suplementares dela?",
    "options":["<code>groupmod -a dev ana</code>","<code>usermod -aG dev ana</code>","<code>usermod -G dev ana</code>","<code>useradd -G dev ana</code>"],
    "answer":1,
    "explain":"<code>-a</code> (append) junto com <code>-G</code> acrescenta o grupo. Sem o <code>-a</code>, o <code>usermod -G</code> <em>substitui</em> a lista de grupos suplementares. <code>groupmod</code> não adiciona membros e <code>useradd</code> cria contas novas."},
  {
    "id":"sim-107-1-04","obj":"107.1","exam":"102-500","type":"fill",
    "q":"Complete o comando que lista a política de validade da senha de <code>ana</code>: <code>____ -l ana</code>",
    "answer":["chage"],
    "explain":"<code>chage -l</code> mostra a última troca, a expiração da senha e da conta e os limites. Com <code>-M 90</code> define o máximo de dias, e <code>passwd -e</code> força a troca no próximo login."},
  {
    "id":"sim-107-2-01","obj":"107.2","exam":"102-500","type":"single",
    "q":"O que significa a linha de crontab <code>30 2 * * 1 /usr/local/bin/backup.sh</code>?",
    "options":["Executa às 30:02 de segunda-feira","Executa às 02:30 toda segunda-feira","Executa a cada 30 minutos, às 2 horas, às segundas","Executa às 02:30 do dia 1 de cada mês"],
    "answer":1,
    "explain":"Os cinco campos são minuto, hora, dia do mês, mês e dia da semana. Aqui: minuto 30, hora 2, qualquer dia do mês, qualquer mês e dia da semana 1 (segunda-feira)."},
  {
    "id":"sim-107-2-02","obj":"107.2","exam":"102-500","type":"single",
    "q":"Qual a diferença de formato entre uma linha de <code>/etc/crontab</code> e uma do crontab de um usuário (<code>crontab -e</code>)?",
    "options":["Não há diferença","O crontab do usuário aceita segundos","O <code>/etc/crontab</code> tem um sexto campo, o nome do usuário que executa o comando","O <code>/etc/crontab</code> tem só quatro campos de tempo"],
    "answer":2,
    "explain":"No <code>/etc/crontab</code> (e nos arquivos de <code>/etc/cron.d/</code>) vem o usuário depois dos cinco campos de tempo. No crontab de um usuário, o comando roda como o próprio dono do arquivo, que fica em <code>/var/spool/cron/</code>."},
  {
    "id":"sim-107-2-03","obj":"107.2","exam":"102-500","type":"fill",
    "q":"Complete o comando que lista as tarefas pendentes agendadas com o <code>at</code>: <code>____</code>",
    "answer":["atq","at -l"],
    "explain":"<code>atq</code> (ou <code>at -l</code>) lista os trabalhos pendentes e <code>atrm número</code> (ou <code>at -r</code>) remove um."},
  {
    "id":"sim-107-3-01","obj":"107.3","exam":"102-500","type":"single",
    "q":"Estão definidas <code>LANG=C</code>, <code>LC_TIME=pt_BR.UTF-8</code> e <code>LC_ALL=C</code>. Em que idioma o <code>date</code> escreve o nome do dia da semana?",
    "options":["Depende da ordem em que as variáveis foram definidas","Português, porque LC_TIME é mais específica","No padrão C (inglês), porque LC_ALL sobrescreve todas as outras","Português, porque o UTF-8 prevalece"],
    "answer":2,
    "explain":"<code>LC_ALL</code>, quando definida, tem precedência sobre todas as <code>LC_*</code> e sobre <code>LANG</code>. Confirmado num contêiner: o resultado é <code>Tuesday</code>. Sem <code>LC_ALL</code>, uma <code>LC_*</code> específica vence a <code>LANG</code>."},
  {
    "id":"sim-107-3-02","obj":"107.3","exam":"102-500","type":"fill",
    "q":"Complete o comando que converte <code>legado.txt</code> de ISO-8859-1 para UTF-8: <code>____ -f ISO-8859-1 -t UTF-8 legado.txt</code>",
    "answer":["iconv"],
    "explain":"<code>iconv</code> converte codificações: <code>-f</code> indica a de origem (from), <code>-t</code> a de destino (to) e <code>iconv -l</code> lista as suportadas."},
  {
    "id":"sim-108-1-01","obj":"108.1","exam":"102-500","type":"single",
    "q":"Qual comando copia a hora do sistema para o relógio de hardware (RTC)?",
    "options":["<code>hwclock --systohc</code>","<code>hwclock --hctosys</code>","<code>date --set RTC</code>","<code>timedatectl set-rtc</code>"],
    "answer":0,
    "explain":"<code>hwclock --systohc</code> (ou <code>-w</code>) grava a hora do sistema no RTC. <code>--hctosys</code> (ou <code>-s</code>) faz o contrário, ajustando o sistema a partir do relógio de hardware."},
  {
    "id":"sim-108-1-02","obj":"108.1","exam":"102-500","type":"single",
    "q":"Qual comando do chrony mostra o desvio do relógio local em relação à fonte de tempo (offset, frequência e estrato)?",
    "options":["<code>chronyc tracking</code>","<code>ntpdate -q</code>","<code>chronyc makestep</code>","<code>hwclock --show</code>"],
    "answer":0,
    "explain":"<code>chronyc tracking</code> mostra o estado da sincronização, e <code>chronyc sources</code> lista as fontes. <code>hwclock --show</code> lê o RTC e <code>makestep</code> força um ajuste imediato, em vez de mostrar o desvio."},
  {
    "id":"sim-108-1-03","obj":"108.1","exam":"102-500","type":"fill",
    "q":"Complete o subcomando que muda o fuso horário no systemd: <code>timedatectl ____ America/Sao_Paulo</code>",
    "answer":["set-timezone"],
    "explain":"<code>timedatectl set-timezone ZONA</code> ajusta o fuso, e <code>timedatectl list-timezones</code> mostra os nomes válidos."},
  {
    "id":"sim-108-2-01","obj":"108.2","exam":"102-500","type":"single",
    "q":"No <code>rsyslog.conf</code> do Debian 12, a regra <code>*.*;auth,authpriv.none  -/var/log/syslog</code> grava no <code>syslog</code>...",
    "options":["todas as mensagens, exceto as das facilities auth e authpriv","somente as mensagens de auth e authpriv","apenas as mensagens de prioridade none","nenhuma mensagem"],
    "answer":0,
    "explain":"O seletor <code>*.*</code> casa todas as facilities e prioridades, e <code>auth,authpriv.none</code> exclui essas duas facilities. As mensagens de autenticação vão para <code>/var/log/auth.log</code>, por outra regra."},
  {
    "id":"sim-108-2-02","obj":"108.2","exam":"102-500","type":"fill",
    "q":"Complete o comando que envia a mensagem de teste ao log do sistema com a etiqueta <code>meuapp</code>: <code>____ -t meuapp \"teste\"</code>",
    "answer":["logger"],
    "explain":"<code>logger</code> escreve no log do sistema; <code>-t</code> define a etiqueta e <code>-p facility.prioridade</code> escolhe a facility e a prioridade. No teste, a linha apareceu em <code>/var/log/syslog</code> com a etiqueta."},
  {
    "id":"sim-108-2-03","obj":"108.2","exam":"102-500","type":"single",
    "q":"Como fazer o journal do systemd sobreviver a reinicializações?",
    "options":["Copiar <code>/run/log/journal/</code> para <code>/tmp</code>","Apagar o <code>journald.conf</code>","Ajustar <code>Storage=persistent</code> em <code>/etc/systemd/journald.conf</code> (ou criar <code>/var/log/journal/</code>)","Trocar <code>journalctl</code> por <code>dmesg</code>"],
    "answer":2,
    "explain":"Com <code>Storage=persistent</code> o journal fica em <code>/var/log/journal/</code>. Com <code>Storage=auto</code> (o padrão), ele só é persistente se esse diretório existir; senão fica em <code>/run/log/journal/</code> e é perdido no reboot."},
  {
    "id":"sim-108-2-04","obj":"108.2","exam":"102-500","type":"single",
    "q":"Qual comando mostra apenas as mensagens do boot atual no journal do systemd?",
    "options":["<code>journalctl -f</code>","<code>journalctl -u boot</code>","<code>dmesg -w</code>","<code>journalctl -b</code>"],
    "answer":3,
    "explain":"<code>journalctl -b</code> filtra o boot atual. <code>-f</code> acompanha as novas mensagens, <code>-u</code> filtra por unidade (e não existe uma unidade chamada boot) e <code>dmesg -w</code> acompanha o buffer do kernel."},
  {
    "id":"sim-108-3-01","obj":"108.3","exam":"102-500","type":"single",
    "q":"Depois de editar o <code>/etc/aliases</code>, qual comando atualiza o banco de apelidos de correio?",
    "options":["<code>mail -a</code>","<code>newaliases</code>","<code>mailq</code>","<code>postfix reload</code>"],
    "answer":1,
    "explain":"<code>newaliases</code> reconstrói o banco a partir do <code>/etc/aliases</code>. <code>mailq</code> mostra a fila de mensagens e não atualiza apelidos."},
  {
    "id":"sim-108-3-02","obj":"108.3","exam":"102-500","type":"single",
    "q":"Qual comando mostra a fila de mensagens do MTA?",
    "options":["<code>logger</code>","<code>newaliases</code>","<code>mailq</code>","<code>mail -l</code>"],
    "answer":2,
    "explain":"<code>mailq</code> lista as mensagens na fila (no Postfix é um atalho para <code>sendmail -bp</code>, e o comando é parte da camada de compatibilidade com o sendmail)."},
  {
    "id":"sim-108-4-01","obj":"108.4","exam":"102-500","type":"single",
    "q":"Qual comando cancela um trabalho de impressão na fila, na interface compatível com o lpd?",
    "options":["<code>lpr</code>","<code>lprm</code>","<code>lpstat -p</code>","<code>lpq</code>"],
    "answer":1,
    "explain":"<code>lprm</code> cancela trabalhos de impressão. <code>lpr</code> envia um trabalho, <code>lpq</code> mostra a fila e <code>lpstat -p</code> mostra o estado das impressoras."},
  {
    "id":"sim-109-1-01","obj":"109.1","exam":"102-500","type":"multi",
    "q":"Quais duas associações entre porta e serviço estão corretas? (escolha duas respostas)",
    "options":["23/tcp: HTTPS","110/tcp: SMTP","25/tcp: SMTP","22/tcp: SSH"],
    "answer":[2,3],
    "explain":"Conforme o <code>/etc/services</code>: SSH é 22/tcp e SMTP é 25/tcp. HTTPS é 443/tcp (23/tcp é Telnet) e 110/tcp é POP3."},
  {
    "id":"sim-109-1-02","obj":"109.1","exam":"102-500","type":"single",
    "q":"Quantos endereços de host utilizáveis tem uma rede IPv4 <code>192.168.10.0/24</code>?",
    "options":["62","256","254","255"],
    "answer":2,
    "explain":"Num /24 sobram 8 bits para hosts: 2^8 = 256 endereços, menos o de rede (<code>.0</code>) e o de broadcast (<code>.255</code>), o que dá 254."},
  {
    "id":"sim-109-1-03","obj":"109.1","exam":"102-500","type":"single",
    "q":"Qual protocolo a ferramenta <code>ping</code> usa para testar a conectividade?",
    "options":["ICMP (echo request e echo reply)","TCP, porta 7","UDP, porta 53","ARP"],
    "answer":0,
    "explain":"O <code>ping</code> envia mensagens ICMP echo request e espera echo reply. Não usa TCP nem UDP, e o ARP serve para descobrir endereços MAC na rede local."},
  {
    "id":"sim-109-2-01","obj":"109.2","exam":"102-500","type":"single",
    "q":"Com <code>hosts: files dns</code> no <code>/etc/nsswitch.conf</code>, como o sistema resolve o nome de um host?",
    "options":["Primeiro consulta o DNS e só depois o <code>/etc/hosts</code>","Consulta só o <code>/etc/hosts</code>","Primeiro consulta o <code>/etc/hosts</code> e depois o DNS","Consulta só o DNS"],
    "answer":2,
    "explain":"O <code>nsswitch.conf</code> define a ordem das fontes: <code>files</code> (o <code>/etc/hosts</code>) vem antes de <code>dns</code>. Para testar essa ordem use <code>getent hosts nome</code>."},
  {
    "id":"sim-109-2-02","obj":"109.2","exam":"102-500","type":"fill",
    "q":"Complete o comando que altera o nome da máquina no systemd: <code>____ set-hostname srv01</code>",
    "answer":["hostnamectl"],
    "explain":"<code>hostnamectl set-hostname nome</code> grava o nome em <code>/etc/hostname</code> e o aplica. <code>hostnamectl</code> sem argumentos mostra os nomes atuais."},
  {
    "id":"sim-109-2-03","obj":"109.2","exam":"102-500","type":"single",
    "q":"Em qual arquivo ficam, tradicionalmente, os servidores DNS (linhas <code>nameserver</code>) usados pelo resolvedor?",
    "options":["<code>/etc/resolv.conf</code>","<code>/etc/hosts</code>","<code>/etc/hostname</code>","<code>/etc/services</code>"],
    "answer":0,
    "explain":"O <code>/etc/resolv.conf</code> lista os <code>nameserver</code> e os domínios de busca. O <code>/etc/hosts</code> mapeia nomes a IPs localmente, o <code>/etc/hostname</code> guarda o nome da máquina e o <code>/etc/services</code> associa nomes a portas."},
  {
    "id":"sim-109-3-01","obj":"109.3","exam":"102-500","type":"single",
    "q":"Qual comando lista as portas TCP e UDP em escuta, sem resolver nomes?",
    "options":["<code>ip link</code>","<code>ss -tuln</code>","<code>tracepath</code>","<code>ping -c 1</code>"],
    "answer":1,
    "explain":"<code>ss -tuln</code>: <code>-t</code> TCP, <code>-u</code> UDP, <code>-l</code> sockets em escuta e <code>-n</code> sem resolver nomes. <code>ss</code> substitui o antigo <code>netstat</code>."},
  {
    "id":"sim-109-3-02","obj":"109.3","exam":"102-500","type":"multi",
    "q":"Quais dois comandos pertencem ao pacote legado <code>net-tools</code>, hoje substituídos pelo <code>iproute2</code>? (escolha duas respostas)",
    "options":["<code>route</code>","<code>ip</code>","<code>ss</code>","<code>ifconfig</code>"],
    "answer":[0,3],
    "explain":"<code>ifconfig</code> (substituído por <code>ip addr</code> e <code>ip link</code>) e <code>route</code> (substituído por <code>ip route</code>) são do <code>net-tools</code>. <code>ip</code> e <code>ss</code> são do <code>iproute2</code>."},
  {
    "id":"sim-109-3-03","obj":"109.3","exam":"102-500","type":"fill",
    "q":"Complete a opção do <code>ping</code> que limita o envio a 4 pacotes: <code>ping ____ 4 192.0.2.1</code>",
    "answer":["-c"],
    "explain":"<code>ping -c N</code> envia N pacotes e termina com um resumo. Sem <code>-c</code>, o <code>ping</code> do Linux roda até ser interrompido com Ctrl+C."},
  {
    "id":"sim-109-4-01","obj":"109.4","exam":"102-500","type":"single",
    "q":"Qual comando consulta diretamente servidores DNS e permite escolher o tipo de registro (como MX, NS ou AAAA)?",
    "options":["<code>getent</code>","<code>dig</code>","<code>hostname</code>","<code>nmcli</code>"],
    "answer":1,
    "explain":"<code>dig</code> consulta o DNS e mostra a resposta completa. <code>getent hosts</code> usa o nsswitch (inclui o <code>/etc/hosts</code>), <code>hostname</code> mostra o nome da máquina e <code>nmcli</code> controla o NetworkManager."},
  {
    "id":"sim-109-4-02","obj":"109.4","exam":"102-500","type":"single",
    "q":"Você acrescentou <code>127.0.0.9 meuhost</code> ao <code>/etc/hosts</code>. Qual comando resolve esse nome?",
    "options":["Nenhum dos dois resolve","<code>host meuhost</code> resolve; <code>getent hosts meuhost</code> falha","<code>getent hosts meuhost</code> resolve; <code>host meuhost</code> responde NXDOMAIN","<code>dig meuhost</code> e <code>host meuhost</code> resolvem"],
    "answer":2,
    "explain":"O <code>getent hosts</code> segue o <code>nsswitch.conf</code> e, portanto, lê o <code>/etc/hosts</code>. Já <code>host</code> e <code>dig</code> consultam apenas o DNS (confirmado: <code>host meuhost</code> retornou <code>NXDOMAIN</code>)."},
  {
    "id":"sim-110-1-01","obj":"110.1","exam":"102-500","type":"single",
    "q":"Qual é a forma recomendada de editar o <code>/etc/sudoers</code>?",
    "options":["Com <code>sudo -e /etc/passwd</code>","Com <code>chmod +w /etc/sudoers</code> e um editor","Com <code>visudo</code>, que bloqueia edição simultânea e confere a sintaxe","Com qualquer editor, direto no arquivo"],
    "answer":2,
    "explain":"O <code>visudo</code> valida a sintaxe antes de gravar. Um erro no <code>sudoers</code> pode deixar você sem acesso ao <code>sudo</code>, e <code>visudo -c</code> confere um arquivo sem editá-lo."},
  {
    "id":"sim-110-1-02","obj":"110.1","exam":"102-500","type":"single",
    "q":"Qual comando mostra o histórico de logins do sistema, lendo <code>/var/log/wtmp</code>?",
    "options":["<code>lsof</code>","<code>who</code>","<code>w</code>","<code>last</code>"],
    "answer":3,
    "explain":"<code>last</code> lê o <code>/var/log/wtmp</code>. <code>who</code> e <code>w</code> mostram quem está logado agora, e <code>lsof</code> lista arquivos abertos."},
  {
    "id":"sim-110-2-01","obj":"110.2","exam":"102-500","type":"single",
    "q":"O que acontece quando existe o arquivo <code>/etc/nologin</code>?",
    "options":["O sistema entra em modo gráfico","O SSH é desativado e o cron também","Só o root pode entrar; usuários comuns são impedidos de fazer login","Ninguém pode fazer login, nem o root"],
    "answer":2,
    "explain":"Se <code>/etc/nologin</code> existe, o login de usuários que não são root é recusado e o conteúdo do arquivo é exibido a eles. É usado em manutenção, e não deve ser confundido com o shell <code>/usr/sbin/nologin</code>, que bloqueia uma conta individual."},
  {
    "id":"sim-110-2-02","obj":"110.2","exam":"102-500","type":"single",
    "q":"Qual a ordem de consulta dos TCP wrappers quando há regras em <code>/etc/hosts.allow</code> e <code>/etc/hosts.deny</code>?",
    "options":["Só vale o <code>hosts.deny</code>","O <code>hosts.allow</code> é consultado primeiro; se casar, o acesso é liberado","Os dois arquivos têm a mesma prioridade","O <code>hosts.deny</code> é consultado primeiro"],
    "answer":1,
    "explain":"Segundo <code>hosts_access(5)</code>, o acesso é concedido se o par (serviço, cliente) casar com o <code>hosts.allow</code>; senão, é negado se casar com o <code>hosts.deny</code>; e se não casar com nenhum, é concedido."},
  {
    "id":"sim-110-3-01","obj":"110.3","exam":"102-500","type":"fill",
    "q":"Complete o comando que gera um par de chaves SSH do tipo Ed25519: <code>____ -t ed25519</code>",
    "answer":["ssh-keygen"],
    "explain":"<code>ssh-keygen -t ed25519</code> cria <code>~/.ssh/id_ed25519</code> (privada, permissão 600) e <code>~/.ssh/id_ed25519.pub</code> (pública)."},
  {
    "id":"sim-110-3-02","obj":"110.3","exam":"102-500","type":"single",
    "q":"Em qual arquivo do servidor ficam as chaves <em>públicas</em> autorizadas a entrar em uma conta por autenticação por chave?",
    "options":["<code>/etc/ssh/ssh_host_rsa_key</code>","<code>~/.ssh/authorized_keys</code>","<code>~/.ssh/id_rsa</code>","<code>~/.ssh/known_hosts</code>"],
    "answer":1,
    "explain":"O servidor confere o <code>~/.ssh/authorized_keys</code> da conta de destino. O <code>known_hosts</code> fica no cliente e guarda as chaves dos servidores conhecidos, <code>id_rsa</code> é a chave <em>privada</em> do usuário e <code>ssh_host_rsa_key</code> é a chave de identidade do servidor."},
  {
    "id":"sim-110-3-03","obj":"110.3","exam":"102-500","type":"single",
    "q":"Qual opção do <code>gpg</code> cifra um arquivo para um destinatário que você indicou com <code>-r</code>?",
    "options":["<code>gpg -e</code>","<code>gpg --gen-key</code>","<code>gpg --verify</code>","<code>gpg -d</code>"],
    "answer":0,
    "explain":"<code>gpg -e -r destinatário arquivo</code> cifra com a chave pública do destinatário e gera <code>arquivo.gpg</code>. <code>-d</code> decifra, <code>--verify</code> confere assinaturas e <code>--gen-key</code> cria um par de chaves."},
];
