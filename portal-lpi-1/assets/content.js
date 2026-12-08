/* Conteúdo das lições, tópicos 101 e 102 (9 lições)
   Schema de lição (detalhes no CONTRATO da missão): id, title, etapa, etapaName, time, tags, tagline, intro,
   sections[{id,title,body}], examFocus[], commonMistakes[], tools[], refs[{type,title,url,author,note}].
   Campos de etapa, tempo e peso vêm do catálogo (lessons.js) quando omitidos. Blocos de código:
   <pre><code class="language-bash|console|text|ini">...</code></pre>. */
window.LESSON_CONTENT = window.LESSON_CONTENT || {};

window.LESSON_CONTENT['lpi-101-1-hardware'] = {
  "id": "lpi-101-1-hardware",
  "title": "Identificar e editar configurações de hardware",
  "tagline": "Como o kernel enxerga o hardware: <em>firmware</em>, <code>/sys</code>, <code>/proc</code>, <code>/dev</code>, módulos, <code>lspci</code>, <code>lsusb</code>, udev e D-Bus.",
  "tags": [
    "hardware",
    "sysfs",
    "módulos"
  ],
  "intro": "O Linux não adivinha o hardware: o <strong>firmware</strong> (BIOS/UEFI) entrega uma lista de dispositivos ao kernel, o kernel carrega os <strong>módulos</strong> (drivers) certos e expõe tudo em sistemas de arquivos virtuais (<code>/proc</code>, <code>/sys</code>) e em arquivos de dispositivo (<code>/dev</code>). Esta lição ensina a ler essas fontes e a manipular módulos. Os comandos mostrados foram executados em contêineres <code>debian:12</code>; como um contêiner compartilha o kernel do host, as listas de hardware, módulos e USB que aparecem são as da máquina anfitriã. O que depende de uma máquina real (tela de configuração do firmware) é explicado de forma conceitual.",
  "sections": [
    {
      "id": "firmware",
      "title": "Periféricos integrados e tipos de armazenamento",
      "body": "<p><strong>Habilitar e desabilitar periféricos integrados</strong> é feito na tela de configuração do firmware (BIOS/UEFI), acessada ao ligar o computador (teclas comuns: Del, F2, F10, Esc). É conceitual: não há como fazer isso de dentro de um contêiner. Ali ficam, por exemplo, as portas seriais e paralelas, o áudio e a placa de rede de placa-mãe, os controladores USB e o modo do controlador SATA (AHCI, RAID ou IDE/compatível). Um dispositivo desabilitado no firmware nem chega a aparecer para o Linux.</p>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>Trocar o modo do controlador SATA (por exemplo de IDE para AHCI) com o sistema já instalado pode impedir o boot, porque o initramfs pode não ter o driver do novo modo. Anote o modo antes de mexer.</div>\n<p>A prova também pede que você <strong>diferencie os tipos de dispositivo de armazenamento</strong> e saiba o nome que o kernel dá a cada um:</p>\n<table><thead><tr><th>Tipo</th><th>Como funciona</th><th>Nome típico em <code>/dev</code></th></tr></thead><tbody>\n<tr><td>HDD (disco rígido)</td><td>Pratos magnéticos giratórios; interface SATA ou SAS</td><td><code>/dev/sda</code>, <code>/dev/sdb</code></td></tr>\n<tr><td>SSD SATA</td><td>Memória flash; mesma interface do HDD</td><td><code>/dev/sda</code> (também <code>sd*</code>)</td></tr>\n<tr><td>SSD NVMe</td><td>Memória flash direto no barramento PCIe</td><td><code>/dev/nvme0n1</code>, partições <code>/dev/nvme0n1p1</code></td></tr>\n<tr><td>Pendrive e disco USB</td><td>Armazenamento em massa USB, visto como disco SCSI</td><td><code>/dev/sdb</code> etc.</td></tr>\n<tr><td>Unidade óptica (CD/DVD)</td><td>Leitor óptico</td><td><code>/dev/sr0</code></td></tr>\n<tr><td>Disco virtual (VM com virtio)</td><td>Disco emulado pelo hipervisor</td><td><code>/dev/vda</code></td></tr>\n<tr><td>Cartão SD/eMMC</td><td>Memória flash em placas e câmeras</td><td><code>/dev/mmcblk0</code>, partições <code>/dev/mmcblk0p1</code></td></tr>\n</tbody></table>\n<p>O prefixo <code>sd</code> vem de SCSI disk, e hoje é usado por SATA, SAS e USB. Letras seguem a ordem de detecção (<code>sda</code>, <code>sdb</code>...), e números são partições (<code>sda1</code>). Note que em NVMe e em cartões SD o número da partição leva um <code>p</code> antes (<code>nvme0n1p1</code>).</p>"
    },
    {
      "id": "virtuais",
      "title": "/proc, /sys e /dev",
      "body": "<p>O kernel publica informação por três árvores que não ocupam disco:</p>\n<table><thead><tr><th>Caminho</th><th>O que é</th></tr></thead><tbody>\n<tr><td><code>/proc/</code></td><td>Sistema de arquivos virtual com informações de processos e do kernel: <code>/proc/cpuinfo</code>, <code>/proc/meminfo</code>, <code>/proc/interrupts</code>, <code>/proc/ioports</code>, <code>/proc/dma</code>, <code>/proc/devices</code>, <code>/proc/partitions</code>, <code>/proc/cmdline</code>, <code>/proc/version</code></td></tr>\n<tr><td><code>/sys/</code></td><td>O <strong>sysfs</strong>: o modelo do kernel para barramentos, dispositivos e drivers, organizado em <code>/sys/class</code>, <code>/sys/block</code>, <code>/sys/bus</code>, <code>/sys/devices</code> e <code>/sys/module</code></td></tr>\n<tr><td><code>/dev/</code></td><td>Arquivos de dispositivo (blocos e caracteres), criados dinamicamente pelo udev e pelo kernel</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ ls /sys\nblock  bus  class  dev  devices  firmware  fs  hypervisor  kernel  module  power\n$ ls /sys/class/net\neth0  lo\n$ head -3 /proc/meminfo\nMemTotal:        7441860 kB\nMemFree:          230712 kB\nMemAvailable:    3879052 kB\n$ cat /proc/dma\n 4: cascade\n$ cat /proc/devices | sed -n '/Block/,$p' | head -5\nBlock devices:\n  7 loop\n  8 sd\n  9 md\n 11 sr\n$ ls -l /dev/null /dev/zero /dev/tty\ncrw-rw-rw- 1 root root 1, 3 Dec  8 04:02 /dev/null\ncrw-rw-rw- 1 root root 5, 0 Dec  8 04:02 /dev/tty\ncrw-rw-rw- 1 root root 1, 5 Dec  8 04:02 /dev/zero</code></pre>\n<p>Em <code>ls -l</code>, a primeira letra <code>c</code> indica dispositivo de caractere e <code>b</code> de bloco; os dois números antes da data são o <strong>major</strong> (qual driver) e o <strong>minor</strong> (qual instância).</p>\n<p><strong>Recursos de hardware</strong> são as linhas que um dispositivo usa para falar com o sistema: a <strong>IRQ</strong> (pedido de interrupção, em <code>/proc/interrupts</code>), as <strong>portas de E/S</strong> (<code>/proc/ioports</code>) e os canais de <strong>DMA</strong> (<code>/proc/dma</code>, acesso direto à memória). Em um contêiner <code>/proc/interrupts</code> aparece vazio e <code>/proc/ioports</code> mostra endereços zerados; em uma máquina real eles trazem os valores verdadeiros (exemplo de formato: <code>  1:  9  IO-APIC  1-edge  i8042</code>).</p>\n<div class=\"callout tip\"><strong>DICA</strong>Para o exame, memorize o mapa: <code>/proc</code> para processos e estado do kernel, <code>/sys</code> para a árvore de dispositivos e drivers, <code>/dev</code> para os nós de dispositivo.</div>"
    },
    {
      "id": "listar",
      "title": "Listar hardware: lspci e lsusb",
      "body": "<p>O pacote <code>pciutils</code> traz o <code>lspci</code> (barramento PCI, que inclui placas de vídeo, rede, controladores SATA/NVMe) e o <code>usbutils</code> traz o <code>lsusb</code> (barramento USB).</p>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>lspci</code></td><td>Lista os dispositivos PCI</td></tr>\n<tr><td><code>lspci -v</code></td><td>Mais detalhes (<code>-vv</code> e <code>-vvv</code> ainda mais)</td></tr>\n<tr><td><code>lspci -k</code></td><td>Mostra o driver do kernel em uso e os módulos possíveis</td></tr>\n<tr><td><code>lspci -nn</code></td><td>Mostra também os IDs numéricos <code>[fabricante:dispositivo]</code></td></tr>\n<tr><td><code>lspci -t</code></td><td>Árvore de barramentos</td></tr>\n<tr><td><code>lspci -s 00:02.0</code></td><td>Só o dispositivo naquele endereço</td></tr>\n<tr><td><code>lsusb</code></td><td>Lista os dispositivos USB</td></tr>\n<tr><td><code>lsusb -t</code></td><td>Árvore USB, com o driver de cada interface</td></tr>\n<tr><td><code>lsusb -v</code></td><td>Descritores completos (pode exigir root)</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ lspci | head -3\n00:00.0 Host bridge: Intel Corporation Celeron N3350/Pentium N4200/Atom E3900 Series Host Bridge (rev 0b)\n00:02.0 VGA compatible controller: Intel Corporation Apollo Lake [HD Graphics 505] (rev 0b)\n00:0e.0 Audio device: Intel Corporation Celeron N3350/Pentium N4200/Atom E3900 Series Audio Cluster (rev 0b)\n$ lspci -nn | sed -n 2p\n00:02.0 VGA compatible controller [0300]: Intel Corporation Apollo Lake [HD Graphics 505] [8086:5a84] (rev 0b)\n$ lspci -k -s 00:02.0\n00:02.0 VGA compatible controller: Intel Corporation Apollo Lake [HD Graphics 505] (rev 0b)\n\tDeviceName: Onboard - Video\n\tSubsystem: Intel Corporation Apollo Lake [HD Graphics 505]\n\tKernel driver in use: i915\n$ lspci -t | head -3\n-[0000:00]-+-00.0\n           +-02.0\n           +-0e.0\n$ lsusb | head -2\nBus 002 Device 001: ID 1d6b:0003 Linux Foundation 3.0 root hub\nBus 001 Device 005: ID 31b2:8001 KTMicro KT_USB_AUDIO\n$ lsusb -t | head -3\n/:  Bus 02.Port 1: Dev 1, Class=root_hub, Driver=xhci_hcd/7p, 5000M\n/:  Bus 01.Port 1: Dev 1, Class=root_hub, Driver=xhci_hcd/8p, 480M\n    |__ Port 1: Dev 2, If 3, Class=Application Specific Interface, Driver=, 480M</code></pre>\n<p>O endereço <code>00:02.0</code> é <code>barramento:dispositivo.função</code>. Já o <code>ID 8086:5a84</code> é fabricante e modelo; <code>8086</code> é a Intel. No <code>lsusb</code>, <code>Bus 001 Device 005</code> mostra onde o aparelho está plugado. Para <strong>manipular dispositivos USB</strong> além de listar, usa-se a mesma árvore de arquivos: cada dispositivo tem uma pasta em <code>/sys/bus/usb/devices/</code> e o kernel aplica o driver de acordo com a classe.</p>\n<div class=\"callout\"><strong>NOTA</strong>O <code>lspci -k</code> rodado em um contêiner imprime também <code>lspci: Unable to load libkmod resources</code>, porque o contêiner não tem <code>/lib/modules</code>. Em uma máquina real essa linha não aparece e o <code>lspci -k</code> também lista <code>Kernel modules:</code>.</div>"
    },
    {
      "id": "modulos",
      "title": "Módulos do kernel: lsmod, modprobe e afins",
      "body": "<p>Drivers carregáveis são <strong>módulos</strong> (arquivos <code>.ko</code> em <code>/lib/modules/&lt;versão do kernel&gt;/</code>). O pacote <code>kmod</code> traz as ferramentas:</p>\n<table><thead><tr><th>Comando</th><th>Para quê</th></tr></thead><tbody>\n<tr><td><code>lsmod</code></td><td>Lista os módulos carregados (lê <code>/proc/modules</code>)</td></tr>\n<tr><td><code>modprobe nome</code></td><td>Carrega o módulo <strong>e as dependências</strong>, resolvidas por <code>modules.dep</code></td></tr>\n<tr><td><code>modprobe -r nome</code></td><td>Descarrega o módulo (e as dependências que ficarem sem uso)</td></tr>\n<tr><td><code>modprobe -n -v nome</code></td><td>Simulação (<code>-n</code>, dry run) com detalhes (<code>-v</code>)</td></tr>\n<tr><td><code>modprobe -c</code></td><td>Mostra a configuração completa que o modprobe leu</td></tr>\n<tr><td><code>modinfo nome</code></td><td>Descreve o módulo: arquivo, descrição, dependências, parâmetros</td></tr>\n<tr><td><code>insmod caminho.ko</code></td><td>Carrega um arquivo específico, <strong>sem</strong> resolver dependências</td></tr>\n<tr><td><code>rmmod nome</code></td><td>Remove um módulo, sem tratar dependências</td></tr>\n<tr><td><code>depmod</code></td><td>Reconstrói o mapa de dependências (<code>modules.dep</code>)</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ lsmod | head -4\nModule                  Size  Used by\nveth                   45056  0\nnf_conntrack_netlink    61440  0\nxt_nat                 12288  39\n$ modprobe -n -v dummy\nmodprobe: FATAL: Module dummy not found in directory /lib/modules/7.0.0-44-generic</code></pre>\n<p>A segunda linha mostra o que acontece quando o diretório de módulos do kernel não existe, como nesse contêiner. Em uma máquina real, a saída típica (exemplo) de uma carga é <code>insmod /lib/modules/.../dummy.ko</code>. As colunas do <code>lsmod</code> são nome, tamanho em bytes e <strong>Used by</strong> (contagem de uso e módulos que dependem dele).</p>\n<p>A configuração fica em <code>/etc/modprobe.d/*.conf</code> (e <code>/usr/lib/modprobe.d/</code> para os arquivos da distribuição). As diretivas mais cobradas:</p>\n<pre><code class=\"language-ini\">blacklist pcspkr\noptions snd_hda_intel power_save=0\nalias meu-alias nome_real\ninstall modulo /bin/true</code></pre>\n<p><code>blacklist</code> impede o carregamento automático por apelido, <code>options</code> passa parâmetros ao módulo, <code>alias</code> cria um apelido e <code>install</code> substitui o comando de carga. Módulos que devem subir no boot vão em <code>/etc/modules</code> (Debian) ou em <code>/etc/modules-load.d/*.conf</code>.</p>"
    },
    {
      "id": "udev",
      "title": "udev, sysfs e D-Bus",
      "body": "<p>O <strong>sysfs</strong> é a fonte. Quando um dispositivo aparece (ou some), o kernel envia um evento (uevent) e o <strong>udev</strong> (o gerente de dispositivos no espaço de usuário, <code>systemd-udevd</code>) reage: cria o nó em <code>/dev</code>, aplica permissões e dono, cria links estáveis (como <code>/dev/disk/by-uuid/</code>) e pode chamar programas. As regras ficam em <code>/etc/udev/rules.d/</code> (local, tem precedência) e <code>/usr/lib/udev/rules.d/</code> (distribuição).</p>\n<pre><code class=\"language-console\">$ udevadm info --query=property --name=/dev/null | head -5\nDEVPATH=/devices/virtual/mem/null\nDEVNAME=/dev/null\nDEVMODE=0666\nMAJOR=1\nMINOR=3</code></pre>\n<table><thead><tr><th>Subcomando</th><th>Uso</th></tr></thead><tbody>\n<tr><td><code>udevadm info</code></td><td>Consulta o banco de dados do udev e o sysfs</td></tr>\n<tr><td><code>udevadm monitor</code></td><td>Mostra os eventos do kernel e do udev em tempo real (plugue um pendrive e observe)</td></tr>\n<tr><td><code>udevadm trigger</code></td><td>Reaplica as regras a dispositivos existentes</td></tr>\n<tr><td><code>udevadm settle</code></td><td>Espera a fila de eventos esvaziar</td></tr>\n<tr><td><code>udevadm control --reload</code></td><td>Recarrega as regras</td></tr>\n</tbody></table>\n<p>O <strong>D-Bus</strong> é um barramento de mensagens entre processos. Há um barramento do sistema (<em>system bus</em>, usado por serviços como systemd, udisks e NetworkManager) e um por sessão de usuário. Programas desktop usam o D-Bus para saber, por exemplo, que um pendrive foi inserido (o udev detecta, e o D-Bus avisa quem se registrou). A prova só pede entendimento conceitual: udev cria o dispositivo, o D-Bus comunica o evento aos programas. O D-Bus tem um identificador único da máquina, tratado na lição 102.6.</p>"
    }
  ],
  "examFocus": [
    "Saber que <code>/proc</code> expõe processos e estado do kernel, <code>/sys</code> (sysfs) o modelo de dispositivos, e <code>/dev</code> os nós de dispositivo.",
    "Usar <code>lspci</code> (PCI) e <code>lsusb</code> (USB), e saber que <code>-k</code> mostra o driver em uso e <code>-v</code> dá detalhes.",
    "Distinguir <code>modprobe</code> (resolve dependências) de <code>insmod</code> (não resolve) e <code>rmmod</code> de <code>modprobe -r</code>.",
    "Saber listar módulos carregados (<code>lsmod</code>) e onde ficam configurações (<code>/etc/modprobe.d/</code>).",
    "Conhecer o papel do udev (cria e gerencia nós em <code>/dev</code>) e do D-Bus (barramento de mensagens).",
    "Reconhecer nomes de disco: <code>sdX</code> para SATA, SAS e USB, <code>nvme0n1</code> para NVMe, <code>sr0</code> para óptico."
  ],
  "commonMistakes": [
    "Achar que <code>/proc</code> e <code>/sys</code> ocupam espaço em disco: são virtuais, mantidos pelo kernel.",
    "Usar <code>insmod</code> esperando que ele carregue as dependências do módulo.",
    "Esquecer que <code>blacklist</code> só impede o carregamento automático; <code>modprobe nome</code> manual ainda funciona.",
    "Procurar partições NVMe como <code>nvme0n11</code> em vez de <code>nvme0n1p1</code>.",
    "Confundir <code>lspci</code> (PCI) com <code>lsusb</code> (USB) ao procurar uma placa de rede ou um pendrive."
  ],
  "tools": [
    "/sys/",
    "/proc/",
    "/dev/",
    "modprobe",
    "lsmod",
    "lspci",
    "lsusb",
    "modinfo",
    "insmod",
    "rmmod",
    "udevadm"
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
      "title": "lspci(8)",
      "url": "https://manpages.debian.org/bookworm/pciutils/lspci.8.en.html",
      "note": "Opções -k, -nn, -t, -s."
    },
    {
      "type": "man",
      "title": "modprobe(8)",
      "url": "https://manpages.debian.org/bookworm/kmod/modprobe.8.en.html",
      "note": "Opções e diretivas de configuração."
    },
    {
      "type": "man",
      "title": "udev(7)",
      "url": "https://manpages.debian.org/bookworm/udev/udev.7.en.html",
      "note": "Regras e eventos."
    },
    {
      "type": "doc",
      "title": "The Linux Kernel documentation: sysfs",
      "url": "https://www.kernel.org/doc/html/latest/filesystems/sysfs.html",
      "note": "Modelo de dispositivos do kernel."
    }
  ]
};

