/* Catálogo de lições, fonte única da trilha, do renderer de lição e da exportação.
   Usado por: curriculum.html (trilha), lesson.html (anterior/próxima), lessons.html (objetivos), portal.js (exportação).
   10 etapas = tópicos 101 a 110 do LPIC-1 v5.0; 42 lições = um objetivo oficial cada.
   Campos da lição: id estável, idx = número do objetivo, title = título oficial em PT-BR,
   desc, time (proporcional ao peso: 20 min por ponto, mínimo 30), weight = peso oficial na prova.
   Campos da etapa: n (1 a 10), slug, topic (101 a 110), exam ('101-500' ou '102-500'), title, sub. */
window.LESSON_CATALOG = [
  {
    n: 1, slug: 'etapa-1', topic: 101, exam: '101-500', title: 'Arquitetura de Sistema',
    sub: 'Hardware, boot e o ciclo de runlevels e targets: o que acontece entre ligar a máquina e ter um sistema pronto para uso.',
    lessons: [
      { id: 'lpi-101-1-hardware', idx: '101.1', title: 'Identificar e editar configurações de hardware', desc: 'lspci, lsusb, lsmod, modprobe, sysfs, udev e dbus: como o Linux enxerga o hardware', time: '40 min', weight: 2 },
      { id: 'lpi-101-2-boot', idx: '101.2', title: 'Início (boot) do sistema', desc: 'Do BIOS/UEFI ao login: bootloader, kernel, initramfs, init, systemd, dmesg e journalctl', time: '60 min', weight: 3 },
      { id: 'lpi-101-3-runlevels', idx: '101.3', title: 'Alternar runlevels/boot targets, desligar e reiniciar o sistema', desc: 'Runlevels e targets, systemctl, shutdown, telinit e aviso aos usuários com wall', time: '60 min', weight: 3 },
    ]
  },
  {
    n: 2, slug: 'etapa-2', topic: 102, exam: '101-500', title: 'Instalação do Linux e administração de pacotes',
    sub: 'Particionar, instalar o gerenciador de boot, tratar bibliotecas compartilhadas e administrar pacotes Debian e RPM.',
    lessons: [
      { id: 'lpi-102-1-layout-disco', idx: '102.1', title: 'Dimensionar partições de disco', desc: 'Onde ficam /, /boot, /home, /var, swap e ESP; pontos de montagem e noções de LVM', time: '40 min', weight: 2 },
      { id: 'lpi-102-2-gerenciador-boot', idx: '102.2', title: 'Instalar o gerenciador de inicialização', desc: 'GRUB Legacy e GRUB 2: grub-install, grub-mkconfig, grub.cfg e MBR', time: '40 min', weight: 2 },
      { id: 'lpi-102-3-bibliotecas', idx: '102.3', title: 'Controle de bibliotecas compartilhadas', desc: 'Bibliotecas compartilhadas: ldd, ldconfig, ld.so.conf e LD_LIBRARY_PATH', time: '30 min', weight: 1 },
      { id: 'lpi-102-4-pacotes-debian', idx: '102.4', title: 'Utilização do sistema de pacotes Debian', desc: 'dpkg, apt-get, apt-cache, sources.list e dpkg-reconfigure', time: '60 min', weight: 3 },
      { id: 'lpi-102-5-pacotes-rpm', idx: '102.5', title: 'Utilização do sistema de pacotes RPM e YUM', desc: 'rpm, rpm2cpio, yum, zypper e repositórios; noção de dnf', time: '60 min', weight: 3 },
      { id: 'lpi-102-6-virtualizacao', idx: '102.6', title: 'Linux virtualizado', desc: 'Máquinas virtuais, contêineres, imagens e o que muda ao clonar um sistema', time: '30 min', weight: 1 },
    ]
  },
  {
    n: 3, slug: 'etapa-3', topic: 103, exam: '101-500', title: 'Comandos GNU e Unix',
    sub: 'A linha de comando de verdade: filtros, arquivos, pipes, processos, expressões regulares e o vi. É o tópico mais pesado da prova 101.',
    lessons: [
      { id: 'lpi-103-1-linha-de-comando', idx: '103.1', title: 'Trabalhar na linha de comando', desc: 'Variáveis de ambiente, quoting, histórico, type, which, man e o PATH', time: '80 min', weight: 4 },
      { id: 'lpi-103-2-filtros-texto', idx: '103.2', title: 'Processar fluxos de texto usando filtros', desc: 'cat, cut, sort, uniq, tr, wc, head, tail, sed, od, split e somas de verificação', time: '40 min', weight: 2 },
      { id: 'lpi-103-3-gerenciamento-arquivos', idx: '103.3', title: 'Gerenciamento básico de arquivos', desc: 'cp, mv, rm, find, globbing, tar, cpio, dd e compactação', time: '80 min', weight: 4 },
      { id: 'lpi-103-4-fluxos-pipes', idx: '103.4', title: 'Fluxos, pipes (canalização) e redirecionamentos de saída', desc: 'stdin, stdout, stderr, redirecionamentos, pipes, tee e xargs', time: '80 min', weight: 4 },
      { id: 'lpi-103-5-processos', idx: '103.5', title: 'Criar, monitorar e finalizar processos', desc: 'Jobs, fg, bg, nohup, ps, top, kill, pgrep, screen e tmux', time: '80 min', weight: 4 },
      { id: 'lpi-103-6-prioridades', idx: '103.6', title: 'Modificar a prioridade de execução de um processo', desc: 'nice, renice, prioridade padrão e o que o top mostra', time: '40 min', weight: 2 },
      { id: 'lpi-103-7-regex', idx: '103.7', title: 'Procurar em arquivos de texto usando expressões regulares', desc: 'grep, egrep, sed e a diferença entre expressões regulares básicas e estendidas', time: '60 min', weight: 3 },
      { id: 'lpi-103-8-vi', idx: '103.8', title: 'Edição básica de arquivos com o vi', desc: 'Modos do vi, navegação, edição, busca e a variável EDITOR', time: '60 min', weight: 3 },
    ]
  },
  {
    n: 4, slug: 'etapa-4', topic: 104, exam: '101-500', title: 'Dispositivos, sistemas de arquivos Linux e padrão FHS',
    sub: 'Partições, sistemas de arquivos, montagem, permissões, links e a hierarquia de diretórios (FHS).',
    lessons: [
      { id: 'lpi-104-1-particoes-fs', idx: '104.1', title: 'Criar partições e sistemas de arquivos', desc: 'fdisk, gdisk, parted, mkfs, mkswap; MBR e GPT; ext4, XFS, VFAT e Btrfs', time: '40 min', weight: 2 },
      { id: 'lpi-104-2-integridade-fs', idx: '104.2', title: 'Manutenção da integridade de sistemas de arquivos', desc: 'df, du, fsck, e2fsck, tune2fs e xfs_repair: espaço, inodes e reparo', time: '40 min', weight: 2 },
      { id: 'lpi-104-3-montagem', idx: '104.3', title: 'Controle da montagem e desmontagem dos sistemas de arquivos', desc: 'mount, umount, /etc/fstab, UUID, blkid, lsblk e unidades mount do systemd', time: '60 min', weight: 3 },
      { id: 'lpi-104-5-permissoes', idx: '104.5', title: 'Controlar permissões e propriedades de arquivos', desc: 'chmod, chown, chgrp, umask, suid, sgid e sticky bit', time: '60 min', weight: 3 },
      { id: 'lpi-104-6-links', idx: '104.6', title: 'Criar e alterar links simbólicos e hardlinks', desc: 'ln, hardlinks e links simbólicos: como identificar e quando usar cada um', time: '40 min', weight: 2 },
      { id: 'lpi-104-7-fhs', idx: '104.7', title: 'Encontrar arquivos de sistema e conhecer sua localização correta', desc: 'FHS, find, locate, updatedb, whereis, which e type', time: '40 min', weight: 2 },
    ]
  },
  {
    n: 5, slug: 'etapa-5', topic: 105, exam: '102-500', title: 'Shells e scripts do shell',
    sub: 'Ambiente do shell, variáveis, funções e scripts simples em sh e Bash.',
    lessons: [
      { id: 'lpi-105-1-ambiente-shell', idx: '105.1', title: 'Personalizar e trabalhar no ambiente shell', desc: 'Arquivos de inicialização, profile, bashrc, alias, funções e /etc/skel', time: '80 min', weight: 4 },
      { id: 'lpi-105-2-scripts', idx: '105.2', title: 'Editar e escrever scripts simples', desc: 'Shebang, test, if, for, while, read, seq, código de retorno, && e ||', time: '80 min', weight: 4 },
    ]
  },
  {
    n: 6, slug: 'etapa-6', topic: 106, exam: '102-500', title: 'Interfaces de usuário e desktops',
    sub: 'X11, ambientes de desktop, acesso remoto gráfico e recursos de acessibilidade.',
    lessons: [
      { id: 'lpi-106-1-x11', idx: '106.1', title: 'Instalar e configurar o X11', desc: 'Arquitetura do X11, xorg.conf, DISPLAY, xhost, xauth e noção de Wayland', time: '40 min', weight: 2 },
      { id: 'lpi-106-2-desktops', idx: '106.2', title: 'Desktops gráficos', desc: 'KDE, GNOME, Xfce e protocolos de desktop remoto: XDMCP, VNC, Spice e RDP', time: '30 min', weight: 1 },
      { id: 'lpi-106-3-acessibilidade', idx: '106.3', title: 'Acessibilidade', desc: 'Temas, leitor de tela, lupa, teclado virtual e opções de teclado e mouse', time: '30 min', weight: 1 },
    ]
  },
  {
    n: 7, slug: 'etapa-7', topic: 107, exam: '102-500', title: 'Tarefas administrativas',
    sub: 'Contas de usuário e grupos, agendamento com cron, at e timers do systemd, localização e fuso horário.',
    lessons: [
      { id: 'lpi-107-1-usuarios-grupos', idx: '107.1', title: 'Administrar contas de usuário, grupos e arquivos de sistema relacionados', desc: 'useradd, usermod, userdel, passwd, chage, /etc/passwd, shadow, group e skel', time: '100 min', weight: 5 },
      { id: 'lpi-107-2-agendamento', idx: '107.2', title: 'Automatizar e agendar tarefas administrativas de sistema', desc: 'cron, crontab, at, cron.allow e deny, timers do systemd e systemd-run', time: '80 min', weight: 4 },
      { id: 'lpi-107-3-localizacao', idx: '107.3', title: 'Localização e internacionalização', desc: 'Locale, LANG, LC_*, fuso horário, TZ, timedatectl, iconv e codificações', time: '60 min', weight: 3 },
    ]
  },
  {
    n: 8, slug: 'etapa-8', topic: 108, exam: '102-500', title: 'Serviços essenciais do sistema',
    sub: 'Hora do sistema, logs, fundamentos de MTA e impressão com CUPS.',
    lessons: [
      { id: 'lpi-108-1-data-hora', idx: '108.1', title: 'Manutenção da data e hora do sistema', desc: 'date, hwclock, timedatectl, NTP com ntpd e chrony, pool.ntp.org', time: '60 min', weight: 3 },
      { id: 'lpi-108-2-logs', idx: '108.2', title: 'Log do sistema', desc: 'rsyslog, facilities e prioridades, journalctl, journald, logger e logrotate', time: '80 min', weight: 4 },
      { id: 'lpi-108-3-mta', idx: '108.3', title: 'Fundamentos de MTA (Mail Transfer Agent)', desc: 'Aliases, ~/.forward, newaliases, mailq e os MTAs Postfix, sendmail e Exim', time: '60 min', weight: 3 },
      { id: 'lpi-108-4-impressao', idx: '108.4', title: 'Configurar impressoras e impressão', desc: 'CUPS, /etc/cups, filas de impressão e os comandos lpr, lpq e lprm', time: '40 min', weight: 2 },
    ]
  },
  {
    n: 9, slug: 'etapa-9', topic: 109, exam: '102-500', title: 'Fundamentos de rede',
    sub: 'Protocolos e endereçamento, configuração persistente, diagnóstico de rede e DNS cliente.',
    lessons: [
      { id: 'lpi-109-1-protocolos-internet', idx: '109.1', title: 'Fundamentos de protocolos de internet', desc: 'CIDR, máscaras, IPv4 e IPv6, TCP, UDP, ICMP e portas conhecidas', time: '80 min', weight: 4 },
      { id: 'lpi-109-2-rede-persistente', idx: '109.2', title: 'Configuração persistente de rede', desc: 'hostname, /etc/hosts, nsswitch, resolv.conf, nmcli e noção de systemd-networkd', time: '80 min', weight: 4 },
      { id: 'lpi-109-3-diagnostico-rede', idx: '109.3', title: 'Soluções para problemas simples de rede', desc: 'ip, ss, ping, traceroute, tracepath, netcat e os comandos legados do net-tools', time: '80 min', weight: 4 },
      { id: 'lpi-109-4-dns-cliente', idx: '109.4', title: 'Configurar DNS cliente', desc: 'host, dig, getent, /etc/hosts, resolv.conf, nsswitch e systemd-resolved', time: '40 min', weight: 2 },
    ]
  },
  {
    n: 10, slug: 'etapa-10', topic: 110, exam: '102-500', title: 'Segurança',
    sub: 'Auditoria de segurança, segurança do host e proteção de dados com SSH e GnuPG.',
    lessons: [
      { id: 'lpi-110-1-seguranca-admin', idx: '110.1', title: 'Tarefas administrativas de segurança', desc: 'Arquivos suid e sgid, passwd, chage, nmap, ulimit, sudo, who, w e last', time: '60 min', weight: 3 },
      { id: 'lpi-110-2-seguranca-host', idx: '110.2', title: 'Segurança do host', desc: 'Senhas shadow, serviços desnecessários, TCP wrappers e systemd.socket', time: '60 min', weight: 3 },
      { id: 'lpi-110-3-criptografia', idx: '110.3', title: 'Proteção de dados com criptografia', desc: 'ssh, ssh-keygen, ssh-agent, túneis, chaves de host, gpg: cifrar, assinar e revogar', time: '80 min', weight: 4 },
    ]
  },
];
