/* Conteúdo das lições, tópico 104 (6 lições)
   Schema de lição (detalhes no CONTRATO da missão): id, title, etapa, etapaName, time, tags, tagline, intro,
   sections[{id,title,body}], examFocus[], commonMistakes[], tools[], refs[{type,title,url,author,note}].
   Campos de etapa, tempo e peso vêm do catálogo (lessons.js) quando omitidos. Blocos de código:
   <pre><code class="language-bash|console|text|ini">...</code></pre>. */
window.LESSON_CONTENT = window.LESSON_CONTENT || {};

window.LESSON_CONTENT['lpi-104-1-particoes-fs'] = {
  "id": "lpi-104-1-particoes-fs",
  "title": "Criar partições e sistemas de arquivos",
  "tagline": "Particionar discos (MBR e GPT) com <code>fdisk</code>, <code>gdisk</code> e <code>parted</code>, e formatar com <code>mkfs</code> e <code>mkswap</code>, conhecendo ext, XFS, VFAT, exFAT e Btrfs.",
  "tags": [
    "fdisk",
    "gdisk",
    "parted",
    "mkfs"
  ],
  "intro": "Este objetivo tem <strong>peso 2</strong>. Depois de decidir o layout (lição 102.1), é preciso gravá-lo no disco: criar a <strong>tabela de partições</strong> e <strong>formatar</strong> cada partição com um sistema de arquivos. A prova cobra a diferença entre MBR e GPT, as ferramentas de particionamento, o <code>mkfs</code> e o <code>mkswap</code> e as características dos sistemas de arquivos. Tudo foi executado em <strong>imagens de disco</strong> (arquivos criados com <code>truncate</code>) em um contêiner <code>debian:12</code>, o que dispensa disco real e é seguro para treinar.",
  "sections": [
    {
      "id": "tabelas",
      "title": "MBR e GPT",
      "body": "<table><thead><tr><th>Característica</th><th>MBR (<em>dos</em>, DOS)</th><th>GPT</th></tr></thead><tbody>\n<tr><td>Tamanho máximo de disco</td><td>2 TiB</td><td>Praticamente ilimitado (zetabytes)</td></tr>\n<tr><td>Partições</td><td>4 primárias, ou 3 primárias + 1 <strong>estendida</strong> com partições <strong>lógicas</strong> (numeradas a partir de 5)</td><td>Até 128 por padrão, todas iguais</td></tr>\n<tr><td>Local da tabela</td><td>Primeiro setor (junto do boot code)</td><td>Início <strong>e fim</strong> do disco (cópia de segurança)</td></tr>\n<tr><td>Identificação</td><td>Código do tipo (1 byte, como <code>83</code>)</td><td>GUID do tipo e GUID único da partição, e nome</td></tr>\n<tr><td>Firmware típico</td><td>BIOS</td><td>UEFI (mas funciona com BIOS)</td></tr>\n<tr><td>Proteção</td><td>Nenhuma</td><td>Soma de verificação (CRC), tabela duplicada e um MBR \"protetor\"</td></tr>\n</tbody></table>\n<p>Os códigos de tipo mais cobrados no MBR: <code>83</code> Linux, <code>82</code> Linux swap, <code>5</code> estendida e <code>8e</code> Linux LVM. No GPT (códigos do <code>gdisk</code>): <code>8300</code> Linux, <code>8200</code> swap, <code>EF00</code> ESP e <code>EF02</code> BIOS boot. A lista completa sai de <code>sfdisk --list-types</code>.</p>"
    },
    {
      "id": "criar",
      "title": "Imagens de disco para treinar",
      "body": "<pre><code class=\"language-bash\">truncate -s 200M mbr.img     # arquivo esparso de 200 MiB</code></pre>\n<p>Os utilitários trabalham em um arquivo do mesmo modo que em um disco, e as partições aparecem como <code>mbr.img1</code>, <code>mbr.img2</code>, etc. nas listagens. Para obter um dispositivo de bloco de verdade a partir de uma imagem, usa-se <code>losetup</code> (lição 104.3).</p>"
    },
    {
      "id": "fdisk",
      "title": "fdisk: particionar MBR (e GPT)",
      "body": "<p>O <code>fdisk</code> é o particionador interativo padrão. Os comandos principais, dentro do programa:</p>\n<table><thead><tr><th>Tecla</th><th>Ação</th></tr></thead><tbody>\n<tr><td><code>m</code></td><td>Ajuda</td></tr>\n<tr><td><code>p</code></td><td>Imprime a tabela</td></tr>\n<tr><td><code>o</code></td><td>Cria uma tabela DOS (MBR) vazia</td></tr>\n<tr><td><code>g</code></td><td>Cria uma tabela GPT vazia</td></tr>\n<tr><td><code>n</code></td><td>Nova partição (tipo, número, primeiro e último setor)</td></tr>\n<tr><td><code>d</code></td><td>Apaga uma partição</td></tr>\n<tr><td><code>t</code></td><td>Muda o tipo</td></tr>\n<tr><td><code>a</code></td><td>Alterna a flag de partição ativa (boot, MBR)</td></tr>\n<tr><td><code>w</code></td><td><strong>Grava</strong> as alterações e sai</td></tr>\n<tr><td><code>q</code></td><td>Sai <strong>sem</strong> gravar</td></tr>\n</tbody></table>\n<p>Nada vai para o disco até o <code>w</code>. Como o <code>fdisk</code> lê a entrada padrão, uma sessão pode ser roteirizada. A sequência abaixo cria tabela DOS, uma primária de 60 MiB, outra de 40 MiB com tipo 82 (swap), uma estendida com o resto e uma lógica de 30 MiB:</p>\n<pre><code class=\"language-bash\">printf 'o\\nn\\np\\n1\\n\\n+60M\\nn\\np\\n2\\n\\n+40M\\nt\\n2\\n82\\nn\\ne\\n3\\n\\n\\nn\\n\\n+30M\\nw\\n' | fdisk mbr.img</code></pre>\n<p>O resultado, com <code>fdisk -l</code>:</p>\n<pre><code class=\"language-console\">$ fdisk -l mbr.img\nDisk mbr.img: 200 MiB, 209715200 bytes, 409600 sectors\nUnits: sectors of 1 * 512 = 512 bytes\nSector size (logical/physical): 512 bytes / 512 bytes\nDisklabel type: dos\nDisk identifier: 0x28b12433\n\nDevice     Boot  Start    End Sectors Size Id Type\nmbr.img1          2048 124927  122880  60M 83 Linux\nmbr.img2        124928 206847   81920  40M 82 Linux swap / Solaris\nmbr.img3        206848 409599  202752  99M  5 Extended\nmbr.img5        208896 270335   61440  30M 83 Linux</code></pre>\n<p>Pontos a notar: o primeiro setor livre é o <strong>2048</strong> (alinhamento de 1 MiB); a partição estendida (<code>mbr.img3</code>) é só um contêiner; a lógica começa em <code>mbr.img5</code>, porque 1 a 4 são reservados para as primárias. O <code>sfdisk</code> exporta e reimporta o layout em texto, útil para <strong>backup da tabela</strong> e para clonar o particionamento:</p>\n<pre><code class=\"language-console\">$ sfdisk -d mbr.img\nlabel: dos\nlabel-id: 0x28b12433\ndevice: mbr.img\nunit: sectors\nsector-size: 512\n\nmbr.img1 : start=        2048, size=      122880, type=83\nmbr.img2 : start=      124928, size=       81920, type=82\nmbr.img3 : start=      206848, size=      202752, type=5\nmbr.img5 : start=      208896, size=       61440, type=83</code></pre>\n<p>Para restaurar, <code>sfdisk disco &lt; tabela.txt</code>.</p>"
    },
    {
      "id": "gdisk",
      "title": "gdisk e sgdisk: GPT",
      "body": "<p>O <code>gdisk</code> é o <code>fdisk</code> do GPT (menus equivalentes: <code>n</code>, <code>d</code>, <code>t</code>, <code>p</code>, <code>w</code>), e o <code>sgdisk</code> é a versão para scripts. A criação de três partições (dados, swap e ESP) em uma só linha:</p>\n<pre><code class=\"language-console\">$ sgdisk -n1:0:+60M -t1:8300 -c1:dados -n2:0:+40M -t2:8200 -c2:troca -n3:0:0 -t3:EF00 -c3:esp gpt.img\nThe operation has completed successfully.\n$ gdisk -l gpt.img\nGPT fdisk (gdisk) version 1.0.9\n\nPartition table scan:\n  MBR: protective\n  BSD: not present\n  APM: not present\n  GPT: present\n\nFound valid GPT with protective MBR; using GPT.\nDisk gpt.img: 409600 sectors, 200.0 MiB\nSector size (logical): 512 bytes\nPartition table holds up to 128 entries\nFirst usable sector is 34, last usable sector is 409566\nPartitions will be aligned on 2048-sector boundaries</code></pre>\n<p>Em <code>-n1:0:+60M</code>, os campos são número, primeiro setor (<code>0</code> = o primeiro livre) e último setor (<code>+60M</code> = tamanho). <code>-t</code> define o tipo, <code>-c</code> o nome. Note <code>MBR: protective</code>: um MBR mínimo marca o disco todo como ocupado, para que ferramentas antigas não achem que ele está vazio.</p>"
    },
    {
      "id": "parted",
      "title": "parted",
      "body": "<p>O <code>parted</code> trabalha em MBR e GPT, com nome e rótulos, e aplica as mudanças <strong>na hora</strong> (não há \"gravar\" no fim). O modo <code>-s</code> (script) executa os comandos dados sem perguntar:</p>\n<pre><code class=\"language-console\">$ parted -s gpt.img print\nModel:  (file)\nDisk /tmp/gpt.img: 210MB\nSector size (logical/physical): 512B/512B\nPartition Table: gpt\nDisk Flags:\n\nNumber  Start   End     Size    File system  Name   Flags\n 1      1049kB  64.0MB  62.9MB               dados\n 2      64.0MB  106MB   41.9MB               troca  swap\n 3      106MB   210MB   104MB                esp    boot, esp</code></pre>\n<p>Criar uma tabela GPT com a ESP e uma partição para a raiz, de uma vez:</p>\n<pre><code class=\"language-bash\">parted -s p.img mklabel gpt mkpart esp fat32 1MiB 33MiB set 1 esp on mkpart raiz ext4 33MiB 100%</code></pre>\n<pre><code class=\"language-console\">$ parted -s p.img print\nNumber  Start   End     Size    File system  Name  Flags\n 1      1049kB  34.6MB  33.6MB               esp   boot, esp\n 2      34.6MB  105MB   70.2MB               raiz</code></pre>\n<p>Pontos de prova sobre o <code>parted</code>: <code>mklabel msdos|gpt</code> cria a tabela, <code>mkpart</code> cria a partição (o tipo de sistema de arquivos informado é só um rótulo, <strong>não formata</strong>), <code>set N flag on</code> muda flags (<code>boot</code>, <code>esp</code>, <code>swap</code>) e <code>rm N</code> apaga. O <code>fdisk</code> e o <code>gdisk</code> só alteram o disco no <code>w</code>; o <code>parted</code> altera a cada comando.</p>\n<div class=\"callout\"><strong>NOTA</strong>No contêiner, o <code>parted</code> imprimiu várias vezes <code>udevadm: not found</code>. É só ele tentando avisar o udev do sistema (que não existe no contêiner) de que a tabela mudou; o resultado no arquivo é correto.</div>\n<p>Depois de particionar um disco <em>real</em>, o kernel precisa reler a tabela: <code>partprobe</code> (ou <code>partx -u</code>) faz isso sem reiniciar.</p>"
    },
    {
      "id": "fs",
      "title": "Sistemas de arquivos",
      "body": "<table><thead><tr><th>Sistema</th><th>Pontos de prova</th></tr></thead><tbody>\n<tr><td><strong>ext2</strong></td><td>O clássico do Linux, <strong>sem journal</strong>. Uma verificação após queda de energia é lenta</td></tr>\n<tr><td><strong>ext3</strong></td><td>ext2 mais <em>journal</em></td></tr>\n<tr><td><strong>ext4</strong></td><td>O padrão em muitas distribuições. Journal, <em>extents</em>, volumes até 1 EiB e arquivos até 16 TiB</td></tr>\n<tr><td><strong>XFS</strong></td><td>Alto desempenho com arquivos grandes e muito paralelismo. Padrão do RHEL. <strong>Cresce mas não encolhe</strong></td></tr>\n<tr><td><strong>VFAT</strong> (FAT32)</td><td>Compatível com tudo, usado na ESP e em pendrives. Sem permissões Linux, arquivo limitado a 4 GiB</td></tr>\n<tr><td><strong>exFAT</strong></td><td>Sucessor do FAT para mídia removível, sem o limite de 4 GiB por arquivo; sem permissões Linux</td></tr>\n<tr><td><strong>Btrfs</strong></td><td>Copy-on-write, com subvolumes, instantâneos (<em>snapshots</em>), compressão, soma de verificação e vários dispositivos</td></tr>\n</tbody></table>\n<p>Um <strong>journal</strong> é um registro das mudanças que o sistema de arquivos pretende fazer, gravado antes. Após um desligamento brusco, o sistema refaz o registro em vez de varrer o disco todo.</p>"
    },
    {
      "id": "mkfs",
      "title": "mkfs: criar o sistema de arquivos",
      "body": "<p>O <code>mkfs</code> é um front-end que chama o programa certo para o tipo, o <code>mkfs.TIPO</code>:</p>\n<pre><code class=\"language-console\">$ mkfs --help | sed -n 1,12p\nUsage:\n mkfs [options] [-t &lt;type&gt;] [fs-options] &lt;device&gt; [&lt;size&gt;]\n\nMake a Linux filesystem.\n\nOptions:\n -t, --type=&lt;type&gt;  filesystem type; when unspecified, ext2 is used\n     fs-options     parameters for the real filesystem builder\n     &lt;device&gt;       path to the device to be used\n     &lt;size&gt;         number of blocks to be used on the device\n -V, --verbose      explain what is being done;</code></pre>\n<p>Sem <code>-t</code>, o tipo é <strong>ext2</strong>. <code>mkfs -t ext4 DISPOSITIVO</code> equivale a <code>mkfs.ext4 DISPOSITIVO</code>. Cada tipo tem opções próprias; a mais usada é o rótulo (<code>-L</code> em ext, XFS e Btrfs; <code>-n</code> em <code>mkfs.vfat</code>):</p>\n<pre><code class=\"language-bash\">mkfs.ext2  -q -L dext2 ext2.img\nmkfs.ext3  -q -L dext3 ext3.img\nmkfs.ext4  -q -L dext4 ext4.img\nmkfs.vfat  -n DADOS vfat.img\nmkfs.exfat -L DADOS exfat.img\nmkfs.xfs   -q -L dados xfs.img\nmkfs.btrfs -q -L dados btrfs.img</code></pre>\n<p>O <code>blkid</code> mostra o tipo, o rótulo e o <strong>UUID</strong> que cada um criou:</p>\n<pre><code class=\"language-console\">$ blkid ext2.img ext3.img ext4.img vfat.img exfat.img xfs.img btrfs.img\next2.img: LABEL=\"dext2\" UUID=\"7e382c00-7171-4269-af3d-b10b828f1c29\" BLOCK_SIZE=\"1024\" TYPE=\"ext2\"\next3.img: LABEL=\"dext3\" UUID=\"a4212327-e818-48e3-b4d8-341015062c53\" SEC_TYPE=\"ext2\" BLOCK_SIZE=\"1024\" TYPE=\"ext3\"\next4.img: LABEL=\"dext4\" UUID=\"d29b3ef5-42e5-4ebf-8512-30cb00abf92c\" BLOCK_SIZE=\"1024\" TYPE=\"ext4\"\nvfat.img: SEC_TYPE=\"msdos\" LABEL_FATBOOT=\"DADOS\" LABEL=\"DADOS\" UUID=\"A1D3-510A\" BLOCK_SIZE=\"512\" TYPE=\"vfat\"\nexfat.img: LABEL=\"DADOS\" UUID=\"6B5F-BA1D\" BLOCK_SIZE=\"512\" TYPE=\"exfat\" PTTYPE=\"dos\"\nxfs.img: LABEL=\"dados\" UUID=\"91aa05e4-d0f8-4950-afc0-1b21f9865d4f\" BLOCK_SIZE=\"512\" TYPE=\"xfs\"\nbtrfs.img: LABEL=\"dados\" UUID=\"4c1e7f00-8a2e-49c9-893f-670f2c4f9ef7\" ...</code></pre>\n<p>Dois detalhes: o UUID do FAT e do exFAT é curto (8 caracteres, número de série do volume), e o ext3 aparece com <code>SEC_TYPE=\"ext2\"</code> porque a estrutura é a do ext2 mais journal. O <code>file -s</code> também identifica um sistema de arquivos pelo conteúdo:</p>\n<pre><code class=\"language-console\">$ file -s ext4.img xfs.img\next4.img: Linux rev 1.0 ext4 filesystem data, UUID=d29b3ef5-42e5-4ebf-8512-30cb00abf92c, volume name \"dext4\" (extents) (64bit) ...\nxfs.img:  SGI XFS filesystem data (blksz 4096, inosz 512, v2 dirs)</code></pre>\n<p>A família ext também tem o <code>mke2fs</code>, base de <code>mkfs.ext2/3/4</code>: <code>mke2fs -t ext4 -L teste -m 1 arquivo 40M</code> cria (com <code>-m 1</code>, reserva só 1% dos blocos para o root, em vez de 5%) e, em um arquivo que ainda não existe, o cria com o tamanho indicado.</p>"
    },
    {
      "id": "btrfs",
      "title": "Btrfs: vários dispositivos, subvolumes e compressão",
      "body": "<p>O <strong>Btrfs</strong> junta o sistema de arquivos e a gestão de volumes. Verificado com duas imagens ligadas a dispositivos de loop (em contêiner <code>--privileged</code>). Para espelhar dados e metadados em dois dispositivos, usa-se <code>-d raid1 -m raid1</code>:</p>\n<pre><code class=\"language-console\"># mkfs.btrfs -q -f -d raid1 -m raid1 /dev/loop80 /dev/loop81\n# mount /dev/loop80 /mnt/b\n# btrfs filesystem show /mnt/b\nLabel: none  uuid: ee50e694-4098-4a78-bea6-e881d503adfb\n\tTotal devices 2 FS bytes used 144.00KiB\n\tdevid    1 size 300.00MiB used 104.00MiB path /dev/loop80\n\tdevid    2 size 300.00MiB used 104.00MiB path /dev/loop81\n# btrfs filesystem df /mnt/b\nData, RAID1: total=64.00MiB, used=0.00B\nSystem, RAID1: total=8.00MiB, used=16.00KiB\nMetadata, RAID1: total=32.00MiB, used=176.00KiB\nGlobalReserve, single: total=5.50MiB, used=0.00B</code></pre>\n<p>Um terceiro dispositivo se adiciona <strong>com o sistema de arquivos montado</strong>:</p>\n<pre><code class=\"language-console\"># btrfs device add /dev/loop82 /mnt/b\n# btrfs filesystem show /mnt/b\n\tTotal devices 3 FS bytes used 192.00KiB\n\tdevid    3 size 300.00MiB used 0.00B path /dev/loop82</code></pre>\n<p><strong>Subvolumes</strong> são árvores de arquivos independentes dentro do mesmo sistema de arquivos, e um <strong>snapshot</strong> é um subvolume que começa como cópia do outro:</p>\n<pre><code class=\"language-console\"># btrfs subvolume create /mnt/b/dados\nCreate subvolume '/mnt/b/dados'\n# btrfs subvolume create /mnt/b/backup\n# btrfs subvolume list /mnt/b\nID 256 gen 7 top level 5 path dados\nID 257 gen 7 top level 5 path backup\n# echo oi &gt; /mnt/b/dados/f\n# btrfs subvolume snapshot /mnt/b/dados /mnt/b/snap1\nCreate a snapshot of '/mnt/b/dados' in '/mnt/b/snap1'</code></pre>\n<p>Um subvolume pode ser montado sozinho com <code>-o subvol=dados</code>, e a compressão se liga na montagem, com <code>-o compress=zstd</code> (o <code>mount</code> mostrou <code>compress=zstd:3</code> nas opções). O <code>mkfs.btrfs</code> sem <code>-f</code> recusa sobrescrever um sistema de arquivos existente: <code>ERROR: ... appears to contain an existing filesystem (btrfs)</code>.</p>"
    },
    {
      "id": "swap",
      "title": "mkswap: criar o espaço de troca",
      "body": "<p>O <code>mkswap</code> prepara uma partição ou arquivo como swap:</p>\n<pre><code class=\"language-console\">$ mkswap -L troca swap.img\nSetting up swapspace version 1, size = 40 MiB (41938944 bytes)\nLABEL=troca, UUID=9e6c6dfb-be14-46b5-957d-fff2e34a3b8e\n$ blkid swap.img\nswap.img: LABEL=\"troca\" UUID=\"9e6c6dfb-be14-46b5-957d-fff2e34a3b8e\" TYPE=\"swap\"</code></pre>\n<p>Depois, <code>swapon</code> ativa e <code>swapoff</code> desativa; <code>swapon --show</code> lista. Com um arquivo de swap, o arquivo deve ter modo <code>600</code> e <strong>não ter buracos</strong> (como o criado por <code>truncate</code>): por isso o <code>mkswap</code> avisou <code>contains holes or other unsupported extents</code>. O jeito correto de criar um arquivo de swap é com <code>dd</code> ou <code>fallocate</code>. Para a swap ser montada no boot, vale a linha em <code>/etc/fstab</code> (lição 104.3), com o tipo <code>swap</code>.</p>"
    }
  ],
  "examFocus": [
    "MBR: 4 primárias ou 3 + 1 estendida com lógicas (a partir de 5), limite de 2 TiB; GPT: até 128 partições e discos grandes, com tabela duplicada.",
    "<code>fdisk</code> e <code>gdisk</code> só gravam no <code>w</code>; o <code>parted</code> grava na hora.",
    "Tipos: <code>83</code>/<code>8300</code> Linux, <code>82</code>/<code>8200</code> swap, <code>5</code> estendida, <code>EF00</code> ESP.",
    "Sem <code>-t</code>, o <code>mkfs</code> cria ext2.",
    "Ordem do trabalho: particionar, formatar (<code>mkfs</code> ou <code>mkswap</code>), montar (ou <code>swapon</code>).",
    "Reconhecer características: ext4 (journal e extents), XFS (não encolhe), VFAT e exFAT (sem permissões), Btrfs (subvolumes, <em>snapshots</em>, compressão, vários dispositivos).",
    "<code>blkid</code> mostra tipo, rótulo e UUID."
  ],
  "commonMistakes": [
    "Esquecer o <code>w</code> no <code>fdisk</code> e perder todo o trabalho.",
    "Passar a <strong>partição</strong> ao <code>fdisk</code> em vez do disco.",
    "Achar que o <code>mkpart</code> do <code>parted</code> formata: ele só cria a partição.",
    "Formatar com o <code>mkfs</code> o dispositivo errado.",
    "Tentar reduzir um XFS.",
    "Usar um arquivo de swap com buracos ou com permissões abertas.",
    "Passar <code>-L</code> ao <code>mkfs.vfat</code> (o rótulo é <code>-n</code>)."
  ],
  "tools": [
    "fdisk",
    "gdisk",
    "parted",
    "mkfs",
    "mkswap"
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
      "title": "fdisk(8)",
      "url": "https://manpages.debian.org/bookworm/fdisk/fdisk.8.en.html",
      "note": "Comandos do particionador interativo."
    },
    {
      "type": "man",
      "title": "gdisk(8)",
      "url": "https://manpages.debian.org/bookworm/gdisk/gdisk.8.en.html",
      "note": "GPT e comandos do gdisk."
    },
    {
      "type": "man",
      "title": "parted(8)",
      "url": "https://manpages.debian.org/bookworm/parted/parted.8.en.html",
      "note": "Comandos do parted."
    },
    {
      "type": "man",
      "title": "mkfs(8)",
      "url": "https://manpages.debian.org/bookworm/util-linux/mkfs.8.en.html",
      "note": "Front-end do mkfs."
    },
    {
      "type": "wiki",
      "title": "Btrfs",
      "url": "https://btrfs.readthedocs.io/en/latest/",
      "note": "Subvolumes, snapshots e compressão."
    }
  ]
};