window.LESSON_CONTENT['lpi-101-2-boot'] = {
  "id": "lpi-101-2-boot",
  "title": "Início (boot) do sistema",
  "tagline": "Do botão de ligar ao login: firmware, bootloader, kernel, <code>initramfs</code>, <code>init</code>, e como ler o que aconteceu no <code>dmesg</code> e no <code>journalctl</code>.",
  "tags": [
    "boot",
    "systemd",
    "logs"
  ],
  "intro": "Saber a ordem do boot é um dos temas mais cobrados do exame 101, porque ela explica onde olhar quando o sistema não sobe. O boot real (firmware, bootloader, kernel em execução) não roda em contêiner, então a sequência é <strong>conceitual</strong> e as saídas de log marcadas como exemplo são típicas. As partes que dá para provar sem uma máquina real (arquivos de unidades do systemd, opções dos comandos de log) foram conferidas em <code>debian:12</code>.",
  "sections": [
    {
      "id": "sequencia",
      "title": "A sequência do boot",
      "body": "<p>Resumo da ordem, do hardware ao login:</p>\n<ol><li><strong>Firmware</strong> (BIOS ou UEFI): roda o POST (teste de hardware), escolhe o dispositivo de boot e transfere o controle.</li><li><strong>Bootloader</strong> (por exemplo GRUB 2): carrega o kernel e o <code>initramfs</code> na memória e passa os parâmetros ao kernel.</li><li><strong>Kernel</strong>: descomprime, inicializa memória, CPUs e drivers embutidos, monta o <code>initramfs</code> como raiz temporária.</li><li><strong>initramfs</strong>: um pequeno sistema de arquivos em memória com os módulos e scripts necessários para achar e montar o sistema de arquivos raiz real (disco, RAID, LVM, criptografia). Ao terminar, o sistema troca a raiz (<em>switch root</em>).</li><li><strong>init</strong> (PID 1): o primeiro processo do espaço de usuário, que sobe os serviços (<strong>SysVinit</strong> ou <strong>systemd</strong>) até o <em>runlevel</em> ou <em>target</em> padrão e o login.</li></ol>\n<table><thead><tr><th>Etapa</th><th>BIOS (legado)</th><th>UEFI</th></tr></thead><tbody>\n<tr><td>O firmware lê</td><td>Os primeiros 512 bytes do disco: o <strong>MBR</strong></td><td>Uma partição <strong>ESP</strong> (EFI System Partition), em FAT, com arquivos <code>.efi</code></td></tr>\n<tr><td>Esquema de partição</td><td>MBR (também lê GPT em modo de compatibilidade)</td><td>GPT</td></tr>\n<tr><td>Onde está o bootloader</td><td>Código de boot no MBR e, depois, o resto no disco</td><td>Arquivo <code>.efi</code> na ESP (ex.: <code>\\EFI\\debian\\grubx64.efi</code>)</td></tr>\n<tr><td>Segurança</td><td>Nenhuma</td><td>Pode usar <strong>Secure Boot</strong> (só carrega binários assinados)</td></tr>\n</tbody></table>\n<pre><code class=\"language-text\">Exemplo (não executado, o boot não roda em contêiner): ordem em que as camadas aparecem\nfirmware (POST) -&gt; bootloader -&gt; kernel + initramfs -&gt; init (PID 1) -&gt; serviços -&gt; login</code></pre>\n<div class=\"callout tip\"><strong>DICA</strong>O <strong>BIOS</strong> usa o <em>setor de boot</em> do disco; o <strong>UEFI</strong> usa arquivos <code>.efi</code> na ESP. Os dois são firmware. Os termos <em>bootloader</em>, <em>kernel</em>, <em>initramfs</em> e <em>init</em> fecham a cadeia na ordem em que aparecem.</div>"
    },
    {
      "id": "bootloader",
      "title": "Comandos do bootloader e opções do kernel",
      "body": "<p>No menu do GRUB 2 você pode agir antes de o kernel subir:</p>\n<table><thead><tr><th>Tecla</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>e</code></td><td>Edita as linhas da entrada selecionada, só para este boot</td></tr>\n<tr><td><code>c</code></td><td>Abre a linha de comando do GRUB</td></tr>\n<tr><td><code>Ctrl+x</code> ou <code>F10</code></td><td>Inicia o boot com a edição feita</td></tr>\n<tr><td><code>Esc</code></td><td>Volta ao menu</td></tr>\n</tbody></table>\n<p>Dentro da edição, a linha que começa com <code>linux</code> (ou <code>linuxefi</code>) leva os <strong>parâmetros do kernel</strong>; a linha <code>initrd</code> indica o <code>initramfs</code>. Na linha de comando do GRUB os comandos são <code>ls</code>, <code>set root=...</code>, <code>linux</code>, <code>initrd</code> e <code>boot</code>.</p>\n<pre><code class=\"language-text\">Exemplo (não executado): linha de parâmetros editada no GRUB\nlinux /boot/vmlinuz-6.1.0-18-amd64 root=UUID=1c2d... ro quiet single</code></pre>\n<table><thead><tr><th>Parâmetro</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>root=</code></td><td>Dispositivo do sistema de arquivos raiz (ex.: <code>root=/dev/sda2</code> ou <code>root=UUID=...</code>)</td></tr>\n<tr><td><code>ro</code> / <code>rw</code></td><td>Monta a raiz somente leitura ou leitura e escrita</td></tr>\n<tr><td><code>quiet</code></td><td>Reduz as mensagens no boot</td></tr>\n<tr><td><code>single</code>, <code>1</code> ou <code>S</code></td><td>Sobe em modo monousuário (SysVinit)</td></tr>\n<tr><td><code>init=/bin/bash</code></td><td>Executa esse programa como PID 1, em vez do init normal</td></tr>\n<tr><td><code>systemd.unit=rescue.target</code></td><td>Sobe no target indicado (<code>rescue.target</code>, <code>emergency.target</code>, <code>multi-user.target</code>)</td></tr>\n<tr><td><code>nomodeset</code></td><td>Não carrega o driver de vídeo (útil quando a tela falha)</td></tr>\n<tr><td><code>3</code></td><td>Em SysVinit, escolhe o runlevel 3 neste boot</td></tr>\n</tbody></table>\n<p>Tudo o que for editado ali vale só para aquele boot. Para tornar permanente, usa-se a configuração do GRUB (lição 102.2).</p>"
    },
    {
      "id": "init",
      "title": "initramfs e init: SysVinit, systemd e Upstart",
      "body": "<p>O <strong>init</strong> é o PID 1. Há três famílias, e a prova cobra a diferença:</p>\n<table><thead><tr><th>Sistema</th><th>Como configura</th><th>Observação</th></tr></thead><tbody>\n<tr><td><strong>SysVinit</strong></td><td><code>/etc/inittab</code> e scripts em <code>/etc/init.d/</code>, ligados por <em>runlevel</em> em <code>/etc/rc?.d/</code></td><td>Sequencial, baseado em scripts shell. Ainda aparece no exame</td></tr>\n<tr><td><strong>systemd</strong></td><td>Arquivos de <em>unidade</em> (<code>.service</code>, <code>.target</code>, <code>.mount</code>)</td><td>Padrão no Debian, Ubuntu, RHEL e SUSE. Inicia em paralelo</td></tr>\n<tr><td><strong>Upstart</strong></td><td>Arquivos em <code>/etc/init/</code>, orientado a eventos</td><td>Só <em>awareness</em>: foi usado no Ubuntu antigo e no RHEL 6, hoje substituído pelo systemd</td></tr>\n</tbody></table>\n<p>Com <code>systemd</code>, o kernel executa <code>/sbin/init</code>, que normalmente é um link para o binário do systemd (conferido em <code>debian:12</code>):</p>\n<pre><code class=\"language-console\">$ ls -l /sbin/init\nlrwxrwxrwx 1 root root 20 Apr 27  2026 /sbin/init -&gt; /lib/systemd/systemd\n$ systemctl --version | head -1\nsystemd 252 (252.39-1~deb12u2)</code></pre>\n<p>No <code>initramfs</code> o programa que organiza a subida também é o init; o systemd inclui unidades próprias do <em>initrd</em>, como <code>initrd-switch-root.service</code> e <code>initrd.target</code>, que existem no pacote:</p>\n<pre><code class=\"language-console\">$ ls /lib/systemd/system | grep -E '^initrd' | head -4\ninitrd-cleanup.service\ninitrd-fs.target\ninitrd-parse-etc.service\ninitrd-root-device.target</code></pre>\n<p>O <code>initramfs</code> é gerado por <code>update-initramfs</code> (Debian) ou <code>dracut</code> (RHEL, SUSE); o arquivo fica em <code>/boot/</code>, por exemplo <code>initrd.img-6.1.0-18-amd64</code> (exemplo).</p>"
    },
    {
      "id": "logs",
      "title": "Verificar eventos do boot: dmesg e journalctl",
      "body": "<p>O kernel guarda suas mensagens em um buffer circular na memória (<em>kernel ring buffer</em>). O <code>dmesg</code> lê esse buffer; o <code>journalctl</code> lê o diário do systemd (<em>journal</em>), que inclui as mensagens do kernel, dos serviços e de tudo mais.</p>\n<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>dmesg</code></td><td>Mensagens do kernel do boot atual</td></tr>\n<tr><td><code>dmesg -T</code></td><td>Carimbo de data legível (aproximado)</td></tr>\n<tr><td><code>dmesg -H</code></td><td>Saída humana (paginada, cores e tempos relativos)</td></tr>\n<tr><td><code>dmesg -l err,warn</code></td><td>Só níveis de erro e aviso</td></tr>\n<tr><td><code>dmesg -w</code></td><td>Acompanha novas mensagens (follow)</td></tr>\n<tr><td><code>dmesg -C</code></td><td>Limpa o buffer</td></tr>\n<tr><td><code>journalctl -b</code></td><td>Mensagens do boot atual</td></tr>\n<tr><td><code>journalctl -b -1</code></td><td>Mensagens do boot anterior</td></tr>\n<tr><td><code>journalctl --list-boots</code></td><td>Lista os boots registrados</td></tr>\n<tr><td><code>journalctl -k</code></td><td>Só mensagens do kernel (equivale ao dmesg)</td></tr>\n<tr><td><code>journalctl -u ssh</code></td><td>Só a unidade indicada</td></tr>\n<tr><td><code>journalctl -p err</code></td><td>Prioridade <code>err</code> ou mais grave</td></tr>\n<tr><td><code>journalctl -f</code></td><td>Acompanha em tempo real</td></tr>\n<tr><td><code>journalctl -S \"2026-12-08 08:00\"</code></td><td>A partir de uma data (<code>--since</code>)</td></tr>\n</tbody></table>\n<p>Em contêiner não há diário, e o <code>journalctl</code> avisa:</p>\n<pre><code class=\"language-console\">$ journalctl -b\nNo journal files were found.\n-- No entries --</code></pre>\n<p>Uma saída típica de <code>dmesg</code> em máquina real (exemplo, não executado):</p>\n<pre><code class=\"language-text\">[    0.000000] Linux version 6.1.0-18-amd64 ...\n[    0.000000] Command line: BOOT_IMAGE=/boot/vmlinuz-6.1.0-18-amd64 root=UUID=... ro quiet\n[    1.352890] sd 0:0:0:0: [sda] Attached SCSI disk</code></pre>\n<div class=\"callout\"><strong>NOTA</strong>Em sistemas sem systemd, o histórico do boot fica em arquivos de texto: <code>/var/log/dmesg</code>, <code>/var/log/messages</code> (RHEL, SUSE) ou <code>/var/log/syslog</code> e <code>/var/log/boot.log</code>. Se o journal não for persistente (<code>/var/log/journal/</code> inexistente), o <code>journalctl</code> só guarda o boot atual.</div>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>O <code>dmesg</code> só mostra o que ainda está no buffer. Em um sistema que está ligado há muito tempo, mensagens antigas do boot podem ter sido sobrescritas; o journal persistente é o lugar para elas.</div>"
    }
  ],
  "examFocus": [
    "Ordenar a cadeia: firmware (BIOS/UEFI), bootloader, kernel, initramfs, init (PID 1), serviços.",
    "Saber o que o <code>initramfs</code> faz: carrega o necessário para montar a raiz real.",
    "Diferenciar BIOS (MBR) de UEFI (arquivos <code>.efi</code> na ESP).",
    "Editar parâmetros do kernel no GRUB (<code>e</code>) e conhecer <code>single</code>, <code>init=</code>, <code>systemd.unit=</code> e <code>root=</code>.",
    "Saber que <code>dmesg</code> lê o buffer do kernel e <code>journalctl -b</code> o diário do systemd, incluindo <code>-b -1</code> para o boot anterior.",
    "Reconhecer SysVinit (<code>/etc/inittab</code>, scripts), systemd (unidades) e Upstart (<code>/etc/init/</code>)."
  ],
  "commonMistakes": [
    "Dizer que o kernel é o primeiro processo do espaço de usuário: o primeiro processo é o <code>init</code> (PID 1).",
    "Achar que a edição do GRUB com <code>e</code> é permanente: vale só para aquele boot.",
    "Esperar que o <code>journalctl -b -1</code> funcione sem journal persistente.",
    "Confundir o <code>initramfs</code> (na memória, no início) com o sistema de arquivos raiz real.",
    "Colocar a ESP em ext4: ela é FAT."
  ],
  "tools": [
    "dmesg",
    "journalctl",
    "BIOS",
    "UEFI",
    "bootloader",
    "kernel",
    "initramfs",
    "init",
    "SysVinit",
    "systemd"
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
      "title": "dmesg(1)",
      "url": "https://manpages.debian.org/bookworm/util-linux/dmesg.1.en.html",
      "note": "Opções -T, -l, -w, -H."
    },
    {
      "type": "man",
      "title": "journalctl(1)",
      "url": "https://manpages.debian.org/bookworm/systemd/journalctl.1.en.html",
      "note": "Opções -b, -k, -u, -p."
    },
    {
      "type": "man",
      "title": "bootup(7)",
      "url": "https://manpages.debian.org/bookworm/systemd/bootup.7.en.html",
      "note": "Sequência de boot do systemd."
    },
    {
      "type": "doc",
      "title": "GNU GRUB Manual",
      "url": "https://www.gnu.org/software/grub/manual/grub/grub.html",
      "note": "Menu e linha de comando do GRUB."
    }
  ]
};

