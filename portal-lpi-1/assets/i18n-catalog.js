/* Vektia LPI-1, dicionário PT -> EN do catálogo: 10 etapas e 42 lições (títulos oficiais da LPI em inglês). */
(function () {
  if (!window.I18N) return;

  window.I18N.register({

    /* ---------- títulos das etapas ---------- */
    'Arquitetura de Sistema': 'System Architecture',
    'Instalação do Linux e administração de pacotes': 'Linux Installation and Package Management',
    'Comandos GNU e Unix': 'GNU and Unix Commands',
    'Dispositivos, sistemas de arquivos Linux e padrão FHS': 'Devices, Linux Filesystems, Filesystem Hierarchy Standard',
    'Shells e scripts do shell': 'Shells and Shell Scripting',
    'Interfaces de usuário e desktops': 'User Interfaces and Desktops',
    'Tarefas administrativas': 'Administrative Tasks',
    'Serviços essenciais do sistema': 'Essential System Services',
    'Fundamentos de rede': 'Networking Fundamentals',
    'Segurança': 'Security',

    /* ---------- subtítulos das etapas ---------- */
    'Hardware, boot e o ciclo de runlevels e targets: o que acontece entre ligar a máquina e ter um sistema pronto para uso.':
      'Hardware, boot and the runlevel and target cycle: what happens between powering on and having a usable system.',
    'Particionar, instalar o gerenciador de boot, tratar bibliotecas compartilhadas e administrar pacotes Debian e RPM.':
      'Partitioning, installing the boot manager, handling shared libraries and managing Debian and RPM packages.',
    'A linha de comando de verdade: filtros, arquivos, pipes, processos, expressões regulares e o vi. É o tópico mais pesado da prova 101.':
      'The real command line: filters, files, pipes, processes, regular expressions and vi. This is the heaviest topic of exam 101.',
    'Partições, sistemas de arquivos, montagem, permissões, links e a hierarquia de diretórios (FHS).':
      'Partitions, filesystems, mounting, permissions, links and the directory hierarchy (FHS).',
    'Ambiente do shell, variáveis, funções e scripts simples em sh e Bash.':
      'The shell environment, variables, functions and simple sh and Bash scripts.',
    'X11, ambientes de desktop, acesso remoto gráfico e recursos de acessibilidade.':
      'X11, desktop environments, remote graphical access and accessibility features.',
    'Contas de usuário e grupos, agendamento com cron, at e timers do systemd, localização e fuso horário.':
      'User and group accounts, scheduling with cron, at and systemd timers, localisation and time zones.',
    'Hora do sistema, logs, fundamentos de MTA e impressão com CUPS.':
      'System time, logging, MTA basics and printing with CUPS.',
    'Protocolos e endereçamento, configuração persistente, diagnóstico de rede e DNS cliente.':
      'Protocols and addressing, persistent configuration, network troubleshooting and client-side DNS.',
    'Auditoria de segurança, segurança do host e proteção de dados com SSH e GnuPG.':
      'Security auditing, host security and data protection with SSH and GnuPG.',

    /* ---------- títulos das lições ---------- */
    'Identificar e editar configurações de hardware': 'Determine and configure hardware settings',
    'Início (boot) do sistema': 'Boot the system',
    'Alternar runlevels/boot targets, desligar e reiniciar o sistema': 'Change runlevels / boot targets and shutdown or reboot system',
    'Dimensionar partições de disco': 'Design hard disk layout',
    'Instalar o gerenciador de inicialização': 'Install a boot manager',
    'Controle de bibliotecas compartilhadas': 'Manage shared libraries',
    'Utilização do sistema de pacotes Debian': 'Use Debian package management',
    'Utilização do sistema de pacotes RPM e YUM': 'Use RPM and YUM package management',
    'Linux virtualizado': 'Linux as a virtualization guest',
    'Trabalhar na linha de comando': 'Work on the command line',
    'Processar fluxos de texto usando filtros': 'Process text streams using filters',
    'Gerenciamento básico de arquivos': 'Perform basic file management',
    'Fluxos, pipes (canalização) e redirecionamentos de saída': 'Use streams, pipes and redirects',
    'Criar, monitorar e finalizar processos': 'Create, monitor and kill processes',
    'Modificar a prioridade de execução de um processo': 'Modify process execution priorities',
    'Procurar em arquivos de texto usando expressões regulares': 'Search text files using regular expressions',
    'Edição básica de arquivos com o vi': 'Basic file editing',
    'Criar partições e sistemas de arquivos': 'Create partitions and filesystems',
    'Manutenção da integridade de sistemas de arquivos': 'Maintain the integrity of filesystems',
    'Controle da montagem e desmontagem dos sistemas de arquivos': 'Control mounting and unmounting of filesystems',
    'Controlar permissões e propriedades de arquivos': 'Manage file permissions and ownership',
    'Criar e alterar links simbólicos e hardlinks': 'Create and change hard and symbolic links',
    'Encontrar arquivos de sistema e conhecer sua localização correta': 'Find system files and place files in the correct location',
    'Personalizar e trabalhar no ambiente shell': 'Customize and use the shell environment',
    'Editar e escrever scripts simples': 'Customize or write simple scripts',
    'Instalar e configurar o X11': 'Install and configure X11',
    'Desktops gráficos': 'Graphical Desktops',
    'Acessibilidade': 'Accessibility',
    'Administrar contas de usuário, grupos e arquivos de sistema relacionados': 'Manage user and group accounts and related system files',
    'Automatizar e agendar tarefas administrativas de sistema': 'Automate system administration tasks by scheduling jobs',
    'Localização e internacionalização': 'Localisation and internationalisation',
    'Manutenção da data e hora do sistema': 'Maintain system time',
    'Log do sistema': 'System logging',
    'Fundamentos de MTA (Mail Transfer Agent)': 'Mail Transfer Agent (MTA) basics',
    'Configurar impressoras e impressão': 'Manage printers and printing',
    'Fundamentos de protocolos de internet': 'Fundamentals of internet protocols',
    'Configuração persistente de rede': 'Persistent network configuration',
    'Soluções para problemas simples de rede': 'Basic network troubleshooting',
    'Configurar DNS cliente': 'Configure client side DNS',
    'Tarefas administrativas de segurança': 'Perform security administration tasks',
    'Segurança do host': 'Setup host security',
    'Proteção de dados com criptografia': 'Securing data with encryption',

    /* ---------- descrições das lições ---------- */
    'lspci, lsusb, lsmod, modprobe, sysfs, udev e dbus: como o Linux enxerga o hardware':
      'lspci, lsusb, lsmod, modprobe, sysfs, udev and dbus: how Linux sees the hardware',
    'Do BIOS/UEFI ao login: bootloader, kernel, initramfs, init, systemd, dmesg e journalctl':
      'From BIOS/UEFI to login: bootloader, kernel, initramfs, init, systemd, dmesg and journalctl',
    'Runlevels e targets, systemctl, shutdown, telinit e aviso aos usuários com wall':
      'Runlevels and targets, systemctl, shutdown, telinit and warning users with wall',
    'Onde ficam /, /boot, /home, /var, swap e ESP; pontos de montagem e noções de LVM':
      'Where /, /boot, /home, /var, swap and the ESP go; mount points and LVM basics',
    'GRUB Legacy e GRUB 2: grub-install, grub-mkconfig, grub.cfg e MBR':
      'GRUB Legacy and GRUB 2: grub-install, grub-mkconfig, grub.cfg and MBR',
    'Bibliotecas compartilhadas: ldd, ldconfig, ld.so.conf e LD_LIBRARY_PATH':
      'Shared libraries: ldd, ldconfig, ld.so.conf and LD_LIBRARY_PATH',
    'dpkg, apt-get, apt-cache, sources.list e dpkg-reconfigure':
      'dpkg, apt-get, apt-cache, sources.list and dpkg-reconfigure',
    'rpm, rpm2cpio, yum, zypper e repositórios; noção de dnf':
      'rpm, rpm2cpio, yum, zypper and repositories; awareness of dnf',
    'Máquinas virtuais, contêineres, imagens e o que muda ao clonar um sistema':
      'Virtual machines, containers, images and what changes when you clone a system',
    'Variáveis de ambiente, quoting, histórico, type, which, man e o PATH':
      'Environment variables, quoting, history, type, which, man and the PATH',
    'cat, cut, sort, uniq, tr, wc, head, tail, sed, od, split e somas de verificação':
      'cat, cut, sort, uniq, tr, wc, head, tail, sed, od, split and checksums',
    'cp, mv, rm, find, globbing, tar, cpio, dd e compactação':
      'cp, mv, rm, find, globbing, tar, cpio, dd and compression',
    'stdin, stdout, stderr, redirecionamentos, pipes, tee e xargs':
      'stdin, stdout, stderr, redirections, pipes, tee and xargs',
    'Jobs, fg, bg, nohup, ps, top, kill, pgrep, screen e tmux':
      'Jobs, fg, bg, nohup, ps, top, kill, pgrep, screen and tmux',
    'nice, renice, prioridade padrão e o que o top mostra':
      'nice, renice, default priority and what top shows',
    'grep, egrep, sed e a diferença entre expressões regulares básicas e estendidas':
      'grep, egrep, sed and the difference between basic and extended regular expressions',
    'Modos do vi, navegação, edição, busca e a variável EDITOR':
      'vi modes, navigation, editing, searching and the EDITOR variable',
    'fdisk, gdisk, parted, mkfs, mkswap; MBR e GPT; ext4, XFS, VFAT e Btrfs':
      'fdisk, gdisk, parted, mkfs, mkswap; MBR and GPT; ext4, XFS, VFAT and Btrfs',
    'df, du, fsck, e2fsck, tune2fs e xfs_repair: espaço, inodes e reparo':
      'df, du, fsck, e2fsck, tune2fs and xfs_repair: space, inodes and repair',
    'mount, umount, /etc/fstab, UUID, blkid, lsblk e unidades mount do systemd':
      'mount, umount, /etc/fstab, UUID, blkid, lsblk and systemd mount units',
    'chmod, chown, chgrp, umask, suid, sgid e sticky bit':
      'chmod, chown, chgrp, umask, suid, sgid and the sticky bit',
    'ln, hardlinks e links simbólicos: como identificar e quando usar cada um':
      'ln, hard links and symbolic links: how to tell them apart and when to use each',
    'FHS, find, locate, updatedb, whereis, which e type':
      'FHS, find, locate, updatedb, whereis, which and type',
    'Arquivos de inicialização, profile, bashrc, alias, funções e /etc/skel':
      'Startup files, profile, bashrc, alias, functions and /etc/skel',
    'Shebang, test, if, for, while, read, seq, código de retorno, && e ||':
      'Shebang, test, if, for, while, read, seq, exit status, && and ||',
    'Arquitetura do X11, xorg.conf, DISPLAY, xhost, xauth e noção de Wayland':
      'X11 architecture, xorg.conf, DISPLAY, xhost, xauth and awareness of Wayland',
    'KDE, GNOME, Xfce e protocolos de desktop remoto: XDMCP, VNC, Spice e RDP':
      'KDE, GNOME, Xfce and remote desktop protocols: XDMCP, VNC, Spice and RDP',
    'Temas, leitor de tela, lupa, teclado virtual e opções de teclado e mouse':
      'Themes, screen reader, magnifier, on-screen keyboard and keyboard and mouse options',
    'useradd, usermod, userdel, passwd, chage, /etc/passwd, shadow, group e skel':
      'useradd, usermod, userdel, passwd, chage, /etc/passwd, shadow, group and skel',
    'cron, crontab, at, cron.allow e deny, timers do systemd e systemd-run':
      'cron, crontab, at, cron.allow and deny, systemd timers and systemd-run',
    'Locale, LANG, LC_*, fuso horário, TZ, timedatectl, iconv e codificações':
      'Locale, LANG, LC_*, time zone, TZ, timedatectl, iconv and encodings',
    'date, hwclock, timedatectl, NTP com ntpd e chrony, pool.ntp.org':
      'date, hwclock, timedatectl, NTP with ntpd and chrony, pool.ntp.org',
    'rsyslog, facilities e prioridades, journalctl, journald, logger e logrotate':
      'rsyslog, facilities and priorities, journalctl, journald, logger and logrotate',
    'Aliases, ~/.forward, newaliases, mailq e os MTAs Postfix, sendmail e Exim':
      'Aliases, ~/.forward, newaliases, mailq and the Postfix, sendmail and Exim MTAs',
    'CUPS, /etc/cups, filas de impressão e os comandos lpr, lpq e lprm':
      'CUPS, /etc/cups, print queues and the lpr, lpq and lprm commands',
    'CIDR, máscaras, IPv4 e IPv6, TCP, UDP, ICMP e portas conhecidas':
      'CIDR, masks, IPv4 and IPv6, TCP, UDP, ICMP and well-known ports',
    'hostname, /etc/hosts, nsswitch, resolv.conf, nmcli e noção de systemd-networkd':
      'hostname, /etc/hosts, nsswitch, resolv.conf, nmcli and awareness of systemd-networkd',
    'ip, ss, ping, traceroute, tracepath, netcat e os comandos legados do net-tools':
      'ip, ss, ping, traceroute, tracepath, netcat and the legacy net-tools commands',
    'host, dig, getent, /etc/hosts, resolv.conf, nsswitch e systemd-resolved':
      'host, dig, getent, /etc/hosts, resolv.conf, nsswitch and systemd-resolved',
    'Arquivos suid e sgid, passwd, chage, nmap, ulimit, sudo, who, w e last':
      'suid and sgid files, passwd, chage, nmap, ulimit, sudo, who, w and last',
    'Senhas shadow, serviços desnecessários, TCP wrappers e systemd.socket':
      'Shadow passwords, unneeded services, TCP wrappers and systemd.socket',
    'ssh, ssh-keygen, ssh-agent, túneis, chaves de host, gpg: cifrar, assinar e revogar':
      'ssh, ssh-keygen, ssh-agent, tunnels, host keys, gpg: encrypt, sign and revoke',
  });
})();