window.LESSON_CONTENT['lpi-104-2-integridade-fs'] = {
  "id": "lpi-104-2-integridade-fs",
  "title": "Manter a integridade dos sistemas de arquivos",
  "tagline": "Verificar o espaço (<code>df</code>, <code>du</code>), checar e reparar (<code>fsck</code>, <code>e2fsck</code>, <code>xfs_repair</code>) e ajustar (<code>tune2fs</code>, <code>mke2fs</code>, <code>xfs_db</code>, <code>xfs_fsr</code>).",
  "tags": [
    "fsck",
    "tune2fs",
    "XFS",
    "df",
    "du"
  ],
  "intro": "Este objetivo tem <strong>peso 2</strong>. Um sistema de arquivos se danifica por queda de energia, falha de disco ou bug, e um disco cheio também derruba serviços. A prova cobra como medir o uso (<code>df</code>, <code>du</code>), como verificar e reparar ext e XFS, e como ajustar parâmetros dos ext (<code>tune2fs</code>) e inspecionar o XFS (<code>xfs_db</code>, <code>xfs_fsr</code>). Os testes rodaram em imagens de disco em <code>debian:12</code> (e2fsprogs 1.47.0 e xfsprogs).",
  "sections": [
    {
      "id": "df",
      "title": "df: espaço livre por sistema de arquivos",
      "body": "<p>O <code>df</code> mostra, por sistema de arquivos montado, o tamanho, o usado e o livre:</p>\n<pre><code class=\"language-console\">$ df -h /\nFilesystem      Size  Used Avail Use% Mounted on\noverlay         116G   87G   23G  80% /\n$ df -i /\nFilesystem      Inodes   IUsed   IFree IUse% Mounted on\noverlay        7749632 1103553 6646079   15% /\n$ df -T /\nFilesystem     Type    1K-blocks     Used Available Use% Mounted on\noverlay        overlay 121399984 91209144  23977876  80% /</code></pre>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-h</code></td><td>Tamanhos legíveis (K, M, G, potências de 1024)</td></tr>\n<tr><td><code>-H</code></td><td>O mesmo, com potências de 1000</td></tr>\n<tr><td><code>-i</code></td><td>Mostra <strong>inodes</strong> em vez de blocos</td></tr>\n<tr><td><code>-T</code></td><td>Inclui o <strong>tipo</strong> do sistema de arquivos</td></tr>\n<tr><td><code>-x TIPO</code></td><td>Exclui um tipo (ex.: <code>-x tmpfs</code>)</td></tr>\n<tr><td><code>--output=campos</code></td><td>Escolhe as colunas (<code>source,size,used,avail,pcent,target</code>)</td></tr>\n</tbody></table>\n<div class=\"callout tip\"><strong>DICA</strong>Um sistema de arquivos pode estar \"cheio\" por <strong>falta de inodes</strong> mesmo com espaço livre (muitos arquivos pequenos). Quando um programa reclama de \"No space left on device\" e o <code>df -h</code> mostra espaço, olhe o <code>df -i</code>.</div>"
    },
    {
      "id": "du",
      "title": "du: espaço usado por diretório",
      "body": "<p>O <code>du</code> soma o espaço que um diretório ocupa, percorrendo a árvore. Com uma estrutura criada para teste (<code>d/a/f</code> de 3 MiB e <code>d/b/g</code> de 1 MiB):</p>\n<pre><code class=\"language-console\">$ du -sh d\n4.1M\td\n$ du -h --max-depth=1 d\n1.1M\td/b\n3.1M\td/a\n4.1M\td\n$ du -sb d\n4206592\td</code></pre>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-s</code></td><td>Só o total (<em>summary</em>), sem os subdiretórios</td></tr>\n<tr><td><code>-h</code></td><td>Tamanhos legíveis</td></tr>\n<tr><td><code>-d N</code>, <code>--max-depth=N</code></td><td>Mostra até o nível N</td></tr>\n<tr><td><code>-b</code></td><td>Bytes; com <code>--apparent-size</code>, o tamanho aparente do conteúdo</td></tr>\n<tr><td><code>-c</code></td><td>Linha extra com o total geral</td></tr>\n<tr><td><code>-x</code></td><td>Não atravessa outros sistemas de arquivos</td></tr>\n</tbody></table>\n<div class=\"callout\"><strong>NOTA</strong>Combinar <code>-s</code> com <code>--max-depth</code> não faz sentido: o <code>du</code> avisa <code>summarizing conflicts with --max-depth=1</code> e recusa.</div>\n<p>A diferença entre os dois: o <code>df</code> consulta o <strong>sistema de arquivos</strong> (inclui espaço reservado, journal e arquivos apagados ainda abertos); o <code>du</code> soma os <strong>arquivos</strong> que enxerga. Os números podem divergir, e é a primeira pista para achar um arquivo apagado que um processo ainda mantém aberto.</p>"
    },
    {
      "id": "fsck",
      "title": "fsck: o front-end",
      "body": "<p>O <code>fsck</code> chama o verificador certo conforme o tipo (<code>fsck.ext4</code>, <code>fsck.xfs</code>, etc.). Os verificadores instalados:</p>\n<pre><code class=\"language-console\">$ ls /sbin | grep -E 'fsck|xfs_repair|xfs_fsr|e2fsck'\ne2fsck  fsck  fsck.cramfs  fsck.ext2  fsck.ext3  fsck.ext4  fsck.minix  fsck.xfs  xfs_fsr  xfs_repair</code></pre>\n<p>Opções gerais: <code>-N</code> mostra o que faria sem executar; <code>-t TIPO</code> limita ao tipo; <code>-A</code> verifica todos os sistemas do <code>/etc/fstab</code> (o que o boot faz, conforme o último campo do <code>fstab</code>); <code>-a</code> ou <code>-p</code> repara automaticamente o que for seguro; <code>-y</code> responde sim a tudo; <code>-n</code> só relata, sem alterar; <code>-f</code> força a verificação mesmo com o sistema marcado limpo. O <strong>código de saída</strong> do <code>fsck</code> é uma soma de bits: <code>0</code> sem erros, <code>1</code> erros corrigidos, <code>2</code> precisa reiniciar, <code>4</code> erros não corrigidos, <code>8</code> erro de operação, <code>16</code> erro de uso, <code>32</code> cancelado, <code>128</code> erro na biblioteca. No teste, um <code>e2fsck -f</code> sem terminal respondeu:</p>\n<pre><code class=\"language-console\">$ e2fsck -f e.img\ne2fsck 1.47.0 (5-Feb-2023)\ne2fsck: need terminal for interactive repairs\n$ echo $?\n8</code></pre>\n<p>Em um script, é preciso dizer o que fazer com os problemas: <code>-p</code> (reparo seguro), <code>-y</code> (sim a tudo) ou <code>-n</code> (nenhuma mudança).</p>"
    },
    {
      "id": "e2fsck",
      "title": "e2fsck: ext2, ext3 e ext4",
      "body": "<pre><code class=\"language-console\">$ e2fsck -f -p e.img\ndados: 11/12824 files (0.0% non-contiguous), 8363/51200 blocks\n$ e2fsck -fn e.img | tail -1\ndados: 11/12824 files (0.0% non-contiguous), 8363/51200 blocks</code></pre>\n<p>A última linha resume: arquivos usados e total de inodes, fragmentação e blocos usados e total. Com dano real, o <code>e2fsck</code> percorre as <strong>cinco passagens</strong>: 1 inodes, blocos e tamanhos; 2 estrutura de diretórios; 3 conectividade; 4 contagem de referências; 5 resumo dos grupos. Os arquivos sem dono são movidos para o diretório <code>lost+found</code> da raiz do sistema de arquivos. Um dano de teste, com bytes aleatórios no superbloco:</p>\n<pre><code class=\"language-console\">$ dd if=/dev/urandom of=e.img bs=1k seek=1 count=1 conv=notrunc\n$ e2fsck -fy e.img\nBlock bitmap differences:  +(8193--8450) +(24577--24834) +(40961--41218)\nFix? yes\nPadding at end of inode bitmap is not set. Fix? yes\nnovo: ***** FILE SYSTEM WAS MODIFIED *****\nnovo: 11/12824 files (0.0% non-contiguous), 8363/51200 blocks</code></pre>\n<p>### Superbloco danificado: usar uma cópia O <strong>superbloco</strong> descreve o sistema de arquivos; o ext guarda <strong>cópias de reserva</strong> em outros pontos. Se o principal for corrompido, o <code>e2fsck</code> tenta as cópias sozinho:</p>\n<pre><code class=\"language-console\">$ dd if=/dev/zero of=e.img bs=1k seek=1 count=1 conv=notrunc\n$ e2fsck -fy e.img\ne2fsck 1.47.0 (5-Feb-2023)\next2fs_open2: Bad magic number in super-block\ne2fsck: Superblock invalid, trying backup blocks...\nPass 1: Checking inodes, blocks, and sizes</code></pre>\n<p>Para apontar uma cópia manualmente, com a opção <code>-b</code>. Os locais saem do <code>dumpe2fs</code> (e também de <code>mke2fs -n</code>, que <strong>simula</strong> a criação sem alterar nada):</p>\n<pre><code class=\"language-console\">$ dumpe2fs e.img 2&gt;/dev/null | grep -i 'superblock at'\n  Primary superblock at 1, Group descriptors at 2-2\n  Backup superblock at 8193, Group descriptors at 8194-8194\n$ mke2fs -n -t ext4 e.img | head -4\nCreating filesystem with 51200 1k blocks and 12824 inodes\nSuperblock backups stored on blocks:\n$ e2fsck -fy -b 8193 e.img\nBlock bitmap differences: Group 1 block bitmap does not match checksum.\nFIXED.\ne.img: ***** FILE SYSTEM WAS MODIFIED *****\ne.img: 11/12824 files (0.0% non-contiguous), 8363/51200 blocks</code></pre>\n<p>O local das cópias depende do tamanho do bloco (com blocos de 1 KiB, a primeira cópia fica no bloco 8193; com 4 KiB, no 32768).</p>"
    },
    {
      "id": "tune2fs",
      "title": "tune2fs, dumpe2fs e mke2fs: parâmetros dos ext",
      "body": "<p>O <code>tune2fs</code> ajusta parâmetros de um sistema de arquivos ext2, ext3 ou ext4:</p>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-l</code></td><td>Lista o superbloco (parâmetros)</td></tr>\n<tr><td><code>-L ROTULO</code></td><td>Muda o rótulo</td></tr>\n<tr><td><code>-U UUID</code></td><td>Muda o UUID (<code>random</code> para gerar)</td></tr>\n<tr><td><code>-c N</code></td><td>Máximo de montagens entre verificações automáticas</td></tr>\n<tr><td><code>-i INTERVALO</code></td><td>Intervalo entre verificações (<code>d</code>, <code>w</code>, <code>m</code>)</td></tr>\n<tr><td><code>-m PERCENTUAL</code></td><td>Percentual de blocos reservados ao root</td></tr>\n<tr><td><code>-O RECURSO</code></td><td>Liga um recurso (<code>-O ^recurso</code> desliga)</td></tr>\n<tr><td><code>-j</code></td><td>Adiciona um <em>journal</em> (converte ext2 em ext3)</td></tr>\n<tr><td><code>-e COMPORTAMENTO</code></td><td>O que fazer em erro (<code>continue</code>, <code>remount-ro</code>, <code>panic</code>)</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ tune2fs -l e.img | head -12\ntune2fs 1.47.0 (5-Feb-2023)\nFilesystem volume name:   dados\nLast mounted on:          &lt;not available&gt;\nFilesystem UUID:          2d8d8ad3-d5e8-451b-9924-171d1eba0337\nFilesystem magic number:  0xEF53\nFilesystem revision #:    1 (dynamic)\nFilesystem features:      has_journal ext_attr resize_inode dir_index filetype extent 64bit flex_bg ...\nFilesystem state:         clean\nErrors behavior:          Continue\nFilesystem OS type:       Linux\nInode count:              12824\nBlock count:              51200\n$ tune2fs -c 30 -i 1m -L novo -m 1 e.img\nSetting maximal mount count to 30\nSetting interval between checks to 2592000 seconds\nSetting reserved blocks percentage to 1% (512 blocks)</code></pre>\n<p>O <code>dumpe2fs -h</code> mostra o mesmo que o <code>tune2fs -l</code>, e <code>dumpe2fs</code> sem <code>-h</code> acrescenta os grupos de blocos. O journal liga e desliga com <code>-O</code>:</p>\n<pre><code class=\"language-console\">$ tune2fs -O ^has_journal e.img\n$ tune2fs -O has_journal e.img\nCreating journal inode: done</code></pre>\n<p>O <code>mke2fs</code> (e os <code>mkfs.ext*</code>) aceita as opções que depois o <code>tune2fs</code> muda: <code>-L</code> rótulo, <code>-m</code> reserva, <code>-t</code> tipo, <code>-j</code> journal, <code>-b</code> tamanho do bloco e <code>-n</code> (simulação).</p>"
    },
    {
      "id": "xfs",
      "title": "XFS: xfs_repair, xfs_db e xfs_fsr",
      "body": "<p>O XFS tem verificador próprio, e o <code>fsck.xfs</code> <strong>não faz nada</strong>: ele só imprime uma mensagem apontando para o <code>xfs_repair</code> e sai com código 0.</p>\n<pre><code class=\"language-console\">$ fsck.xfs x.img\nIf you wish to check the consistency of an XFS filesystem or\nrepair a damaged filesystem, see xfs_repair(8).\n$ echo $?\n0</code></pre>\n<p>O <code>xfs_repair</code> verifica e repara um XFS <strong>desmontado</strong>. Com <code>-n</code> (<em>no modify</em>) ele só verifica:</p>\n<pre><code class=\"language-console\">$ xfs_repair -n x.img\n...\nPhase 6 - check inode connectivity...\n        - traversing filesystem ...\n        - traversal finished ...\n        - moving disconnected inodes to lost+found ...\nPhase 7 - verify link counts...\nNo modify flag set, skipping filesystem flush and exiting.\n$ xfs_repair x.img\n...\nPhase 7 - verify and correct link counts...\ndone</code></pre>\n<p>O reparo tem sete fases (superbloco, mapa de blocos, inodes, conexões, diretórios...). Se o log estiver sujo, o XFS exige que primeiro se monte e desmonte para o log ser reproduzido (ou, em último caso, <code>xfs_repair -L</code> descarta o log, com perda de mudanças recentes). O <code>xfs_db</code> é o depurador do XFS. Aqui, em modo somente leitura (<code>-r</code>), serve para ler o superbloco e campos específicos:</p>\n<pre><code class=\"language-console\">$ xfs_db -r -c 'sb 0' -c 'print blocksize' -c 'print dblocks' x.img\nblocksize = 4096\ndblocks = 76800\n$ xfs_db -r -c label x.img\nlabel = \"xdados\"\n$ xfs_admin -l x.img\nlabel = \"xdados\"</code></pre>\n<p>O comando <code>sb 0</code> posiciona no superbloco do grupo 0 e <code>print</code> lista campos (<code>magicnum = 0x58465342</code>, que é o texto \"XFSB\"). Para <strong>mudar</strong> o rótulo, usa-se <code>xfs_admin -L NOVO dispositivo</code> (o <code>tune2fs</code> não funciona em XFS). O <code>xfs_fsr</code> faz a <strong>desfragmentação</strong> online do XFS (o <em>reorganizador</em> de sistema de arquivos). A sintaxe:</p>\n<pre><code class=\"language-console\">$ xfs_fsr -h\nUsage: xfs_fsr [-d] [-v] [-g] [-t time] [-p passes] [-f leftf] [-m mtab]\n       xfs_fsr [-d] [-v] [-g] xfsdev | dir | file ...</code></pre>\n<p>Os dados são reescritos em extensões contíguas; ele funciona com o sistema montado. O <code>xfs_fsr</code> sem argumentos percorre os XFS do <code>/etc/mtab</code>, por tempo limitado. Os ext não têm equivalente comum: o ext4 se defragmenta em geral com <code>e4defrag</code>.</p>"
    }
  ],
  "examFocus": [
    "<code>df</code> mede o sistema de arquivos; <code>du</code> mede arquivos e diretórios; <code>df -i</code> mostra inodes.",
    "Verificar só <strong>desmontado</strong>; <code>fsck</code> chama o verificador do tipo; <code>-n</code>, <code>-p</code> e <code>-y</code> definem a atitude.",
    "<code>e2fsck -b N</code> usa um superbloco de reserva; <code>mke2fs -n</code> e <code>dumpe2fs</code> mostram onde ficam.",
    "<code>tune2fs</code> só serve para a família ext; <code>-l</code>, <code>-L</code>, <code>-c</code>, <code>-i</code>, <code>-m</code>, <code>-O</code>.",
    "No XFS: <code>xfs_repair</code> repara (e <code>-n</code> só verifica), <code>xfs_db</code> inspeciona, <code>xfs_fsr</code> desfragmenta, <code>xfs_admin</code> muda rótulo e UUID.",
    "<code>fsck.xfs</code> não repara nada."
  ],
  "commonMistakes": [
    "Rodar <code>fsck</code> em sistema montado e em uso.",
    "Usar <code>tune2fs</code> ou <code>e2fsck</code> em XFS.",
    "Esquecer o <code>-y</code> ou o <code>-p</code> em script e achar que o <code>e2fsck</code> travou ou falhou (ele sai com 8, \"need terminal for interactive repairs\").",
    "Combinar <code>du -s</code> com <code>--max-depth</code>.",
    "Achar que \"disco cheio\" é só espaço: pode ser falta de inodes.",
    "Confiar em <code>fsck.xfs</code> para reparar um XFS."
  ],
  "tools": [
    "du",
    "df",
    "fsck",
    "e2fsck",
    "mke2fs",
    "tune2fs",
    "xfs_repair",
    "xfs_fsr",
    "xfs_db"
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
      "title": "e2fsck(8)",
      "url": "https://manpages.debian.org/bookworm/e2fsprogs/e2fsck.8.en.html",
      "note": "Passagens e opções."
    },
    {
      "type": "man",
      "title": "tune2fs(8)",
      "url": "https://manpages.debian.org/bookworm/e2fsprogs/tune2fs.8.en.html",
      "note": "Ajustes dos sistemas ext."
    },
    {
      "type": "man",
      "title": "xfs_repair(8)",
      "url": "https://manpages.debian.org/bookworm/xfsprogs/xfs_repair.8.en.html",
      "note": "Reparo do XFS."
    },
    {
      "type": "man",
      "title": "xfs_db(8)",
      "url": "https://manpages.debian.org/bookworm/xfsprogs/xfs_db.8.en.html",
      "note": "Depurador do XFS."
    },
    {
      "type": "man",
      "title": "df(1)",
      "url": "https://manpages.debian.org/bookworm/coreutils/df.1.en.html",
      "note": "Opções do df e du."
    }
  ]
};