window.LESSON_CONTENT['lpi-101-3-runlevels'] = {
  "id": "lpi-101-3-runlevels",
  "title": "Alternar runlevels/boot targets, desligar e reiniciar o sistema",
  "tagline": "Runlevels no SysVinit, targets no systemd, <code>systemctl</code>, <code>shutdown</code>, <code>telinit</code> e o aviso aos usuários com <code>wall</code>.",
  "tags": [
    "systemd",
    "sysvinit",
    "shutdown"
  ],
  "intro": "Todo sistema Linux sobe até um <strong>estado de funcionamento</strong> definido: <em>runlevel</em> no SysVinit, <em>target</em> no systemd. Esta lição ensina a consultar e trocar esse estado, entrar em modo de resgate e desligar a máquina avisando os usuários. A troca de estado em uma máquina viva não roda em contêiner (sem systemd como PID 1); por isso as saídas de <code>systemctl is-active</code> e afins são marcadas como exemplo. O que não depende do PID 1 (arquivos de unidade, <code>set-default</code>, <code>/etc/inittab</code>, opções dos comandos) foi conferido em <code>debian:12</code>, inclusive com o pacote <code>sysvinit-core</code>.",
  "sections": [
    {
      "id": "runlevels",
      "title": "Runlevels e targets",
      "body": "<p>Um <strong>runlevel</strong> (SysVinit) é um número de 0 a 6 que define quais serviços estão ativos; o systemd o substitui por <strong>targets</strong> (alvos), que agrupam unidades e têm nomes. Para manter compatibilidade, o systemd cria <em>aliases</em> <code>runlevelN.target</code>, que conferi na imagem:</p>\n<pre><code class=\"language-console\">$ ls -l /lib/systemd/system/ | grep -E 'runlevel[0-9].target -&gt;'\nlrwxrwxrwx 1 root root   15 Apr 27  2026 runlevel0.target -&gt; poweroff.target\nlrwxrwxrwx 1 root root   13 Apr 27  2026 runlevel1.target -&gt; rescue.target\nlrwxrwxrwx 1 root root   17 Apr 27  2026 runlevel2.target -&gt; multi-user.target\nlrwxrwxrwx 1 root root   17 Apr 27  2026 runlevel3.target -&gt; multi-user.target\nlrwxrwxrwx 1 root root   17 Apr 27  2026 runlevel4.target -&gt; multi-user.target\nlrwxrwxrwx 1 root root   16 Apr 27  2026 runlevel5.target -&gt; graphical.target\nlrwxrwxrwx 1 root root   13 Apr 27  2026 runlevel6.target -&gt; reboot.target</code></pre>\n<table><thead><tr><th>Runlevel</th><th>Significado clássico (SysVinit)</th><th>Target equivalente</th></tr></thead><tbody>\n<tr><td>0</td><td>Desligar</td><td><code>poweroff.target</code></td></tr>\n<tr><td>1, S</td><td>Monousuário, manutenção</td><td><code>rescue.target</code></td></tr>\n<tr><td>2</td><td>Multiusuário sem rede (Debian: igual ao 3)</td><td><code>multi-user.target</code></td></tr>\n<tr><td>3</td><td>Multiusuário completo, texto</td><td><code>multi-user.target</code></td></tr>\n<tr><td>4</td><td>Sem uso definido, reservado ao administrador</td><td><code>multi-user.target</code></td></tr>\n<tr><td>5</td><td>Multiusuário com interface gráfica</td><td><code>graphical.target</code></td></tr>\n<tr><td>6</td><td>Reiniciar</td><td><code>reboot.target</code></td></tr>\n</tbody></table>\n<p>Há ainda o <code>emergency.target</code> (o mínimo possível: só a raiz montada somente leitura e um shell), mais enxuto do que o <code>rescue.target</code>, que monta os sistemas de arquivos locais e sobe serviços básicos.</p>"
    },
    {
      "id": "sysv",
      "title": "SysVinit: /etc/inittab, init e telinit",
      "body": "<p>No SysVinit o runlevel padrão é definido em <code>/etc/inittab</code>, na linha <code>initdefault</code>. As linhas têm o formato <code>id:runlevels:ação:processo</code>. Este é o arquivo do pacote <code>sysvinit-core</code> do Debian:</p>\n<pre><code class=\"language-console\">$ grep -vE '^(#|$)' /etc/inittab | head -12\nid:2:initdefault:\nsi::sysinit:/etc/init.d/rcS\n~~:S:wait:/sbin/sulogin --force\nl0:0:wait:/etc/init.d/rc 0\nl1:1:wait:/etc/init.d/rc 1\nl2:2:wait:/etc/init.d/rc 2\nl3:3:wait:/etc/init.d/rc 3\nl4:4:wait:/etc/init.d/rc 4\nl5:5:wait:/etc/init.d/rc 5\nl6:6:wait:/etc/init.d/rc 6\nz6:6:respawn:/sbin/sulogin --force\nca:12345:ctrlaltdel:/sbin/shutdown -t1 -a -r now</code></pre>\n<p>Cada <code>/etc/rcN.d/</code> contém links para os scripts de <code>/etc/init.d/</code>: nomes começando com <code>S</code> iniciam o serviço (<em>start</em>) e <code>K</code> o encerram (<em>kill</em>), seguidos de um número que ordena a execução (<code>S01rmnologin</code>). Os scripts aceitam <code>start</code>, <code>stop</code>, <code>restart</code> e <code>status</code>.</p>\n<pre><code class=\"language-console\">$ ls /etc/init.d | head -5\nREADME\nbootlogs\nbootmisc.sh\nbrightness\ncheckfs.sh\n$ ls -d /etc/rc?.d\n/etc/rc0.d  /etc/rc1.d  /etc/rc2.d  /etc/rc3.d  /etc/rc4.d  /etc/rc5.d  /etc/rc6.d\n$ telinit --help\ntelinit: invalid option -- '-'\nUsage: telinit {-e VAR[=VAL] | [-t SECONDS] {0|1|2|3|4|5|6|S|s|Q|q|A|a|B|b|C|c|U|u}}</code></pre>\n<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>runlevel</code></td><td>Mostra o runlevel anterior e o atual (ex.: <code>N 3</code>)</td></tr>\n<tr><td><code>telinit 3</code> ou <code>init 3</code></td><td>Troca para o runlevel 3</td></tr>\n<tr><td><code>telinit 1</code></td><td>Vai ao modo monousuário (o <code>S</code> também)</td></tr>\n<tr><td><code>telinit q</code></td><td>Faz o <code>init</code> reler o <code>/etc/inittab</code></td></tr>\n<tr><td><code>init 0</code> / <code>init 6</code></td><td>Desliga / reinicia</td></tr>\n</tbody></table>\n<p>Em um sistema SysVinit, o runlevel padrão muda editando o número em <code>id:N:initdefault:</code>.</p>\n<div class=\"callout warn\"><strong>ARMADILHA</strong><code>init 0</code> e <code>init 6</code> desligam e reiniciam <strong>na hora</strong>, sem aviso. Para sessões com outros usuários use <code>shutdown</code>.</div>"
    },
    {
      "id": "systemd",
      "title": "systemd: targets e systemctl",
      "body": "<p>O alvo padrão é um link simbólico <code>default.target</code>. No Debian 12 o padrão do pacote é <code>graphical.target</code>; <code>set-default</code> cria o link em <code>/etc/systemd/system/default.target</code>, e isso funciona até em contêiner (não precisa do PID 1):</p>\n<pre><code class=\"language-console\">$ systemctl get-default\ngraphical.target\n$ systemctl set-default multi-user.target\nCreated symlink /etc/systemd/system/default.target → /lib/systemd/system/multi-user.target.\n$ systemctl get-default\nmulti-user.target\n$ ls -l /etc/systemd/system/default.target\nlrwxrwxrwx 1 root root 37 Dec  8 04:07 /etc/systemd/system/default.target -&gt; /lib/systemd/system/multi-user.target</code></pre>\n<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>systemctl get-default</code></td><td>Mostra o target padrão</td></tr>\n<tr><td><code>systemctl set-default TARGET</code></td><td>Define o target do próximo boot</td></tr>\n<tr><td><code>systemctl isolate TARGET</code></td><td>Troca para o target agora, parando o que não pertence a ele (<code>AllowIsolate=yes</code>)</td></tr>\n<tr><td><code>systemctl rescue</code></td><td>Entra no modo de resgate (equivale ao <code>isolate rescue.target</code>)</td></tr>\n<tr><td><code>systemctl emergency</code></td><td>Entra no modo de emergência</td></tr>\n<tr><td><code>systemctl list-units --type=target</code></td><td>Lista targets ativos</td></tr>\n<tr><td><code>systemctl reboot</code> / <code>poweroff</code> / <code>halt</code></td><td>Reinicia, desliga, para o sistema</td></tr>\n<tr><td><code>systemctl daemon-reload</code></td><td>Relê os arquivos de unidade</td></tr>\n</tbody></table>\n<p>Unidades ficam em dois lugares, cobrados no exame: <code>/usr/lib/systemd/system/</code> (instalada pelos pacotes, no Debian também vista como <code>/lib/systemd/system/</code> por causa do link <code>/lib</code> para <code>usr/lib</code>) e <code>/etc/systemd/system/</code> (configuração do administrador, com <strong>prioridade</strong> sobre a anterior). Veja que o <code>graphical.target</code> inclui o <code>multi-user.target</code>:</p>\n<pre><code class=\"language-console\">$ grep -E '^(Description|Requires|Wants|Conflicts|AllowIsolate)' /lib/systemd/system/graphical.target\nDescription=Graphical Interface\nRequires=multi-user.target\nWants=display-manager.service\nConflicts=rescue.service rescue.target\nAllowIsolate=yes</code></pre>\n<p>Para trocar de target só no boot atual a partir do GRUB, edite a linha <code>linux</code> e acrescente <code>systemd.unit=multi-user.target</code>.</p>\n<div class=\"callout\"><strong>NOTA</strong><code>systemctl isolate multi-user.target</code> na sessão gráfica derruba a interface; o <code>set-default</code>, não: ele só vale no boot seguinte. Em um sistema real, <code>systemctl get-default</code> imprime o target configurado, e os comandos de troca exigem root.</div>"
    },
    {
      "id": "desligar",
      "title": "shutdown, halt, reboot e poweroff",
      "body": "<p>O comando <code>shutdown</code> é o caminho correto para desligar ou reiniciar com aviso. Aceita um horário (<code>now</code>, <code>+m</code> minutos, <code>hh:mm</code>) e uma mensagem opcional. No systemd o <code>/sbin/shutdown</code> é um link para o <code>systemctl</code>, e as opções conferidas são:</p>\n<pre><code class=\"language-console\">$ shutdown --help | sed -n 5,14p\nOptions:\n     --help      Show this help\n  -H --halt      Halt the machine\n  -P --poweroff  Power-off the machine\n  -r --reboot    Reboot the machine\n  -h             Equivalent to --poweroff, overridden by --halt\n  -k             Don't halt/power-off/reboot, just send warnings\n     --no-wall   Don't send wall message before halt/power-off/reboot\n  -c             Cancel a pending shutdown\n     --show      Show pending shutdown</code></pre>\n<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>shutdown -h now</code></td><td>Desliga agora (<code>-h</code> equivale a <code>-P</code> no systemd)</td></tr>\n<tr><td><code>shutdown -r now</code></td><td>Reinicia agora</td></tr>\n<tr><td><code>shutdown -r +10 \"Manutenção em 10 min\"</code></td><td>Reinicia em 10 minutos e envia a mensagem</td></tr>\n<tr><td><code>shutdown -h 23:00</code></td><td>Desliga às 23h</td></tr>\n<tr><td><code>shutdown -k +5 \"Teste\"</code></td><td>Só avisa, sem desligar de fato</td></tr>\n<tr><td><code>shutdown -c</code></td><td>Cancela um desligamento agendado</td></tr>\n<tr><td><code>halt</code>, <code>poweroff</code>, <code>reboot</code></td><td>Atalhos (no systemd, links para o <code>systemctl</code>)</td></tr>\n</tbody></table>\n<p>No SysVinit o <code>shutdown</code> tem sintaxe própria, em que o horário é obrigatório (<code>shutdown [-akrhPHfFnc] [-t sec] time [mensagem]</code>), então <code>shutdown -r now</code> e <code>shutdown -h now</code> também funcionam.</p>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>No SysVinit o horário é obrigatório. Sem ele, o comando reclama; use <code>now</code> para agir imediatamente.</div>\n<p>O <strong>aviso aos usuários</strong> antes de uma troca importante é feito pelo <code>wall</code> (write all), que escreve em todos os terminais abertos. O <code>shutdown</code> já chama o <code>wall</code> sozinho (a menos que se use <code>--no-wall</code>), mas também dá para avisar manualmente:</p>\n<pre><code class=\"language-console\">$ wall --help | sed -n 7,10p\nOptions:\n -g, --group &lt;group&gt;     only send message to group\n -n, --nobanner          do not print banner, works only for root\n -t, --timeout &lt;timeout&gt; write timeout in seconds\n$ echo \"Manutencao as 22h, salvem o trabalho\" | wall</code></pre>\n<p>Sem terminais de outros usuários abertos, o <code>wall</code> termina sem imprimir nada (conferido, status 0); com usuários logados, todos recebem a mensagem.</p>\n<p>Quando o sistema é desligado, os processos são encerrados de forma ordenada: primeiro recebem o sinal <strong>SIGTERM</strong> (pedido de encerramento), e quem não sair a tempo recebe <strong>SIGKILL</strong>. É por isso que se usa <code>shutdown</code> e não se corta a energia.</p>\n<p>O <strong>acpid</strong> (<em>ACPI daemon</em>) escuta eventos de energia do firmware, como o botão de desligar ou fechar a tampa do notebook, e executa ações configuradas em <code>/etc/acpi/</code>. É só <em>awareness</em> no exame: ele é quem faz o botão de energia chamar o desligamento. Em máquinas com systemd, esses eventos são tratados pelo <code>systemd-logind</code>.</p>"
    }
  ],
  "examFocus": [
    "Mapear runlevel e target: 0 poweroff, 1 rescue, 2 a 4 multi-user, 5 graphical, 6 reboot.",
    "Saber onde o padrão é definido: <code>initdefault</code> em <code>/etc/inittab</code> (SysVinit) e <code>default.target</code> (systemd).",
    "Usar <code>systemctl set-default</code> (persistente) versus <code>systemctl isolate</code> (agora).",
    "Reconhecer os diretórios <code>/etc/systemd/</code> (administrador, prioridade) e <code>/usr/lib/systemd/</code> (pacotes).",
    "Conhecer <code>shutdown -h now</code>, <code>-r</code>, <code>+m</code>, <code>-c</code> e que <code>wall</code> envia mensagem a todos os usuários.",
    "Saber que <code>init 0</code> e <code>init 6</code> não avisam ninguém."
  ],
  "commonMistakes": [
    "Esperar que <code>systemctl set-default</code> troque o target na hora: ele só vale no próximo boot.",
    "Usar <code>telinit</code> em sistema com systemd esperando efeitos completos: lá ele é só um apelido do systemctl, com poucos números.",
    "Confundir <code>rescue.target</code> (serviços básicos) com <code>emergency.target</code> (só a raiz em leitura).",
    "Editar arquivo em <code>/usr/lib/systemd/system/</code> em vez de criar o do administrador em <code>/etc/systemd/system/</code>.",
    "Cortar a energia ou usar <code>halt -f</code> sem necessidade, o que pula o encerramento ordenado."
  ],
  "tools": [
    "/etc/inittab",
    "shutdown",
    "init",
    "/etc/init.d/",
    "telinit",
    "systemd",
    "systemctl",
    "/etc/systemd/",
    "/usr/lib/systemd/",
    "wall"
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
      "title": "systemctl(1)",
      "url": "https://manpages.debian.org/bookworm/systemd/systemctl.1.en.html",
      "note": "isolate, set-default, rescue."
    },
    {
      "type": "man",
      "title": "systemd.special(7)",
      "url": "https://manpages.debian.org/bookworm/systemd/systemd.special.7.en.html",
      "note": "Targets especiais."
    },
    {
      "type": "man",
      "title": "shutdown(8)",
      "url": "https://manpages.debian.org/bookworm/systemd-sysv/shutdown.8.en.html",
      "note": "Opções do shutdown no systemd."
    },
    {
      "type": "man",
      "title": "inittab(5)",
      "url": "https://manpages.debian.org/bookworm/sysvinit-core/inittab.5.en.html",
      "note": "Formato do /etc/inittab."
    },
    {
      "type": "man",
      "title": "wall(1)",
      "url": "https://manpages.debian.org/bookworm/bsdutils/wall.1.en.html",
      "note": "Mensagem a todos os usuários."
    }
  ]
};

window.LESSON_CONTENT['lpi-102-1-layout-disco'] = {
  "id": "lpi-102-1-layout-disco",
  "title": "Dimensionar partições de disco",
  "tagline": "Decidir o que vai em <code>/</code>, <code>/boot</code>, <code>/home</code>, <code>/var</code>, <code>swap</code> e na ESP, conforme o uso da máquina, e entender LVM.",
  "tags": [
    "partições",
    "swap",
    "LVM"
  ],
  "intro": "Dimensionar o disco é uma decisão de projeto: onde cada diretório mora, o que fica em partição separada e por quê. Não existe layout único certo. A prova cobra o raciocínio (isolar o que cresce, proteger o boot, escolher conforme o uso) e os requisitos de boot para cada arquitetura. As partições abaixo foram criadas em um arquivo de imagem (<code>truncate</code> mais <code>sgdisk</code>) em um contêiner <code>debian:12</code>, e o LVM foi exercitado com dois arquivos de imagem em loop, em um contêiner <code>--privileged</code> (necessário só para os dispositivos loop). Os tamanhos citados são práticas comuns, não valores de prova.",
  "sections": [
    {
      "id": "pontos",
      "title": "Sistemas de arquivos e pontos de montagem",
      "body": "<p>Um <strong>ponto de montagem</strong> é o diretório onde um sistema de arquivos aparece na árvore. Só o <code>/</code> (raiz) é obrigatório; os demais são separados quando há ganho.</p>\n<table><thead><tr><th>Ponto de montagem</th><th>Papel e por que separar</th></tr></thead><tbody>\n<tr><td><code>/</code> (root)</td><td>Raiz da árvore. Tem de existir sempre. Contém <code>/etc</code>, <code>/bin</code>, <code>/lib</code> e o resto que não foi separado</td></tr>\n<tr><td><code>/boot</code></td><td>Kernel, <code>initramfs</code> e arquivos do GRUB. Separar ajuda quando a raiz é criptografada ou em LVM, e o bootloader precisa ler algo simples</td></tr>\n<tr><td><code>/boot/efi</code> (ESP)</td><td>A <strong>EFI System Partition</strong>: FAT32, onde ficam os binários <code>.efi</code> em máquinas UEFI</td></tr>\n<tr><td><code>/home</code></td><td>Dados dos usuários. Separar permite reinstalar o sistema sem perder arquivos e aplicar cotas</td></tr>\n<tr><td><code>/var</code></td><td>Dados variáveis: logs, filas de e-mail, bancos de dados, cache. Cresce sem avisar; separar protege a raiz de ficar cheia</td></tr>\n<tr><td><code>/tmp</code></td><td>Temporários. Separar (ou usar <code>tmpfs</code>) evita que um programa descontrolado encha a raiz</td></tr>\n<tr><td><code>/usr</code></td><td>Programas e bibliotecas. Em geral é só leitura em uso normal</td></tr>\n<tr><td><code>/opt</code></td><td>Software de terceiros em bloco</td></tr>\n<tr><td><code>swap</code></td><td>Espaço de troca; não tem ponto de montagem, é usado direto pelo kernel</td></tr>\n</tbody></table>\n<div class=\"callout tip\"><strong>DICA</strong>Pense em <strong>o que pode encher e derrubar o sistema</strong>. Em um servidor de e-mail ou de banco de dados, <code>/var</code> merece partição própria e maior. Em uma estação de trabalho, <code>/home</code> é o que mais cresce. Em um servidor web simples, <code>/var/www</code> pode ser um ponto separado.</div>\n<p>Exemplo de layout em um disco de 20 GiB, criado em uma imagem com <code>sgdisk</code> (esquema GPT, para boot BIOS; a primeira partição é a \"BIOS boot\"):</p>\n<pre><code class=\"language-console\">$ sgdisk -p lay.img | tail -7\nNumber  Start (sector)    End (sector)  Size       Code  Name\n   1            2048            4095   1024.0 KiB  EF02  bios\n   2            4096         1052671   512.0 MiB   8300  boot\n   3         1052672         5246975   2.0 GiB     8200  swap\n   4         5246976        22024191   8.0 GiB     8300  root\n   5        22024192        41943006   9.5 GiB     8300  home</code></pre>"
    },
    {
      "id": "boot",
      "title": "Requisitos de boot: /boot, BIOS e UEFI",
      "body": "<p>O firmware tem de conseguir achar o bootloader (lição 101.2), e isso impõe regras sobre o desenho do disco:</p>\n<table><thead><tr><th>Cenário</th><th>O que é preciso</th></tr></thead><tbody>\n<tr><td><strong>BIOS e MBR</strong></td><td>O código de boot vai nos primeiros 512 bytes do disco (o <strong>MBR</strong>) e o restante do GRUB cabe no espaço livre antes da primeira partição (por isso partições começam em 1 MiB, setor 2048)</td></tr>\n<tr><td><strong>BIOS e GPT</strong></td><td>Não há esse espaço, então é preciso uma partição pequena do tipo <strong>BIOS boot</strong> (1 MiB, código <code>EF02</code> no <code>sgdisk</code>/gdisk), como a primeira do exemplo</td></tr>\n<tr><td><strong>UEFI e GPT</strong></td><td>É preciso a <strong>ESP</strong>, em FAT32, tipo <code>EF00</code> (<em>EFI System</em>), montada em <code>/boot/efi</code> (ou <code>/efi</code>)</td></tr>\n</tbody></table>\n<p>Sobre o <code>/boot</code>: ele precisa estar em um sistema de arquivos que o bootloader leia. Uma partição ext4 simples sempre funciona; criptografia total do disco ou LVM sem suporte do bootloader exigem um <code>/boot</code> à parte. Em discos antigos com BIOS, o <code>/boot</code> tinha de ficar dentro da região que o BIOS conseguia ler (nos primeiros cilindros do disco), por isso era uma pequena primeira partição.</p>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>A ESP não leva ext4: o firmware UEFI só entende FAT. Uma máquina UEFI instalada sem ESP não inicia.</div>"
    },
    {
      "id": "swap",
      "title": "Espaço de troca (swap)",
      "body": "<p>O <strong>swap</strong> estende a memória: páginas pouco usadas vão para o disco. Pode ser uma <strong>partição</strong> (tipo <code>82</code> no MBR, ou <code>8200</code> no GPT) ou um <strong>arquivo</strong> (<code>mkswap</code> mais <code>swapon</code>). Dois pontos que caem na prova:</p>\n<ul><li>O tamanho depende do uso. Para hibernar (suspensão em disco), o swap precisa ter ao menos o tamanho da RAM, porque a memória inteira é gravada ali.</li><li>Servidores com muita RAM podem ter pouco swap. Mais swap só ajuda a adiar o esgotamento de memória, não a resolver.</li></ul>\n<p>Em uma máquina real, <code>swapon --show</code> e <code>free -h</code> mostram o swap em uso, e a criação do espaço de swap (com <code>mkswap</code>) é o assunto da lição 104.1.</p>"
    },
    {
      "id": "lvm",
      "title": "Noções de LVM",
      "body": "<p>O <strong>LVM</strong> (Logical Volume Manager) coloca uma camada entre os discos e os sistemas de arquivos, para redimensionar e juntar discos sem repartir:</p>\n<table><thead><tr><th>Sigla</th><th>Nome</th><th>O que é</th></tr></thead><tbody>\n<tr><td>PV</td><td><em>Physical Volume</em></td><td>Disco ou partição preparado para o LVM (<code>pvcreate</code>)</td></tr>\n<tr><td>VG</td><td><em>Volume Group</em></td><td>Pool formado por um ou mais PVs (<code>vgcreate</code>)</td></tr>\n<tr><td>LV</td><td><em>Logical Volume</em></td><td>\"Partição\" fatiada do VG; leva o sistema de arquivos (<code>lvcreate</code>)</td></tr>\n</tbody></table>\n<p>O LV pode ser maior que qualquer disco individual e crescer depois (<code>lvextend</code>), e o LVM permite <em>snapshots</em>. Rodado com dois discos de 100 MiB em loop (o contêiner não tem udev, então usei <code>-an -Zn</code> para criar o LV sem ativá-lo; em uma máquina real basta <code>lvcreate -n lvhome -L 120M vgdados</code>):</p>\n<pre><code class=\"language-console\"># pvcreate /dev/loop90 /dev/loop91\n  Physical volume \"/dev/loop90\" successfully created.\n  Physical volume \"/dev/loop91\" successfully created.\n# vgcreate vgdados /dev/loop90 /dev/loop91\n  Volume group \"vgdados\" successfully created\n# lvcreate -an -Zn -n lvhome -L 120M vgdados\n  Logical volume \"lvhome\" created.\n# vgs\n  VG      #PV #LV #SN Attr   VSize   VFree \n  vgdados   2   1   0 wz--n- 192.00m 72.00m\n# lvs\n  LV     VG      Attr       LSize   Pool Origin Data%  Meta%  Move Log Cpy%Sync Convert\n  lvhome vgdados -wi------- 120.00m                                                    \n# lvextend -L +40M vgdados/lvhome\n  Size of logical volume vgdados/lvhome changed from 120.00 MiB (30 extents) to 160.00 MiB (40 extents).\n  Logical volume vgdados/lvhome successfully resized.</code></pre>\n<p>Note que o <code>lvhome</code> de 120 MiB não cabe em um PV de 96 MiB: ele ocupa espaço dos dois. Depois do <code>lvextend</code>, o sistema de arquivos precisa crescer também (por exemplo <code>resize2fs</code> no ext4, ou <code>lvextend -r</code>). Em uma máquina real o LV aparece como <code>/dev/vgdados/lvhome</code> e <code>/dev/mapper/vgdados-lvhome</code>. Outros comandos de consulta: <code>pvs</code>, <code>pvdisplay</code>, <code>vgdisplay</code>, <code>lvdisplay</code>.</p>"
    }
  ],
  "examFocus": [
    "Escolher o que separar conforme o uso: <code>/var</code> em servidor, <code>/home</code> em estação, <code>/boot</code> à parte quando a raiz é LVM ou criptografada.",
    "Saber o que a ESP é (FAT32, <code>/boot/efi</code>, UEFI) e o papel da partição BIOS boot em GPT com BIOS.",
    "Conhecer que a raiz é a única partição obrigatória e que swap não tem ponto de montagem.",
    "Saber que hibernação exige swap de pelo menos o tamanho da RAM.",
    "Diferenciar PV, VG e LV e conhecer <code>pvcreate</code>, <code>vgcreate</code>, <code>lvcreate</code> e <code>lvextend</code>."
  ],
  "commonMistakes": [
    "Dizer que o <code>/boot</code> pode ficar em qualquer lugar: o bootloader precisa conseguir lê-lo.",
    "Formatar a ESP em ext4 ou XFS: tem de ser FAT32.",
    "Esquecer de crescer o sistema de arquivos depois de estender o LV.",
    "Tratar o LV como se fosse partição do disco: ele é um volume lógico dentro de um VG.",
    "Montar tudo em uma só partição em um servidor com logs grandes e deixar um programa descontrolado encher a raiz."
  ],
  "tools": [
    "/ (root) filesystem",
    "/var filesystem",
    "/home filesystem",
    "/boot filesystem",
    "EFI System Partition (ESP)",
    "swap space",
    "mount points",
    "partitions"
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
      "title": "Filesystem Hierarchy Standard 3.0",
      "url": "https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html",
      "note": "Função de cada diretório."
    },
    {
      "type": "man",
      "title": "lvm(8)",
      "url": "https://manpages.debian.org/bookworm/lvm2/lvm.8.en.html",
      "note": "Visão geral de PV, VG e LV."
    },
    {
      "type": "man",
      "title": "sgdisk(8)",
      "url": "https://manpages.debian.org/bookworm/gdisk/sgdisk.8.en.html",
      "note": "Criação de partições por script."
    },
    {
      "type": "wiki",
      "title": "EFI system partition",
      "url": "https://wiki.archlinux.org/title/EFI_system_partition",
      "note": "Detalhes de montagem e tipo da ESP."
    }
  ]
};

window.LESSON_CONTENT['lpi-102-2-gerenciador-boot'] = {
  "id": "lpi-102-2-gerenciador-boot",
  "title": "Instalar um gerenciador de boot",
  "tagline": "Instalar e configurar o GRUB 2 (e reconhecer o GRUB Legacy): <code>grub-install</code>, <code>grub-mkconfig</code>, <code>grub.cfg</code> e o MBR.",
  "tags": [
    "GRUB",
    "MBR",
    "boot"
  ],
  "intro": "O gerenciador de boot é o primeiro programa que o firmware entrega o controle: ele localiza o kernel, carrega o <code>initramfs</code> e passa os parâmetros. Este objetivo tem <strong>peso 2</strong>. Cobra as ferramentas do GRUB 2 (<code>grub-install</code> e <code>grub-mkconfig</code>), onde fica cada arquivo, o que é o MBR, como alterar o menu e como recuperar um sistema que não inicia. As partes que dependem de firmware real (BIOS, UEFI) e de um GRUB instalado em disco de verdade são descritas aqui de forma conceitual, com a saída marcada como exemplo.",
  "sections": [
    {
      "id": "cadeia",
      "title": "Da energia ao kernel",
      "body": "<p>Entender a cadeia de boot explica por que cada ferramenta existe:</p>\n<ul><li>O <strong>firmware</strong> (BIOS ou UEFI) faz o teste inicial do hardware e procura um programa de boot.</li><li>Na <strong>BIOS com MBR</strong>, ele lê o primeiro setor do disco (512 bytes) e executa os primeiros 446 bytes, o <em>boot code</em>. Esse código pequeno carrega o resto do GRUB (o <em>core image</em>) do espaço entre o MBR e a primeira partição, ou da partição BIOS boot em GPT.</li><li>Na <strong>UEFI</strong>, o firmware lê a <strong>ESP</strong> (FAT32) e executa um arquivo <code>.efi</code> (o GRUB, ou o <em>shim</em> no caso de Secure Boot). Não há código no primeiro setor.</li><li>O GRUB lê o <code>grub.cfg</code>, mostra o menu, carrega o <strong>kernel</strong> e o <strong>initramfs</strong> de <code>/boot</code> e entrega o controle ao kernel com a linha de parâmetros.</li></ul>\n<div class=\"callout\"><strong>NOTA</strong>Firmware e boot real não rodam em contêiner. O que se pode testar aqui são as ferramentas e os arquivos que elas geram, em imagens de disco.</div>"
    },
    {
      "id": "mbr",
      "title": "O MBR em detalhe",
      "body": "<p>O <strong>MBR</strong> (Master Boot Record) é o primeiro setor do disco, 512 bytes:</p>\n<table><thead><tr><th>Posição (bytes)</th><th>Tamanho</th><th>Conteúdo</th></tr></thead><tbody>\n<tr><td>0 a 445</td><td>446</td><td>Código de boot (o primeiro estágio do GRUB, nesse caso)</td></tr>\n<tr><td>446 a 509</td><td>64</td><td>Tabela de partições: 4 entradas de 16 bytes</td></tr>\n<tr><td>510 e 511</td><td>2</td><td>Assinatura <code>55 aa</code>, que marca o setor como bootável</td></tr>\n</tbody></table>\n<p>Em uma imagem de 20 MiB com uma partição, <code>dd</code> copia o setor e <code>xxd</code> mostra o fim: a tabela de partições a partir de 0x1be (o byte <code>80</code> de \"ativa\" só aparece se a partição estiver marcada) e a assinatura no fim:</p>\n<pre><code class=\"language-console\">$ dd if=d.img of=mbr.bin bs=512 count=1\n512 bytes copied, 0.000437426 s, 1.2 MB/s\n$ xxd -s 432 mbr.bin\n000001b0: 0000 0000 0000 0000 8d56 737d 0000 0020  .........Vs}... \n000001c0: 2100 838c 0a02 0008 0000 0098 0000 0000  !...............\n000001d0: 0000 0000 0000 0000 0000 0000 0000 0000  ................\n000001e0: 0000 0000 0000 0000 0000 0000 0000 0000  ................\n000001f0: 0000 0000 0000 0000 0000 0000 0000 55aa  ..............U.</code></pre>\n<p>Com <code>bs=446</code> copia-se só o código de boot (preserva a tabela de partições); com <code>bs=512</code> copia-se o setor inteiro, tabela incluída. Isso importa na hora de fazer e restaurar backup do MBR:</p>\n<pre><code class=\"language-console\">$ dd if=d.img of=boot-code.bin bs=446 count=1\n446 bytes copied, 0.000173341 s, 2.6 MB/s\n$ ls -l boot-code.bin mbr.bin | awk '{print $5,$9}'\n446 boot-code.bin\n512 mbr.bin</code></pre>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>Restaurar o setor inteiro (<code>bs=512</code>) de um backup antigo <strong>sobrescreve a tabela de partições</strong> com a versão da época do backup. Para trocar só o gerenciador de boot, restaure 446 bytes.</div>"
    },
    {
      "id": "arquivos",
      "title": "Onde ficam os arquivos do GRUB 2",
      "body": "<p>O GRUB 2 separa o que se edita do que é gerado:</p>\n<table><thead><tr><th>Caminho</th><th>Papel</th><th>Edita?</th></tr></thead><tbody>\n<tr><td><code>/boot/grub/grub.cfg</code></td><td>Configuração final lida no boot (em algumas distribuições, <code>/boot/grub2/grub.cfg</code>)</td><td>Não. É gerado</td></tr>\n<tr><td><code>/etc/default/grub</code></td><td>Variáveis globais (tempo de espera, entrada padrão, parâmetros do kernel)</td><td>Sim</td></tr>\n<tr><td><code>/etc/grub.d/</code></td><td>Scripts executáveis que geram as partes do menu</td><td>Sim, o <code>40_custom</code></td></tr>\n<tr><td><code>/boot/grub/grubenv</code></td><td>Bloco de variáveis (entrada salva, próxima entrada)</td><td>Pelo <code>grub-editenv</code></td></tr>\n</tbody></table>\n<p>Os scripts de <code>/etc/grub.d</code> rodam em ordem numérica. No Debian 12, dentro do contêiner:</p>\n<pre><code class=\"language-console\">$ ls /etc/grub.d\n00_header  05_debian_theme  10_linux  20_linux_xen  30_os-prober  30_uefi-firmware  40_custom  41_custom  README</code></pre>\n<ul><li><code>00_header</code> escreve o cabeçalho e os valores de <code>/etc/default/grub</code>.</li><li><code>10_linux</code> acha os kernels em <code>/boot</code> e cria uma entrada para cada um.</li><li><code>30_os-prober</code> procura outros sistemas operacionais instalados.</li><li><code>40_custom</code> é o lugar para entradas manuais: o texto digitado ali é copiado para o <code>grub.cfg</code>.</li></ul>"
    },
    {
      "id": "default",
      "title": "/etc/default/grub",
      "body": "<p>Este arquivo é lido pelo <code>grub-mkconfig</code>. Variáveis comuns (exemplo de um arquivo típico, não gerado no contêiner):</p>\n<pre><code class=\"language-ini\">GRUB_DEFAULT=0\nGRUB_TIMEOUT=5\nGRUB_CMDLINE_LINUX_DEFAULT=\"quiet\"\nGRUB_CMDLINE_LINUX=\"\"\nGRUB_DISABLE_OS_PROBER=false</code></pre>\n<table><thead><tr><th>Variável</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>GRUB_DEFAULT</code></td><td>Entrada padrão: número a partir de 0, nome da entrada, ou <code>saved</code> (usa a entrada gravada em <code>grubenv</code>)</td></tr>\n<tr><td><code>GRUB_TIMEOUT</code></td><td>Segundos que o menu espera antes de iniciar a entrada padrão</td></tr>\n<tr><td><code>GRUB_CMDLINE_LINUX_DEFAULT</code></td><td>Parâmetros do kernel só nas entradas normais</td></tr>\n<tr><td><code>GRUB_CMDLINE_LINUX</code></td><td>Parâmetros do kernel em todas as entradas, inclusive no modo de recuperação</td></tr>\n</tbody></table>\n<p>Alterar o arquivo <strong>não tem efeito</strong> até que o <code>grub.cfg</code> seja regenerado.</p>"
    },
    {
      "id": "mkconfig",
      "title": "grub-mkconfig e update-grub",
      "body": "<p>O <code>grub-mkconfig</code> executa os scripts de <code>/etc/grub.d</code>, junta as variáveis de <code>/etc/default/grub</code> e escreve o resultado. A ajuda completa é curta:</p>\n<pre><code class=\"language-console\">$ grub-mkconfig --help\nUsage: grub-mkconfig [OPTION]\nGenerate a grub config file\n\n  -o, --output=FILE       output generated config to FILE [default=stdout]\n  -h, --help              print this message and exit\n  -V, --version           print the version information and exit</code></pre>\n<p>Sem <code>-o</code>, a saída vai para a tela, o que serve para conferir antes de gravar. O comando típico:</p>\n<pre><code class=\"language-bash\">grub-mkconfig -o /boot/grub/grub.cfg</code></pre>\n<p>No Debian e derivados existe o atalho <code>update-grub</code>, que é só um script de duas linhas:</p>\n<pre><code class=\"language-console\">$ cat /usr/sbin/update-grub\n#!/bin/sh\nset -e\nexec grub-mkconfig -o /boot/grub/grub.cfg \"$@\"</code></pre>\n<p>No Rocky Linux, no RHEL e no openSUSE os nomes levam o <code>2</code>: <code>grub2-mkconfig</code>, <code>grub2-install</code>, <code>grub2-set-default</code>, <code>grub2-editenv</code> e <code>grub2-reboot</code> (verificado no Rocky 9). O arquivo gerado fica em <code>/boot/grub2/grub.cfg</code>.</p>\n<div class=\"callout\"><strong>NOTA</strong>O <code>grub-mkconfig</code> não pôde ser executado até o fim no contêiner, porque a raiz é um <em>overlay</em> que ele não sabe descrever. A saída abaixo é, portanto, um <strong>exemplo</strong> do formato do <code>grub.cfg</code>.</div>\n<pre><code class=\"language-text\">### BEGIN /etc/grub.d/10_linux ###\nmenuentry 'Debian GNU/Linux' --class debian --class gnu-linux --class os {\n        set root='hd0,msdos1'\n        linux   /boot/vmlinuz-6.1.0-18-amd64 root=/dev/sda1 ro quiet\n        initrd  /boot/initrd.img-6.1.0-18-amd64\n}\n### END /etc/grub.d/10_linux ###</code></pre>\n<p>Em cada entrada, <code>set root</code> indica de onde o GRUB lê os arquivos, <code>linux</code> carrega o kernel com seus parâmetros e <code>initrd</code> carrega o <em>initramfs</em>. A numeração do GRUB 2 começa em <strong>0</strong> para discos e em <strong>1</strong> para partições (<code>hd0,msdos1</code> é a primeira partição do primeiro disco, com MBR).</p>"
    },
    {
      "id": "install",
      "title": "grub-install",
      "body": "<p>O <code>grub-install</code> grava o GRUB em um disco: o código no MBR (ou o <code>.efi</code> na ESP) e os módulos em <code>/boot/grub</code>. A ajuda lista as opções principais:</p>\n<pre><code class=\"language-console\">$ grub-install --help\nUsage: grub-install [OPTION...] [OPTION] [INSTALL_DEVICE]\nInstall GRUB on your drive.\n  ...\n      --boot-directory=DIR   install GRUB images under the directory DIR/grub\n                             instead of the boot/grub directory\n      --efi-directory=DIR    use DIR as the EFI System Partition root.\n      --force                install even if problems are detected\n      --no-bootsector        do not install bootsector\n      --recheck              delete device map if it already exists\n      --target=TARGET        install GRUB for TARGET platform\n                             [default=i386-pc]</code></pre>\n<table><thead><tr><th>Cenário</th><th>Comando típico</th></tr></thead><tbody>\n<tr><td>BIOS com MBR (ou GPT com partição BIOS boot)</td><td><code>grub-install /dev/sda</code> (o argumento é o <strong>disco</strong>, não a partição)</td></tr>\n<tr><td>UEFI</td><td><code>grub-install --target=x86_64-efi --efi-directory=/boot/efi</code></td></tr>\n<tr><td>Disco de outro sistema, em chroot ou montado</td><td><code>grub-install --boot-directory=/mnt/boot /dev/sdb</code></td></tr>\n</tbody></table>\n<p>O alvo padrão é <code>i386-pc</code>, ou seja, BIOS. A lista de alvos inclui <code>x86_64-efi</code>, <code>arm64-efi</code>, <code>i386-efi</code> e vários outros. Aplicado a uma imagem de disco, com <code>--boot-directory</code> apontando para uma pasta, o comando criou o diretório <code>grub</code> com os módulos:</p>\n<pre><code class=\"language-console\">$ grub-install --target=i386-pc --boot-directory=/tmp/bt --force d.img\nInstalling for i386-pc platform.\ngrub-install: error: failed to get canonical path of `overlay'.\n$ ls /tmp/bt/grub\nfonts  grubenv  i386-pc  locale</code></pre>\n<p>O erro final vem de o contêiner ter uma raiz <em>overlay</em>, sem dispositivo real; os arquivos de <code>/boot/grub</code> foram criados, mas o código de boot não foi gravado. Em máquina real, o resultado aparece como <code>Installation finished. No error reported.</code></p>"
    },
    {
      "id": "legacy",
      "title": "GRUB Legacy (versão 1)",
      "body": "<p>O objetivo ainda pede reconhecer o GRUB original, o <strong>GRUB Legacy</strong>, que não é mais instalado em distribuições atuais. As diferenças que a prova usa:</p>\n<table><thead><tr><th>Aspecto</th><th>GRUB Legacy</th><th>GRUB 2</th></tr></thead><tbody>\n<tr><td>Configuração</td><td><code>/boot/grub/menu.lst</code> (em algumas distribuições, <code>grub.conf</code>), escrito à mão</td><td><code>/boot/grub/grub.cfg</code>, <strong>gerado</strong></td></tr>\n<tr><td>Instalação</td><td>comando <code>grub</code> (shell) ou <code>grub-install</code></td><td><code>grub-install</code></td></tr>\n<tr><td>Numeração de partições</td><td>começa em 0: <code>(hd0,0)</code> é a primeira partição</td><td>começa em 1: <code>(hd0,1)</code></td></tr>\n<tr><td>Módulos</td><td>estágios 1, 1.5 e 2</td><td><em>core image</em> com módulos carregáveis</td></tr>\n</tbody></table>\n<p>Exemplo (não executável aqui) de uma entrada do <code>menu.lst</code>:</p>\n<pre><code class=\"language-text\">default 0\ntimeout 5\ntitle  Linux\nroot   (hd0,0)\nkernel /boot/vmlinuz root=/dev/sda1 ro\ninitrd /boot/initrd.img</code></pre>\n<p>No GRUB Legacy edita-se o <code>menu.lst</code> diretamente e não há comando de geração. No Red Hat antigo o mesmo arquivo se chamava <code>grub.conf</code>.</p>"
    },
    {
      "id": "menu",
      "title": "O menu de boot e o shell do GRUB",
      "body": "<p>Na tela do menu do GRUB 2 (exemplo, não reproduzível em contêiner):</p>\n<ul><li><strong>e</strong> edita a entrada selecionada, só para esta inicialização. A mudança é perdida no próximo boot.</li><li><strong>c</strong> abre a linha de comando do GRUB.</li><li><strong>Enter</strong> ou <strong>Ctrl+x</strong> inicia a entrada.</li></ul>\n<p>Para passar um parâmetro ao kernel em uma só vez (por exemplo, <code>single</code> ou <code>systemd.unit=rescue.target</code>), edita-se a linha <code>linux</code> com a tecla <code>e</code>. Para tornar permanente, edita-se <code>GRUB_CMDLINE_LINUX</code> e roda-se o <code>grub-mkconfig</code>. A entrada padrão pode ser escolhida por comando, desde que <code>GRUB_DEFAULT=saved</code>:</p>\n<ul><li><code>grub-set-default ENTRADA</code> grava a entrada padrão permanente em <code>grubenv</code>.</li><li><code>grub-reboot ENTRADA</code> escolhe a entrada <strong>só para o próximo boot</strong>.</li><li><code>grub-editenv FILE COMMAND</code> edita o bloco de variáveis diretamente (a ajuda descreve como \"Tool to edit environment block\").</li></ul>"
    },
    {
      "id": "recuperacao",
      "title": "Quando o boot falha",
      "body": "<p>Se o sistema não inicia, o GRUB cai na linha de comando (<code>grub&gt;</code>) ou no modo resgate (<code>grub rescue&gt;</code>). A recuperação usual, de um <em>live</em> ou do modo de resgate:</p>\n<ul><li>Montar a raiz (e <code>/boot</code>) do sistema danificado, por exemplo em <code>/mnt</code>.</li><li>Entrar nele com <code>chroot</code>, com <code>/dev</code>, <code>/proc</code> e <code>/sys</code> montados com <code>mount --bind</code>.</li><li>Rodar <code>grub-install /dev/sda</code> e <code>grub-mkconfig -o /boot/grub/grub.cfg</code> (ou <code>update-grub</code>).</li><li>Em alternativa, no próprio shell do GRUB: <code>set root=(hd0,1)</code>, <code>linux /boot/vmlinuz root=/dev/sda1</code>, <code>initrd /boot/initrd.img</code> e <code>boot</code>.</li></ul>\n<p>Outros carregadores aparecem como contexto: <strong>syslinux</strong> e <strong>isolinux</strong> (mídia removível e ISOs), <strong>systemd-boot</strong> (UEFI) e <strong>PXE</strong> (boot pela rede). O exame cobra o GRUB; os demais só precisam ser reconhecidos.</p>"
    }
  ],
  "examFocus": [
    "Saber que o <code>grub.cfg</code> é gerado e que a edição manual se perde no próximo <code>grub-mkconfig</code>; as mudanças permanentes vão em <code>/etc/default/grub</code> e em <code>/etc/grub.d</code>.",
    "<code>grub-install</code> recebe o <strong>disco</strong> (<code>/dev/sda</code>), nunca a partição.",
    "Conhecer <code>update-grub</code> (Debian) e os nomes com <code>2</code> (Red Hat, SUSE).",
    "MBR: 512 bytes, 446 de código, 64 de tabela de partições, 2 de assinatura <code>55aa</code>.",
    "Diferenciar GRUB Legacy (<code>menu.lst</code>, partições a partir de 0, escrito à mão) de GRUB 2 (<code>grub.cfg</code> gerado).",
    "Distinguir <code>grub-set-default</code> (permanente) de <code>grub-reboot</code> (só o próximo boot).",
    "A tecla <strong>e</strong> no menu edita só aquele boot."
  ],
  "commonMistakes": [
    "Editar o <code>grub.cfg</code> à mão e esperar que a mudança dure.",
    "Mudar <code>/etc/default/grub</code> e não regenerar o <code>grub.cfg</code>.",
    "Passar uma partição ao <code>grub-install</code> (<code>/dev/sda1</code>) em vez do disco.",
    "Restaurar um backup de 512 bytes do MBR para trocar só o gerenciador e perder a tabela de partições.",
    "Esquecer que <code>grub-set-default</code> só vale com <code>GRUB_DEFAULT=saved</code>.",
    "Confundir a numeração: o Legacy conta partições a partir de 0, o GRUB 2 a partir de 1."
  ],
  "tools": [
    "menu.lst",
    "grub.cfg",
    "grub.conf",
    "grub-install",
    "grub-mkconfig",
    "MBR"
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
      "title": "GNU GRUB Manual",
      "url": "https://www.gnu.org/software/grub/manual/grub/grub.html",
      "note": "Referência completa do GRUB 2."
    },
    {
      "type": "man",
      "title": "grub-install(8)",
      "url": "https://manpages.debian.org/bookworm/grub-common/grub-install.8.en.html",
      "note": "Opções do instalador."
    },
    {
      "type": "man",
      "title": "grub-mkconfig(8)",
      "url": "https://manpages.debian.org/bookworm/grub-common/grub-mkconfig.8.en.html",
      "note": "Geração do grub.cfg."
    },
    {
      "type": "wiki",
      "title": "GRUB",
      "url": "https://wiki.archlinux.org/title/GRUB",
      "note": "Instalação, configuração e recuperação."
    }
  ]
};