window.LESSON_CONTENT['lpi-104-3-montagem'] = {
  "id": "lpi-104-3-montagem",
  "title": "Controlar a montagem e desmontagem dos sistemas de arquivos",
  "tagline": "Montar e desmontar com <code>mount</code> e <code>umount</code>, identificar por rótulo e UUID (<code>blkid</code>, <code>lsblk</code>), configurar o <code>/etc/fstab</code> e entender as unidades de montagem do systemd.",
  "tags": [
    "mount",
    "fstab",
    "blkid",
    "lsblk"
  ],
  "intro": "Este objetivo tem <strong>peso 3</strong>. Um sistema de arquivos só é acessível depois de <strong>montado</strong> em um diretório. A prova cobra o uso manual do <code>mount</code>, o formato das seis colunas do <code>/etc/fstab</code>, as opções de montagem, a identificação por rótulo e UUID e a montagem automática no boot. Os testes rodaram em imagens de disco ligadas a dispositivos de loop, em um contêiner <code>debian:12</code> com <code>--privileged</code> (necessário só para os dispositivos de loop). O systemd como PID 1 (unidades <code>.mount</code> e <code>.automount</code>) fica conceitual.",
  "sections": [
    {
      "id": "conceito",
      "title": "Ponto de montagem",
      "body": "<p>Em Linux, todos os arquivos estão em uma <strong>única árvore</strong> que começa em <code>/</code>. Cada sistema de arquivos adicional é <strong>encaixado</strong> em um diretório existente (o <strong>ponto de montagem</strong>), e o conteúdo prévio do diretório fica escondido enquanto houver montagem ali. Convenções: <code>/mnt</code> para montagens temporárias manuais e <code>/media</code> para mídia removível (o ambiente gráfico monta ali, em <code>/media/USUARIO/ROTULO</code>).</p>\n<pre><code class=\"language-console\">$ ls -ld /media /mnt\ndrwxr-xr-x 2 root root 4096 Nov 23 00:00 /media\ndrwxr-xr-x 1 root root 4096 Dec  8 04:26 /mnt</code></pre>"
    },
    {
      "id": "ident",
      "title": "Identificar: blkid e lsblk",
      "body": "<p>Nomes como <code>/dev/sdb1</code> <strong>mudam</strong> conforme a ordem em que os discos são detectados. Por isso se prefere identificar o sistema de arquivos pelo <strong>rótulo</strong> (<em>label</em>) ou pelo <strong>UUID</strong>, que acompanham o sistema de arquivos. O <code>blkid</code> mostra ambos:</p>\n<pre><code class=\"language-console\">$ blkid /dev/loop90 /dev/loop91\n/dev/loop90: LABEL=\"dados\" UUID=\"a04d0a42-ef51-498d-912f-db2325072066\" BLOCK_SIZE=\"1024\" TYPE=\"ext4\"\n/dev/loop91: LABEL=\"backup\" UUID=\"04bf229a-6ec8-4fd3-91d9-cb679c0e95c8\" BLOCK_SIZE=\"1024\" TYPE=\"ext4\"\n$ blkid -o value -s UUID /dev/loop90\na04d0a42-ef51-498d-912f-db2325072066</code></pre>\n<p>A opção <code>-s</code> escolhe o campo e <code>-o value</code> imprime só o valor, útil em scripts. O <code>lsblk</code> mostra a árvore de dispositivos de bloco com tamanho e pontos de montagem:</p>\n<pre><code class=\"language-console\">$ lsblk /dev/loop90\nNAME   MAJ:MIN RM SIZE RO TYPE MOUNTPOINTS\nloop90   7:90   0  50M  0 loop /mnt/dados</code></pre>\n<p>Na mesma linha, <code>lsblk -f</code> (<code>--fs</code>) acrescenta tipo, rótulo e UUID, e <code>-o</code> escolhe as colunas (<code>NAME,FSTYPE,LABEL,UUID,SIZE,MOUNTPOINTS</code>). Nos contêineres, essas colunas apareceram em branco porque o <code>lsblk</code> lê as informações do banco do <code>udev</code>, que não existe ali; no sistema real elas são preenchidas. Outras fontes: <code>ls -l /dev/disk/by-uuid</code> e <code>/dev/disk/by-label</code> são links criados pelo udev para os dispositivos.</p>"
    },
    {
      "id": "mount",
      "title": "mount: montar manualmente",
      "body": "<pre><code class=\"language-console\"># mount /dev/loop90 /mnt/dados\n# mount | grep dados\n/dev/loop90 on /mnt/dados type ext4 (rw,relatime)\n# findmnt /mnt/dados\nTARGET     SOURCE      FSTYPE OPTIONS\n/mnt/dados /dev/loop90 ext4   rw,relatime\n# df -h /mnt/dados\nFilesystem      Size  Used Avail Use% Mounted on\n/dev/loop90      42M   14K   39M   1% /mnt/dados</code></pre>\n<p>O <code>mount</code> sem argumentos lista todos os sistemas montados; <code>findmnt</code> mostra o mesmo em formato de árvore e aceita o alvo. As opções da ajuda do comando:</p>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-a</code>, <code>--all</code></td><td>Monta tudo do <code>/etc/fstab</code> (exceto <code>noauto</code>)</td></tr>\n<tr><td><code>-t TIPO</code></td><td>Tipo do sistema de arquivos (em geral é detectado sozinho)</td></tr>\n<tr><td><code>-o OPÇÕES</code></td><td>Lista de opções separadas por vírgula</td></tr>\n<tr><td><code>-r</code></td><td>Somente leitura (<code>-o ro</code>)</td></tr>\n<tr><td><code>-l</code></td><td>Mostra também os rótulos</td></tr>\n<tr><td><code>-f</code></td><td>Simulação (<em>fake</em>): não chama o kernel</td></tr>\n<tr><td><code>-L ROTULO</code>, <code>-U UUID</code></td><td>Monta pelo rótulo ou pelo UUID</td></tr>\n<tr><td><code>-o remount</code></td><td>Muda as opções de algo já montado</td></tr>\n<tr><td><code>--bind</code></td><td>Mostra um diretório em outro lugar</td></tr>\n</tbody></table>\n<p>Montar por rótulo e por UUID, no lugar do nome do dispositivo:</p>\n<pre><code class=\"language-console\"># mount LABEL=dados /mnt/dados\n# mount UUID=a04d0a42-ef51-498d-912f-db2325072066 /mnt/dados</code></pre>\n<p>Montar somente leitura e depois remontar com escrita, sem desmontar:</p>\n<pre><code class=\"language-console\"># mount -t ext4 -o ro LABEL=backup /mnt/backup\n# touch /mnt/backup/x\ntouch: cannot touch '/mnt/backup/x': Read-only file system\n# mount -o remount,rw /mnt/backup\n# touch /mnt/backup/x &amp;&amp; echo gravou\ngravou</code></pre>\n<p>Com <code>-o loop</code>, o <code>mount</code> prepara um dispositivo de loop sozinho e monta um <strong>arquivo</strong> de imagem:</p>\n<pre><code class=\"language-console\"># mount -o loop,ro d1.img /mnt/dados\n# findmnt /mnt/dados\nTARGET     SOURCE      FSTYPE OPTIONS\n/mnt/dados /dev/loop33 ext4   ro,relatime</code></pre>\n<p>Tentar montar o mesmo dispositivo duas vezes falha: <code>mount: /mnt/dados: /dev/loop90 already mounted on /mnt/dados.</code></p>"
    },
    {
      "id": "opcoes",
      "title": "Opções de montagem comuns",
      "body": "<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>defaults</code></td><td>Conjunto padrão: <code>rw</code>, <code>suid</code>, <code>dev</code>, <code>exec</code>, <code>auto</code>, <code>nouser</code>, <code>async</code></td></tr>\n<tr><td><code>ro</code> / <code>rw</code></td><td>Somente leitura / leitura e escrita</td></tr>\n<tr><td><code>noexec</code></td><td>Não permite executar programas ali</td></tr>\n<tr><td><code>nosuid</code></td><td>Ignora os bits suid e sgid (lição 104.5)</td></tr>\n<tr><td><code>nodev</code></td><td>Ignora arquivos de dispositivo</td></tr>\n<tr><td><code>noatime</code></td><td>Não grava o horário de acesso (menos escrita em disco)</td></tr>\n<tr><td><code>sync</code> / <code>async</code></td><td>Escrita síncrona ou em segundo plano</td></tr>\n<tr><td><code>auto</code> / <code>noauto</code></td><td>Monta (ou não) com <code>mount -a</code> e no boot</td></tr>\n<tr><td><code>user</code></td><td>Permite que um <strong>usuário comum</strong> monte (e só ele desmonte)</td></tr>\n<tr><td><code>users</code></td><td>Qualquer usuário monta e desmonta</td></tr>\n<tr><td><code>owner</code></td><td>Quem for dono do dispositivo pode montar</td></tr>\n<tr><td><code>_netdev</code></td><td>Precisa da rede (NFS, iSCSI)</td></tr>\n<tr><td><code>remount</code></td><td>Remonta com opções novas</td></tr>\n</tbody></table>"
    },
    {
      "id": "umount",
      "title": "umount: desmontar",
      "body": "<pre><code class=\"language-console\"># umount /mnt/dados\numount: /mnt/dados: target is busy.\n$ fuser -vm /mnt/dados\n                     USER        PID ACCESS COMMAND\n/mnt/dados:          root     kernel mount /mnt/dados\n                     root        197 ..c.. sleep</code></pre>\n<p>O <code>umount</code> não desmonta enquanto algum processo usa o sistema de arquivos: o erro é <code>target is busy</code> e o código de saída é 32. No exemplo, o <code>fuser</code> revelou um processo <code>sleep</code> com o diretório atual (<code>c</code> em <code>ACCESS</code>) dentro do ponto de montagem. Outras ferramentas: <code>lsof +f -- /mnt/dados</code> e <code>fuser -k</code> (que <strong>mata</strong> os processos). Depois de terminar o processo, o <code>umount</code> funciona. Outras opções da ajuda do <code>umount</code>:</p>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-a</code></td><td>Desmonta tudo (do <code>/etc/mtab</code>)</td></tr>\n<tr><td><code>-l</code></td><td><em>Lazy</em>: desconecta já e limpa quando ninguém mais usar</td></tr>\n<tr><td><code>-f</code></td><td>Força (para rede inalcançável)</td></tr>\n<tr><td><code>-r</code></td><td>Se não conseguir, remonta somente leitura</td></tr>\n<tr><td><code>-R</code></td><td>Recursivo: desmonta o alvo e o que estiver montado sob ele</td></tr>\n<tr><td><code>-t TIPO</code></td><td>Só os desse tipo</td></tr>\n</tbody></table>\n<p>Antes de remover um pendrive, o <code>umount</code> grava as escritas pendentes; sem ele, há risco de perda de dados.</p>"
    },
    {
      "id": "fstab",
      "title": "/etc/fstab: montagem automática",
      "body": "<p>O <code>/etc/fstab</code> descreve o que montar no boot e os atalhos para o <code>mount</code>. Cada linha tem <strong>seis campos</strong>:</p>\n<pre><code class=\"language-ini\"># &lt;file system&gt;  &lt;mount point&gt;  &lt;type&gt;  &lt;options&gt;        &lt;dump&gt; &lt;pass&gt;\nLABEL=dados      /mnt/dados     ext4    defaults         0      2\nUUID=04bf229a-6ec8-4fd3-91d9-cb679c0e95c8  /mnt/backup  ext4  noauto,ro,user  0  0</code></pre>\n<table><thead><tr><th>Campo</th><th>Significado</th></tr></thead><tbody>\n<tr><td>1. <em>file system</em></td><td>O dispositivo: <code>/dev/sdb1</code>, <code>LABEL=...</code>, <code>UUID=...</code> (ou <code>PARTUUID=...</code>)</td></tr>\n<tr><td>2. <em>mount point</em></td><td>Diretório de montagem (para swap, <code>none</code>)</td></tr>\n<tr><td>3. <em>type</em></td><td>Tipo (<code>ext4</code>, <code>xfs</code>, <code>vfat</code>, <code>swap</code>, <code>nfs</code>...)</td></tr>\n<tr><td>4. <em>options</em></td><td>Opções separadas por vírgula</td></tr>\n<tr><td>5. <em>dump</em></td><td><code>0</code> ou <code>1</code>: se o <code>dump</code> deve fazer backup (quase sempre 0)</td></tr>\n<tr><td>6. <em>pass</em></td><td>Ordem de verificação no boot: <code>0</code> nunca, <code>1</code> raiz, <code>2</code> os demais</td></tr>\n</tbody></table>\n<p>Com a entrada pronta, o <code>mount</code> tira as informações do arquivo. <code>mount -a</code> monta tudo que não é <code>noauto</code>, e basta o ponto de montagem para o resto:</p>\n<pre><code class=\"language-console\"># mount -a\n# mount | grep dados\n/dev/loop90 on /mnt/dados type ext4 (rw,relatime)\n# mount /mnt/backup\n# mount | grep backup\n/dev/loop91 on /mnt/backup type ext4 (ro,nosuid,nodev,noexec,relatime,user)\n$ findmnt --fstab\nTARGET      SOURCE                                    FSTYPE OPTIONS\n/mnt/dados  LABEL=dados                               ext4   defaults\n/mnt/backup UUID=04bf229a-6ec8-4fd3-91d9-cb679c0e95c8 ext4   noauto,ro,user</code></pre>\n<p>Dois detalhes da execução acima: <code>noauto</code> manteve o <code>/mnt/backup</code> fora do <code>mount -a</code> (só entrou depois do comando explícito) e a opção <code>user</code> implicou <code>nosuid</code>, <code>nodev</code> e <code>noexec</code> (por segurança, quando um usuário comum monta). O <code>/etc/mtab</code> aqui é um <em>link</em> para <code>/proc/mounts</code>:</p>\n<pre><code class=\"language-console\">$ ls -l /etc/mtab\nlrwxrwxrwx 1 root root 12 Dec  8 04:26 /etc/mtab -&gt; /proc/mounts</code></pre>\n<div class=\"callout tip\"><strong>DICA</strong>Erro no <code>fstab</code> pode impedir o boot. Depois de editar, teste com <code>mount -a</code> antes de reiniciar, e use <code>nofail</code> em montagens não essenciais.</div>"
    },
    {
      "id": "swap",
      "title": "Swap no fstab",
      "body": "<p>Uma partição de swap entra no <code>fstab</code> com o tipo <code>swap</code> e o ponto de montagem <code>none</code> (exemplo): <code>UUID=... none swap sw 0 0</code>. Os comandos <code>swapon -a</code> e <code>swapoff -a</code> ativam e desativam toda a swap do <code>fstab</code>.</p>"
    },
    {
      "id": "removivel",
      "title": "Mídia removível e usuários comuns",
      "body": "<p>Em ambiente gráfico, o sistema monta pendrives e discos USB automaticamente em <code>/media/USUARIO/ROTULO</code>, por meio do <em>udisks</em>. Pela linha de comando, um usuário comum só consegue montar se o dispositivo estiver no <code>fstab</code> com <code>user</code> (ou <code>users</code>), como mostrado acima, e só consegue desmontar o que ele mesmo montou (com <code>user</code>).</p>"
    },
    {
      "id": "systemd",
      "title": "Unidades de montagem do systemd",
      "body": "<p>No systemd, cada ponto de montagem é uma <strong>unidade</strong> do tipo <code>.mount</code>. O nome vem do caminho, com <code>/</code> trocado por <code>-</code>: <code>/mnt/dados</code> vira <code>mnt-dados.mount</code>. O systemd <strong>gera as unidades a partir do <code>/etc/fstab</code></strong> no boot (via <code>systemd-fstab-generator</code>), por isso o <code>fstab</code> continua valendo. Pode-se também escrever a unidade à mão em <code>/etc/systemd/system/</code>. Outros recursos que aparecem em opções do <code>fstab</code> e na prova:</p>\n<ul><li><code>x-systemd.automount</code> cria uma unidade <code>.automount</code>: o sistema de arquivos só é montado no primeiro acesso.</li><li><code>x-systemd.device-timeout=</code> e <code>nofail</code> evitam que o boot espere para sempre um disco ausente.</li><li><code>systemctl list-units --type=mount</code> lista as unidades de montagem; <code>systemctl status mnt-dados.mount</code> mostra o estado.</li></ul>\n<p>Este comportamento depende do systemd como processo 1, que não é possível reproduzir em contêiner; aqui só se conhecem os nomes e o papel de cada coisa.</p>"
    }
  ],
  "examFocus": [
    "Saber as seis colunas do <code>/etc/fstab</code>, em ordem, e o significado de <code>dump</code> e <code>pass</code>.",
    "<code>mount -a</code> monta o <code>fstab</code>; <code>noauto</code> impede a montagem automática; <code>user</code> deixa o usuário comum montar.",
    "Montar por <code>LABEL=</code> e <code>UUID=</code> e obter esses valores com <code>blkid</code> e <code>lsblk -f</code>.",
    "<code>umount</code> falha com \"target is busy\": achar o processo com <code>fuser -vm</code> ou <code>lsof</code>.",
    "<code>mount -o remount,rw</code> altera sem desmontar; <code>-o loop</code> monta um arquivo de imagem.",
    "Mídia removível: <code>/media</code>; montagens manuais: <code>/mnt</code>.",
    "O systemd gera unidades <code>.mount</code> do <code>fstab</code> e oferece <code>.automount</code>."
  ],
  "commonMistakes": [
    "Montar sobre um diretório com arquivos e achar que eles sumiram: ficam escondidos até desmontar.",
    "Usar o nome do dispositivo (<code>/dev/sdb1</code>) no <code>fstab</code> de disco removível ou que muda de ordem: prefira UUID.",
    "Errar a ordem ou o número dos seis campos do <code>fstab</code>.",
    "Desmontar com o terminal dentro do ponto de montagem (o diretório atual conta como uso).",
    "Retirar o pendrive sem <code>umount</code>.",
    "Esquecer o <code>nofail</code> e travar o boot por um disco ausente."
  ],
  "tools": [
    "/etc/fstab",
    "/media/",
    "mount",
    "umount",
    "blkid",
    "lsblk"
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
      "title": "mount(8)",
      "url": "https://manpages.debian.org/bookworm/mount/mount.8.en.html",
      "note": "Opções e fstab."
    },
    {
      "type": "man",
      "title": "fstab(5)",
      "url": "https://manpages.debian.org/bookworm/mount/fstab.5.en.html",
      "note": "Formato dos seis campos."
    },
    {
      "type": "man",
      "title": "blkid(8)",
      "url": "https://manpages.debian.org/bookworm/util-linux/blkid.8.en.html",
      "note": "Rótulo e UUID."
    },
    {
      "type": "man",
      "title": "systemd.mount(5)",
      "url": "https://manpages.debian.org/bookworm/systemd/systemd.mount.5.en.html",
      "note": "Unidades de montagem."
    }
  ]
};