window.LESSON_CONTENT['lpi-102-3-bibliotecas'] = {
  "id": "lpi-102-3-bibliotecas",
  "title": "Gerenciar bibliotecas compartilhadas",
  "tagline": "Identificar bibliotecas de que um programa depende e dizer ao sistema onde encontrá-las: <code>ldd</code>, <code>ldconfig</code>, <code>/etc/ld.so.conf</code> e <code>LD_LIBRARY_PATH</code>.",
  "tags": [
    "bibliotecas",
    "ldd",
    "ldconfig"
  ],
  "intro": "Quase todo programa Linux usa <strong>bibliotecas compartilhadas</strong> (arquivos <code>.so</code>) em vez de levar uma cópia de cada função. A economia de espaço e de memória é grande, mas o programa só roda se o <em>carregador dinâmico</em> achar cada biblioteca na execução. Este objetivo tem <strong>peso 1</strong> e cobra como listar as dependências, onde o sistema procura e como registrar um diretório novo.",
  "sections": [
    {
      "id": "conceito",
      "title": "Biblioteca compartilhada, nomes e soname",
      "body": "<p>Uma biblioteca compartilhada é carregada na memória uma vez e usada por vários processos. Nos sistemas Linux, os nomes seguem um padrão:</p>\n<table><thead><tr><th>Nome</th><th>O que é</th></tr></thead><tbody>\n<tr><td><code>libc.so.6</code></td><td>O <strong>soname</strong>: nome que o programa grava como dependência. O número depois de <code>.so</code> é a versão da interface (ABI)</td></tr>\n<tr><td><code>libc-2.36.so</code> ou <code>libc.so.6.x.y</code></td><td>O arquivo real, com a versão completa</td></tr>\n<tr><td><code>libsoma.so</code></td><td>Link usado só na compilação (<code>-lsoma</code>), sem número de versão</td></tr>\n</tbody></table>\n<p>A diferença de nome permite atualizar a versão menor sem recompilar os programas: eles pedem o soname, e o arquivo real pode mudar por trás. Uma biblioteca estática (<code>.a</code>) é diferente: é copiada para dentro do executável na compilação e não depende de nada na execução. O carregador dinâmico do 64 bits fica em <code>/lib64/ld-linux-x86-64.so.2</code>, e é ele que resolve as dependências quando um programa inicia:</p>\n<pre><code class=\"language-console\">$ ls -l /lib64/ld-linux-x86-64.so.2\nlrwxrwxrwx 1 root root 42 Apr 27  2026 /lib64/ld-linux-x86-64.so.2 -&gt; /lib/x86_64-linux-gnu/ld-linux-x86-64.so.2</code></pre>"
    },
    {
      "id": "dirs",
      "title": "Onde ficam as bibliotecas",
      "body": "<p>Os diretórios padrão, conforme a FHS (lição 104.7): <code>/lib</code>, <code>/usr/lib</code> e os de 64 bits (<code>/lib64</code>, <code>/usr/lib64</code>). Em Debian com <em>multiarch</em>, as bibliotecas vão em subdiretórios por arquitetura, como <code>/lib/x86_64-linux-gnu</code>. Bibliotecas instaladas por conta própria costumam ir para <code>/usr/local/lib</code> ou <code>/opt</code>.</p>"
    },
    {
      "id": "ldd",
      "title": "ldd: listar dependências",
      "body": "<p>O <code>ldd</code> mostra de que bibliotecas um executável precisa e onde o carregador as encontra. No Debian 12 (<code>ldd</code> versão 2.36):</p>\n<pre><code class=\"language-console\">$ ldd /bin/ls\n\tlinux-vdso.so.1 (0x000078f58890e000)\n\tlibselinux.so.1 =&gt; /lib/x86_64-linux-gnu/libselinux.so.1 (0x000078f5888b0000)\n\tlibc.so.6 =&gt; /lib/x86_64-linux-gnu/libc.so.6 (0x000078f5886ce000)\n\tlibpcre2-8.so.0 =&gt; /lib/x86_64-linux-gnu/libpcre2-8.so.0 (0x000078f588634000)\n\t/lib64/ld-linux-x86-64.so.2 (0x000078f588910000)</code></pre>\n<p>Cada linha tem o nome, uma seta e o caminho de onde veio, com o endereço de carga entre parênteses. As exceções:</p>\n<ul><li><code>linux-vdso.so.1</code> é uma biblioteca virtual fornecida pelo kernel, sem arquivo em disco.</li><li><code>/lib64/ld-linux-x86-64.so.2</code> é o próprio carregador.</li><li><code>not found</code> no lugar do caminho significa que uma dependência não foi achada. O programa não inicia.</li></ul>\n<p>As opções (da ajuda do <code>ldd</code>): <code>-d</code> processa relocações de dados, <code>-r</code> de dados e funções, <code>-u</code> mostra dependências diretas não usadas e <code>-v</code> imprime toda a informação. Em um arquivo que não é executável dinâmico, como um <em>script</em>, o comando responde assim:</p>\n<pre><code class=\"language-console\">$ ldd /tmp/s.sh\n\tnot a dynamic executable</code></pre>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>O <code>ldd</code> pode <strong>executar</strong> o programa em alguns sistemas para descobrir as dependências. Não o rode em binário de origem não confiável; use <code>objdump -p</code> ou <code>readelf -d</code>, que só leem o arquivo.</div>\n<p>A lista de dependências diretas também sai de <code>readelf -d</code>, e o soname de uma biblioteca de <code>objdump -p</code>:</p>\n<pre><code class=\"language-console\">$ readelf -d app | grep NEEDED\n 0x0000000000000001 (NEEDED)             Shared library: [libsoma.so.1]\n 0x0000000000000001 (NEEDED)             Shared library: [libc.so.6]\n$ objdump -p /opt/mylib/libsoma.so.1 | grep SONAME\n  SONAME               libsoma.so.1</code></pre>"
    },
    {
      "id": "busca",
      "title": "Onde o carregador procura, em ordem",
      "body": "<p>O carregador (<code>ld.so</code>) procura cada biblioteca nesta ordem:</p>\n<ul><li>Os diretórios gravados no próprio executável (<code>RPATH</code> e <code>RUNPATH</code>), se existirem.</li><li>A variável de ambiente <code>LD_LIBRARY_PATH</code>.</li><li>O <strong>cache</strong> <code>/etc/ld.so.cache</code>, que é construído a partir do <code>/etc/ld.so.conf</code>.</li><li>Os diretórios padrão <code>/lib</code> e <code>/usr/lib</code>.</li></ul>"
    },
    {
      "id": "conf",
      "title": "/etc/ld.so.conf e o cache",
      "body": "<p>O arquivo <code>/etc/ld.so.conf</code> lista os diretórios de bibliotecas. Na prática ele só inclui os arquivos do diretório <code>/etc/ld.so.conf.d/</code>:</p>\n<pre><code class=\"language-console\">$ cat /etc/ld.so.conf\ninclude /etc/ld.so.conf.d/*.conf\n$ ls /etc/ld.so.conf.d\nlibc.conf  x86_64-linux-gnu.conf\n$ cat /etc/ld.so.conf.d/*.conf\n# libc default configuration\n/usr/local/lib\n# Multiarch support\n/usr/local/lib/x86_64-linux-gnu\n/lib/x86_64-linux-gnu\n/usr/lib/x86_64-linux-gnu</code></pre>\n<p>Um diretório por linha. Para registrar um diretório novo, cria-se um arquivo <code>.conf</code> em <code>ld.so.conf.d</code> com o caminho. Como o carregador consulta o <strong>cache binário</strong> <code>/etc/ld.so.cache</code> (não o texto), é preciso reconstruí-lo depois com o <code>ldconfig</code>.</p>"
    },
    {
      "id": "ldconfig",
      "title": "ldconfig",
      "body": "<p>O <code>ldconfig</code> lê o <code>ld.so.conf</code> e os diretórios padrão, cria os links de soname e regrava o cache. Opções principais, da ajuda do comando:</p>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-p</code></td><td>Mostra o conteúdo do cache (<code>--print-cache</code>)</td></tr>\n<tr><td><code>-v</code></td><td>Modo detalhado: lista cada diretório e os links criados</td></tr>\n<tr><td><code>-n</code></td><td>Processa só os diretórios dados na linha de comando, sem reconstruir o cache</td></tr>\n<tr><td><code>-N</code></td><td>Não reconstrói o cache</td></tr>\n<tr><td><code>-X</code></td><td>Não atualiza os links</td></tr>\n<tr><td><code>-r RAIZ</code></td><td>Usa outro diretório como raiz</td></tr>\n<tr><td><code>-C CACHE</code>, <code>-f CONF</code></td><td>Usa outro arquivo de cache ou de configuração</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ ldconfig -p | head -3\n72 libs found in cache `/etc/ld.so.cache'\n\tlibzstd.so.1 (libc6,x86-64) =&gt; /lib/x86_64-linux-gnu/libzstd.so.1\n\tlibz.so.1 (libc6,x86-64) =&gt; /lib/x86_64-linux-gnu/libz.so.1\n$ ldconfig -p | grep libc.so\n\tlibc.so.6 (libc6,x86-64) =&gt; /lib/x86_64-linux-gnu/libc.so.6</code></pre>\n<p>O <code>ldconfig</code> roda automaticamente quando um pacote que instala bibliotecas é instalado ou removido (nos scripts do pacote). Só se roda à mão quando se mexe nos diretórios por fora do gerenciador de pacotes.</p>"
    },
    {
      "id": "demo",
      "title": "Demonstração completa: do not found ao programa rodando",
      "body": "<p>Uma biblioteca <code>libsoma.so.1</code> foi compilada com <code>gcc</code> e instalada em <code>/opt/mylib</code>, fora dos diretórios padrão; o programa <code>app</code> usa a função <code>soma</code>. Passo 1, sem registrar nada:</p>\n<pre><code class=\"language-console\">$ ldd ./app\n\tlinux-vdso.so.1 (0x00007ae11f694000)\n\tlibsoma.so.1 =&gt; not found\n\tlibc.so.6 =&gt; /lib/x86_64-linux-gnu/libc.so.6 (0x00007ae11f4a1000)\n\t/lib64/ld-linux-x86-64.so.2 (0x00007ae11f696000)\n$ ./app\n./app: error while loading shared libraries: libsoma.so.1: cannot open shared object file: No such file or directory</code></pre>\n<p>Passo 2, com <code>LD_LIBRARY_PATH</code>. A variável é uma lista de diretórios separados por <code>:</code> e vale <strong>só para o processo e seus filhos</strong>:</p>\n<pre><code class=\"language-console\">$ LD_LIBRARY_PATH=/opt/mylib ldd ./app | grep soma\n\tlibsoma.so.1 =&gt; /opt/mylib/libsoma.so.1 (0x000072dda7ce2000)\n$ LD_LIBRARY_PATH=/opt/mylib ./app\n5</code></pre>\n<p>Passo 3, de forma permanente: um arquivo em <code>ld.so.conf.d</code> e o <code>ldconfig</code>. Note que antes do <code>ldconfig</code> o cache não conhece a biblioteca:</p>\n<pre><code class=\"language-console\"># echo /opt/mylib &gt; /etc/ld.so.conf.d/mylib.conf\n# ldconfig -p | grep soma\n# ldconfig\n# ldconfig -p | grep soma\n\tlibsoma.so.1 (libc6,x86-64) =&gt; /opt/mylib/libsoma.so.1\n\tlibsoma.so (libc6,x86-64) =&gt; /opt/mylib/libsoma.so\n$ ldd ./app | grep soma\n\tlibsoma.so.1 =&gt; /opt/mylib/libsoma.so.1 (0x00007d8e36183000)\n$ ./app\n5</code></pre>\n<p>O <code>ldconfig -v</code> confirma que o diretório entrou e de onde veio:</p>\n<pre><code class=\"language-console\"># ldconfig -v 2&gt;/dev/null | grep -A1 '^/opt'\n/opt/mylib: (from /etc/ld.so.conf.d/mylib.conf:1)\n\tlibsoma.so.1 -&gt; libsoma.so.1</code></pre>\n<p>O carregador também pode ser chamado direto, com <code>--list</code> para ver as dependências ou <code>--library-path</code> para indicar diretórios só naquela execução:</p>\n<pre><code class=\"language-console\">$ /lib64/ld-linux-x86-64.so.2 --library-path /opt/mylib ./app\n5</code></pre>"
    },
    {
      "id": "ldlib",
      "title": "LD_LIBRARY_PATH: usos e cuidados",
      "body": "<ul><li>Serve para testes e para aplicativos de terceiros que levam as próprias bibliotecas. Uma variável exportada no <code>~/.bashrc</code> vale para todos os programas do usuário, o que é arriscado.</li><li>Pode causar conflito: uma biblioteca com o mesmo nome em um diretório da variável substitui a do sistema, e programas que dependiam da outra versão quebram.</li><li>Programas com <strong>setuid</strong> ignoram a variável por segurança (lição 104.5).</li><li>Para uso permanente, o caminho certo é <code>ld.so.conf.d</code> mais <code>ldconfig</code>.</li></ul>\n<p>Em outros sistemas a ideia é a mesma: no Rocky Linux e no openSUSE, o <code>ldd</code> e o <code>ldconfig</code> têm o mesmo uso, e o <code>/etc/ld.so.conf</code> inclui <code>ld.so.conf.d</code> da mesma forma.</p>"
    }
  ],
  "examFocus": [
    "Usar <code>ldd</code> e entender <code>not found</code>, <code>linux-vdso.so.1</code> e o carregador na lista.",
    "Saber que o <code>ldconfig</code> reconstrói <code>/etc/ld.so.cache</code> e que é preciso rodá-lo depois de mexer em <code>/etc/ld.so.conf</code> ou em <code>ld.so.conf.d</code>.",
    "<code>ldconfig -p</code> lista o cache.",
    "Saber a ordem: RPATH/RUNPATH, <code>LD_LIBRARY_PATH</code>, cache, <code>/lib</code> e <code>/usr/lib</code>.",
    "Diferenciar biblioteca compartilhada (<code>.so</code>) de estática (<code>.a</code>).",
    "<code>LD_LIBRARY_PATH</code> é temporária e do processo; <code>ld.so.conf</code> é permanente."
  ],
  "commonMistakes": [
    "Editar o <code>ld.so.conf.d</code> e não rodar o <code>ldconfig</code>: o cache antigo continua valendo.",
    "Usar <code>LD_LIBRARY_PATH</code> exportado em todo o ambiente como solução permanente.",
    "Rodar <code>ldd</code> em binário não confiável.",
    "Procurar a saída do <code>ldd</code> em um <em>script</em> e achar que o comando falhou: o script não é executável dinâmico.",
    "Confundir o nome de compilação (<code>libsoma.so</code>) com o soname (<code>libsoma.so.1</code>) que o programa realmente pede."
  ],
  "tools": [
    "ldd",
    "ldconfig",
    "/etc/ld.so.conf",
    "LD_LIBRARY_PATH"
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
      "title": "ld.so(8)",
      "url": "https://manpages.debian.org/bookworm/manpages/ld.so.8.en.html",
      "note": "Ordem de busca e variáveis do carregador."
    },
    {
      "type": "man",
      "title": "ldd(1)",
      "url": "https://manpages.debian.org/bookworm/manpages/ldd.1.en.html",
      "note": "Opções do ldd."
    },
    {
      "type": "man",
      "title": "ldconfig(8)",
      "url": "https://manpages.debian.org/bookworm/manpages/ldconfig.8.en.html",
      "note": "Cache de bibliotecas."
    },
    {
      "type": "doc",
      "title": "Program Library HOWTO",
      "url": "https://tldp.org/HOWTO/Program-Library-HOWTO/shared-libraries.html",
      "note": "Conceito de soname e versões."
    }
  ]
};

window.LESSON_CONTENT['lpi-102-4-pacotes-debian'] = {
  "id": "lpi-102-4-pacotes-debian",
  "title": "Gerenciar pacotes Debian",
  "tagline": "Instalar, atualizar, consultar e remover pacotes <code>.deb</code> com <code>dpkg</code>, <code>apt-get</code> e <code>apt-cache</code>, e configurar os repositórios.",
  "tags": [
    "Debian",
    "dpkg",
    "apt"
  ],
  "intro": "Este objetivo tem <strong>peso 3</strong>, dos mais pesados do tópico 102. No mundo Debian (e Ubuntu, Mint) há duas camadas: o <strong>dpkg</strong> trabalha em um pacote <code>.deb</code> local e não resolve dependências; o <strong>APT</strong> (<code>apt-get</code>, <code>apt-cache</code>) cuida dos repositórios, baixa o que falta e chama o <code>dpkg</code> para instalar. A prova cobra a diferença entre as duas camadas e comandos para instalar, remover, consultar, achar o dono de um arquivo e verificar a integridade. Tudo foi executado em um contêiner <code>debian:12</code> (apt 2.6.2).",
  "sections": [
    {
      "id": "camadas",
      "title": "dpkg e APT: o que cada um faz",
      "body": "<table><thead><tr><th>Camada</th><th>Ferramenta</th><th>Recebe</th><th>Resolve dependências?</th></tr></thead><tbody>\n<tr><td>Baixo nível</td><td><code>dpkg</code></td><td>arquivo <code>.deb</code> ou nome de pacote instalado</td><td>Não. Falha ou avisa se faltar algo</td></tr>\n<tr><td>Alto nível</td><td><code>apt-get</code>, <code>apt-cache</code>, <code>apt</code></td><td>nome do pacote em um repositório</td><td>Sim. Baixa e instala as dependências</td></tr>\n</tbody></table>\n<p>O <code>dpkg</code> mantém o banco de dados local do que está instalado, em <code>/var/lib/dpkg</code> (o arquivo <code>status</code> guarda o estado de cada pacote, e <code>info/</code> as listas de arquivos e scripts):</p>\n<pre><code class=\"language-console\">$ ls /var/lib/dpkg\nalternatives  available  cmethopt  diversions  diversions-old  info  lock  lock-frontend ...</code></pre>"
    },
    {
      "id": "repos",
      "title": "Repositórios: /etc/apt/sources.list",
      "body": "<p>O APT lê as fontes de <code>/etc/apt/sources.list</code> e de arquivos em <code>/etc/apt/sources.list.d/</code>. O formato clássico, uma linha por repositório (exemplo do formato):</p>\n<pre><code class=\"language-text\">deb http://deb.debian.org/debian bookworm main\ndeb http://deb.debian.org/debian bookworm-updates main\ndeb-src http://deb.debian.org/debian bookworm main</code></pre>\n<p>O primeiro campo é <code>deb</code> (pacotes binários) ou <code>deb-src</code> (código-fonte); depois vêm a URL, a <em>suite</em> (<code>bookworm</code>, <code>stable</code>) e os componentes (<code>main</code>, <code>contrib</code>, <code>non-free</code>). No Debian 12 oficial em contêiner, não existe <code>/etc/apt/sources.list</code>: a distribuição usa o formato mais novo, em estilo <strong>deb822</strong>:</p>\n<pre><code class=\"language-console\">$ ls /etc/apt/sources.list /etc/apt/sources.list.d/\nls: cannot access '/etc/apt/sources.list': No such file or directory\n/etc/apt/sources.list.d/:\ndebian.sources\n$ cat /etc/apt/sources.list.d/debian.sources\nTypes: deb\nURIs: http://deb.debian.org/debian\nSuites: bookworm bookworm-updates\nComponents: main\nSigned-By: /usr/share/keyrings/debian-archive-keyring.gpg</code></pre>\n<p>Os dois formatos são aceitos. O <code>Signed-By</code> indica a chave que valida os pacotes do repositório. Depois de mudar as fontes, é preciso <code>apt-get update</code> para refazer o índice local.</p>"
    },
    {
      "id": "apt-get",
      "title": "apt-get: instalar, atualizar, remover",
      "body": "<table><thead><tr><th>Comando</th><th>O que faz</th></tr></thead><tbody>\n<tr><td><code>apt-get update</code></td><td>Baixa os índices dos repositórios (não instala nada)</td></tr>\n<tr><td><code>apt-get install PACOTE</code></td><td>Instala o pacote e suas dependências</td></tr>\n<tr><td><code>apt-get upgrade</code></td><td>Atualiza os pacotes instalados, sem remover nenhum</td></tr>\n<tr><td><code>apt-get dist-upgrade</code></td><td>Atualiza e pode instalar ou remover pacotes para resolver dependências</td></tr>\n<tr><td><code>apt-get remove PACOTE</code></td><td>Remove o programa, <strong>mantém</strong> a configuração</td></tr>\n<tr><td><code>apt-get purge PACOTE</code></td><td>Remove o programa e a configuração</td></tr>\n<tr><td><code>apt-get autoremove</code></td><td>Remove dependências que ninguém mais usa</td></tr>\n<tr><td><code>apt-get clean</code> e <code>autoclean</code></td><td>Limpa o cache de <code>.deb</code> baixados</td></tr>\n<tr><td><code>apt-get check</code></td><td>Verifica dependências quebradas</td></tr>\n<tr><td><code>apt-get download PACOTE</code></td><td>Baixa o <code>.deb</code> no diretório atual, sem instalar</td></tr>\n<tr><td><code>apt-get source PACOTE</code></td><td>Baixa o código-fonte</td></tr>\n</tbody></table>\n<p>A opção <code>-s</code> (simulação) mostra o que seria feito sem alterar nada:</p>\n<pre><code class=\"language-console\">$ apt-get -s install tree\nReading package lists...\nBuilding dependency tree...\nReading state information...\nThe following NEW packages will be installed:\n  tree\n0 upgraded, 1 newly installed, 0 to remove and 6 not upgraded.\nInst tree (2.1.0-1 Debian:12.15/oldstable [amd64])\nConf tree (2.1.0-1 Debian:12.15/oldstable [amd64])</code></pre>\n<p>O comando <code>apt</code> (sem o <code>-get</code>) é a interface interativa moderna, com os mesmos subcomandos principais e saída mais amigável; os scripts devem usar <code>apt-get</code>, cuja saída é estável. O exame cobra o <code>apt-get</code> e o <code>apt-cache</code> e pede apenas conhecer o <code>apt</code>.</p>"
    },
    {
      "id": "apt-cache",
      "title": "apt-cache: consultar o índice",
      "body": "<p>O <code>apt-cache</code> lê o índice local (<code>apt-get update</code> o atualiza):</p>\n<pre><code class=\"language-console\">$ apt-cache policy tree\ntree:\n  Installed: (none)\n  Candidate: 2.1.0-1\n  Version table:\n     2.1.0-1 500\n        500 http://deb.debian.org/debian bookworm/main amd64 Packages\n$ apt-cache search '^tree$'\ntree - displays an indented directory tree, in color\n$ apt-cache show tree | sed -n 1,8p\nPackage: tree\nVersion: 2.1.0-1\nInstalled-Size: 113\nMaintainer: Florian Ernst &lt;florian@debian.org&gt;\nArchitecture: amd64\nDepends: libc6 (&gt;= 2.34)\nDescription: displays an indented directory tree, in color\n$ apt-cache depends tree\ntree\n  Depends: libc6\n$ apt-cache rdepends tree | head -3\ntree\nReverse Depends:\n  manpages-fr</code></pre>\n<ul><li><code>policy</code>: versão instalada, candidata e a origem (a prioridade está ao lado, <code>500</code>).</li><li><code>search</code>: procura em nomes e descrições, com expressão regular.</li><li><code>show</code>: o registro completo do pacote (dependências, tamanho, descrição, site).</li><li><code>depends</code> e <code>rdepends</code>: dependências diretas e inversas.</li></ul>"
    },
    {
      "id": "dpkg",
      "title": "dpkg: operar em arquivos .deb",
      "body": "<p>Primeiro, baixar um <code>.deb</code> sem instalar e inspecionar:</p>\n<pre><code class=\"language-console\">$ apt-get download tree\n$ dpkg -I tree_2.1.0-1_amd64.deb | sed -n 1,12p\n new Debian package, version 2.0.\n size 52464 bytes: control archive=808 bytes.\n     485 bytes,    13 lines      control\n     433 bytes,     7 lines      md5sums\n Package: tree\n Version: 2.1.0-1\n Architecture: amd64\n Maintainer: Florian Ernst &lt;florian@debian.org&gt;\n Installed-Size: 113\n Depends: libc6 (&gt;= 2.34)\n$ dpkg -c tree_2.1.0-1_amd64.deb | head -4\ndrwxr-xr-x root/root         0 2022-12-29 15:08 ./\ndrwxr-xr-x root/root         0 2022-12-29 15:08 ./usr/\ndrwxr-xr-x root/root         0 2022-12-29 15:08 ./usr/bin/\n-rwxr-xr-x root/root     81592 2022-12-29 15:08 ./usr/bin/tree</code></pre>\n<p><code>dpkg -I</code> mostra as informações de controle e <code>dpkg -c</code> lista o conteúdo, ambos <strong>do arquivo</strong>. Instalar e consultar o instalado:</p>\n<pre><code class=\"language-console\"># dpkg -i tree_2.1.0-1_amd64.deb\nPreparing to unpack tree_2.1.0-1_amd64.deb ...\nUnpacking tree (2.1.0-1) ...\nSetting up tree (2.1.0-1) ...\n$ dpkg -l tree\n||/ Name           Version      Architecture Description\n+++-==============-============-============-=============================================\nii  tree           2.1.0-1      amd64        displays an indented directory tree, in color\n$ dpkg -L tree | tail -3\n/usr/share/man\n/usr/share/man/man1\n/usr/share/man/man1/tree.1.gz</code></pre>\n<p>Em <code>dpkg -l</code>, a primeira letra do estado é o desejado (<code>i</code> = install) e a segunda o real; <code>ii</code> significa instalado e configurado, <code>rc</code> significa removido com configuração ainda presente. As opções do <code>dpkg</code>, da própria ajuda:</p>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-i</code>, <code>--install</code></td><td>Instala um <code>.deb</code></td></tr>\n<tr><td><code>-r</code>, <code>--remove</code></td><td>Remove, mantendo a configuração</td></tr>\n<tr><td><code>-P</code>, <code>--purge</code></td><td>Remove com a configuração</td></tr>\n<tr><td><code>--configure PACOTE</code></td><td>Termina de configurar um pacote já desempacotado</td></tr>\n<tr><td><code>-l</code></td><td>Lista pacotes (aceita padrão)</td></tr>\n<tr><td><code>-L</code></td><td>Arquivos de um pacote instalado</td></tr>\n<tr><td><code>-S</code></td><td>Pacote dono de um arquivo</td></tr>\n<tr><td><code>-s</code></td><td>Status e detalhes de um pacote instalado</td></tr>\n<tr><td><code>--get-selections</code></td><td>Lista as seleções de pacotes</td></tr>\n<tr><td><code>-V</code></td><td>Verifica a integridade de um pacote instalado</td></tr>\n</tbody></table>"
    },
    {
      "id": "consultar",
      "title": "Dono de um arquivo, informações e integridade",
      "body": "<p>Qual pacote instalou um arquivo? E o arquivo foi alterado desde a instalação?</p>\n<pre><code class=\"language-console\">$ dpkg -S /usr/bin/tree\ntree: /usr/bin/tree\n$ dpkg -S /bin/ls\ncoreutils: /bin/ls\n$ dpkg -s tree | head -3\nPackage: tree\nStatus: install ok installed\nPriority: optional\n$ dpkg -V tree\n$ echo x &gt;&gt; /usr/bin/tree\n$ dpkg -V tree\n??5??????   /usr/bin/tree</code></pre>\n<p><code>dpkg -S</code> só encontra arquivos de pacotes <strong>instalados</strong>. Para pacotes <em>não</em> instalados, existe a ferramenta <code>apt-file</code> (pacote à parte), que consulta uma lista de conteúdo dos repositórios:</p>\n<pre><code class=\"language-console\"># apt-file update\n$ apt-file search bin/tree | head -2\nbali-phy: /usr/bin/tree-mean-lengths\nbali-phy: /usr/bin/tree-tool</code></pre>\n<p>O <code>dpkg -V</code> compara o arquivo com a soma <code>md5sums</code> guardada no pacote. Sem saída, está íntegro. Na saída, a posição <code>5</code> sinaliza soma MD5 diferente (o mesmo código do <code>rpm -V</code>, lição 102.5). Para formatos próprios, existe o <code>dpkg-query</code>:</p>\n<pre><code class=\"language-console\">$ dpkg-query -W -f='${Package} ${Version} ${Status}\\n' bash coreutils\nbash 5.2.15-2+b13 install ok installed\ncoreutils 9.1-1 install ok installed</code></pre>"
    },
    {
      "id": "remover",
      "title": "Remover e expurgar",
      "body": "<pre><code class=\"language-console\"># dpkg -r tree\nRemoving tree (2.1.0-1) ...\n$ dpkg -l tree\ndpkg-query: no packages found matching tree</code></pre>\n<p>Neste teste, o pacote <code>tree</code> não deixa arquivos de configuração, por isso o <code>-r</code> o apaga por completo. Em pacotes que têm configuração em <code>/etc</code>, o <code>-r</code> deixa os arquivos e o pacote fica no estado <code>rc</code> até um <code>dpkg -P</code> (ou <code>apt-get purge</code>) removê-los. Rodar o <code>-P</code> em um pacote já removido avisa sem alterar nada:</p>\n<pre><code class=\"language-console\"># dpkg -P tree\ndpkg: warning: ignoring request to remove tree which isn't installed</code></pre>"
    },
    {
      "id": "dependencias",
      "title": "Dependências e pacotes quebrados",
      "body": "<p>Se um <code>dpkg -i</code> falhar por dependência não satisfeita, o pacote fica desempacotado, mas não configurado. A correção é deixar o APT buscar o que falta com <code>apt-get install -f</code> (<code>--fix-broken</code>). Aliás, <code>apt-get install ./arquivo.deb</code> instala um arquivo local resolvendo as dependências no mesmo passo.</p>"
    },
    {
      "id": "reconfigure",
      "title": "dpkg-reconfigure",
      "body": "<p>Muitos pacotes fazem perguntas na instalação (via <em>debconf</em>), por exemplo fuso horário ou teclado. O <code>dpkg-reconfigure</code> refaz essas perguntas depois:</p>\n<pre><code class=\"language-console\">$ dpkg-reconfigure --help\nUsage: dpkg-reconfigure [options] packages\n  -u,  --unseen-only\t\tShow only not yet seen questions.\n       --default-priority\tUse default priority instead of low.\n       --force\t\t\tForce reconfiguration of broken packages.\n       --no-reload\t\tDo not reload templates. (Use with caution.)\n  -f,  --frontend\t\tSpecify debconf frontend to use.\n  -p,  --priority\t\tSpecify minimum priority question to show.\n       --terse\t\t\tEnable terse mode.</code></pre>\n<p>Por exemplo, <code>dpkg-reconfigure tzdata</code> volta às perguntas de fuso horário. O comando precisa de uma interface (<em>frontend</em>), por isso a execução completa não foi feita aqui; só a ajuda.</p>"
    }
  ],
  "examFocus": [
    "Diferenciar <code>dpkg</code> (um <code>.deb</code>, sem dependências) de <code>apt-get</code> (repositórios, com dependências).",
    "<code>dpkg -S arquivo</code> acha o dono; <code>dpkg -L</code> lista os arquivos; <code>dpkg -l</code> lista os pacotes; <code>dpkg -s</code> mostra o estado.",
    "<code>dpkg -I</code> e <code>dpkg -c</code> examinam um <code>.deb</code> sem instalar; <code>dpkg -V</code> verifica integridade.",
    "<code>remove</code> mantém a configuração; <code>purge</code> apaga.",
    "<code>apt-get update</code> atualiza os índices; <code>upgrade</code> atualiza os pacotes.",
    "<code>apt-cache search</code>, <code>show</code>, <code>policy</code>, <code>depends</code> e <code>rdepends</code>.",
    "Saber que o <code>apt</code> existe e que o <code>/etc/apt/sources.list</code> (e <code>sources.list.d</code>) define os repositórios."
  ],
  "commonMistakes": [
    "Instalar com <code>dpkg -i</code> e esperar que as dependências sejam baixadas.",
    "Mudar o <code>sources.list</code> e esquecer de rodar <code>apt-get update</code>.",
    "Achar que <code>apt-get remove</code> apaga a configuração: é preciso <code>purge</code>.",
    "Usar <code>dpkg -S</code> para achar o pacote de um arquivo que ainda não está instalado: use <code>apt-file</code>.",
    "Passar o nome do arquivo <code>.deb</code> ao <code>dpkg -r</code>: remove-se pelo nome do pacote.",
    "Confundir <code>upgrade</code> com <code>dist-upgrade</code> (o segundo pode remover pacotes)."
  ],
  "tools": [
    "/etc/apt/sources.list",
    "dpkg",
    "dpkg-reconfigure",
    "apt-get",
    "apt-cache"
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
      "title": "dpkg(1)",
      "url": "https://manpages.debian.org/bookworm/dpkg/dpkg.1.en.html",
      "note": "Opções do dpkg."
    },
    {
      "type": "man",
      "title": "apt-get(8)",
      "url": "https://manpages.debian.org/bookworm/apt/apt-get.8.en.html",
      "note": "Subcomandos do apt-get."
    },
    {
      "type": "man",
      "title": "apt-cache(8)",
      "url": "https://manpages.debian.org/bookworm/apt/apt-cache.8.en.html",
      "note": "Consulta ao índice."
    },
    {
      "type": "man",
      "title": "sources.list(5)",
      "url": "https://manpages.debian.org/bookworm/apt/sources.list.5.en.html",
      "note": "Formatos clássico e deb822."
    },
    {
      "type": "doc",
      "title": "Debian Reference, gerenciamento de pacotes",
      "url": "https://www.debian.org/doc/manuals/debian-reference/ch02.en.html",
      "note": "Visão geral de dpkg e APT."
    }
  ]
};