window.LESSON_CONTENT['lpi-104-5-permissoes'] = {
  "id": "lpi-104-5-permissoes",
  "title": "Gerenciar permissões e propriedade de arquivos",
  "tagline": "Ler e alterar permissões (<code>chmod</code>), donos (<code>chown</code>, <code>chgrp</code>) e a máscara de criação (<code>umask</code>), incluindo suid, sgid e sticky bit.",
  "tags": [
    "chmod",
    "chown",
    "umask",
    "suid"
  ],
  "intro": "Este objetivo tem <strong>peso 3</strong> e é um dos mais cobrados do exame. Toda permissão em Linux responde a duas perguntas: quem é o dono e o grupo do arquivo, e o que cada categoria (dono, grupo, outros) pode fazer. Cobra a notação simbólica e a octal, o efeito das permissões em arquivos e em <strong>diretórios</strong> (que é diferente), o <code>umask</code> e os três bits especiais. Todos os exemplos foram executados em um contêiner <code>debian:12</code>, com usuários de teste <code>ana</code> e <code>bia</code> no grupo <code>projeto</code>.",
  "sections": [
    {
      "id": "modelo",
      "title": "O modelo: dono, grupo e outros",
      "body": "<p>Cada arquivo tem um <strong>dono</strong> (<em>user</em>) e um <strong>grupo</strong>, e três conjuntos de permissões: <strong>u</strong> (dono), <strong>g</strong> (grupo) e <strong>o</strong> (outros). Cada conjunto tem três bits: <strong>r</strong> (ler), <strong>w</strong> (escrever) e <strong>x</strong> (executar). O sistema escolhe <strong>uma única categoria</strong>: se você é o dono, valem as permissões do dono (mesmo que as do grupo sejam mais amplas); senão, se está no grupo, valem as do grupo; senão, as de outros. O <em>root</em> ignora essas verificações de leitura e escrita.</p>\n<pre><code class=\"language-console\">$ touch arq; mkdir dir; ls -l\n-rw-r--r-- 1 root root    0 Dec  8 04:27 arq\ndrwxr-xr-x 2 root root 4096 Dec  8 04:27 dir\n$ stat -c '%A %a %U %G %n' arq dir\n-rw-r--r-- 644 root root arq\ndrwxr-xr-x 755 root root dir</code></pre>\n<p>A primeira coluna do <code>ls -l</code> tem 10 caracteres: o tipo (<code>-</code> arquivo, <code>d</code> diretório, <code>l</code> link) e depois três grupos de três. Em octal, cada bit vale: <strong>r = 4</strong>, <strong>w = 2</strong>, <strong>x = 1</strong>, somados por categoria. <code>rw-r--r--</code> é 6 4 4, ou seja, <code>644</code>.</p>\n<table><thead><tr><th>Octal</th><th>Binário</th><th>Significa</th></tr></thead><tbody>\n<tr><td>7</td><td>111</td><td>rwx</td></tr>\n<tr><td>6</td><td>110</td><td>rw-</td></tr>\n<tr><td>5</td><td>101</td><td>r-x</td></tr>\n<tr><td>4</td><td>100</td><td>r--</td></tr>\n<tr><td>0</td><td>000</td><td>---</td></tr>\n</tbody></table>"
    },
    {
      "id": "efeito",
      "title": "O que cada bit permite",
      "body": "<table><thead><tr><th>Bit</th><th>Em um arquivo</th><th>Em um diretório</th></tr></thead><tbody>\n<tr><td><strong>r</strong></td><td>Ler o conteúdo</td><td><strong>Listar</strong> os nomes dentro (<code>ls</code>)</td></tr>\n<tr><td><strong>w</strong></td><td>Alterar o conteúdo</td><td><strong>Criar, apagar e renomear</strong> entradas dentro (precisa também de <code>x</code>)</td></tr>\n<tr><td><strong>x</strong></td><td>Executar como programa</td><td><strong>Entrar</strong> (<code>cd</code>) e acessar o que está dentro pelo nome</td></tr>\n</tbody></table>\n<p>A diferença entre <code>r</code> e <code>x</code> em diretório é um clássico de prova. Em um diretório <code>sec</code> de <em>root</em> com um arquivo <code>f</code> dentro, vistos pelo usuário <code>ana</code> (que não é dono):</p>\n<pre><code class=\"language-console\"># chmod 000 sec; su ana -c 'ls sec'\nls: cannot open directory 'sec': Permission denied\n# chmod 711 sec; su ana -c 'ls sec; cat sec/f &amp;&amp; echo lido'\nls: cannot open directory 'sec': Permission denied\nlido\n# chmod 744 sec; su ana -c 'ls sec; cat sec/f'\nf\ncat: sec/f: Permission denied</code></pre>\n<p>Com <code>711</code>, <code>ana</code> só tem <code>x</code>: não consegue <strong>listar</strong>, mas consegue <strong>acessar</strong> o arquivo se souber o nome. Com <code>744</code>, só tem <code>r</code>: lista os nomes (<code>f</code>), mas não consegue <strong>abrir</strong> nada dentro.</p>"
    },
    {
      "id": "chmod",
      "title": "chmod: simbólico e octal",
      "body": "<p>O <code>chmod</code> aceita duas notações. Na <strong>octal</strong>, dá-se os três números:</p>\n<pre><code class=\"language-console\">$ chmod 640 arq; ls -l arq\n-rw-r----- 1 root root 0 Dec  8 04:27 arq</code></pre>\n<p>Na <strong>simbólica</strong>, escolhem-se as categorias (<code>u</code>, <code>g</code>, <code>o</code>, <code>a</code> para todos), o operador (<code>+</code> acrescenta, <code>-</code> remove, <code>=</code> define exatamente) e os bits:</p>\n<pre><code class=\"language-console\">$ chmod u+x,g-r,o=r arq; ls -l arq\n-rwx---r-- 1 root root 0 Dec  8 04:27 arq\n$ chmod a+x arq; ls -l arq\n-rwx--xr-x 1 root root 0 Dec  8 04:27 arq\n$ chmod go-rwx arq; ls -l arq\n-rwx------ 1 root root 0 Dec  8 04:27 arq\n$ chmod u=rw arq; ls -l arq\n-rw------- 1 root root 0 Dec  8 04:27 arq</code></pre>\n<p>Opções do <code>chmod</code> (da ajuda): <code>-R</code> recursivo, <code>-c</code> relata só as mudanças, <code>-v</code> relata todos os arquivos, <code>-f</code> suprime erros, e <code>--reference=ARQ</code> copia as permissões de outro arquivo. Em modo recursivo, o <strong>X</strong> maiúsculo é útil: dá <code>x</code> só aos diretórios (e a arquivos que já eram executáveis):</p>\n<pre><code class=\"language-console\">$ chmod -R g+w t; ls -lR t\nt:\ndrwxrwxr-x 2 root root 4096 Dec  8 04:27 s\nt/s:\n-rw-rw-r-- 1 root root 0 Dec  8 04:27 f\n$ chmod -R u=rwX,go=rX t; ls -l t t/s\nt:\ndrwxr-xr-x 2 root root 4096 Dec  8 04:27 s\nt/s:\n-rw-r--r-- 1 root root 0 Dec  8 04:27 f</code></pre>\n<p>Note que o diretório <code>s</code> ficou com <code>x</code> e o arquivo <code>f</code> não.</p>"
    },
    {
      "id": "chown",
      "title": "chown e chgrp: dono e grupo",
      "body": "<p>Só o <em>root</em> pode mudar o dono de um arquivo. O dono pode mudar o grupo para um grupo a que ele pertence. O <code>chown</code> aceita <code>dono</code>, <code>dono:grupo</code>, <code>:grupo</code> e <code>dono:</code> (grupo de login do usuário):</p>\n<pre><code class=\"language-console\"># chown ana arq; ls -l arq\n-rw------- 1 ana root 0 Dec  8 04:27 arq\n# chown ana:projeto arq; ls -l arq\n-rw------- 1 ana projeto 0 Dec  8 04:27 arq\n# chown :projeto dir; ls -ld dir\ndrwxr-xr-x 2 root projeto 4096 Dec  8 04:27 dir\n# chown -R bia: t; ls -ld t t/s/f\ndrwxr-xr-x 3 bia bia 4096 Dec  8 04:27 t\n-rw-r--r-- 1 bia bia    0 Dec  8 04:27 t/s/f\n# chgrp -R projeto t; ls -ld t\ndrwxr-xr-x 3 bia projeto 4096 Dec  8 04:27 t</code></pre>\n<p>O <code>chgrp</code> faz só a parte do grupo (<code>chgrp grupo arquivo</code>), com <code>-R</code> para recursivo. Opções do <code>chown</code>: <code>-R</code>, <code>-c</code>, <code>-v</code>, <code>-f</code>, <code>-h</code> (age sobre o <em>link</em> simbólico em vez do alvo), <code>--from=DONO:GRUPO</code> (só muda se o atual for esse) e <code>--reference=ARQ</code>. O <code>id</code> mostra os grupos de um usuário:</p>\n<pre><code class=\"language-console\">$ id ana\nuid=1000(ana) gid=1001(ana) groups=1001(ana),1000(projeto)</code></pre>"
    },
    {
      "id": "umask",
      "title": "umask: permissões de arquivos novos",
      "body": "<p>Ao criar um arquivo, o sistema parte de <code>666</code> (arquivos) ou <code>777</code> (diretórios) e <strong>remove</strong> os bits da <code>umask</code>. Os programas não criam arquivos executáveis por padrão, por isso os arquivos partem de 666. O valor padrão <code>022</code> dá <code>644</code> para arquivos e <code>755</code> para diretórios:</p>\n<pre><code class=\"language-console\">$ umask\n0022\n$ umask -S\nu=rwx,g=rx,o=rx\n$ (umask 077; touch pv; mkdir dpv; ls -ld pv dpv)\ndrwx------ 2 root root 4096 Dec  8 04:27 dpv\n-rw------- 1 root root    0 Dec  8 04:27 pv\n$ (umask 002; touch gw; mkdir dgw; ls -ld gw dgw)\ndrwxrwxr-x 2 root root 4096 Dec  8 04:27 dgw\n-rw-rw-r-- 1 root root    0 Dec  8 04:27 gw\n$ (umask 022; touch n22; mkdir d22; ls -ld n22 d22)\ndrwxr-xr-x 2 root root 4096 Dec  8 04:27 d22\n-rw-r--r-- 1 root root    0 Dec  8 04:27 n22</code></pre>\n<table><thead><tr><th>umask</th><th>Arquivo</th><th>Diretório</th><th>Uso</th></tr></thead><tbody>\n<tr><td><code>022</code></td><td>644</td><td>755</td><td>Padrão: só o dono escreve</td></tr>\n<tr><td><code>002</code></td><td>664</td><td>775</td><td>Trabalho em grupo</td></tr>\n<tr><td><code>077</code></td><td>600</td><td>700</td><td>Privado</td></tr>\n</tbody></table>\n<p>A conta: <code>666 - 022 = 644</code> (na prática, a máscara apaga bits, e a subtração só funciona porque os bits da máscara coincidem com os de 666). <code>umask -S</code> mostra o resultado na forma simbólica. A máscara vale para o <em>shell</em> atual e seus filhos; para torná-la permanente, define-se no <code>~/.bashrc</code>, no <code>/etc/profile</code> ou em <code>/etc/login.defs</code> (<code>UMASK</code>).</p>"
    },
    {
      "id": "suid",
      "title": "Bits especiais: suid, sgid e sticky",
      "body": "<p>Há três bits além do <code>rwx</code>, no quarto dígito octal à esquerda: <strong>4</strong> = suid, <strong>2</strong> = sgid, <strong>1</strong> = sticky.</p>\n<table><thead><tr><th>Bit</th><th>Em um arquivo executável</th><th>Em um diretório</th><th>Aparece no ls como</th></tr></thead><tbody>\n<tr><td><strong>SUID</strong> (4)</td><td>O programa roda com as permissões do <strong>dono</strong> do arquivo</td><td>Sem efeito no Linux</td><td><code>s</code> no lugar do <code>x</code> do dono</td></tr>\n<tr><td><strong>SGID</strong> (2)</td><td>Roda com as do <strong>grupo</strong> do arquivo</td><td>Arquivos novos herdam o <strong>grupo do diretório</strong></td><td><code>s</code> no lugar do <code>x</code> do grupo</td></tr>\n<tr><td><strong>Sticky</strong> (1)</td><td>Sem efeito atual</td><td>Só o dono do arquivo (ou do diretório, ou o root) pode apagar ou renomear ali dentro</td><td><code>t</code> no lugar do <code>x</code> de outros</td></tr>\n</tbody></table>\n<p>### SUID O exemplo clássico é o <code>passwd</code>: o usuário comum precisa gravar em <code>/etc/shadow</code>, que só o <em>root</em> altera, e o bit suid faz o programa rodar como <em>root</em>:</p>\n<pre><code class=\"language-console\">$ ls -l /usr/bin/passwd /usr/bin/su /usr/bin/chage\n-rwxr-sr-x 1 root shadow 80376 Dec 14  2025 /usr/bin/chage\n-rwsr-xr-x 1 root root   68248 Dec 14  2025 /usr/bin/passwd\n-rwsr-xr-x 1 root root   72000 Nov 21  2024 /usr/bin/su\n$ cp /bin/true t1; chmod u+s t1; ls -l t1\n-rwsr-xr-x 1 root root 35664 Dec  8 04:27 t1\n$ chmod u-x t1; chmod u+s t1; ls -l t1\n-rwSr-xr-x 1 root root 35664 Dec  8 04:27 t1\n$ chmod 4755 t1; ls -l t1\n-rwsr-xr-x 1 root root 35664 Dec  8 04:27 t1</code></pre>\n<p>Em <code>/usr/bin/chage</code>, o <code>s</code> está na posição do grupo (sgid). A letra <strong>maiúscula</strong> (<code>S</code> ou <code>T</code>) significa que o bit especial está ligado, <strong>mas o <code>x</code> correspondente está desligado</strong>, o que em geral indica um erro de configuração (suid sem permissão de executar não tem efeito útil).</p>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>Programas suid de <em>root</em> são alvo de ataques. Procure todos com <code>find / -xdev -perm -4000 -type f</code> (lição 104.7). Scripts <em>shell</em> com suid são ignorados pelo kernel por segurança.</div>\n<p>### SGID em diretório É a base do trabalho em grupo: todo arquivo criado dentro herda o grupo do diretório, em vez do grupo primário de quem o criou. Com <code>shared</code> do grupo <code>projeto</code> e modo <code>2775</code>:</p>\n<pre><code class=\"language-console\"># chown root:projeto shared; chmod 2775 shared; ls -ld shared\ndrwxrwsr-x 2 root projeto 4096 Dec  8 04:27 shared\n# su ana -c 'touch /work/shared/da_ana; mkdir /work/shared/sub'\n# chmod g-s shared\n# su bia -c 'touch /work/shared/da_bia'\n# ls -l shared\n-rw-r--r-- 1 ana projeto    0 Dec  8 04:27 da_ana\n-rw-r--r-- 1 bia bia        0 Dec  8 04:27 da_bia\ndrwxr-sr-x 2 ana projeto 4096 Dec  8 04:27 sub</code></pre>\n<p>Com o sgid ligado, o arquivo de <code>ana</code> ficou no grupo <code>projeto</code>. Depois de tirar o <code>g-s</code>, o arquivo de <code>bia</code> ficou no grupo dela (<code>bia</code>). Note também que os subdiretórios criados ali herdam o próprio <code>s</code>. ### Sticky bit É o que torna o <code>/tmp</code> seguro: todo mundo escreve ali, mas ninguém apaga o arquivo dos outros. Comparando com e sem o bit:</p>\n<pre><code class=\"language-console\">$ ls -ld /tmp\ndrwxrwxrwt 1 root root 4096 Dec  8 04:27 /tmp\n# chmod 1777 pub; su ana -c 'touch /work/pub/ana'\n# su bia -c 'rm /work/pub/ana'\nrm: cannot remove '/work/pub/ana': Operation not permitted\n# chmod -t pub; su bia -c 'rm /work/pub/ana' &amp;&amp; echo apagou\napagou</code></pre>\n<p>Para ligar o bit simbolicamente, usa-se <code>chmod +t</code> (ou <code>o+t</code>); para desligar, <code>-t</code>. Quando o diretório <strong>não</strong> tem <code>x</code> para outros, a letra vira <code>T</code>:</p>\n<pre><code class=\"language-console\">$ chmod 1770 pub; ls -ld pub\ndrwxrwx--T 2 root root 4096 Dec  8 04:27 pub</code></pre>\n<p>Em octal, o bit especial é o <strong>quarto dígito à esquerda</strong>: <code>chmod 4755</code> (suid), <code>2775</code> (sgid), <code>1777</code> (sticky), <code>6755</code> (suid e sgid). Combinações vistas:</p>\n<pre><code class=\"language-console\">$ chmod 4644 arq; ls -l arq\n-rwSr--r-- 1 ana projeto 0 Dec  8 04:27 arq\n$ chmod 2644 arq; ls -l arq\n-rw-r-Sr-- 1 ana projeto 0 Dec  8 04:27 arq\n$ chmod 6755 arq; ls -l arq\n-rwsr-sr-x 1 ana projeto 0 Dec  8 04:27 arq</code></pre>\n<p>Para achar arquivos com bits especiais, o <code>find</code> tem dois modos: <code>-perm -4000</code> exige o bit (e permite outros), e <code>-perm /2000</code> aceita qualquer um dos listados:</p>\n<pre><code class=\"language-console\">$ find / -xdev -perm -4000 -type f | head -4\n/usr/bin/umount\n/usr/bin/su\n/usr/bin/mount\n/usr/bin/newgrp\n$ find /tmp /work -maxdepth 1 -perm -1000 -type d\n/tmp\n/work/pub</code></pre>"
    }
  ],
  "examFocus": [
    "Traduzir entre octal e simbólico, em ambos os sentidos, e saber que a notação <code>u+x</code> acrescenta, <code>-</code> remove e <code>=</code> define.",
    "Entender as permissões de <strong>diretório</strong>: <code>r</code> lista, <code>x</code> entra e acessa, <code>w</code> cria e apaga (precisa de <code>x</code>).",
    "<code>umask</code> remove bits de 666 (arquivos) e 777 (diretórios): <code>022</code> dá 644 e 755; <code>077</code> dá 600 e 700.",
    "Reconhecer <code>s</code>, <code>S</code>, <code>t</code> e <code>T</code> no <code>ls -l</code> e o valor octal (4, 2, 1).",
    "Sgid em diretório faz o grupo ser herdado; sticky restringe a remoção.",
    "<code>chown dono:grupo</code>, <code>chown :grupo</code>, <code>chgrp</code>; só o root muda o dono."
  ],
  "commonMistakes": [
    "Achar que <code>w</code> no diretório basta para apagar sem <code>x</code>: é preciso os dois.",
    "Achar que <code>r</code> em um diretório permite abrir os arquivos dentro: é a permissão do arquivo que conta.",
    "Esquecer que o <code>umask</code> parte de 666 em arquivos (arquivos novos nunca saem executáveis).",
    "Usar o <code>chmod -R 755</code> em uma árvore, deixando os arquivos comuns executáveis: prefira <code>X</code>.",
    "Tratar <code>S</code> maiúsculo como se estivesse funcionando: indica que falta o <code>x</code>.",
    "Confiar que o suid funciona em scripts."
  ],
  "tools": [
    "chmod",
    "umask",
    "chown",
    "chgrp"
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
      "title": "chmod(1)",
      "url": "https://manpages.debian.org/bookworm/coreutils/chmod.1.en.html",
      "note": "Modos simbólicos, octais e bits especiais."
    },
    {
      "type": "man",
      "title": "chown(1)",
      "url": "https://manpages.debian.org/bookworm/coreutils/chown.1.en.html",
      "note": "Dono e grupo."
    },
    {
      "type": "man",
      "title": "umask(2)",
      "url": "https://manpages.debian.org/bookworm/manpages-dev/umask.2.en.html",
      "note": "A máscara de criação."
    },
    {
      "type": "doc",
      "title": "Permissões de arquivo, Debian Reference",
      "url": "https://www.debian.org/doc/manuals/debian-reference/ch01.en.html#_filesystem_permissions",
      "note": "Visão geral e exemplos."
    }
  ]
};