window.LESSON_CONTENT['lpi-102-5-pacotes-rpm'] = {
  "id": "lpi-102-5-pacotes-rpm",
  "title": "Gerenciar pacotes RPM e YUM",
  "tagline": "Instalar, consultar, verificar e remover pacotes <code>.rpm</code> com <code>rpm</code>, <code>yum</code> (e <code>dnf</code>) e <code>zypper</code>, e configurar os repositórios.",
  "tags": [
    "RPM",
    "yum",
    "dnf",
    "zypper"
  ],
  "intro": "Este objetivo tem <strong>peso 3</strong>. É o equivalente Red Hat e SUSE do objetivo anterior: o <strong>rpm</strong> trabalha em arquivos <code>.rpm</code> e no banco de dados local, e o <strong>yum</strong> (Red Hat, CentOS, Rocky) ou o <strong>zypper</strong> (openSUSE, SLES) cuidam dos repositórios e das dependências. O <strong>dnf</strong> é o sucessor do yum. Os comandos <code>rpm</code>, <code>rpm2cpio</code> e <code>yum</code> foram executados em um contêiner <code>rockylinux:9</code> (rpm 4.16.1.3, dnf 4.14.0); o <code>zypper</code> foi executado em <code>opensuse/leap:15.6</code> (zypper 1.14.94).",
  "sections": [
    {
      "id": "camadas",
      "title": "Mesma ideia, ferramentas diferentes",
      "body": "<table><thead><tr><th>Camada</th><th>Red Hat (Rocky, RHEL, Fedora)</th><th>SUSE (Leap, SLES)</th></tr></thead><tbody>\n<tr><td>Arquivo e banco local, sem dependências</td><td><code>rpm</code></td><td><code>rpm</code></td></tr>\n<tr><td>Repositórios e dependências</td><td><code>yum</code> (e <code>dnf</code>)</td><td><code>zypper</code></td></tr>\n<tr><td>Configuração dos repositórios</td><td><code>/etc/yum.conf</code> e <code>/etc/yum.repos.d/*.repo</code></td><td><code>/etc/zypp/repos.d/*.repo</code></td></tr>\n</tbody></table>\n<p>O banco de dados do <code>rpm</code> guarda tudo que foi instalado. No Rocky 9, o <code>yum</code> é só um <em>link</em> para o <code>dnf</code>:</p>\n<pre><code class=\"language-console\">$ rpm --version\nRPM version 4.16.1.3\n$ dnf --version | head -1\n4.14.0\n$ ls -l /usr/bin/yum\nlrwxrwxrwx 1 root root 5 Sep 11 23:19 /usr/bin/yum -&gt; dnf-3</code></pre>\n<p>Por isso, no RHEL 8 e 9 e no Rocky, os comandos <code>yum</code> e <code>dnf</code> são equivalentes. O exame cobra o <code>yum</code> e pede conhecer o <code>dnf</code>.</p>"
    },
    {
      "id": "rpm-consulta",
      "title": "rpm: consultar (-q)",
      "body": "<p>A opção <code>-q</code> consulta o banco de dados, e as letras que a seguem escolhem o que mostrar:</p>\n<table><thead><tr><th>Comando</th><th>Mostra</th></tr></thead><tbody>\n<tr><td><code>rpm -q PACOTE</code></td><td>Se está instalado, com a versão completa</td></tr>\n<tr><td><code>rpm -qa</code></td><td>Todos os pacotes instalados</td></tr>\n<tr><td><code>rpm -qi PACOTE</code></td><td>Informações (nome, versão, licença, assinatura, resumo)</td></tr>\n<tr><td><code>rpm -ql PACOTE</code></td><td>Lista de arquivos</td></tr>\n<tr><td><code>rpm -qc PACOTE</code></td><td>Só os arquivos de configuração</td></tr>\n<tr><td><code>rpm -qd PACOTE</code></td><td>Só os arquivos de documentação</td></tr>\n<tr><td><code>rpm -qR PACOTE</code></td><td>As dependências (<em>requires</em>)</td></tr>\n<tr><td><code>rpm -qf ARQUIVO</code></td><td>O pacote dono de um arquivo</td></tr>\n<tr><td><code>rpm -q --whatprovides CAPACIDADE</code></td><td>Pacote que fornece um arquivo ou capacidade</td></tr>\n</tbody></table>\n<p>Para consultar um <strong>arquivo <code>.rpm</code></strong> ainda não instalado, junta-se o <code>-p</code> (<code>rpm -qpi</code>, <code>rpm -qpl</code>). Com o pacote <code>tree</code>, baixado do repositório:</p>\n<pre><code class=\"language-console\">$ rpm -qpi tree-1.8.0-10.el9.x86_64.rpm | head -8\nName        : tree\nVersion     : 1.8.0\nRelease     : 10.el9\nArchitecture: x86_64\nInstall Date: (not installed)\nGroup       : Unspecified\nSize        : 115876\nLicense     : GPLv2+ and LGPLv2+\n$ rpm -qpl tree-1.8.0-10.el9.x86_64.rpm | head -2\n/usr/bin/tree\n/usr/lib/.build-id</code></pre>\n<p>Depois de instalado:</p>\n<pre><code class=\"language-console\">$ rpm -q tree\ntree-1.8.0-10.el9.x86_64\n$ rpm -ql tree\n/usr/bin/tree\n/usr/lib/.build-id\n/usr/lib/.build-id/d0\n/usr/lib/.build-id/d0/a010245f25272aff8e82aa32809790125b7f0b\n/usr/share/doc/tree/README\n/usr/share/man/man1/tree.1.gz\n$ rpm -qf /usr/bin/tree\ntree-1.8.0-10.el9.x86_64\n$ rpm -qR tree | head -3\nlibc.so.6()(64bit)\nlibc.so.6(GLIBC_2.14)(64bit)\nlibc.so.6(GLIBC_2.2.5)(64bit)\n$ rpm -q --whatprovides /usr/bin/bash\nbash-5.1.8-9.el9.x86_64\n$ rpm -qa | wc -l\n156</code></pre>\n<p>O nome completo de um pacote RPM segue o padrão <code>nome-versão-release.arquitetura</code> (<code>tree-1.8.0-10.el9.x86_64</code>). O <code>rpm -e</code> e o <code>-q</code> usam o <strong>nome</strong> (<code>tree</code>), não o nome do arquivo.</p>"
    },
    {
      "id": "rpm-inst",
      "title": "rpm: instalar, atualizar, remover",
      "body": "<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-i</code></td><td>Instala (falha se já houver outra versão)</td></tr>\n<tr><td><code>-U</code></td><td>Atualiza, ou instala se não existir</td></tr>\n<tr><td><code>-F</code></td><td>Atualiza só se já estiver instalado (<em>freshen</em>)</td></tr>\n<tr><td><code>-e</code></td><td>Remove (apaga, <em>erase</em>)</td></tr>\n<tr><td><code>-v</code>, <code>-h</code></td><td>Mais detalhes e barras de progresso</td></tr>\n<tr><td><code>--replacepkgs</code></td><td>Reinstala por cima de uma versão já instalada</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\"># rpm -ivh tree-1.8.0-10.el9.x86_64.rpm\nVerifying...                          ########################################\nPreparing...                          ########################################\nUpdating / installing...\ntree-1.8.0-10.el9                     ########################################\n# rpm -Uvh --replacepkgs tree-1.8.0-10.el9.x86_64.rpm\ntree-1.8.0-10.el9                     ########################################\nCleaning up / removing...\ntree-1.8.0-10.el9                     ########################################\n# rpm -e tree\n# rpm -q tree\npackage tree is not installed</code></pre>\n<p>Como o <code>dpkg</code>, o <code>rpm</code> <strong>não busca dependências</strong>. Se algo faltar, ele avisa e recusa.</p>"
    },
    {
      "id": "rpm-ver",
      "title": "rpm: verificar integridade e assinatura",
      "body": "<p>O <code>rpm -V</code> compara os arquivos instalados com o banco de dados do pacote. Sem saída: tudo igual. Depois de acrescentar uma linha ao binário:</p>\n<pre><code class=\"language-console\">$ rpm -V tree\n$ echo x &gt;&gt; /usr/bin/tree\n$ rpm -V tree\nS.5....T.    /usr/bin/tree</code></pre>\n<p>Cada posição da saída é um teste, e um ponto significa que passou:</p>\n<table><thead><tr><th>Código</th><th>O que mudou</th></tr></thead><tbody>\n<tr><td><code>S</code></td><td>Tamanho (<em>size</em>)</td></tr>\n<tr><td><code>M</code></td><td>Modo (permissões e tipo)</td></tr>\n<tr><td><code>5</code></td><td>Soma de verificação MD5/digest do conteúdo</td></tr>\n<tr><td><code>D</code></td><td>Dispositivo (número maior/menor)</td></tr>\n<tr><td><code>L</code></td><td>Destino do <em>link</em> simbólico</td></tr>\n<tr><td><code>U</code> / <code>G</code></td><td>Dono / grupo</td></tr>\n<tr><td><code>T</code></td><td>Data de modificação</td></tr>\n<tr><td><code>c</code></td><td>Marca um arquivo de configuração, na terceira coluna</td></tr>\n</tbody></table>\n<p>Na verificação acima, tamanho (<code>S</code>), digest (<code>5</code>) e data (<code>T</code>) mudaram. A <strong>assinatura</strong> do pacote se confere com <code>rpm -K</code> (<code>--checksig</code>):</p>\n<pre><code class=\"language-console\">$ rpm -K tree-1.8.0-10.el9.x86_64.rpm\ntree-1.8.0-10.el9.x86_64.rpm: digests signatures OK</code></pre>\n<p>A chave pública da distribuição é importada com <code>rpm --import</code>, e é ela que valida a assinatura.</p>"
    },
    {
      "id": "rpm2cpio",
      "title": "rpm2cpio: abrir um pacote sem instalar",
      "body": "<p>O <code>rpm2cpio</code> converte o conteúdo de um <code>.rpm</code> em um fluxo <code>cpio</code>, que se lista ou extrai com o <code>cpio</code>. Serve para recuperar um arquivo de um pacote sem instalá-lo:</p>\n<pre><code class=\"language-console\">$ rpm2cpio tree-1.8.0-10.el9.x86_64.rpm | cpio -t\n./usr/bin/tree\n./usr/lib/.build-id\n./usr/lib/.build-id/d0\n...\n230 blocks\n$ mkdir x; cd x\n$ rpm2cpio ../tree-1.8.0-10.el9.x86_64.rpm | cpio -idmv\n./usr/bin/tree\n$ ls usr\nbin  lib  share</code></pre>\n<p>As opções do <code>cpio</code> usadas: <code>-t</code> lista, <code>-i</code> extrai, <code>-d</code> cria os diretórios, <code>-m</code> preserva as datas, <code>-v</code> mostra o que faz. O <code>cpio</code> não vem na imagem mínima do Rocky; foi instalado no teste.</p>"
    },
    {
      "id": "yum",
      "title": "yum e dnf: repositórios e dependências",
      "body": "<p>O <code>yum</code> lê dois lugares: <code>/etc/yum.conf</code> (opções globais) e os arquivos <code>/etc/yum.repos.d/*.repo</code>. No Rocky 9, o <code>/etc/yum.conf</code> traz:</p>\n<pre><code class=\"language-ini\">[main]\ngpgcheck=1\ninstallonly_limit=3\nclean_requirements_on_remove=True\nbest=True\nskip_if_unavailable=False\ntsflags=nodocs</code></pre>\n<p>O diretório de repositórios tem um arquivo por grupo de repositórios:</p>\n<pre><code class=\"language-console\">$ ls /etc/yum.repos.d\nrocky-addons.repo  rocky-devel.repo  rocky-extras.repo  rocky-security.repo  rocky.repo</code></pre>\n<p>Um arquivo <code>.repo</code> tem uma seção entre colchetes por repositório, com <code>name</code>, <code>baseurl</code> (ou <code>mirrorlist</code>), <code>enabled</code> e <code>gpgcheck</code>. Exemplo (forma típica, escrito à mão):</p>\n<pre><code class=\"language-ini\">[meu-repo]\nname=Meu repositorio\nbaseurl=https://repo.exemplo.org/el9/\nenabled=1\ngpgcheck=1\ngpgkey=https://repo.exemplo.org/RPM-GPG-KEY</code></pre>\n<p>Os comandos principais:</p>\n<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>yum install PACOTE</code></td><td>Instala com dependências</td></tr>\n<tr><td><code>yum remove PACOTE</code></td><td>Remove</td></tr>\n<tr><td><code>yum update</code></td><td>Atualiza todos os pacotes (ou um nomeado)</td></tr>\n<tr><td><code>yum check-update</code></td><td>Lista o que tem atualização</td></tr>\n<tr><td><code>yum search TERMO</code></td><td>Procura em nomes e resumos</td></tr>\n<tr><td><code>yum info PACOTE</code></td><td>Informações</td></tr>\n<tr><td><code>yum provides ARQUIVO</code></td><td>Pacote que fornece um arquivo (instalado ou não)</td></tr>\n<tr><td><code>yum list</code></td><td>Lista pacotes (<code>installed</code>, <code>available</code>)</td></tr>\n<tr><td><code>yum repolist</code></td><td>Lista os repositórios ativos</td></tr>\n<tr><td><code>yum history</code></td><td>Histórico de transações</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ yum info tree\nAvailable Packages\nName         : tree\nVersion      : 1.8.0\nRelease      : 10.el9\nArchitecture : x86_64\nSize         : 55 k\nRepository   : baseos\nSummary      : File system tree viewer\n$ yum provides /usr/bin/tree\ntree-1.8.0-10.el9.x86_64 : File system tree viewer\nRepo        : baseos\nMatched from:\n$ yum repolist\nrepo id                         repo name\nappstream                       Rocky Linux 9 - AppStream\nbaseos                          Rocky Linux 9 - BaseOS\nextras                          Rocky Linux 9 - Extras</code></pre>\n<p>Instalar e remover com <code>-y</code> (responde sim às perguntas) e consultar o histórico:</p>\n<pre><code class=\"language-console\"># yum install -y tree\nInstalling:\nInstalled size: 113 k\n  Installing       : tree-1.8.0-10.el9.x86_64                               1/1\nComplete!\n# yum remove -y tree\nRemoved:\nComplete!\n# yum history\nID     | Command line             | Date and time    | Action(s)      | Altered\n-------------------------------------------------------------------------------\n     4 | remove -y tree           | 2026-12-08 04:33 | Removed        |    1\n     3 | install -y tree          | 2026-12-08 04:33 | Install        |    1</code></pre>\n<p>Para baixar o <code>.rpm</code> sem instalar, usa-se o plugin: <code>dnf download PACOTE</code> (precisa do pacote <code>dnf-command(download)</code>, instalado no teste). O <code>dnf</code> aceita os mesmos subcomandos do <code>yum</code> e acrescenta recursos como <code>dnf module</code> e um resolvedor de dependências mais rápido.</p>"
    },
    {
      "id": "zypper",
      "title": "zypper no openSUSE",
      "body": "<p>O <code>zypper</code> é o gerenciador de pacotes da família SUSE e usa o próprio <code>rpm</code> por baixo. Os repositórios ficam em <code>/etc/zypp/repos.d/</code>, um arquivo <code>.repo</code> por repositório:</p>\n<pre><code class=\"language-console\">$ cat /etc/zypp/repos.d/repo-oss.repo\n[repo-oss]\nname=Main Repository\nenabled=1\nautorefresh=1\nbaseurl=http://download.opensuse.org/distribution/leap/$releasever/repo/oss/\n$ zypper lr\n#  | Alias                       | Name\n---+-----------------------------+----------------------------------\n 1 | repo-backports-debug-update | Update repository with updates for openSUSE Leap debuginfo packages ...\n 2 | repo-backports-update       | Update repository of openSUSE Backports\n 3 | repo-debug                  | Debug Repository</code></pre>\n<p>Os subcomandos têm abreviação (da ajuda do <code>zypper</code>):</p>\n<table><thead><tr><th>Subcomando</th><th>Abreviação</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>install</code></td><td><code>in</code></td><td>Instala (aceita nome ou arquivo <code>.rpm</code>)</td></tr>\n<tr><td><code>remove</code></td><td><code>rm</code></td><td>Remove</td></tr>\n<tr><td><code>refresh</code></td><td><code>ref</code></td><td>Atualiza os índices dos repositórios</td></tr>\n<tr><td><code>search</code></td><td><code>se</code></td><td>Procura pacotes (<code>-i</code> só os instalados)</td></tr>\n<tr><td><code>info</code></td><td><code>if</code></td><td>Mostra informações do pacote</td></tr>\n<tr><td><code>repos</code></td><td><code>lr</code></td><td>Lista os repositórios</td></tr>\n<tr><td><code>addrepo</code> / <code>removerepo</code></td><td><code>ar</code> / <code>rr</code></td><td>Adiciona e remove repositório</td></tr>\n<tr><td><code>list-updates</code></td><td><code>lu</code></td><td>Lista atualizações</td></tr>\n<tr><td><code>update</code></td><td><code>up</code></td><td>Atualiza os pacotes</td></tr>\n<tr><td><code>dist-upgrade</code></td><td><code>dup</code></td><td>Atualização de distribuição</td></tr>\n<tr><td><code>what-provides</code></td><td><code>wp</code></td><td>Pacote que fornece uma capacidade</td></tr>\n<tr><td><code>verify</code></td><td><code>ve</code></td><td>Verifica as dependências</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\"># zypper -n in tree\nThe following NEW package is going to be installed:\n  tree\n1 new package to install.\n(1/1) Installing: tree-1.7.0-150000.3.2.1.x86_64 [..done]\n$ zypper se -i tree\nS  | Name | Summary                | Type\n---+------+------------------------+--------\ni+ | tree | File listing as a tree | package\n$ rpm -qf /usr/bin/tree\ntree-1.7.0-150000.3.2.1.x86_64\n# zypper -n rm tree\n(1/1) Removing: tree-1.7.0-150000.3.2.1.x86_64 [..done]</code></pre>\n<p>O <code>-n</code> (<code>--non-interactive</code>) responde as perguntas automaticamente. A opção <code>-D</code> (<code>--dry-run</code>) do <code>install</code> só simula. O que o <code>zypper</code> instala vai para o mesmo banco do <code>rpm</code>, de modo que <code>rpm -q</code> e <code>rpm -qf</code> funcionam também no SUSE, como mostrado.</p>"
    }
  ],
  "examFocus": [
    "<code>rpm -qf</code>, <code>-ql</code>, <code>-qi</code>, <code>-qc</code>, <code>-qd</code>, <code>-qR</code>, <code>-qa</code> e a combinação com <code>-p</code> para arquivos <code>.rpm</code>.",
    "<code>-i</code> instala, <code>-U</code> atualiza ou instala, <code>-F</code> só atualiza, <code>-e</code> remove; o <code>rpm</code> não resolve dependências.",
    "<code>rpm -V</code> verifica arquivos (a saída lista o que mudou, como <code>S.5....T.</code>) e <code>rpm -K</code> verifica a assinatura.",
    "<code>rpm2cpio pacote.rpm | cpio -idmv</code> extrai o conteúdo sem instalar.",
    "Configuração do <code>yum</code>: <code>/etc/yum.conf</code> e <code>/etc/yum.repos.d/</code>; do <code>zypper</code>: <code>/etc/zypp/repos.d/</code>.",
    "Conhecer <code>yum install/remove/update/search/info/provides/repolist</code> e o equivalente do <code>zypper</code> (<code>in</code>, <code>rm</code>, <code>ref</code>, <code>se</code>, <code>lr</code>).",
    "Saber que o <code>dnf</code> substitui o <code>yum</code> nas versões atuais."
  ],
  "commonMistakes": [
    "Passar o nome do arquivo (<code>tree-1.8.0-10.el9.x86_64.rpm</code>) a <code>rpm -q</code>, <code>-e</code> ou <code>-V</code>: lá se usa o nome do pacote. Para o arquivo, é <code>-qp</code>.",
    "Usar <code>rpm -i</code> para uma atualização: ele não atualiza, só instala. A opção é <code>-U</code>.",
    "Esperar que o <code>rpm</code> baixe dependências.",
    "Confundir <code>-F</code> (só atualiza o que já existe) com <code>-U</code>.",
    "Esquecer o <code>-p</code> ao consultar um arquivo <code>.rpm</code>.",
    "Procurar os repositórios do <code>zypper</code> em <code>/etc/yum.repos.d</code>."
  ],
  "tools": [
    "rpm",
    "rpm2cpio",
    "/etc/yum.conf",
    "/etc/yum.repos.d/",
    "yum",
    "zypper"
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
      "title": "rpm(8)",
      "url": "https://man7.org/linux/man-pages/man8/rpm.8.html",
      "note": "Opções de consulta, instalação e verificação."
    },
    {
      "type": "man",
      "title": "rpm2cpio(8)",
      "url": "https://man7.org/linux/man-pages/man8/rpm2cpio.8.html",
      "note": "Extração de pacotes."
    },
    {
      "type": "doc",
      "title": "DNF Command Reference",
      "url": "https://dnf.readthedocs.io/en/latest/command_ref.html",
      "note": "Subcomandos do dnf (e do yum, seu alias)."
    },
    {
      "type": "doc",
      "title": "Guia do zypper (openSUSE)",
      "url": "https://documentation.suse.com/sles/15-SP6/html/SLES-all/cha-sw-cl.html",
      "note": "Subcomandos e repositórios."
    }
  ]
};

window.LESSON_CONTENT['lpi-102-6-virtualizacao'] = {
  "id": "lpi-102-6-virtualizacao",
  "title": "Linux como sistema convidado de virtualização",
  "tagline": "Máquinas virtuais, contêineres, IaaS e o que muda ao clonar uma imagem: drivers de convidado, chaves SSH do host e machine-id.",
  "tags": [
    "virtualização",
    "contêineres",
    "cloud-init"
  ],
  "intro": "Este objetivo tem <strong>peso 1</strong> e trata do Linux visto como <strong>convidado</strong> (<em>guest</em>): como se comporta em uma máquina virtual, em um contêiner e na nuvem. A prova cobra os conceitos (VM contra contêiner, IaaS, imagens, extensões do convidado) e o que precisa ser <strong>regenerado</strong> quando uma imagem é clonada, para que cada instância tenha identidade própria. Os testes aqui rodaram em um contêiner <code>debian:12</code>. O que depende de hipervisor e de nuvem real (iniciar uma VM, <em>cloud-init</em> numa instância) é conceitual.",
  "sections": [
    {
      "id": "vm",
      "title": "Máquina virtual",
      "body": "<p>Uma <strong>máquina virtual</strong> (VM) é um computador simulado por um <strong>hipervisor</strong>, com CPU, memória, disco e placa de rede virtuais, rodando <strong>o seu próprio kernel</strong> e um sistema operacional completo.</p>\n<table><thead><tr><th>Tipo de hipervisor</th><th>O que é</th><th>Exemplos</th></tr></thead><tbody>\n<tr><td>Tipo 1 (<em>bare metal</em>)</td><td>Roda direto no hardware</td><td>KVM (no kernel do Linux), Xen, VMware ESXi</td></tr>\n<tr><td>Tipo 2 (hospedado)</td><td>Roda como programa em um sistema operacional</td><td>VirtualBox, VMware Workstation</td></tr>\n</tbody></table>\n<p>Duas formas de virtualizar a CPU: a <strong>virtualização total</strong>, em que o convidado roda sem saber que está virtualizado, apoiada em recursos do processador (Intel VT-x, AMD-V), e a <strong>paravirtualização</strong>, em que o convidado sabe que é virtual e usa interfaces otimizadas (como os drivers <em>virtio</em> e o Xen PV).</p>"
    },
    {
      "id": "conteiner",
      "title": "Contêiner",
      "body": "<p>Um <strong>contêiner</strong> não tem kernel próprio: ele é um processo, ou grupo de processos, do <strong>kernel do host</strong>, isolado por dois recursos do kernel:</p>\n<ul><li><strong>namespaces</strong>: dão ao grupo uma visão própria de processos (<code>pid</code>), rede (<code>net</code>), pontos de montagem (<code>mnt</code>), nomes de máquina (<code>uts</code>), usuários, IPC e <code>cgroup</code>;</li><li><strong>cgroups</strong>: limitam e contam o uso de CPU, memória e E/S.</li></ul>\n<p>Dentro do contêiner usado nos testes, os <em>namespaces</em> do próprio processo aparecem em <code>/proc/self/ns</code>:</p>\n<pre><code class=\"language-console\">$ ls -l /proc/self/ns | awk '{print $9,$10,$11}'\ncgroup -&gt; cgroup:[4026533707]\nipc -&gt; ipc:[4026533705]\nmnt -&gt; mnt:[4026533703]\nnet -&gt; net:[4026533708]\npid -&gt; pid:[4026533706]</code></pre>\n<p>O número entre colchetes identifica o <em>namespace</em>; dois processos com o mesmo número compartilham a visão. Ao contrário de uma VM, o kernel mostrado em <code>uname -r</code> dentro do contêiner é o do host (nos testes, o mesmo do computador que os rodou).</p>\n<table><thead><tr><th>Aspecto</th><th>Máquina virtual</th><th>Contêiner</th></tr></thead><tbody>\n<tr><td>Kernel</td><td>Próprio, por VM</td><td>Compartilhado com o host</td></tr>\n<tr><td>Isolamento</td><td>Forte (hardware virtual)</td><td>Mais fraco (processos isolados)</td></tr>\n<tr><td>Início</td><td>Segundos a minutos</td><td>Milissegundos a segundos</td></tr>\n<tr><td>Peso</td><td>Imagem de disco completa</td><td>Camadas de sistema de arquivos</td></tr>\n<tr><td>Sistema convidado</td><td>Qualquer um (Windows, Linux, BSD)</td><td>Só o que roda no kernel do host (Linux)</td></tr>\n</tbody></table>\n<p>Os contêineres se dividem em duas famílias que o objetivo nomeia:</p>\n<table><thead><tr><th>Termo</th><th>Ideia</th><th>Exemplos</th></tr></thead><tbody>\n<tr><td><strong>Linux container</strong> (contêiner de sistema)</td><td>Simula um sistema inteiro, com <code>init</code> e vários serviços</td><td>LXC, LXD, systemd-nspawn</td></tr>\n<tr><td><strong>Application container</strong> (contêiner de aplicação)</td><td>Empacota uma só aplicação e suas dependências, um processo principal</td><td>Docker, Podman</td></tr>\n</tbody></table>"
    },
    {
      "id": "detect",
      "title": "Descobrir onde se está rodando",
      "body": "<p>Duas ferramentas respondem se o sistema está em VM ou contêiner. No contêiner de teste:</p>\n<pre><code class=\"language-console\">$ systemd-detect-virt\ndocker\n$ systemd-detect-virt --container\ndocker\n$ systemd-detect-virt --vm\nnone\n$ virt-what\ndocker</code></pre>\n<ul><li><code>systemd-detect-virt</code> devolve o nome (<code>kvm</code>, <code>vmware</code>, <code>docker</code>, <code>lxc</code>, <code>none</code>), com <code>-c</code> só para contêineres, <code>-v</code> só para VMs e <code>-r</code> para <em>chroot</em>. A opção <code>--list</code> mostra os tipos conhecidos.</li><li><code>virt-what</code> (pacote à parte) faz o mesmo, em geral como <em>root</em>.</li><li>O <code>lscpu</code> mostra o campo <code>Hypervisor vendor</code> quando o processador informa que está virtualizado, e <code>/proc/cpuinfo</code> traz a flag <code>hypervisor</code>. No teste ela não apareceu, porque o contêiner roda no host, sem hipervisor.</li><li>Em uma máquina com suporte a KVM, existe o dispositivo <code>/dev/kvm</code> (não existe no contêiner: <code>ls: cannot access '/dev/kvm'</code>).</li></ul>"
    },
    {
      "id": "guest",
      "title": "Drivers e extensões do convidado",
      "body": "<p>Um convidado roda melhor com <strong>drivers de convidado</strong> (<em>guest drivers</em>), que falam com o hipervisor em vez de simular hardware real e lento:</p>\n<ul><li><strong>virtio</strong> (disco, rede, balão de memória): o padrão no KVM; os módulos do kernel Linux se chamam <code>virtio_blk</code>, <code>virtio_net</code> e <code>virtio_balloon</code>.</li><li><strong>Extensões do convidado</strong> (<em>guest additions</em> no VirtualBox, <em>open-vm-tools</em> no VMware, <em>qemu-guest-agent</em> no KVM): um serviço dentro da VM que permite ao host desligar o convidado com segurança, sincronizar o relógio, copiar a área de transferência e ler informações como o endereço IP.</li></ul>\n<p>Sem esses drivers, a VM funciona, mas com disco e rede lentos e sem integração com o host.</p>"
    },
    {
      "id": "iaas",
      "title": "IaaS e a nuvem",
      "body": "<p>Na <strong>nuvem</strong>, o modelo <strong>IaaS</strong> (<em>Infrastructure as a Service</em>) entrega infraestrutura sob demanda: o provedor oferece <strong>instâncias</strong> (VMs), <strong>volumes</strong> de disco, <strong>redes</strong> virtuais, <strong>endereços IP</strong> e <strong>imagens</strong>. O cliente cuida do sistema operacional para cima. Em comparação, o PaaS entrega também a plataforma de execução e o SaaS entrega a aplicação pronta. Elementos que a prova associa ao IaaS:</p>\n<ul><li><strong>Imagem</strong> (<em>image</em>): um disco pré-instalado, a base para criar instâncias; no mundo Linux costuma ser <code>qcow2</code> (KVM), <code>vmdk</code> (VMware) ou <code>raw</code>.</li><li><strong>Instância</strong>: uma VM criada a partir de uma imagem, com um tamanho (CPU e memória) escolhido.</li><li><strong>Snapshot</strong>: cópia do estado de um disco.</li><li><strong>Par de chaves SSH</strong>: a chave pública do cliente é gravada na instância na criação, em vez de usar senha.</li><li><strong>Metadados</strong>: informações da instância (nome, rede, chave) servidas por um endereço interno do provedor.</li></ul>"
    },
    {
      "id": "clonar",
      "title": "O que muda ao clonar ou criar a partir de uma imagem",
      "body": "<p>Duas instâncias criadas da mesma imagem começam com <strong>os mesmos arquivos</strong>, inclusive os que deveriam ser únicos. Antes de a imagem ser usada como modelo (ou na primeira inicialização de cada clone), esses itens precisam ser apagados e regenerados:</p>\n<table><thead><tr><th>Item</th><th>Onde fica</th><th>Por que tem de ser único</th></tr></thead><tbody>\n<tr><td><strong>SSH host keys</strong></td><td><code>/etc/ssh/ssh_host_*</code></td><td>Identificam o servidor para quem se conecta. Se dois servidores tiverem a mesma chave, um invasor de um se passa pelo outro</td></tr>\n<tr><td><strong>machine-id</strong></td><td><code>/etc/machine-id</code></td><td>Identificador de 32 caracteres hexadecimais usado por <code>systemd</code>, <code>journald</code> e DHCP para reconhecer a máquina</td></tr>\n<tr><td><strong>D-Bus machine id</strong></td><td><code>/var/lib/dbus/machine-id</code></td><td>O mesmo identificador, usado pelo D-Bus (em muitas distribuições é um <em>link</em> para o <code>/etc/machine-id</code>)</td></tr>\n<tr><td>Nome da máquina</td><td><code>/etc/hostname</code></td><td>Evitar duas máquinas com o mesmo nome</td></tr>\n<tr><td>Endereço MAC e regras de rede</td><td>Interfaces e arquivos de rede</td><td>Duplicar o MAC gera conflito na rede</td></tr>\n<tr><td>Entropia e sementes aleatórias</td><td><code>/var/lib/systemd/random-seed</code> e similares</td><td>Clones com a mesma semente geram números previsíveis</td></tr>\n<tr><td>Senhas, chaves de usuário, <em>tokens</em></td><td>Home dos usuários</td><td>Credenciais duplicadas</td></tr>\n</tbody></table>\n<p>### SSH host keys No contêiner de teste, as três chaves do servidor SSH (RSA, ECDSA e ED25519) com seus pares públicos:</p>\n<pre><code class=\"language-console\">$ ls -l /etc/ssh/ssh_host_*\n-rw------- 1 root root  513 Dec  8 04:37 /etc/ssh/ssh_host_ecdsa_key\n-rw-r--r-- 1 root root  179 Dec  8 04:37 /etc/ssh/ssh_host_ecdsa_key.pub\n-rw------- 1 root root  411 Dec  8 04:37 /etc/ssh/ssh_host_ed25519_key\n-rw-r--r-- 1 root root   99 Dec  8 04:37 /etc/ssh/ssh_host_ed25519_key.pub\n-rw------- 1 root root 2602 Dec  8 04:37 /etc/ssh/ssh_host_rsa_key\n-rw-r--r-- 1 root root  571 Dec  8 04:37 /etc/ssh/ssh_host_rsa_key.pub\n$ ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub\n256 SHA256:fDZ2CtLvEHqVKkK+7oeHbm/C0QriQcahbKXhsVng1uM root@6498bfdc166a (ED25519)</code></pre>\n<p>As chaves <strong>privadas</strong> têm modo <code>600</code>. Para refazer o conjunto, apaga-se as chaves e roda-se o <code>ssh-keygen -A</code>, que cria todas as que faltam. A impressão digital muda:</p>\n<pre><code class=\"language-console\"># rm /etc/ssh/ssh_host_*\n# ssh-keygen -A\nssh-keygen: generating new host keys: RSA ECDSA ED25519\n$ ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub\n256 SHA256:0oxDG+jB92iiufqu1qMNczjmMRhFMdGQgIXEclUm5oc root@6498bfdc166a (ED25519)</code></pre>\n<p>No Debian, <code>dpkg-reconfigure openssh-server</code> faz o mesmo. Depois da troca, os clientes que já tinham o servidor em <code>~/.ssh/known_hosts</code> veem o aviso <code>REMOTE HOST IDENTIFICATION HAS CHANGED</code>, o que é esperado. ### machine-id e D-Bus</p>\n<pre><code class=\"language-console\">$ ls -l /etc/machine-id /var/lib/dbus/machine-id\n-r--r--r-- 1 root root 33 Dec  8 04:36 /etc/machine-id\n-rw-r--r-- 1 root root 33 Dec  8 04:37 /var/lib/dbus/machine-id\n$ cat /etc/machine-id\n03cf77841f0c4f73b36fbf8cfc799ce4\n$ dbus-uuidgen\nd9f3aec3724a13647acf45ed6b17898f</code></pre>\n<p>O arquivo tem 33 bytes: 32 caracteres hexadecimais e o fim de linha. O <code>dbus-uuidgen</code> gera um identificador novo; com <code>--ensure</code> cria o do D-Bus se não existir, e com <code>--get</code> lê o atual. Para regenerar o do systemd, esvazia-se o arquivo (ou apaga-se) e o sistema o recria no boot, ou usa-se <code>systemd-machine-id-setup</code>:</p>\n<pre><code class=\"language-console\"># rm /etc/machine-id\n# systemd-machine-id-setup\nInitializing machine ID from D-Bus machine ID.</code></pre>\n<p>Na saída acima, note que o <code>systemd-machine-id-setup</code> <strong>reaproveitou o identificador do D-Bus</strong>, porque o arquivo do D-Bus ainda existia com o mesmo valor. Por isso, ao preparar uma imagem, regeneram-se <em>os dois</em>: apaga-se <code>/etc/machine-id</code> e <code>/var/lib/dbus/machine-id</code> (ou deixa-se o segundo como link para o primeiro).</p>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>Se o <code>/etc/machine-id</code> for apagado do jeito errado, o sistema pode ficar sem identificador e falhar em serviços que dependem dele. Esvaziar o arquivo (deixando-o vazio, não removendo) faz o <code>systemd</code> gerar um novo no próximo boot.</div>"
    },
    {
      "id": "cloudinit",
      "title": "cloud-init",
      "body": "<p>O <strong>cloud-init</strong> é o programa padrão de inicialização de instâncias de nuvem: ele roda na primeira inicialização, lê os <strong>metadados</strong> e os <strong>dados de usuário</strong> do provedor (<em>user data</em>) e configura a instância: nome da máquina, chaves SSH, usuários, redes, pacotes e comandos. O exame pede só <strong>conhecer</strong> o cloud-init. No contêiner de teste, a versão e os subcomandos:</p>\n<pre><code class=\"language-console\">$ cloud-init --version\n/usr/bin/cloud-init 22.4.2\n$ cloud-init --help | sed -n 11,19p\nSubcommands:\n  {init,modules,single,query,dhclient-hook,features,analyze,devel,collect-logs,clean,status,schema}\n    init                Initialize cloud-init and perform initial modules.\n    modules             Activate modules using a given configuration key.\n    single              Run a single module.\n    query               Query standardized instance metadata from the command\n                        line.</code></pre>\n<p>A configuração fica em <code>/etc/cloud/cloud.cfg</code> e em <code>/etc/cloud/cloud.cfg.d/</code>. O <code>cloud.cfg</code> lista os módulos em três estágios (<code>cloud_init_modules</code>, <code>cloud_config_modules</code>, <code>cloud_final_modules</code>), entre eles <code>growpart</code> e <code>resizefs</code> (crescem a partição e o sistema de arquivos ao tamanho do disco da instância), <code>set-passwords</code> e <code>package-update-upgrade-install</code>. O comando <code>cloud-init clean</code> apaga o estado, de modo que a imagem se comporta como \"primeira inicialização\" na próxima vez. Isso o torna a forma moderna de resolver a maior parte da tabela da seção anterior: as chaves SSH do host e o <code>machine-id</code> são refeitos a cada instância nova.</p>\n<div class=\"callout\"><strong>NOTA</strong>O <code>cloud-init</code> só faz sentido em uma instância de nuvem com uma fonte de dados (<em>datasource</em>). Aqui só se verificaram a instalação e a ajuda; a execução completa fica conceitual.</div>"
    }
  ],
  "examFocus": [
    "Diferenciar VM (kernel próprio, hipervisor) de contêiner (kernel do host, <em>namespaces</em> e <em>cgroups</em>).",
    "Saber o par <em>Linux container</em> (sistema inteiro, LXC) e <em>application container</em> (uma aplicação, Docker).",
    "Conhecer drivers <em>virtio</em> e as extensões do convidado, e o que o IaaS oferece (instância, imagem, volume, rede).",
    "Listar o que fazer ao clonar: refazer as <strong>SSH host keys</strong> (<code>ssh-keygen -A</code>) e o <strong>machine-id</strong> (<code>/etc/machine-id</code> e D-Bus).",
    "Saber que o <code>cloud-init</code> automatiza a configuração na primeira inicialização.",
    "<code>systemd-detect-virt</code> descobre o ambiente."
  ],
  "commonMistakes": [
    "Esperar que um contêiner rode outro kernel: ele sempre usa o do host.",
    "Clonar uma VM sem regenerar as chaves do SSH nem o <code>machine-id</code>.",
    "Apagar só o <code>/etc/machine-id</code> e deixar o do D-Bus: o systemd pode reaproveitar o antigo.",
    "Confundir a imagem (modelo) com a instância (a VM em execução).",
    "Achar que o contêiner de aplicação equivale a um sistema completo: ele tem um processo principal."
  ],
  "tools": [
    "Virtual machine",
    "Linux container",
    "Application container",
    "Guest drivers",
    "SSH host keys",
    "D-Bus machine id"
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
      "title": "systemd-detect-virt(1)",
      "url": "https://manpages.debian.org/bookworm/systemd/systemd-detect-virt.1.en.html",
      "note": "Detecção de VM e contêiner."
    },
    {
      "type": "man",
      "title": "machine-id(5)",
      "url": "https://manpages.debian.org/bookworm/systemd/machine-id.5.en.html",
      "note": "Formato e regeneração do identificador."
    },
    {
      "type": "doc",
      "title": "cloud-init",
      "url": "https://cloudinit.readthedocs.io/en/latest/",
      "note": "Documentação oficial do cloud-init."
    },
    {
      "type": "man",
      "title": "namespaces(7)",
      "url": "https://manpages.debian.org/bookworm/manpages/namespaces.7.en.html",
      "note": "Isolamento em contêineres."
    }
  ]
};