window.LESSON_CONTENT['lpi-104-6-links'] = {
  "id": "lpi-104-6-links",
  "title": "Criar e alterar links físicos e simbólicos",
  "tagline": "Entender inodes e a diferença entre link físico (<code>ln</code>) e simbólico (<code>ln -s</code>), e reconhecê-los com <code>ls -l</code> e <code>ls -i</code>.",
  "tags": [
    "ln",
    "links",
    "inode"
  ],
  "intro": "Este objetivo tem <strong>peso 2</strong>. Um link é um segundo nome para um arquivo. Há dois tipos com comportamento bem diferente, e a prova cobra exatamente essa diferença: o que acontece quando o original é apagado, o que atravessa sistemas de arquivos e o que se pode ligar. Os exemplos rodaram em um contêiner <code>debian:12</code>.",
  "sections": [
    {
      "id": "inode",
      "title": "Inode: nome e arquivo são coisas separadas",
      "body": "<p>Em um sistema de arquivos Linux, um arquivo é um <strong>inode</strong>: a estrutura que guarda dono, permissões, datas, tamanho e a localização dos blocos de dados. O <strong>nome</strong> que se vê em um diretório é só uma entrada que aponta para o número do inode. Um mesmo inode pode ter vários nomes: a contagem de nomes é o <em>link count</em>, exibida na segunda coluna do <code>ls -l</code>. O arquivo só é liberado quando o contador chega a zero e nenhum processo o mantém aberto. O número do inode aparece com <code>ls -i</code> ou <code>stat</code>.</p>"
    },
    {
      "id": "fisico",
      "title": "Link físico (hard link)",
      "body": "<p>Um link físico é <strong>outro nome para o mesmo inode</strong>. O comando é <code>ln ORIGEM DESTINO</code>:</p>\n<pre><code class=\"language-console\">$ echo \"conteudo original\" &gt; orig.txt\n$ ln orig.txt hard.txt\n$ ln -s orig.txt soft.txt\n$ ls -li\ntotal 8\n3414790 -rw-r--r-- 2 root root 18 Dec  8 04:27 hard.txt\n3414790 -rw-r--r-- 2 root root 18 Dec  8 04:27 orig.txt\n3414791 lrwxrwxrwx 1 root root  8 Dec  8 04:27 soft.txt -&gt; orig.txt\n$ stat -c '%n links=%h inode=%i' orig.txt hard.txt soft.txt\norig.txt links=2 inode=3414790\nhard.txt links=2 inode=3414790\nsoft.txt links=1 inode=3414791</code></pre>\n<p><code>orig.txt</code> e <code>hard.txt</code> têm o <strong>mesmo número de inode</strong> (3414790) e contador 2: são dois nomes de um único arquivo, sem original e cópia. O <code>soft.txt</code> é um arquivo diferente (outro inode), do tipo <code>l</code>. As propriedades do link físico:</p>\n<ul><li>Não há distinção entre \"o original\" e \"o link\": qualquer um dos nomes é igual aos outros.</li><li>Apagar um nome só reduz o contador; os dados continuam enquanto restar um nome.</li><li><strong>Não atravessa sistemas de arquivos</strong>, porque inodes são numerados por sistema de arquivos.</li><li><strong>Não se faz link físico para diretório</strong> (evita ciclos na árvore).</li></ul>\n<pre><code class=\"language-console\">$ ln real hdir\nln: real: hard link not allowed for directory\n$ ln /w/hard.txt /dev/shm/h\nln: failed to create hard link '/dev/shm/h' =&gt; '/w/hard.txt': Invalid cross-device link</code></pre>"
    },
    {
      "id": "simbolico",
      "title": "Link simbólico (soft link)",
      "body": "<p>Um link simbólico é um <strong>arquivo pequeno cujo conteúdo é um caminho</strong>. O sistema, ao abrir o link, segue o caminho. As propriedades:</p>\n<ul><li>Pode apontar para um <strong>diretório</strong> e atravessar sistemas de arquivos.</li><li>É um arquivo separado, com inode próprio e tipo <code>l</code>. O tamanho é o número de caracteres do caminho (<code>orig.txt</code> tem 8).</li><li>Se o alvo for apagado, o link fica <strong>quebrado</strong> (<em>dangling</em>).</li><li>As permissões de um <em>link</em> simbólico (<code>lrwxrwxrwx</code>) não contam; valem as do alvo.</li></ul>\n<p>Alterar o conteúdo por qualquer um dos nomes aparece em todos (é o mesmo arquivo), e também pelo simbólico (ele leva ao arquivo):</p>\n<pre><code class=\"language-console\">$ cat hard.txt soft.txt\nconteudo original\nconteudo original\n$ echo \"mais\" &gt;&gt; soft.txt; cat orig.txt hard.txt\nconteudo original\nmais\nconteudo original\nmais</code></pre>\n<p>O teste que diferencia os dois tipos: apagar o original.</p>\n<pre><code class=\"language-console\">$ rm orig.txt\n$ cat hard.txt\nconteudo original\nmais\n$ cat soft.txt\ncat: soft.txt: No such file or directory\n$ ls -l\ntotal 4\n-rw-r--r-- 1 root root 23 Dec  8 04:27 hard.txt\nlrwxrwxrwx 1 root root  8 Dec  8 04:27 soft.txt -&gt; orig.txt</code></pre>\n<p>O link físico continua com o conteúdo e o contador baixou para 1. O simbólico aponta para um nome que não existe mais: <code>No such file or directory</code>, embora o link esteja na listagem. Um link simbólico para um diretório:</p>\n<pre><code class=\"language-console\">$ mkdir real; ln -s real atalho\n$ ls -ld atalho\nlrwxrwxrwx 1 root root 4 Dec  8 04:27 atalho -&gt; real\n$ echo x &gt; atalho/f; ls real\nf</code></pre>\n<p>Nos exemplos de <code>/usr</code> reais, vários diretórios de topo são links:</p>\n<pre><code class=\"language-console\">$ ls -l /bin /sbin /lib /lib64 /etc/localtime /usr/bin/awk /etc/alternatives/awk\nlrwxrwxrwx 1 root root  7 Nov 23 00:00 /bin -&gt; usr/bin\nlrwxrwxrwx 1 root root  8 Nov 23 00:00 /sbin -&gt; usr/sbin\nlrwxrwxrwx 1 root root  7 Nov 23 00:00 /lib -&gt; usr/lib\nlrwxrwxrwx 1 root root  9 Nov 23 00:00 /lib64 -&gt; usr/lib64\nlrwxrwxrwx 1 root root 27 Nov 23 00:00 /etc/localtime -&gt; /usr/share/zoneinfo/Etc/UTC\nlrwxrwxrwx 1 root root 21 Jun 17  2022 /usr/bin/awk -&gt; /etc/alternatives/awk\nlrwxrwxrwx 1 root root 13 Jun 17  2022 /etc/alternatives/awk -&gt; /usr/bin/mawk</code></pre>\n<p>O <code>/usr/bin/awk</code> é um link para um link: é o sistema <em>alternatives</em> do Debian, que decide qual implementação responde por <code>awk</code>.</p>"
    },
    {
      "id": "relativo",
      "title": "Caminho relativo e absoluto no link simbólico",
      "body": "<p>O alvo gravado pode ser <strong>relativo</strong> (<code>orig.txt</code>, <code>../lib</code>) ou <strong>absoluto</strong> (<code>/w/hard.txt</code>). Um alvo relativo é interpretado <strong>a partir do diretório onde o link está</strong>, e não de onde o comando foi executado: erro comum ao criar o link em um diretório e escrever o alvo pensando em outro.</p>\n<pre><code class=\"language-console\">$ ln -s /w/hard.txt abs.txt; ls -l abs.txt\nlrwxrwxrwx 1 root root 11 Dec  8 04:27 abs.txt -&gt; /w/hard.txt</code></pre>"
    },
    {
      "id": "ln",
      "title": "ln: opções",
      "body": "<table><thead><tr><th>Forma</th><th>O que faz</th></tr></thead><tbody>\n<tr><td><code>ln ORIGEM [DESTINO]</code></td><td>Link físico</td></tr>\n<tr><td><code>ln -s ALVO [NOME]</code></td><td>Link simbólico</td></tr>\n<tr><td><code>ln -f</code></td><td>Substitui um destino já existente</td></tr>\n<tr><td><code>ln -n</code></td><td>Trata um link simbólico para diretório como arquivo comum (sobrescreve o link em vez de entrar no diretório)</td></tr>\n<tr><td><code>ln -v</code></td><td>Mostra o que faz</td></tr>\n</tbody></table>\n<p>Para trocar um link simbólico, recriando-o:</p>\n<pre><code class=\"language-console\">$ ln -s hard.txt soft.txt\nln: failed to create symbolic link 'soft.txt': File exists\n$ ln -sf hard.txt soft.txt; ls -l soft.txt\nlrwxrwxrwx 1 root root 8 Dec  8 04:27 soft.txt -&gt; hard.txt\n$ ln -sfn real atalho; ls -ld atalho\nlrwxrwxrwx 1 root root 4 Dec  8 04:27 atalho -&gt; real</code></pre>\n<p>O <code>-n</code> evita que o <code>ln</code> trate o <code>atalho</code> como diretório e crie um link <em>dentro</em> dele.</p>"
    },
    {
      "id": "inspecionar",
      "title": "Inspecionar e achar links",
      "body": "<pre><code class=\"language-console\">$ readlink soft.txt\nhard.txt\n$ readlink -f soft.txt\n/w/hard.txt\n$ realpath atalho\n/w/real\n$ find /w -type l\n/w/abs.txt\n/w/atalho\n/w/soft.txt\n$ find /w -samefile hard.txt\n/w/hard.txt</code></pre>\n<p><code>readlink</code> mostra o alvo gravado (<code>-f</code> resolve toda a cadeia até o caminho final) e <code>realpath</code> faz a resolução completa. O <code>find -type l</code> acha links simbólicos, <code>find -samefile</code> acha os nomes do mesmo inode, e <code>find -xtype l</code> acha os links quebrados:</p>\n<pre><code class=\"language-console\">$ ln -s nao-existe quebrado; ls -l quebrado\nlrwxrwxrwx 1 root root 10 Dec  8 04:27 quebrado -&gt; nao-existe\n$ cat quebrado\ncat: quebrado: No such file or directory\n$ find /w -xtype l\n/w/quebrado</code></pre>\n<p>O <code>ls -F</code> marca os links com <code>@</code> e <code>ls -l</code> com <code>l</code> na primeira coluna. Para remover um link simbólico, usa-se <code>rm</code> ou <code>unlink</code> (nunca <code>rm -r atalho/</code>, que, com a barra final, afeta o conteúdo do alvo).</p>"
    },
    {
      "id": "cp",
      "title": "cp e links",
      "body": "<p>A cópia tem opções próprias para links:</p>\n<pre><code class=\"language-console\">$ cp -l hard.txt cplink.txt\n$ stat -c '%n links=%h inode=%i' hard.txt cplink.txt\nhard.txt links=3 inode=3414790\ncplink.txt links=3 inode=3414790\n$ cp soft.txt copia_soft.txt; ls -l copia_soft.txt\n-rw-r--r-- 1 root root 23 Dec  8 04:27 copia_soft.txt\n$ cp -P soft.txt copiaP.txt; ls -l copiaP.txt\nlrwxrwxrwx 1 root root 8 Dec  8 04:27 copiaP.txt -&gt; hard.txt\n$ cp -a soft.txt copia_a.txt; ls -l copia_a.txt\nlrwxrwxrwx 1 root root 8 Dec  8 04:27 copia_a.txt -&gt; hard.txt</code></pre>\n<p><code>cp -l</code> cria um link físico em vez de copiar (o contador subiu para 3). Por padrão, o <code>cp</code> sem opção <strong>segue</strong> o link e copia o conteúdo do alvo (<code>copia_soft.txt</code> é um arquivo comum); com <code>-P</code> (não segue) ou <code>-a</code> (preserva tudo), o link é copiado como link.</p>"
    },
    {
      "id": "quando",
      "title": "Quando usar cada um",
      "body": "<table><thead><tr><th>Uso</th><th>Tipo</th></tr></thead><tbody>\n<tr><td>Atalho para um diretório ou arquivo em outro lugar, ou em outro disco</td><td>Simbólico</td></tr>\n<tr><td>Apontar para uma versão atual (<code>/usr/lib/libx.so -> libx.so.1</code>)</td><td>Simbólico</td></tr>\n<tr><td>Mais de um nome para um arquivo que não pode ser perdido por apagar um nome (backups incrementais com <code>rsync --link-dest</code>)</td><td>Físico</td></tr>\n<tr><td>Link para diretório</td><td>Simbólico (o físico não é permitido)</td></tr>\n</tbody></table>"
    }
  ],
  "examFocus": [
    "Saber que o link físico compartilha o <strong>inode</strong> (mesmo número em <code>ls -i</code>, contador na segunda coluna do <code>ls -l</code>) e o simbólico tem o seu próprio.",
    "O link físico não cruza sistemas de arquivos e não aponta para diretórios; o simbólico faz as duas coisas.",
    "Apagar o original quebra o simbólico e não afeta o físico.",
    "<code>ln -s ALVO NOME</code> (alvo primeiro).",
    "O tamanho de um link simbólico é o número de caracteres do caminho.",
    "<code>ls -l</code> mostra <code>l</code> e a seta <code>-&gt;</code> em links simbólicos."
  ],
  "commonMistakes": [
    "Inverter a ordem dos argumentos do <code>ln -s</code> (o alvo é o primeiro, o nome do link é o segundo).",
    "Esperar que um alvo relativo seja interpretado a partir do diretório atual do shell, e não do diretório do link.",
    "Tentar link físico entre sistemas de arquivos (<code>Invalid cross-device link</code>) ou para diretório.",
    "Achar que \"o original\" de um link físico é especial: os dois nomes são iguais.",
    "Achar que as permissões <code>lrwxrwxrwx</code> do link simbólico liberam acesso: valem as do alvo.",
    "Apagar um link simbólico de diretório com <code>rm -r link/</code>."
  ],
  "tools": [
    "ln",
    "ls"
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
      "title": "ln(1)",
      "url": "https://manpages.debian.org/bookworm/coreutils/ln.1.en.html",
      "note": "Opções do ln."
    },
    {
      "type": "man",
      "title": "ls(1)",
      "url": "https://manpages.debian.org/bookworm/coreutils/ls.1.en.html",
      "note": "Opções do ls, inclusive -i, -l e -F."
    },
    {
      "type": "man",
      "title": "inode(7)",
      "url": "https://manpages.debian.org/bookworm/manpages/inode.7.en.html",
      "note": "O que um inode guarda."
    },
    {
      "type": "man",
      "title": "symlink(7)",
      "url": "https://manpages.debian.org/bookworm/manpages/symlink.7.en.html",
      "note": "Comportamento dos links simbólicos."
    }
  ]
};

window.LESSON_CONTENT['lpi-104-7-fhs'] = {
  "id": "lpi-104-7-fhs",
  "title": "Localizar arquivos e conhecer a hierarquia FHS",
  "tagline": "Achar arquivos com <code>find</code>, <code>locate</code>/<code>updatedb</code>, <code>which</code>, <code>type</code> e <code>whereis</code>, e saber onde cada coisa fica no padrão FHS.",
  "tags": [
    "find",
    "locate",
    "whereis",
    "fhs"
  ],
  "intro": "Este objetivo tem <strong>peso 2</strong>. Cobra dois assuntos ligados: a <strong>hierarquia de diretórios</strong> do padrão FHS (o que vai em cada diretório) e as ferramentas para localizar arquivos, cada uma com um alcance diferente. Os exemplos rodaram em um contêiner <code>debian:12</code> (no qual o <code>locate</code> é o <code>plocate</code>; em Rocky e SUSE é o <code>mlocate</code>).",
  "sections": [
    {
      "id": "fhs",
      "title": "O FHS: o que fica onde",
      "body": "<p>O <em>Filesystem Hierarchy Standard</em> define a organização da árvore, para que programas e administradores saibam onde procurar. A raiz de um Debian 12:</p>\n<pre><code class=\"language-console\">$ ls -l /\nlrwxrwxrwx   1 root root    7 Nov 23 00:00 bin -&gt; usr/bin\ndrwxr-xr-x   2 root root 4096 Nov 23 00:00 boot\ndrwxr-xr-x   5 root root  340 Dec  8 04:30 dev\ndrwxr-xr-x   1 root root 4096 Dec  8 04:30 etc\ndrwxr-xr-x   2 root root 4096 Nov 23 00:00 home\nlrwxrwxrwx   1 root root    7 Nov 23 00:00 lib -&gt; usr/lib\nlrwxrwxrwx   1 root root    9 Nov 23 00:00 lib64 -&gt; usr/lib64\ndrwxr-xr-x   2 root root 4096 Dec  8 04:30 media\ndrwxr-xr-x   2 root root 4096 Dec  8 04:30 mnt\ndrwxr-xr-x   2 root root 4096 Dec  8 04:30 opt\ndr-xr-xr-x 412 root root    0 Dec  8 04:30 proc\ndrwx------   2 root root 4096 Dec  8 04:30 root\ndrwxr-xr-x   3 root root 4096 Dec  8 04:30 run\nlrwxrwxrwx   1 root root    8 Nov 23 00:00 sbin -&gt; usr/sbin\ndrwxr-xr-x   2 root root 4096 Dec  8 04:30 srv\ndr-xr-xr-x  13 root root    0 Dec  8 04:30 sys\ndrwxrwxrwt   1 root root 4096 Dec  8 04:30 tmp\ndrwxr-xr-x   1 root root 4096 Nov 23 00:00 usr\ndrwxr-xr-x   1 root root 4096 Nov 23 00:00 var</code></pre>\n<table><thead><tr><th>Diretório</th><th>Conteúdo</th></tr></thead><tbody>\n<tr><td><code>/bin</code>, <code>/sbin</code></td><td>Comandos essenciais de usuários e do administrador (aqui, links para <code>/usr/bin</code> e <code>/usr/sbin</code>)</td></tr>\n<tr><td><code>/boot</code></td><td>Kernel, initrd e arquivos do carregador de boot</td></tr>\n<tr><td><code>/dev</code></td><td>Arquivos de dispositivo</td></tr>\n<tr><td><code>/etc</code></td><td>Configuração do sistema (somente texto, sem binários)</td></tr>\n<tr><td><code>/home</code></td><td>Diretórios dos usuários</td></tr>\n<tr><td><code>/root</code></td><td>Diretório do usuário <em>root</em></td></tr>\n<tr><td><code>/lib</code>, <code>/lib64</code></td><td>Bibliotecas essenciais e módulos do kernel</td></tr>\n<tr><td><code>/media</code></td><td>Montagem automática de mídia removível</td></tr>\n<tr><td><code>/mnt</code></td><td>Montagens temporárias manuais</td></tr>\n<tr><td><code>/opt</code></td><td>Software adicional de terceiros, em pacotes próprios</td></tr>\n<tr><td><code>/proc</code>, <code>/sys</code></td><td>Sistemas de arquivos virtuais do kernel (processos e dispositivos)</td></tr>\n<tr><td><code>/run</code></td><td>Dados de execução desde o boot (PIDs, sockets), em memória</td></tr>\n<tr><td><code>/srv</code></td><td>Dados servidos pelo sistema (web, FTP)</td></tr>\n<tr><td><code>/tmp</code></td><td>Arquivos temporários (com sticky bit)</td></tr>\n<tr><td><code>/usr</code></td><td>Programas, bibliotecas e documentação da distribuição, só leitura em uso normal</td></tr>\n<tr><td><code>/var</code></td><td>Dados <strong>variáveis</strong>: logs, filas, caches, bancos de dados</td></tr>\n</tbody></table>\n<p>Dentro de <code>/usr</code> e <code>/var</code>:</p>\n<pre><code class=\"language-console\">$ ls /usr /var\n/usr:\nbin  games  include  lib  lib64  libexec  local  sbin  share  src\n\n/var:\nbackups  cache  lib  local  lock  log  mail  opt  run  spool  tmp\n$ ls -l /var/run /var/lock\nlrwxrwxrwx 1 root root 9 Nov 23 00:00 /var/lock -&gt; /run/lock\nlrwxrwxrwx 1 root root 4 Nov 23 00:00 /var/run -&gt; /run</code></pre>\n<ul><li><code>/usr/bin</code> e <code>/usr/sbin</code>: a maior parte dos comandos; <code>/usr/lib</code>: suas bibliotecas; <code>/usr/share</code>: dados independentes de arquitetura (manuais, ícones, fusos); <code>/usr/local</code>: software instalado <strong>pelo administrador</strong>, fora do gerenciador de pacotes; <code>/usr/src</code>: código-fonte.</li><li><code>/var/log</code>: logs; <code>/var/spool</code>: filas (impressão, e-mail, cron); <code>/var/lib</code>: estado de programas (por exemplo, a base do <code>dpkg</code>); <code>/var/cache</code>: caches; <code>/var/tmp</code>: temporários que <strong>sobrevivem</strong> a reinicializações (ao contrário de muitos <code>/tmp</code>).</li><li>Um sistema de arquivos <strong>separado</strong> pode ser montado em <code>/var</code>, <code>/home</code>, <code>/usr</code> ou <code>/tmp</code>; só o <code>/</code> precisa conter o suficiente para o boot (<code>/etc</code>, <code>/bin</code>, <code>/sbin</code>, <code>/lib</code>, <code>/dev</code>). Conta a prova: <code>/usr</code> e <code>/var</code> são tipicamente separados em servidores.</li></ul>\n<div class=\"callout\"><strong>NOTA</strong>Em distribuições recentes, <code>/bin</code>, <code>/sbin</code> e <code>/lib</code> são links para <code>/usr</code> (a \"fusão de /usr\"), como no exemplo acima. O padrão clássico os trata como diretórios próprios.</div>"
    },
    {
      "id": "which",
      "title": "which, type e whereis: onde está o comando",
      "body": "<pre><code class=\"language-console\">$ which ls\n/usr/bin/ls\n$ which -a ls\n/usr/bin/ls\n/bin/ls\n$ type -a ls\nls is /usr/bin/ls\nls is /bin/ls\n$ which nonexist; echo rc=$?\nrc=1\n$ whereis ls\nls: /usr/bin/ls /usr/share/man/man1/ls.1.gz\n$ whereis -b ls\nls: /usr/bin/ls\n$ whereis -m ls\nls: /usr/share/man/man1/ls.1.gz\n$ whereis nonexist; echo rc=$?\nnonexist:\nrc=0</code></pre>\n<table><thead><tr><th>Comando</th><th>O que faz</th></tr></thead><tbody>\n<tr><td><code>which CMD</code></td><td>Procura o executável nos diretórios do <code>PATH</code> (<code>-a</code> lista todos). Sai com 1 se não achar</td></tr>\n<tr><td><code>type CMD</code></td><td>Comando interno do <em>shell</em>: mostra se é alias, função, <em>builtin</em> ou arquivo. Conhece o que o <code>which</code> não vê</td></tr>\n<tr><td><code>whereis CMD</code></td><td>Acha binário (<code>-b</code>), manual (<code>-m</code>) e fonte (<code>-s</code>) em locais padrão. Não usa o <code>PATH</code> do usuário</td></tr>\n</tbody></table>\n<p>Note: o <code>whereis</code> de um nome inexistente sai com código 0 (só imprime o nome e dois-pontos), ao contrário do <code>which</code>. O <code>type</code> é o único que enxerga <em>aliases</em> e <em>builtins</em> como <code>cd</code>, por ser parte do <em>shell</em>.</p>"
    },
    {
      "id": "locate",
      "title": "locate e updatedb: busca em banco de dados",
      "body": "<p>O <code>locate</code> não percorre o disco: consulta um <strong>banco de dados</strong> pré-construído, o que o torna muito rápido. O preço é a defasagem: um arquivo criado depois da última atualização <strong>não aparece</strong>.</p>\n<pre><code class=\"language-console\">$ locate bashrc\nlocate: can not stat () `/var/lib/plocate/plocate.db': No such file or directory\n$ updatedb\n$ ls -l /var/lib/plocate/plocate.db\n-rw-r----- 1 root plocate 265343 Dec  8 04:31 /var/lib/plocate/plocate.db\n$ touch /tmp/novo_arquivo_xyz; locate novo_arquivo_xyz; echo rc=$?\nrc=1\n$ locate -l 3 bashrc\n/etc/bash.bashrc\n/etc/skel/.bashrc\n/root/.bashrc\n$ locate -c bash\n180\n$ locate -i README | head -2</code></pre>\n<p>O <code>updatedb</code> (que roda normalmente por cron ou por <em>timer</em> diário: aqui, <code>/etc/cron.daily/plocate</code> e <code>plocate-updatedb.timer</code>) reconstrói o banco. Opções do <code>locate</code>: <code>-i</code> ignora maiúsculas, <code>-c</code> só conta, <code>-l N</code> limita o número, <code>-b</code> compara só o nome base, <code>-r</code> usa expressão regular e <code>-0</code> separa com nulo. Opções do <code>updatedb</code> (do <code>plocate</code>): <code>-o</code> arquivo de saída, <code>-U</code> raiz a indexar, <code>-e</code> caminhos a excluir, <code>-f</code> tipos de sistema de arquivos a excluir. O arquivo <code>/etc/updatedb.conf</code> define o que <strong>não</strong> entra no banco:</p>\n<pre><code class=\"language-console\">$ cat /etc/updatedb.conf\nPRUNE_BIND_MOUNTS=\"yes\"\n# PRUNENAMES=\".git .bzr .hg .svn\"\nPRUNEPATHS=\"/tmp /var/spool /media /var/lib/os-prober /var/lib/ceph /home/.ecryptfs /var/lib/schroot\"\nPRUNEFS=\"NFS nfs nfs4 rpc_pipefs afs binfmt_misc proc smbfs autofs iso9660 ncpfs coda devpts ftpfs devfs mfs shfs sysfs cifs lustre tmpfs usbfs udf fuse.glusterfs fuse.sshfs curlftpfs ecryptfs fusesmb devtmpfs ceph\"</code></pre>\n<table><thead><tr><th>Variável</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>PRUNEPATHS</code></td><td>Diretórios que não são indexados (aqui, <code>/tmp</code>, <code>/media</code>...)</td></tr>\n<tr><td><code>PRUNEFS</code></td><td>Tipos de sistema de arquivos ignorados (rede, virtuais, <code>tmpfs</code>)</td></tr>\n<tr><td><code>PRUNENAMES</code></td><td>Nomes de diretório ignorados em qualquer lugar (<code>.git</code>)</td></tr>\n<tr><td><code>PRUNE_BIND_MOUNTS</code></td><td>Ignora montagens <em>bind</em></td></tr>\n</tbody></table>\n<p>Por isso o <code>/tmp</code> nunca aparece no <code>locate</code>, mesmo depois de <code>updatedb</code>. Há uma diferença entre distribuições: em Debian 12 o pacote é o <code>plocate</code>; em outras, o <code>mlocate</code> (a prova trata ambos com os mesmos comandos).</p>"
    },
    {
      "id": "find",
      "title": "find: busca em tempo real",
      "body": "<p>O <code>find</code> percorre o sistema de arquivos na hora, sem banco: encontra tudo, inclusive o que acabou de ser criado, mas é mais lento. A forma geral é <code>find CAMINHO TESTES AÇÃO</code>.</p>\n<pre><code class=\"language-console\">$ find /etc -name 'host*'\n/etc/host.conf\n/etc/hostname\n/etc/hosts\n$ find /etc -iname 'HOST*' -type f\n/etc/host.conf\n/etc/hostname\n/etc/hosts\n$ find / -xdev -type f -name passwd\n/etc/passwd\n/etc/pam.d/passwd\n/usr/bin/passwd\n/usr/share/lintian/overrides/passwd</code></pre>\n<table><thead><tr><th>Teste</th><th>Seleciona</th></tr></thead><tbody>\n<tr><td><code>-name PADRÃO</code> / <code>-iname</code></td><td>Nome (com curingas entre aspas); <code>-iname</code> ignora maiúsculas</td></tr>\n<tr><td><code>-type f</code>, <code>d</code>, <code>l</code></td><td>Tipo: arquivo, diretório, link simbólico</td></tr>\n<tr><td><code>-size +50k</code>, <code>-size -1M</code></td><td>Maior ou menor que (<code>c</code> bytes, <code>k</code>, <code>M</code>, <code>G</code>)</td></tr>\n<tr><td><code>-mtime -1</code></td><td>Modificado há menos de 1 dia (<code>+N</code>: há mais de N dias). Também <code>-atime</code> e <code>-ctime</code>; <code>-mmin</code> em minutos</td></tr>\n<tr><td><code>-newer ARQ</code></td><td>Mais novo que o arquivo indicado</td></tr>\n<tr><td><code>-user</code>, <code>-group</code></td><td>Dono e grupo</td></tr>\n<tr><td><code>-perm 644</code>, <code>-perm -4000</code>, <code>-perm /6000</code></td><td>Permissão exata; todos os bits dados; algum dos bits</td></tr>\n<tr><td><code>-links +1</code>, <code>-samefile</code></td><td>Número de links; mesmo inode (lição 104.6)</td></tr>\n<tr><td><code>-maxdepth N</code>, <code>-xdev</code></td><td>Limita a profundidade; não sai do sistema de arquivos atual</td></tr>\n</tbody></table>\n<p>Os testes se combinam com <code>-a</code> (e, o padrão), <code>-o</code> (ou) e <code>!</code> (negação). A <strong>ação</strong> padrão é <code>-print</code>; outras ações:</p>\n<pre><code class=\"language-console\">$ find /etc -name 'host*' -exec ls -ld {} \\;\n-rw-r--r-- 1 root root  9 Nov 23 00:00 /etc/host.conf\n-rw-r--r-- 1 root root 12 Dec  8 04:30 /etc/hostname\n-rw-r--r-- 1 root root 174 Dec  8 04:30 /etc/hosts\n$ find /etc -name 'host*' -ok echo {} \\;\n&lt; echo ... /etc/host.conf &gt; ? n</code></pre>\n<p>O <code>-exec COMANDO {} \\;</code> roda o comando para cada resultado (<code>{}</code> é o nome achado), e <code>-ok</code> pergunta antes de cada um. Com <code>+</code> no lugar de <code>\\;</code>, os nomes são agrupados em poucas chamadas. Para nomes com espaços, une-se <code>-print0</code> com <code>xargs -0</code>:</p>\n<pre><code class=\"language-console\">$ find /etc -name 'host*' -print0 | xargs -0 ls -l</code></pre>\n<p>Exemplos de uso administrativo: arquivos com suid (<code>find / -xdev -perm -4000 -type f</code>, que listou <code>/usr/bin/umount</code>, <code>/usr/bin/su</code> e outros), links quebrados (<code>find / -xtype l</code>) e arquivos grandes (<code>find / -xdev -type f -size +50M</code>).</p>"
    },
    {
      "id": "comparar",
      "title": "Qual usar",
      "body": "<table><thead><tr><th>Ferramenta</th><th>Procura</th><th>Fonte</th><th>Observação</th></tr></thead><tbody>\n<tr><td><code>find</code></td><td>Qualquer atributo</td><td>Disco, em tempo real</td><td>Lento, completo</td></tr>\n<tr><td><code>locate</code></td><td>Nome</td><td>Banco do <code>updatedb</code></td><td>Rápido, pode estar desatualizado</td></tr>\n<tr><td><code>which</code></td><td>Executáveis</td><td><code>PATH</code></td><td>Não vê aliases</td></tr>\n<tr><td><code>type</code></td><td>Comandos</td><td>Shell</td><td>Vê aliases, funções e builtins</td></tr>\n<tr><td><code>whereis</code></td><td>Binário, manual e fonte</td><td>Locais padrão</td><td>Não depende do <code>PATH</code></td></tr>\n</tbody></table>"
    }
  ],
  "examFocus": [
    "Saber a finalidade de cada diretório do FHS: <code>/etc</code> config, <code>/var</code> variável, <code>/usr</code> programas, <code>/opt</code> terceiros, <code>/srv</code> serviços, <code>/run</code> estado em execução, <code>/tmp</code> temporários.",
    "Diferenciar <code>/usr/local</code> (instalado pelo admin) de <code>/usr</code> (gerenciado pelo pacote), e <code>/tmp</code> de <code>/var/tmp</code> (que persiste).",
    "Saber quais diretórios podem ser partições separadas (<code>/home</code>, <code>/var</code>, <code>/usr</code>, <code>/tmp</code>) e quais precisam estar no <code>/</code>.",
    "<code>locate</code> usa um banco e não vê o que é novo até um <code>updatedb</code>; <code>/etc/updatedb.conf</code> controla as exclusões.",
    "<code>find -exec ... {} \\;</code>, <code>-mtime</code>, <code>-size</code>, <code>-perm</code>, <code>-user</code>, <code>-type</code>.",
    "<code>which</code> vs <code>type</code> vs <code>whereis</code>."
  ],
  "commonMistakes": [
    "Esquecer as aspas no <code>find -name '*.conf'</code>: o <em>shell</em> expande o curinga antes do <code>find</code>.",
    "Esperar que o <code>locate</code> ache arquivos criados há pouco ou em <code>/tmp</code>.",
    "Esquecer o <code>\\;</code> ou o <code>{}</code> no <code>-exec</code>.",
    "Confundir <code>-mtime -1</code> (menos de 1 dia) com <code>-mtime +1</code> (mais de 1 dia).",
    "Usar <code>which</code> para um alias ou <em>builtin</em>: use <code>type</code>.",
    "Confundir <code>-perm 4000</code> (exato) com <code>-perm -4000</code> (contém o bit)."
  ],
  "tools": [
    "find",
    "locate",
    "updatedb",
    "whereis",
    "which",
    "type",
    "/etc/updatedb.conf"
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
      "note": "O padrão completo."
    },
    {
      "type": "man",
      "title": "find(1)",
      "url": "https://manpages.debian.org/bookworm/findutils/find.1.en.html",
      "note": "Testes e ações."
    },
    {
      "type": "man",
      "title": "locate(1)",
      "url": "https://manpages.debian.org/bookworm/plocate/locate.1.en.html",
      "note": "Consulta ao banco."
    },
    {
      "type": "man",
      "title": "updatedb.conf(5)",
      "url": "https://manpages.debian.org/bookworm/plocate/updatedb.conf.5.en.html",
      "note": "Exclusões do banco."
    },
    {
      "type": "man",
      "title": "hier(7)",
      "url": "https://manpages.debian.org/bookworm/manpages/hier.7.en.html",
      "note": "Descrição da hierarquia."
    }
  ]
};
