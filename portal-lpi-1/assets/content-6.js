/* Conteúdo das lições, tópicos 109 e 110 (7 lições)
   Schema de lição (detalhes no CONTRATO da missão): id, title, etapa, etapaName, time, tags, tagline, intro,
   sections[{id,title,body}], examFocus[], commonMistakes[], tools[], refs[{type,title,url,author,note}].
   Campos de etapa, tempo e peso vêm do catálogo (lessons.js) quando omitidos. Blocos de código:
   <pre><code class="language-bash|console|text|ini">...</code></pre>. */
window.LESSON_CONTENT = window.LESSON_CONTENT || {};

window.LESSON_CONTENT['lpi-109-1-protocolos-internet'] = {
  "id": "lpi-109-1-protocolos-internet",
  "title": "Fundamentos de protocolos de internet",
  "tagline": "Endereços IPv4 e IPv6, máscaras e CIDR, sub-redes, portas conhecidas e a diferença entre TCP, UDP e ICMP.",
  "tags": [
    "cidr",
    "tcp",
    "ipv6",
    "portas"
  ],
  "intro": "",
  "sections": [
    {
      "id": "ipv4",
      "title": "Endereços IPv4, máscara e CIDR",
      "body": "<p>Um endereço IPv4 tem 32 bits, escritos em quatro números (octetos) de 0 a 255 separados por pontos (*dotted quad*), como <code>192.168.10.37</code>. Ele tem duas partes: a <strong>rede</strong> e o <strong>host</strong>. A <strong>máscara de sub-rede</strong> diz onde termina a parte de rede: os bits 1 da máscara cobrem a rede, os bits 0 cobrem o host. A notação <strong>CIDR</strong> (<code>/24</code>) é só a contagem de bits 1.</p>\n<table><thead><tr><th>CIDR</th><th>Máscara</th><th>Endereços totais</th><th>Hosts úteis</th></tr></thead><tbody>\n<tr><td><code>/8</code></td><td>255.0.0.0</td><td>16 777 216</td><td>16 777 214</td></tr>\n<tr><td><code>/16</code></td><td>255.255.0.0</td><td>65 536</td><td>65 534</td></tr>\n<tr><td><code>/24</code></td><td>255.255.255.0</td><td>256</td><td>254</td></tr>\n<tr><td><code>/25</code></td><td>255.255.255.128</td><td>128</td><td>126</td></tr>\n<tr><td><code>/26</code></td><td>255.255.255.192</td><td>64</td><td>62</td></tr>\n<tr><td><code>/27</code></td><td>255.255.255.224</td><td>32</td><td>30</td></tr>\n<tr><td><code>/28</code></td><td>255.255.255.240</td><td>16</td><td>14</td></tr>\n<tr><td><code>/30</code></td><td>255.255.255.252</td><td>4</td><td>2</td></tr>\n<tr><td><code>/32</code></td><td>255.255.255.255</td><td>1</td><td>(um host só)</td></tr>\n</tbody></table>\n<p>Hosts úteis = 2 elevado a (32 menos o prefixo), <strong>menos 2</strong>: o primeiro endereço da faixa é o da <strong>rede</strong> e o último é o de <strong>broadcast</strong>. A classificação por classes (A, B, C) é histórica; o CIDR a substituiu.</p>\n<p>Cálculo real de quatro redes (rodado com o módulo <code>ipaddress</code>):</p>\n<pre><code class=\"language-console\">$ python3 -c \"\nimport ipaddress as i\nfor c in ['192.168.10.37/24','10.4.77.9/20','172.16.5.130/26','203.0.113.77/28']:\n    n=i.ip_interface(c).network; h=list(n.hosts())\n    print(c,'mask',n.netmask,'rede',n.network_address,'bcast',n.broadcast_address,'hosts',n.num_addresses-2,h[0],h[-1])\n\"\n192.168.10.37/24 mask 255.255.255.0 rede 192.168.10.0 bcast 192.168.10.255 hosts 254 192.168.10.1 192.168.10.254\n10.4.77.9/20 mask 255.255.240.0 rede 10.4.64.0 bcast 10.4.79.255 hosts 4094 10.4.64.1 10.4.79.254\n172.16.5.130/26 mask 255.255.255.192 rede 172.16.5.128 bcast 172.16.5.191 hosts 62 172.16.5.129 172.16.5.190\n203.0.113.77/28 mask 255.255.255.240 rede 203.0.113.64 bcast 203.0.113.79 hosts 14 203.0.113.65 203.0.113.78</code></pre>\n<p><strong>Como fazer à mão</strong> (exemplo <code>172.16.5.130/26</code>): o prefixo <code>/26</code> deixa 6 bits de host, logo cada sub-rede tem 64 endereços e os blocos no último octeto saltam de 64 em 64 (0, 64, 128, 192). O 130 está no bloco que começa em 128: rede <code>172.16.5.128</code>, broadcast <code>172.16.5.191</code> (128 mais 63), hosts de <code>.129</code> a <code>.190</code>. A máscara é 255.255.255.192 (256 menos 64).</p>\n<p><strong>Dividir em sub-redes</strong> (*subnetting*): ao aumentar o prefixo, a rede se divide em blocos menores. <code>192.168.1.0/24</code> virando <code>/26</code>:</p>\n<pre><code class=\"language-console\">$ python3 -c \"\nimport ipaddress as i\nprint([str(s) for s in i.ip_network('192.168.1.0/24').subnets(new_prefix=26)])\"\n['192.168.1.0/26', '192.168.1.64/26', '192.168.1.128/26', '192.168.1.192/26']</code></pre>\n<p>Cada bit emprestado do host <strong>dobra</strong> o número de sub-redes e <strong>divide por dois</strong> os hosts por sub-rede.</p>"
    },
    {
      "id": "privados",
      "title": "Endereços privados, públicos e especiais",
      "body": "<p>Os endereços <strong>privados</strong> (RFC 1918) não são roteados na internet pública. Os provedores e as empresas os usam por trás de NAT.</p>\n<table><thead><tr><th>Faixa</th><th>CIDR</th><th>Uso</th></tr></thead><tbody>\n<tr><td>10.0.0.0 a 10.255.255.255</td><td><code>10.0.0.0/8</code></td><td>privada</td></tr>\n<tr><td>172.16.0.0 a 172.31.255.255</td><td><code>172.16.0.0/12</code></td><td>privada</td></tr>\n<tr><td>192.168.0.0 a 192.168.255.255</td><td><code>192.168.0.0/16</code></td><td>privada</td></tr>\n<tr><td>127.0.0.0 a 127.255.255.255</td><td><code>127.0.0.0/8</code></td><td>loopback (o próprio host; <code>127.0.0.1</code>)</td></tr>\n<tr><td>169.254.0.0/16</td><td>| *link-local* (autoatribuído quando falta DHCP)</td></tr>\n<tr><td>100.64.0.0/10</td><td>| espaço compartilhado de operadora (CGNAT)</td></tr>\n</tbody></table>\n<p>A verificação confirma o limite do bloco <code>172.16.0.0/12</code>: <code>172.31.255.255</code> é privado e <code>172.32.0.1</code> <strong>não</strong> é (resultado <code>True</code> e <code>False</code> no teste feito). Qualquer outro endereço, como <code>8.8.8.8</code>, é <strong>público</strong> e roteável. Armadilha comum de prova: <code>172.32.x.x</code> e <code>192.169.x.x</code> parecem privados, mas não são.</p>\n<div class=\"callout tip\"><strong>DICA</strong>Um host tem normalmente um endereço privado atrás de um roteador que faz <strong>NAT</strong> (tradução de endereços): vários hosts privados saem para a internet com um só endereço público.</div>"
    },
    {
      "id": "portas",
      "title": "Portas e serviços comuns",
      "body": "<p>Uma <strong>porta</strong> (16 bits, 0 a 65535) identifica o serviço dentro do host. As portas de 0 a 1023 são as <strong>conhecidas</strong> (*well-known*) e exigem root para serem abertas por um servidor. O arquivo <code>/etc/services</code> mapeia nome e porta; o <code>getent services</code> consulta. No Debian, esse arquivo vem do pacote <code>netbase</code>; num contêiner mínimo ele não existe e o <code>getent services</code> não imprime nada até você rodar <code>apt install netbase</code> (foi assim que os exemplos abaixo foram gerados).</p>\n<pre><code class=\"language-console\">$ getent services ssh\nssh                   22/tcp\n$ getent services domain/udp\ndomain                53/udp\n$ getent services 443/tcp\nhttps                 443/tcp\n$ getent services smtps\nsubmissions           465/tcp ssmtp smtps urd</code></pre>\n<p>As portas que a prova pede, conferidas em <code>/etc/services</code> do contêiner:</p>\n<table><thead><tr><th>Porta</th><th>Protocolo</th><th>Serviço</th></tr></thead><tbody>\n<tr><td>20</td><td>TCP</td><td>FTP, dados (<code>ftp-data</code>)</td></tr>\n<tr><td>21</td><td>TCP</td><td>FTP, controle</td></tr>\n<tr><td>22</td><td>TCP</td><td>SSH</td></tr>\n<tr><td>23</td><td>TCP</td><td>Telnet (texto puro, inseguro)</td></tr>\n<tr><td>25</td><td>TCP</td><td>SMTP (entre servidores de e-mail)</td></tr>\n<tr><td>53</td><td>UDP e TCP</td><td>DNS (UDP para consultas; TCP para respostas grandes e transferência de zona)</td></tr>\n<tr><td>80</td><td>TCP</td><td>HTTP</td></tr>\n<tr><td>110</td><td>TCP</td><td>POP3</td></tr>\n<tr><td>123</td><td>UDP</td><td>NTP</td></tr>\n<tr><td>139</td><td>TCP</td><td>NetBIOS session (SMB legado)</td></tr>\n<tr><td>143</td><td>TCP</td><td>IMAP</td></tr>\n<tr><td>161</td><td>UDP (e TCP)</td><td>SNMP (consulta)</td></tr>\n<tr><td>162</td><td>UDP (e TCP)</td><td>SNMP traps (alertas)</td></tr>\n<tr><td>389</td><td>TCP (e UDP)</td><td>LDAP</td></tr>\n<tr><td>443</td><td>TCP</td><td>HTTPS</td></tr>\n<tr><td>465</td><td>TCP</td><td>SMTPS (envio de e-mail sobre TLS, <code>submissions</code>)</td></tr>\n<tr><td>514</td><td>UDP</td><td>syslog (na tabela do contêiner, o TCP 514 aparece como <code>shell</code>, o rsh)</td></tr>\n<tr><td>636</td><td>TCP</td><td>LDAPS (LDAP sobre TLS)</td></tr>\n<tr><td>993</td><td>TCP</td><td>IMAPS</td></tr>\n<tr><td>995</td><td>TCP</td><td>POP3S</td></tr>\n</tbody></table>\n<p>Regra de ouro: <strong>o sufixo \"S\" (ou \"sobre TLS\") é a versão cifrada</strong>: 80/443, 110/995, 143/993, 389/636. O arquivo <code>/etc/protocols</code> lista os <strong>protocolos de transporte</strong> por número: <code>icmp</code> é 1, <code>tcp</code> é 6, <code>udp</code> é 17.</p>"
    },
    {
      "id": "transporte",
      "title": "TCP, UDP e ICMP",
      "body": "<table><thead><tr><th></th><th><strong>TCP</strong></th><th><strong>UDP</strong></th><th><strong>ICMP</strong></th></tr></thead><tbody>\n<tr><td>Camada</td><td>transporte</td><td>transporte</td><td>rede (acompanha o IP)</td></tr>\n<tr><td>Conexão</td><td>sim (*handshake* de três vias: SYN, SYN+ACK, ACK)</td><td>não</td><td>não</td></tr>\n<tr><td>Confiabilidade</td><td>entrega garantida, ordenada, com retransmissão</td><td>sem garantia</td><td>só informa</td></tr>\n<tr><td>Portas</td><td>sim</td><td>sim</td><td>não usa portas (usa tipos e códigos)</td></tr>\n<tr><td>Sobrecarga</td><td>maior</td><td>menor</td><td>pequena</td></tr>\n<tr><td>Usos</td><td>web, SSH, e-mail, transferência de arquivos</td><td>DNS (consulta), NTP, streaming, VoIP, DHCP</td><td><code>ping</code>, <code>traceroute</code>, mensagens de erro como \"destino inalcançável\"</td></tr>\n</tbody></table>\n<p>O <strong>TCP</strong> estabelece uma conexão, numera os bytes e retransmite o que se perde; é a escolha quando a integridade importa. O <strong>UDP</strong> manda datagramas sem conexão: é rápido e simples, mas a aplicação trata as perdas. O <strong>ICMP</strong> não transporta dados de aplicação: serve para diagnóstico e controle (o <code>ping</code> envia ICMP *echo request* e espera o *echo reply*).</p>\n<pre><code class=\"language-console\">$ ping -c 2 127.0.0.1\nPING 127.0.0.1 (127.0.0.1) 56(84) bytes of data.\n64 bytes from 127.0.0.1: icmp_seq=1 ttl=64 time=0.056 ms\n64 bytes from 127.0.0.1: icmp_seq=2 ttl=64 time=0.089 ms\n\n--- 127.0.0.1 ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss, time 1004ms</code></pre>\n<p>O campo <code>ttl</code> é o tempo de vida do pacote (decrementado a cada roteador), que o <code>traceroute</code> usa para descobrir o caminho.</p>"
    },
    {
      "id": "ipv6",
      "title": "IPv6: diferenças e recursos básicos",
      "body": "<p>O IPv6 usa 128 bits, escritos em oito grupos de 16 bits em hexadecimal, separados por dois-pontos. Regras de abreviação: zeros à esquerda de um grupo podem sumir, e <strong>uma</strong> sequência de grupos zero pode virar <code>::</code> (só uma vez por endereço).</p>\n<pre><code class=\"language-console\">$ python3 -c \"\nimport ipaddress as i\nprint(i.ip_address('2001:db8::1').exploded)\nprint(i.ip_address('::1').is_loopback, i.ip_address('fe80::1').is_link_local, i.ip_address('fd00::1').is_private)\"\n2001:0db8:0000:0000:0000:0000:0000:0001\nTrue True True\n$ ip -6 addr show lo\n1: lo: &lt;LOOPBACK,UP,LOWER_UP&gt; mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000\n    inet6 ::1/128 scope host\n       valid_lft forever preferred_lft forever\n$ ping -c 1 -6 ::1\nPING ::1(::1) 56 data bytes\n64 bytes from ::1: icmp_seq=1 ttl=64 time=0.064 ms</code></pre>\n<table><thead><tr><th></th><th>IPv4</th><th>IPv6</th></tr></thead><tbody>\n<tr><td>Tamanho</td><td>32 bits</td><td>128 bits</td></tr>\n<tr><td>Notação</td><td>decimal pontuada</td><td>hexadecimal com <code>:</code></td></tr>\n<tr><td>Máscara</td><td>máscara ou <code>/n</code></td><td>só prefixo (<code>/64</code> é o comum para uma sub-rede)</td></tr>\n<tr><td>Broadcast</td><td>sim</td><td><strong>não existe</strong>; usa multicast e anycast</td></tr>\n<tr><td>Configuração</td><td>manual ou DHCP</td><td>também <strong>SLAAC</strong> (autoconfiguração sem estado)</td></tr>\n<tr><td>Resolução de vizinhos</td><td>ARP</td><td><strong>NDP</strong> (via ICMPv6)</td></tr>\n<tr><td>Loopback</td><td><code>127.0.0.1</code></td><td><code>::1</code></td></tr>\n<tr><td>NAT</td><td>muito usado</td><td>desnecessário na maioria dos casos</td></tr>\n<tr><td>Cabeçalho</td><td>com opções, variável</td><td>fixo e simplificado</td></tr>\n</tbody></table>\n<table><thead><tr><th>Tipo IPv6</th><th>Prefixo</th><th>Observação</th></tr></thead><tbody>\n<tr><td>Link-local</td><td><code>fe80::/10</code></td><td>só no enlace local; todo interface tem um</td></tr>\n<tr><td>Único local (ULA)</td><td><code>fc00::/7</code> (na prática <code>fd00::/8</code>)</td><td>equivalente ao espaço privado do IPv4</td></tr>\n<tr><td>Global unicast</td><td><code>2000::/3</code></td><td>roteável na internet</td></tr>\n<tr><td>Multicast</td><td><code>ff00::/8</code></td><td>substitui o broadcast</td></tr>\n<tr><td>Documentação</td><td><code>2001:db8::/32</code></td><td>só para exemplos</td></tr>\n<tr><td>Loopback</td><td><code>::1/128</code></td><td>o próprio host</td></tr>\n</tbody></table>\n<div class=\"callout\"><strong>NOTA</strong>O ICMP do IPv6 (protocolo 58, <code>ipv6-icmp</code> no <code>/etc/protocols</code>) é essencial: sem ele o NDP e a descoberta de MTU deixam de funcionar. Por isso não se bloqueia o ICMPv6 por inteiro.</div>"
    }
  ],
  "examFocus": [
    "Calcular rede, broadcast, faixa de hosts e número de hosts a partir de um endereço e prefixo (<code>/26</code> tem 64 endereços e 62 hosts).",
    "Converter <code>/n</code> em máscara (<code>/20</code> é 255.255.240.0) e vice-versa.",
    "Faixas privadas: <code>10/8</code>, <code>172.16/12</code>, <code>192.168/16</code>; <code>127/8</code> é loopback; <code>169.254/16</code> é link-local.",
    "Portas: 22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 123 NTP, 143 IMAP, 161 e 162 SNMP, 389 LDAP, 443 HTTPS, 465 SMTPS, 514 syslog, 636 LDAPS, 993 IMAPS, 995 POP3S.",
    "TCP é orientado a conexão e confiável; UDP é sem conexão; ICMP é diagnóstico (ping) e não usa portas.",
    "IPv6: 128 bits, sem broadcast, <code>::</code> só uma vez, <code>fe80::/10</code> link-local, <code>::1</code> loopback, SLAAC e NDP.",
    "<code>/etc/services</code> liga nome e porta; <code>/etc/protocols</code> liga nome e número do protocolo."
  ],
  "commonMistakes": [
    "Esquecer de subtrair 2 (rede e broadcast) ao contar hosts.",
    "Achar que <code>172.32.0.1</code> é privado: o bloco privado termina em <code>172.31.255.255</code>.",
    "Trocar 20 e 21 (dados e controle do FTP) ou 110 e 143 (POP3 e IMAP).",
    "Dizer que o ICMP usa porta: ele usa tipo e código.",
    "Usar <code>::</code> duas vezes em um endereço IPv6.",
    "Achar que o IPv6 tem broadcast ou máscara de sub-rede no formato pontuado."
  ],
  "tools": [
    "/etc/services",
    "IPv4, IPv6",
    "Subnetting",
    "TCP, UDP, ICMP"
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
      "title": "RFC 1918, endereços privados",
      "url": "https://www.rfc-editor.org/rfc/rfc1918",
      "author": "IETF",
      "note": "Faixas privadas do IPv4."
    },
    {
      "type": "doc",
      "title": "RFC 4291, arquitetura de endereços IPv6",
      "url": "https://www.rfc-editor.org/rfc/rfc4291",
      "author": "IETF",
      "note": "Formato e tipos de endereço IPv6."
    },
    {
      "type": "doc",
      "title": "Registro de portas da IANA",
      "url": "https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml",
      "author": "IANA",
      "note": "Fonte oficial de portas e serviços."
    }
  ]
};

window.LESSON_CONTENT['lpi-109-2-rede-persistente'] = {
  "id": "lpi-109-2-rede-persistente",
  "title": "Configuração persistente de rede",
  "tagline": "Nome da máquina, resolução de nomes e interfaces que sobrevivem ao reinício: arquivos clássicos, ifup e ifdown, NetworkManager (nmcli) e systemd-networkd.",
  "tags": [
    "nmcli",
    "hostnamectl",
    "resolv.conf",
    "ifup"
  ],
  "intro": "",
  "sections": [
    {
      "id": "host",
      "title": "Configuração TCP/IP de um host",
      "body": "<p>Para falar em rede, um host precisa de cinco informações básicas:</p>\n<table><thead><tr><th>Item</th><th>Exemplo</th><th>Onde se vê</th></tr></thead><tbody>\n<tr><td>Endereço IP e máscara</td><td><code>192.0.2.20/24</code></td><td><code>ip addr</code></td></tr>\n<tr><td>Gateway padrão (roteador)</td><td><code>192.0.2.1</code></td><td><code>ip route</code></td></tr>\n<tr><td>Servidores DNS</td><td><code>192.0.2.53</code></td><td><code>/etc/resolv.conf</code></td></tr>\n<tr><td>Nome da máquina</td><td><code>srv1</code></td><td><code>/etc/hostname</code>, <code>hostname</code></td></tr>\n<tr><td>Nome de domínio ou lista de busca</td><td><code>exemplo.com</code></td><td><code>search</code> no <code>resolv.conf</code></td></tr>\n</tbody></table>\n<p>O endereço pode ser <strong>estático</strong> (escrito na configuração) ou <strong>dinâmico</strong> (obtido por DHCP, que entrega também gateway e DNS).</p>"
    },
    {
      "id": "arquivos",
      "title": "Os arquivos de nome e resolução",
      "body": "<p>**<code>/etc/hostname</code>** guarda o nome da máquina, uma linha. O <code>hostname</code> mostra o nome em uso.</p>\n<pre><code class=\"language-console\">$ cat /etc/hostname\n6e251b71b58d\n$ hostname\n6e251b71b58d\n$ hostname -s\n6e251b71b58d\n$ hostname -I\n172.17.0.4</code></pre>\n<p>(No contêiner o nome é um identificador gerado. <code>hostname -f</code> mostra o nome completo, o FQDN, e <code>hostname -I</code> lista os endereços da máquina.)</p>\n<p>**<code>/etc/hosts</code>** é a tabela local de nomes: endereço, nome oficial e apelidos.</p>\n<pre><code class=\"language-console\">$ cat /etc/hosts\n127.0.0.1\tlocalhost\n::1\tlocalhost ip6-localhost ip6-loopback\n172.17.0.4\t6e251b71b58d\n$ echo '192.0.2.10 servidor1.exemplo.com servidor1' &gt;&gt; /etc/hosts\n$ getent hosts servidor1\n192.0.2.10      servidor1.exemplo.com servidor1</code></pre>\n<p>**<code>/etc/nsswitch.conf</code><strong> (*name service switch*) define </strong>onde<strong> e </strong>em que ordem** o sistema procura cada tipo de informação. A linha que interessa à rede é <code>hosts</code>:</p>\n<pre><code class=\"language-console\">$ grep -vE '^#|^$' /etc/nsswitch.conf\npasswd:         files\ngroup:          files\nshadow:         files\ngshadow:        files\nhosts:          files dns\nnetworks:       files\nprotocols:      db files\nservices:       db files\nethers:         db files\nrpc:            db files\nnetgroup:       nis</code></pre>\n<p><code>hosts: files dns</code> significa: primeiro o arquivo <code>/etc/hosts</code> (<code>files</code>), depois o DNS (<code>dns</code>). Se a ordem for invertida (<code>dns files</code>), o DNS vence o arquivo. Os mesmos serviços valem para <code>passwd</code>, <code>group</code> e outras bases.</p>\n<p>**<code>/etc/resolv.conf</code>** diz ao resolvedor do sistema quais servidores DNS consultar. Diretivas (confirmadas em <code>man resolv.conf</code>):</p>\n<table><thead><tr><th>Diretiva</th><th>Função</th></tr></thead><tbody>\n<tr><td><code>nameserver IP</code></td><td>servidor DNS (até 3, consultados em ordem)</td></tr>\n<tr><td><code>search dom1 dom2</code></td><td>domínios acrescentados a nomes curtos (<code>www</code> vira <code>www.dom1</code>)</td></tr>\n<tr><td><code>domain dom</code></td><td>domínio local (alternativa mais simples; vale a última entre <code>search</code> e <code>domain</code>)</td></tr>\n<tr><td><code>options ...</code></td><td>ajustes (<code>timeout:</code>, <code>attempts:</code>, <code>rotate</code>)</td></tr>\n<tr><td><code>sortlist</code></td><td>ordem preferida das respostas por sub-rede</td></tr>\n</tbody></table>\n<pre><code class=\"language-text\">nameserver 192.0.2.53\nnameserver 192.0.2.54\nsearch exemplo.com\noptions timeout:2 attempts:2</code></pre>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>Em muitos sistemas o <code>resolv.conf</code> é <strong>gerado</strong> (pelo NetworkManager, pelo <code>systemd-resolved</code> ou pelo DHCP). Editar à mão vale só até o serviço reescrevê-lo. Para tornar o DNS permanente, configure-o na ferramenta que gerencia a rede.</div>"
    },
    {
      "id": "ifupdown",
      "title": "ifup e ifdown (Debian clássico)",
      "body": "<p>Em sistemas Debian com o pacote <code>ifupdown</code>, o arquivo <code>/etc/network/interfaces</code> descreve as interfaces e os comandos <code>ifup</code> e <code>ifdown</code> as ativam e desativam. Os diretórios <code>if-up.d</code> e <code>if-down.d</code> guardam scripts executados nesses eventos.</p>\n<pre><code class=\"language-text\">auto lo\niface lo inet loopback\n\nauto eth0\niface eth0 inet static\n    address 192.0.2.20/24\n    gateway 192.0.2.1\n    dns-nameservers 192.0.2.53</code></pre>\n<p><code>auto eth0</code> sobe a interface na inicialização; <code>iface eth0 inet static</code> define configuração fixa (use <code>inet dhcp</code> para DHCP). A opção <code>--no-act</code> mostra o que seria feito, sem executar:</p>\n<pre><code class=\"language-console\">$ ifup --no-act eth0\nrun-parts --exit-on-error /etc/network/if-pre-up.d\nip addr add 192.0.2.20/255.255.255.0 broadcast 192.0.2.255 \t  dev eth0 label eth0\nip link set dev eth0   up\n ip route add default via 192.0.2.1  dev eth0 onlink \nrun-parts --exit-on-error /etc/network/if-up.d</code></pre>\n<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>ifup eth0</code></td><td>sobe a interface com a configuração do arquivo</td></tr>\n<tr><td><code>ifdown eth0</code></td><td>derruba a interface</td></tr>\n<tr><td><code>ifup -a</code></td><td>sobe todas as marcadas <code>auto</code></td></tr>\n</tbody></table>\n<p>Nas distribuições da família Red Hat, o equivalente histórico são os arquivos <code>/etc/sysconfig/network-scripts/ifcfg-*</code>, hoje substituídos por perfis do NetworkManager.</p>"
    },
    {
      "id": "nm",
      "title": "NetworkManager e nmcli",
      "body": "<p>O <strong>NetworkManager</strong> é o gerenciador de rede padrão na maioria das distribuições para desktop e servidor (Ubuntu usa o Netplan por cima dele ou do systemd-networkd). Ele trabalha com <strong>conexões</strong> (perfis salvos, que guardam IP, DNS, senha do Wi-Fi) aplicadas a <strong>dispositivos</strong> (as interfaces). O comando de texto é o <code>nmcli</code>; interfaces visuais são o <code>nmtui</code> e as ferramentas gráficas. Os perfis ficam em <code>/etc/NetworkManager/system-connections/</code> e o serviço é configurado em <code>/etc/NetworkManager/NetworkManager.conf</code>.</p>\n<p>A ajuda real do <code>nmcli</code> (versão 1.42) mostra os objetos:</p>\n<pre><code class=\"language-console\">$ nmcli --help\nOBJECT\n  g[eneral]       NetworkManager's general status and operations\n  n[etworking]    overall networking control\n  r[adio]         NetworkManager radio switches\n  c[onnection]    NetworkManager's connections\n  d[evice]        devices managed by NetworkManager\n  a[gent]         NetworkManager secret agent or polkit agent\n  m[onitor]       monitor NetworkManager changes</code></pre>\n<p>Sem o serviço rodando (como no contêiner), o <code>nmcli</code> acusa: <code>Error: Could not create NMClient object: Could not connect: No such file or directory.</code> Os exemplos a seguir mostram a <strong>sintaxe</strong> e são <strong>conceituais</strong> (saídas \"exemplo típico\"):</p>\n<pre><code class=\"language-console\">$ nmcli device status\nDEVICE  TYPE      STATE      CONNECTION\neth0    ethernet  connected  Wired connection 1\nwlan0   wifi      connected  CasaWiFi\nlo      loopback  unmanaged  --\n\n$ nmcli connection show\nNAME                UUID                                  TYPE      DEVICE\nWired connection 1  3f1c...                               ethernet  eth0\nCasaWiFi            9a77...                               wifi      wlan0</code></pre>\n<p>Criar uma conexão Ethernet <strong>estática</strong> e uma por <strong>DHCP</strong>:</p>\n<pre><code class=\"language-bash\">nmcli connection add type ethernet ifname eth0 con-name lan-fixa \\\n    ipv4.method manual ipv4.addresses 192.0.2.20/24 \\\n    ipv4.gateway 192.0.2.1 ipv4.dns 192.0.2.53\nnmcli connection add type ethernet ifname eth0 con-name lan-dhcp ipv4.method auto\nnmcli connection up lan-fixa\nnmcli connection modify lan-fixa +ipv4.dns 192.0.2.54\nnmcli connection down lan-fixa\nnmcli connection delete lan-dhcp</code></pre>\n<p>Wi-Fi:</p>\n<pre><code class=\"language-bash\">nmcli radio wifi on\nnmcli device wifi list\nnmcli device wifi connect \"CasaWiFi\" password \"senha-do-wifi\"</code></pre>\n<table><thead><tr><th>Comando</th><th>Função</th></tr></thead><tbody>\n<tr><td><code>nmcli device status</code></td><td>estado das interfaces</td></tr>\n<tr><td><code>nmcli connection show</code></td><td>perfis salvos</td></tr>\n<tr><td><code>nmcli connection up|down NOME</code></td><td>ativa ou desativa um perfil</td></tr>\n<tr><td><code>nmcli connection modify NOME ...</code></td><td>altera o perfil (persistente)</td></tr>\n<tr><td><code>nmcli general hostname [NOME]</code></td><td>mostra ou define o nome da máquina</td></tr>\n<tr><td><code>nmcli networking off|on</code></td><td>desliga ou liga toda a rede gerenciada</td></tr>\n<tr><td><code>nmcli device wifi list</code></td><td>redes sem fio visíveis</td></tr>\n</tbody></table>\n<p>No Debian, o NetworkManager <strong>não gerencia</strong> interfaces listadas em <code>/etc/network/interfaces</code> (<code>managed=false</code> na seção <code>[ifupdown]</code> do <code>NetworkManager.conf</code>, confirmado no contêiner). Misturar os dois gerenciadores na mesma interface é fonte de confusão.</p>"
    },
    {
      "id": "networkd",
      "title": "systemd-networkd (noção)",
      "body": "<p>O <strong>systemd-networkd</strong> é o gerenciador de rede leve do systemd, usado em servidores e contêineres. Ele lê arquivos <code>.network</code> (configuração de interface), <code>.netdev</code> (cria dispositivos virtuais) e <code>.link</code> em <code>/etc/systemd/network/</code> (e em <code>/usr/lib/systemd/network/</code>, que traz exemplos). A prova pede apenas <strong>saber que existe</strong>. Um arquivo mínimo:</p>\n<pre><code class=\"language-ini\"># /etc/systemd/network/10-lan.network\n[Match]\nName=eth0\n\n[Network]\nAddress=192.0.2.20/24\nGateway=192.0.2.1\nDNS=192.0.2.53</code></pre>\n<p>O serviço é <code>systemd-networkd</code> e o comando de consulta é o <code>networkctl</code> (<code>networkctl status</code>). Em conjunto, o <code>systemd-resolved</code> cuida do DNS.</p>"
    },
    {
      "id": "hostnamectl",
      "title": "hostnamectl: o nome da máquina no systemd",
      "body": "<p>O <code>hostnamectl</code> consulta e altera o nome da máquina em sistemas com systemd e grava em <code>/etc/hostname</code> de forma persistente. A ajuda real mostra os subcomandos:</p>\n<pre><code class=\"language-console\">$ hostnamectl --help\nCommands:\n  status                 Show current hostname settings\n  hostname [NAME]        Get/set system hostname\n  icon-name [NAME]       Get/set icon name for host\n  chassis [NAME]         Get/set chassis type for host\n  deployment [NAME]      Get/set deployment environment for host\n  location [NAME]        Get/set location for host</code></pre>\n<pre><code class=\"language-console\">$ hostnamectl set-hostname srv1.exemplo.com\n$ hostnamectl\n Static hostname: srv1.exemplo.com\n       Icon name: computer-vm\n         Chassis: vm</code></pre>\n<p>(Saída ilustrativa, \"exemplo típico\", conceitual: exige systemd em execução.) Há três nomes: <strong>estático</strong> (o de <code>/etc/hostname</code>), <strong>transitório</strong> (o do kernel, dado por DHCP ou pelo <code>hostname</code>) e <strong>bonito</strong> (*pretty*, texto livre). O comando <code>hostname NOVO</code> muda só o nome em uso, <strong>sem persistir</strong>.</p>"
    }
  ],
  "examFocus": [
    "<code>/etc/hostname</code> guarda o nome; <code>hostnamectl set-hostname</code> persiste; <code>hostname</code> muda só até o reinício.",
    "<code>/etc/hosts</code> é a tabela local; <code>/etc/nsswitch.conf</code> (linha <code>hosts:</code>) define a ordem <code>files</code> e <code>dns</code>; <code>/etc/resolv.conf</code> lista <code>nameserver</code>, <code>search</code>, <code>domain</code> e <code>options</code>.",
    "<code>ifup</code> e <code>ifdown</code> usam <code>/etc/network/interfaces</code>; <code>ifup --no-act</code> simula.",
    "<code>nmcli connection add|modify|up|down</code> cria e controla perfis; <code>nmcli device status</code> mostra o estado; Wi-Fi: <code>nmcli device wifi connect</code>.",
    "systemd-networkd usa <code>.network</code> em <code>/etc/systemd/network/</code>; é só noção para a prova.",
    "Configuração de DNS no <code>resolv.conf</code> pode ser sobrescrita pelo gerenciador de rede."
  ],
  "commonMistakes": [
    "Editar o <code>/etc/resolv.conf</code> à mão e estranhar que o NetworkManager ou o DHCP o reescreveu.",
    "Usar <code>hostname NOVO</code> achando que persiste.",
    "Alterar o IP com <code>ip addr add</code> e esperar que sobreviva ao reinício.",
    "Esquecer que <code>hosts: files dns</code> põe o <code>/etc/hosts</code> antes do DNS.",
    "Usar <code>nmcli connection modify</code> e não reativar a conexão (<code>nmcli connection up</code>) para aplicar a mudança."
  ],
  "tools": [
    "/etc/hostname",
    "/etc/hosts",
    "/etc/nsswitch.conf",
    "/etc/resolv.conf",
    "nmcli",
    "hostnamectl",
    "ifup",
    "ifdown"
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
      "title": "nmcli(1)",
      "url": "https://manpages.debian.org/bookworm/network-manager/nmcli.1.en.html",
      "note": "Referência do nmcli."
    },
    {
      "type": "man",
      "title": "interfaces(5)",
      "url": "https://manpages.debian.org/bookworm/ifupdown/interfaces.5.en.html",
      "note": "Formato do /etc/network/interfaces."
    },
    {
      "type": "man",
      "title": "resolv.conf(5)",
      "url": "https://manpages.debian.org/bookworm/manpages/resolv.conf.5.en.html",
      "note": "Diretivas do resolvedor."
    },
    {
      "type": "man",
      "title": "systemd.network(5)",
      "url": "https://manpages.debian.org/bookworm/systemd/systemd.network.5.en.html",
      "note": "Arquivos .network do systemd-networkd."
    }
  ]
};

window.LESSON_CONTENT['lpi-109-3-diagnostico-rede'] = {
  "id": "lpi-109-3-diagnostico-rede",
  "title": "Solução de problemas simples de rede",
  "tagline": "Ver e mudar interfaces e rotas com iproute2, diagnosticar com ping, traceroute, ss e netcat, e reconhecer os comandos legados do net-tools.",
  "tags": [
    "ip",
    "ss",
    "ping",
    "traceroute"
  ],
  "intro": "",
  "sections": [
    {
      "id": "ip",
      "title": "O comando ip (iproute2)",
      "body": "<p>O <code>ip</code> substitui <code>ifconfig</code>, <code>route</code> e <code>arp</code>. A forma geral é <code>ip OBJETO COMANDO</code>, e os objetos principais são <code>link</code> (camada de enlace), <code>addr</code> (endereços), <code>route</code> (rotas) e <code>neigh</code> (vizinhos, o ARP). Cada objeto aceita abreviações (<code>ip a</code>, <code>ip r</code>, <code>ip l</code>) e a opção <code>-br</code> dá uma saída resumida.</p>\n<p><strong>Criar uma interface de teste, dar endereço e subir:</strong></p>\n<pre><code class=\"language-console\">$ ip link add dummy0 type dummy\n$ ip addr add 192.0.2.20/24 dev dummy0\n$ ip link set dummy0 up\n$ ip -br addr show dummy0\ndummy0           UNKNOWN        192.0.2.20/24 fe80::6c9e:c6ff:fe9b:d79b/64\n$ ip -br link show dummy0\ndummy0           UNKNOWN        6e:9e:c6:9b:d7:9b &lt;BROADCAST,NOARP,UP,LOWER_UP&gt;</code></pre>\n<p>Estatísticas da interface (<code>-s</code>) mostram pacotes e erros, úteis no diagnóstico:</p>\n<pre><code class=\"language-console\">$ ip -s link show dummy0\n3: dummy0: &lt;BROADCAST,NOARP,UP,LOWER_UP&gt; mtu 1500 qdisc noqueue state UNKNOWN mode DEFAULT group default qlen 1000\n    link/ether 6e:9e:c6:9b:d7:9b brd ff:ff:ff:ff:ff:ff\n    RX:  bytes packets errors dropped  missed   mcast\n             0       0      0       0       0       0\n    TX:  bytes packets errors dropped carrier collsns\n            70       1      0       0       0       0</code></pre>\n<table><thead><tr><th>Tarefa</th><th>Comando</th></tr></thead><tbody>\n<tr><td>listar interfaces</td><td><code>ip link</code> / <code>ip -br link</code></td></tr>\n<tr><td>listar endereços</td><td><code>ip addr</code> / <code>ip -br addr</code></td></tr>\n<tr><td>adicionar endereço</td><td><code>ip addr add 192.0.2.20/24 dev eth0</code></td></tr>\n<tr><td>remover endereço</td><td><code>ip addr del 192.0.2.20/24 dev eth0</code></td></tr>\n<tr><td>subir ou descer</td><td><code>ip link set eth0 up</code> / <code>down</code></td></tr>\n<tr><td>mudar MTU</td><td><code>ip link set eth0 mtu 1400</code></td></tr>\n<tr><td>tabela de vizinhos (ARP)</td><td><code>ip neigh</code></td></tr>\n</tbody></table>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>Tudo o que <code>ip</code> faz vale <strong>só até o reinício</strong>. Para persistir, use os arquivos do objetivo 109.2.</div>"
    },
    {
      "id": "rotas",
      "title": "Rotas e gateway padrão",
      "body": "<p>A <strong>tabela de roteamento</strong> diz por onde enviar cada destino. Uma rota \"direta\" (do próprio enlace) aparece sozinha ao configurar o endereço; para outras redes, informa-se um <strong>gateway</strong> (<code>via</code>). A rota <code>default</code> (0.0.0.0/0) é o <strong>gateway padrão</strong>, usado quando nenhuma rota mais específica casa. Vale sempre a rota <strong>mais específica</strong> (maior prefixo).</p>\n<pre><code class=\"language-console\">$ ip route add 198.51.100.0/24 via 192.0.2.1 dev dummy0\n$ ip route\ndefault via 172.17.0.1 dev eth0\n172.17.0.0/16 dev eth0 proto kernel scope link src 172.17.0.4\n192.0.2.0/24 dev dummy0 proto kernel scope link src 192.0.2.20\n198.51.100.0/24 via 192.0.2.1 dev dummy0\n$ ip route get 198.51.100.7\n198.51.100.7 via 192.0.2.1 dev dummy0 src 192.0.2.20 uid 0</code></pre>\n<p>O <code>ip route get DESTINO</code> responde \"por onde eu enviaria isto?\", a ferramenta mais direta para depurar roteamento. Para o gateway padrão e a remoção:</p>\n<pre><code class=\"language-console\">$ ip route del 198.51.100.0/24\n$ ip route add default via 192.0.2.1 metric 600 dev dummy0\n$ ip route show default\ndefault via 172.17.0.1 dev eth0\ndefault via 192.0.2.1 dev dummy0 metric 600\n$ ip route del default via 192.0.2.1 dev dummy0</code></pre>\n<p>Com duas rotas padrão, vale a de <strong>menor métrica</strong> (a primeira, sem métrica explícita, tem 0). Limpeza da interface de teste:</p>\n<pre><code class=\"language-console\">$ ip addr del 192.0.2.20/24 dev dummy0\n$ ip link set dummy0 down\n$ ip link delete dummy0</code></pre>\n<p>O roteamento entre interfaces (a máquina atuando como roteador) depende de <code>net.ipv4.ip_forward=1</code> (<code>sysctl net.ipv4.ip_forward</code>).</p>"
    },
    {
      "id": "legado",
      "title": "Comandos legados do net-tools",
      "body": "<p>O pacote <strong>net-tools</strong> é antigo e está descontinuado em favor do iproute2, mas a prova pede reconhecê-lo. Os mesmos dados, nos dois estilos:</p>\n<table><thead><tr><th>Tarefa</th><th>net-tools (legado)</th><th>iproute2</th></tr></thead><tbody>\n<tr><td>interfaces e endereços</td><td><code>ifconfig</code></td><td><code>ip addr</code></td></tr>\n<tr><td>tabela de rotas</td><td><code>route -n</code> ou <code>netstat -rn</code></td><td><code>ip route</code></td></tr>\n<tr><td>conexões e portas</td><td><code>netstat -tulpn</code></td><td><code>ss -tulpn</code></td></tr>\n<tr><td>tabela ARP</td><td><code>arp -n</code></td><td><code>ip neigh</code></td></tr>\n<tr><td>estatísticas de interface</td><td><code>ifconfig</code> ou <code>netstat -i</code></td><td><code>ip -s link</code></td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ ifconfig dummy0\ndummy0: flags=195&lt;UP,BROADCAST,RUNNING,NOARP&gt;  mtu 1500\n        inet 192.0.2.20  netmask 255.255.255.0  broadcast 0.0.0.0\n        inet6 fe80::6c9e:c6ff:fe9b:d79b  prefixlen 64  scopeid 0x20&lt;link&gt;\n        ether 6e:9e:c6:9b:d7:9b  txqueuelen 1000  (Ethernet)\n        RX packets 0  bytes 0 (0.0 B)\n        TX packets 1  bytes 70 (70.0 B)\n$ route -n\nKernel IP routing table\nDestination     Gateway         Genmask         Flags Metric Ref    Use Iface\n0.0.0.0         172.17.0.1      0.0.0.0         UG    0      0        0 eth0\n172.17.0.0      0.0.0.0         255.255.0.0     U     0      0        0 eth0\n192.0.2.0       0.0.0.0         255.255.255.0   U     0      0        0 dummy0\n198.51.100.0    192.0.2.1       255.255.255.0   UG    0      0        0 dummy0</code></pre>\n<p>Na tabela do <code>route</code>, a coluna <code>Flags</code> traz <code>U</code> (rota ativa) e <code>G</code> (usa um <strong>gateway</strong>), e a rota <code>0.0.0.0</code> é o gateway padrão. <code>route add default gw 192.0.2.1</code> e <code>route del default</code> são os comandos de alteração legados.</p>"
    },
    {
      "id": "ss",
      "title": "Portas e conexões: ss, netstat e netcat",
      "body": "<p>O <code>ss</code> lista *sockets* (e substitui o <code>netstat</code>). As opções combinam: <code>-t</code> TCP, <code>-u</code> UDP, <code>-l</code> só os que escutam, <code>-n</code> números (sem resolver nomes), <code>-p</code> processo dono (exige root para ver os de outros).</p>\n<pre><code class=\"language-console\">$ python3 -m http.server 8080 --bind 127.0.0.1 &amp;\n$ ss -tlnp | grep 8080\nLISTEN 0      5          127.0.0.1:8080      0.0.0.0:*    users:((\"python3\",pid=35,fd=3))\n$ netstat -tlnp\nActive Internet connections (only servers)\nProto Recv-Q Send-Q Local Address           Foreign Address         State       PID/Program name\ntcp        0      0 127.0.0.1:8080          0.0.0.0:*               LISTEN      35/python3\n$ ss -s\nTotal: 2\nTCP:   109 (estab 0, closed 109, orphaned 0, timewait 0)</code></pre>\n<p>Um serviço escutando só em <code>127.0.0.1</code> <strong>não é alcançável de fora</strong>: o endereço de escuta (<code>0.0.0.0</code> ou <code>*</code> para todos) é uma causa clássica de \"o serviço está rodando mas ninguém conecta\".</p>\n<p>O <strong>netcat</strong> (<code>nc</code>) abre conexões TCP e UDP à mão. Com <code>-z</code> só testa a porta e com <code>-v</code> conta o resultado:</p>\n<pre><code class=\"language-console\">$ nc -zv 127.0.0.1 8080\nConnection to 127.0.0.1 8080 port [tcp/http-alt] succeeded!\n$ nc -zv 127.0.0.1 9\nnc: connect to 127.0.0.1 port 9 (tcp) failed: Connection refused</code></pre>\n<p>Uma varredura com <code>nmap</code> (somente em <code>127.0.0.1</code>) confirma o mesmo e inclui o nome do serviço:</p>\n<pre><code class=\"language-console\">$ nmap -p 22,80,8080 127.0.0.1\nPORT     STATE  SERVICE\n22/tcp   closed ssh\n80/tcp   closed http\n8080/tcp open   http-proxy</code></pre>\n<p><code>nc -l -p 9000</code> põe o netcat para escutar (um servidor de teste) e <code>nc HOST 9000</code> conecta, o que permite checar firewalls e transferir texto entre duas máquinas. A diferença <code>Connection refused</code> (nada escuta ali, resposta imediata) contra *timeout* (pacotes descartados, em geral por firewall) é o diagnóstico mais útil.</p>"
    },
    {
      "id": "diag",
      "title": "ping, traceroute, tracepath e método de diagnóstico",
      "body": "<p>O <strong>ping</strong> envia ICMP *echo request* e espera resposta. <code>-c N</code> limita o número de pacotes e <code>-W</code> o tempo de espera. O <code>ping6</code> (ou <code>ping -6</code>) faz o mesmo no IPv6.</p>\n<pre><code class=\"language-console\">$ ping -c 2 127.0.0.1\n2 packets transmitted, 2 received, 0% packet loss, time 1004ms\nrtt min/avg/max/mdev = 0.056/0.072/0.089/0.016 ms\n$ ping6 -c 1 ::1\n64 bytes from ::1: icmp_seq=1 ttl=64 time=0.055 ms</code></pre>\n<p>O <strong>traceroute</strong> mostra cada roteador no caminho (usa TTL crescente); <code>-n</code> evita resolver nomes e <code>-m</code> limita os saltos. O <code>traceroute6</code> é o equivalente IPv6. O <strong>tracepath</strong> é parecido, não exige root e descobre também a <strong>MTU</strong> do caminho; o <code>tracepath6</code> o faz para IPv6 (no Debian, <code>tracepath -6</code>, pois o link <code>tracepath6</code> não existe no pacote testado).</p>\n<pre><code class=\"language-console\">$ traceroute -n -m 3 127.0.0.1\ntraceroute to 127.0.0.1 (127.0.0.1), 3 hops max, 60 byte packets\n 1  127.0.0.1  0.056 ms  0.012 ms  0.011 ms\n$ tracepath -n 127.0.0.1\n 1:  127.0.0.1                                             0.114ms reached\n     Resume: pmtu 65535 hops 1 back 1\n$ traceroute6 -n -m 2 ::1\ntraceroute to ::1 (::1), 2 hops max, 80 byte packets\n 1  ::1  0.063 ms  0.014 ms  0.013 ms</code></pre>\n<p><strong>Método</strong>: suba a pilha, da camada física até o DNS, e pare no primeiro degrau que falha.</p>\n<table><thead><tr><th>Degrau</th><th>Teste</th><th>Falha indica</th></tr></thead><tbody>\n<tr><td>Interface</td><td><code>ip -br link</code>, <code>ip -br addr</code></td><td>cabo, interface <code>DOWN</code>, sem IP</td></tr>\n<tr><td>Rede local</td><td><code>ping</code> ao gateway</td><td>máscara errada, VLAN, cabo</td></tr>\n<tr><td>Rota</td><td><code>ip route</code> e <code>ip route get</code></td><td>falta rota ou gateway padrão</td></tr>\n<tr><td>Fora da rede</td><td><code>ping 8.8.8.8</code> (por IP)</td><td>roteador, NAT, firewall</td></tr>\n<tr><td>Nomes</td><td><code>ping nome</code> (por nome)</td><td>DNS (próximo objetivo)</td></tr>\n<tr><td>Serviço</td><td><code>ss -tlnp</code> e <code>nc -zv HOST PORTA</code></td><td>serviço parado, firewall, escuta só em loopback</td></tr>\n</tbody></table>\n<p>Se o <code>ping</code> por IP funciona e por nome falha, o problema é DNS, não rede. Lembre também que alguns firewalls bloqueiam ICMP, então o <code>ping</code> falhando não prova que o host está fora do ar.</p>"
    }
  ],
  "examFocus": [
    "<code>ip addr</code>, <code>ip link</code>, <code>ip route</code>, <code>ip neigh</code> substituem <code>ifconfig</code>, <code>route</code> e <code>arp</code>; <code>ip route get</code> mostra o caminho escolhido.",
    "<code>ip route add default via IP</code> define o gateway padrão; vale a rota mais específica e, entre iguais, a de menor métrica.",
    "<code>ss -tulpn</code> equivale a <code>netstat -tulpn</code> (TCP, UDP, escutando, numérico, processo).",
    "<code>ping6</code> e <code>traceroute6</code> são para IPv6; <code>tracepath</code> descobre a MTU e não exige root.",
    "<code>nc -zv HOST PORTA</code> testa uma porta; <code>refused</code> e <code>timeout</code> têm causas diferentes.",
    "Mudanças feitas com <code>ip</code> não sobrevivem ao reinício.",
    "net-tools (<code>ifconfig</code>, <code>netstat</code>, <code>route</code>, <code>arp</code>) é legado; só é preciso reconhecê-lo."
  ],
  "commonMistakes": [
    "Esperar que <code>ip addr add</code> persista depois do reboot.",
    "Esquecer <code>-n</code> em <code>ss</code>, <code>netstat</code> e <code>traceroute</code> e ficar esperando a resolução de nomes.",
    "Achar que o host está fora do ar só porque o <code>ping</code> falhou (ICMP pode estar bloqueado).",
    "Adicionar uma rota por um gateway que não está em uma rede diretamente alcançável.",
    "Confundir <code>Connection refused</code> (porta fechada, host responde) com timeout (firewall ou host inalcançável)."
  ],
  "tools": [
    "ip",
    "hostname",
    "ss",
    "ping",
    "ping6",
    "traceroute",
    "traceroute6",
    "tracepath",
    "tracepath6",
    "netcat",
    "ifconfig",
    "netstat",
    "route"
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
      "title": "ip(8)",
      "url": "https://manpages.debian.org/bookworm/iproute2/ip.8.en.html",
      "note": "Referência do iproute2."
    },
    {
      "type": "man",
      "title": "ss(8)",
      "url": "https://manpages.debian.org/bookworm/iproute2/ss.8.en.html",
      "note": "Estatísticas de sockets."
    },
    {
      "type": "man",
      "title": "ip-route(8)",
      "url": "https://manpages.debian.org/bookworm/iproute2/ip-route.8.en.html",
      "note": "Gerenciamento de rotas."
    },
    {
      "type": "doc",
      "title": "Nmap, guia de referência",
      "url": "https://nmap.org/book/man.html",
      "note": "Opções do nmap."
    }
  ]
};

window.LESSON_CONTENT['lpi-109-4-dns-cliente'] = {
  "id": "lpi-109-4-dns-cliente",
  "title": "Configurar DNS no cliente",
  "tagline": "Consultar servidores DNS com host e dig, definir quem resolve, mudar a ordem de resolução e depurar erros de nome.",
  "tags": [
    "dns",
    "dig",
    "host",
    "getent"
  ],
  "intro": "",
  "sections": [
    {
      "id": "fluxo",
      "title": "Como um nome vira endereço",
      "body": "<p>Quando um programa pede um nome, a biblioteca do sistema (glibc) consulta as fontes definidas em <code>/etc/nsswitch.conf</code> (linha <code>hosts:</code>), na ordem escrita. Com <code>hosts: files dns</code>, primeiro o <code>/etc/hosts</code> e, se não achar, o DNS, cujos servidores vêm do <code>/etc/resolv.conf</code>.</p>\n<table><thead><tr><th>Arquivo</th><th>Papel</th></tr></thead><tbody>\n<tr><td><code>/etc/nsswitch.conf</code></td><td><strong>ordem</strong> das fontes (<code>files</code>, <code>dns</code>, <code>myhostname</code>, ...)</td></tr>\n<tr><td><code>/etc/hosts</code></td><td>tabela local, consultada em <code>files</code></td></tr>\n<tr><td><code>/etc/resolv.conf</code></td><td>servidores DNS (<code>nameserver</code>), <code>search</code> e <code>options</code></td></tr>\n</tbody></table>\n<p>Um ponto cobrado: apenas as aplicações que passam pela biblioteca (o <code>ping</code>, o <code>ssh</code>, o navegador, o <code>getent</code>) respeitam o <code>nsswitch.conf</code> e o <code>/etc/hosts</code>. Já <code>host</code> e <code>dig</code> falam <strong>direto com o DNS</strong> e <strong>ignoram</strong> o <code>/etc/hosts</code>. A experiência abaixo prova isso.</p>"
    },
    {
      "id": "host",
      "title": "Consultar com host",
      "body": "<p>O <code>host</code> é a ferramenta simples. Sem tipo, mostra endereços (A, AAAA) e e-mail (MX); <code>-t TIPO</code> escolhe o registro. O último argumento pode ser o servidor a consultar.</p>\n<pre><code class=\"language-console\">$ host -t A www.lab.test 127.0.0.1\nUsing domain server:\nName: 127.0.0.1\nAddress: 127.0.0.1#53\nAliases:\n\nwww.lab.test has address 192.0.2.80\n$ host -t MX lab.test 127.0.0.1\nlab.test mail is handled by 10 mail.lab.test.\n$ host -t AAAA v6.lab.test 127.0.0.1\nv6.lab.test has IPv6 address 2001:db8::6\n$ host -t TXT lab.test 127.0.0.1\nlab.test descriptive text \"v=spf1 mx -all\"\n$ host -t CNAME ftp.lab.test 127.0.0.1\nftp.lab.test is an alias for www.lab.test.\n$ host 192.0.2.80 127.0.0.1\n80.2.0.192.in-addr.arpa domain name pointer www.lab.test.</code></pre>\n<p>(Nos blocos acima suprimi as quatro linhas do cabeçalho <code>Using domain server</code> depois da primeira, para encurtar.) A consulta passando um <strong>endereço</strong> faz a resolução <strong>reversa</strong> (registro PTR, no domínio <code>in-addr.arpa</code>).</p>\n<table><thead><tr><th>Tipo</th><th>Conteúdo</th></tr></thead><tbody>\n<tr><td><code>A</code> / <code>AAAA</code></td><td>endereço IPv4 / IPv6</td></tr>\n<tr><td><code>MX</code></td><td>servidor de e-mail do domínio, com prioridade (menor número vence)</td></tr>\n<tr><td><code>NS</code></td><td>servidores de nomes do domínio</td></tr>\n<tr><td><code>CNAME</code></td><td>apelido (alias) para outro nome</td></tr>\n<tr><td><code>PTR</code></td><td>nome para um endereço (reversa)</td></tr>\n<tr><td><code>TXT</code></td><td>texto livre (SPF, verificações)</td></tr>\n<tr><td><code>SOA</code></td><td>dados administrativos da zona</td></tr>\n</tbody></table>"
    },
    {
      "id": "dig",
      "title": "Consultar com dig",
      "body": "<p>O <code>dig</code> mostra a consulta completa e é a ferramenta de diagnóstico preferida. A sintaxe é <code>dig [@servidor] nome [tipo]</code>.</p>\n<pre><code class=\"language-console\">$ dig @127.0.0.1 www.lab.test A\n\n;; Got answer:\n;; -&gt;&gt;HEADER&lt;&lt;- opcode: QUERY, status: NOERROR, id: 17506\n;; flags: qr aa rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1\n\n;; QUESTION SECTION:\n;www.lab.test.\t\t\tIN\tA\n\n;; ANSWER SECTION:\nwww.lab.test.\t\t0\tIN\tA\t192.0.2.80\n\n;; Query time: 1 msec\n;; SERVER: 127.0.0.1#53(127.0.0.1) (UDP)\n;; MSG SIZE  rcvd: 57</code></pre>\n<p>(Linhas de cabeçalho do <code>dig</code> e da seção OPT omitidas.) O que ler: <code>status</code> (<code>NOERROR</code>, <code>NXDOMAIN</code> para nome inexistente, <code>REFUSED</code>, <code>SERVFAIL</code>), os <code>flags</code> (<code>aa</code> resposta autoritativa, <code>rd</code> recursão pedida, <code>ra</code> recursão disponível), as seções da resposta e o servidor que respondeu. Opções úteis:</p>\n<pre><code class=\"language-console\">$ dig @127.0.0.1 +short MX lab.test\n10 mail.lab.test.\n$ dig @127.0.0.1 +short -x 192.0.2.80\nwww.lab.test.\n$ dig +noall +answer @127.0.0.1 ftp.lab.test\nftp.lab.test.\t\t0\tIN\tCNAME\twww.lab.test.\n$ dig @127.0.0.1 +tcp +short www.lab.test\n192.0.2.80</code></pre>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>+short</code></td><td>só a resposta</td></tr>\n<tr><td><code>+noall +answer</code></td><td>só a seção de resposta, com TTL e tipo</td></tr>\n<tr><td><code>-x ENDERECO</code></td><td>consulta reversa</td></tr>\n<tr><td><code>+tcp</code></td><td>usa TCP em vez de UDP</td></tr>\n<tr><td><code>+trace</code></td><td>segue a delegação desde a raiz</td></tr>\n<tr><td><code>@servidor</code></td><td>consulta esse servidor, sem usar o <code>resolv.conf</code></td></tr>\n</tbody></table>\n<p>O número depois do nome é o <strong>TTL</strong> (tempo em segundos que a resposta pode ficar em cache). Outras ferramentas: <code>nslookup</code> (legado, interativo) e <code>resolvectl query</code> (sistemas com systemd-resolved).</p>"
    },
    {
      "id": "getent",
      "title": "getent: o que o sistema realmente enxerga",
      "body": "<p>O <code>getent</code> consulta as fontes do <code>nsswitch.conf</code> do jeito que os programas fazem. É a prova de fogo para saber o que uma aplicação vai receber.</p>\n<pre><code class=\"language-console\">$ echo '192.0.2.99 www.lab.test' &gt;&gt; /etc/hosts\n$ getent hosts www.lab.test\n192.0.2.99      www.lab.test\n$ host -t A www.lab.test\nwww.lab.test has address 192.0.2.80\n$ dig +short www.lab.test\n192.0.2.80</code></pre>\n<p>O mesmo nome tem <strong>dois endereços</strong> conforme a ferramenta: <code>getent</code> (que respeita o <code>/etc/hosts</code>) deu <code>192.0.2.99</code>; <code>host</code> e <code>dig</code> (só DNS) deram <code>192.0.2.80</code>. Quem depura \"o <code>ping</code> vai para um IP e o <code>dig</code> mostra outro\" deve olhar o <code>/etc/hosts</code> e a ordem do <code>nsswitch.conf</code>.</p>\n<p><code>getent</code> também lê <code>passwd</code>, <code>group</code> e <code>services</code> (<code>getent passwd ana</code>, <code>getent services ssh</code>). Para nome inexistente, ele não imprime nada e sai com <strong>código 2</strong>:</p>\n<pre><code class=\"language-console\">$ getent hosts naoexiste.lab.test; echo exit=$?\nexit=2</code></pre>"
    },
    {
      "id": "ordem",
      "title": "Mudar a ordem de resolução",
      "body": "<p>A ordem fica na linha <code>hosts:</code> do <code>/etc/nsswitch.conf</code>. Troquei de <code>files dns</code> para <code>dns files</code> e repeti a consulta:</p>\n<pre><code class=\"language-console\">$ sed -i 's/^hosts:.*/hosts:          dns files/' /etc/nsswitch.conf\n$ grep ^hosts /etc/nsswitch.conf\nhosts:          dns files\n$ getent hosts www.lab.test\n192.0.2.80      www.lab.test</code></pre>\n<p>Agora o DNS vence (<code>192.0.2.80</code>), e o <code>/etc/hosts</code> só é usado se o DNS não souber. Com a ordem normal (<code>files dns</code>), a mesma consulta devolveu <code>192.0.2.99</code>. Outras fontes comuns na linha: <code>myhostname</code> e <code>mdns4_minimal</code> (resolução local por mDNS), <code>resolve</code> (systemd-resolved).</p>\n<p>A diretiva <code>search</code> do <code>resolv.conf</code> permite usar nomes curtos. Com <code>search lab.test</code>:</p>\n<pre><code class=\"language-console\">$ cat /etc/resolv.conf\nnameserver 127.0.0.1\nsearch lab.test\n$ host -t A www\nwww.lab.test has address 192.0.2.80\n$ getent hosts www\n192.0.2.80      www.lab.test</code></pre>\n<p>O resolvedor acrescentou <code>.lab.test</code> ao nome curto <code>www</code>.</p>"
    },
    {
      "id": "erros",
      "title": "Depurar erros de nome",
      "body": "<p><strong>Servidor DNS inalcançável.</strong> Apontando o <code>resolv.conf</code> para um endereço que não responde, o <code>host</code> espera o tempo limite e falha:</p>\n<pre><code class=\"language-console\">$ cat /etc/resolv.conf\nnameserver 192.0.2.254\noptions timeout:1 attempts:1\n$ host www.lab.test\n;; communications error to 192.0.2.254#53: timed out\n;; communications error to 192.0.2.254#53: timed out\n;; no servers could be reached</code></pre>\n<table><thead><tr><th>Sintoma</th><th>Causa provável</th><th>Como investigar</th></tr></thead><tbody>\n<tr><td><code>no servers could be reached</code>, demora</td><td>servidor DNS fora do ar, firewall ou rota</td><td><code>ping</code> ao servidor, <code>dig @servidor</code></td></tr>\n<tr><td><code>NXDOMAIN</code></td><td>o nome não existe (digitação, zona errada)</td><td><code>dig +short</code>, conferir o nome e o <code>search</code></td></tr>\n<tr><td><code>REFUSED</code></td><td>servidor não atende este cliente ou domínio</td><td>testar outro servidor com <code>dig @outro</code></td></tr>\n<tr><td><code>SERVFAIL</code></td><td>falha do servidor ou de DNSSEC</td><td><code>dig +trace</code>, consultar outro servidor</td></tr>\n<tr><td><code>ping nome</code> falha, <code>ping IP</code> funciona</td><td>resolução de nomes</td><td><code>getent hosts nome</code>, <code>resolv.conf</code>, <code>nsswitch.conf</code></td></tr>\n<tr><td>resposta antiga</td><td>cache do cliente ou do servidor (TTL)</td><td>esperar o TTL, limpar o cache do resolvedor</td></tr>\n<tr><td><code>host</code> acerta e o programa erra</td><td><code>/etc/hosts</code> ou a ordem do <code>nsswitch.conf</code></td><td><code>getent hosts nome</code></td></tr>\n</tbody></table>\n<div class=\"callout tip\"><strong>DICA</strong>O teste decisivo: <code>dig @IP_DO_SERVIDOR nome</code> isola o servidor (ignora o <code>resolv.conf</code>); <code>getent hosts nome</code> testa o caminho completo que os programas usam.</div>"
    },
    {
      "id": "resolved",
      "title": "Noção do systemd-resolved",
      "body": "<p>O <strong>systemd-resolved</strong> é um serviço local que faz cache e resolve nomes para as aplicações. Quando ativo, o <code>/etc/resolv.conf</code> costuma ser um link para <code>/run/systemd/resolve/stub-resolv.conf</code>, que aponta para o *stub* <code>127.0.0.53</code>. O comando de controle é o <code>resolvectl</code>:</p>\n<pre><code class=\"language-console\">$ resolvectl status\nGlobal\n       Protocols: +LLMNR +mDNS -DNSOverTLS DNSSEC=no/unsupported\nLink 2 (eth0)\n    Current Scopes: DNS\n         DNS Servers: 192.0.2.53\n          DNS Domain: exemplo.com\n$ resolvectl query www.exemplo.com\n$ resolvectl flush-caches</code></pre>\n<p>(Saída \"exemplo típico\", conceitual: exige systemd em execução.) O arquivo de configuração é <code>/etc/systemd/resolved.conf</code>. Nesse cenário o DNS é definido na ferramenta de rede (NetworkManager, systemd-networkd), e não editando o <code>resolv.conf</code> à mão.</p>"
    }
  ],
  "examFocus": [
    "Ordem de resolução: <code>/etc/nsswitch.conf</code>, linha <code>hosts:</code> (padrão <code>files dns</code>).",
    "<code>/etc/resolv.conf</code>: <code>nameserver</code>, <code>search</code>, <code>domain</code>, <code>options</code>.",
    "<code>host</code> e <code>dig</code> consultam o DNS direto e <strong>ignoram</strong> <code>/etc/hosts</code>; <code>getent hosts</code> segue o <code>nsswitch.conf</code>.",
    "<code>dig @servidor nome tipo</code>; <code>+short</code>, <code>-x</code> (reversa), <code>+tcp</code>, <code>+trace</code>.",
    "Registros: A, AAAA, MX, NS, CNAME, PTR, TXT, SOA; códigos <code>NOERROR</code>, <code>NXDOMAIN</code>, <code>SERVFAIL</code>, <code>REFUSED</code>.",
    "<code>getent</code> devolve código 2 quando o nome não existe.",
    "systemd-resolved usa o *stub* <code>127.0.0.53</code> e o <code>resolvectl</code>; só noção para a prova."
  ],
  "commonMistakes": [
    "Usar <code>dig</code> para saber o que o <code>ping</code> vai resolver: <code>dig</code> ignora <code>/etc/hosts</code>.",
    "Esquecer a ordem em <code>nsswitch.conf</code> e se surpreender com o <code>/etc/hosts</code> vencendo o DNS.",
    "Editar o <code>resolv.conf</code> onde ele é gerenciado (resolved, NetworkManager) e perder a mudança.",
    "Confundir <code>NXDOMAIN</code> (nome não existe) com falha do servidor (<code>SERVFAIL</code>, tempo esgotado).",
    "Esquecer que uma consulta reversa precisa de um registro PTR, que pode não existir."
  ],
  "tools": [
    "/etc/hosts",
    "/etc/resolv.conf",
    "/etc/nsswitch.conf",
    "host",
    "dig",
    "getent"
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
      "title": "dig(1)",
      "url": "https://manpages.debian.org/bookworm/bind9-dnsutils/dig.1.en.html",
      "note": "Opções do dig."
    },
    {
      "type": "man",
      "title": "nsswitch.conf(5)",
      "url": "https://manpages.debian.org/bookworm/manpages/nsswitch.conf.5.en.html",
      "note": "Ordem das fontes de nomes."
    },
    {
      "type": "man",
      "title": "getent(1)",
      "url": "https://manpages.debian.org/bookworm/manpages/getent.1.en.html",
      "note": "Consulta às bases do NSS."
    },
    {
      "type": "man",
      "title": "resolvectl(1)",
      "url": "https://manpages.debian.org/bookworm/systemd-resolved/resolvectl.1.en.html",
      "note": "Controle do systemd-resolved."
    }
  ]
};

window.LESSON_CONTENT['lpi-110-1-seguranca-admin'] = {
  "id": "lpi-110-1-seguranca-admin",
  "title": "Tarefas administrativas de segurança",
  "tagline": "Auditar bits suid e sgid, controlar senhas e validade, descobrir portas abertas, limitar recursos, ver quem entrou e usar o sudo.",
  "tags": [
    "suid",
    "chage",
    "sudo",
    "nmap"
  ],
  "intro": "",
  "sections": [
    {
      "id": "suid",
      "title": "Auditar arquivos suid e sgid",
      "body": "<p>O bit <strong>suid</strong> (4000) faz o programa rodar com a identidade do <strong>dono</strong> do arquivo; o <strong>sgid</strong> (2000) faz rodar com a do <strong>grupo</strong> (e, em diretórios, herda o grupo). O <code>passwd</code> é o exemplo clássico: comum para todos, mas roda como root para gravar <code>/etc/shadow</code>. Em segurança, um programa suid de root com falha é uma escalada de privilégio, por isso se <strong>audita</strong> a lista.</p>\n<pre><code class=\"language-console\">$ ls -l /usr/bin/passwd\n-rwsr-xr-x 1 root root 68248 Dec 14  2025 /usr/bin/passwd\n$ find /usr/bin /usr/sbin /bin -perm -4000 -type f | sort\n/usr/bin/at\n/usr/bin/chfn\n/usr/bin/chsh\n/usr/bin/gpasswd\n/usr/bin/mount\n/usr/bin/newgrp\n/usr/bin/passwd\n/usr/bin/su\n/usr/bin/sudo\n/usr/bin/umount</code></pre>\n<p>O <code>s</code> no lugar do <code>x</code> do dono marca o suid. As opções do <code>find -perm</code>:</p>\n<table><thead><tr><th>Expressão</th><th>Casa com</th></tr></thead><tbody>\n<tr><td><code>-perm -4000</code></td><td><strong>todos</strong> os bits listados presentes (suid)</td></tr>\n<tr><td><code>-perm -2000</code></td><td>sgid</td></tr>\n<tr><td><code>-perm /6000</code> (ou <code>-perm +6000</code> em versões antigas)</td><td><strong>qualquer</strong> um dos dois (suid <strong>ou</strong> sgid)</td></tr>\n<tr><td><code>-perm 4755</code></td><td>permissões exatamente iguais</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ find / -xdev -perm -2000 -type f 2&gt;/dev/null\n/usr/bin/chage\n/usr/bin/expiry\n/usr/bin/crontab\n/usr/bin/ssh-agent\n/usr/bin/at\n$ find / -xdev -perm /6000 -type f 2&gt;/dev/null | wc -l\n19</code></pre>\n<p><code>-xdev</code> fica no sistema de arquivos atual e <code>2&gt;/dev/null</code> esconde erros de permissão. A rotina: guardar a lista, comparar de tempos em tempos e <strong>investigar qualquer item novo</strong>. Para remover o bit de um arquivo duvidoso, <code>chmod u-s arquivo</code>.</p>"
    },
    {
      "id": "senhas",
      "title": "Senhas e validade: passwd, chage e usermod",
      "body": "<p>O <code>passwd</code> troca senhas e, como root, também <strong>trava</strong> e <strong>destrava</strong> contas. O <code>passwd -S</code> mostra o estado em uma linha: usuário, situação (<code>P</code> senha válida, <code>L</code> travada, <code>NP</code> sem senha), data da última troca e os limites (mínimo, máximo, aviso, inatividade).</p>\n<pre><code class=\"language-console\">$ passwd -S ana\nana P 2026-12-08 0 99999 7 -1\n$ passwd -l ana\npasswd: password changed.\n$ passwd -S ana\nana L 2026-12-08 0 99999 7 -1\n$ passwd -u ana\npasswd: password changed.\n$ passwd -e ana\npasswd: password changed.\n$ passwd -S ana\nana P 1970-01-01 0 99999 7 -1\n$ passwd -d bob\npasswd: password changed.\n$ passwd -S bob\nbob NP 2026-12-08 0 99999 7 -1</code></pre>\n<table><thead><tr><th>Opção</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-l</code> / <code>-u</code></td><td>trava / destrava a senha (põe <code>!</code> na frente do hash)</td></tr>\n<tr><td><code>-e</code></td><td><strong>expira</strong> a senha: o usuário deve trocá-la no próximo login (data zerada, 1970)</td></tr>\n<tr><td><code>-d</code></td><td><strong>remove</strong> a senha (conta sem senha, estado <code>NP</code>; perigoso)</td></tr>\n<tr><td><code>-S</code></td><td>mostra o estado</td></tr>\n<tr><td><code>-n</code>, <code>-x</code>, <code>-w</code>, <code>-i</code></td><td>mínimo, máximo, aviso e inatividade em dias</td></tr>\n</tbody></table>\n<p>O <code>chage</code> (*change age*) gerencia a <strong>validade</strong> da senha e da conta. Os valores ficam em <code>/etc/shadow</code>.</p>\n<pre><code class=\"language-console\">$ chage -M 90 -m 7 -W 14 -I 5 ana\n$ chage -l ana\nLast password change\t\t\t\t\t: password must be changed\nPassword expires\t\t\t\t\t: password must be changed\nPassword inactive\t\t\t\t\t: password must be changed\nAccount expires\t\t\t\t\t\t: never\nMinimum number of days between password change\t\t: 7\nMaximum number of days between password change\t\t: 90\nNumber of days of warning before password expires\t: 14\n$ grep '^ana:' /etc/shadow | cut -d: -f3-\n0:7:90:14:5::\n$ chage -E 2027-06-30 ana\n$ chage -l ana | grep 'Account expires'\nAccount expires\t\t\t\t\t\t: Jun 30, 2027\n$ chage -d 0 bob\n$ chage -l bob | head -2\nLast password change\t\t\t\t\t: password must be changed\nPassword expires\t\t\t\t\t: password must be changed</code></pre>\n<table><thead><tr><th>Opção do <code>chage</code></th><th>Campo</th><th>Significado</th></tr></thead><tbody>\n<tr><td><code>-m DIAS</code></td><td>mínimo</td><td>dias mínimos entre trocas</td></tr>\n<tr><td><code>-M DIAS</code></td><td>máximo</td><td>dias de validade da senha</td></tr>\n<tr><td><code>-W DIAS</code></td><td>aviso</td><td>dias de aviso antes de expirar</td></tr>\n<tr><td><code>-I DIAS</code></td><td>inatividade</td><td>dias após expirar até a conta ser <strong>bloqueada</strong></td></tr>\n<tr><td><code>-E DATA</code></td><td>validade da conta</td><td>data em que a <strong>conta</strong> expira (<code>-1</code> remove)</td></tr>\n<tr><td><code>-d DATA</code></td><td>última troca</td><td><code>-d 0</code> força a troca no próximo login</td></tr>\n<tr><td><code>-l</code></td><td>| lista os valores</td></tr>\n</tbody></table>\n<p>(No resultado, <code>Last password change: password must be changed</code> aparece porque a data de troca é zero, o que força a troca no próximo login.) O mesmo <code>usermod</code> que cria e altera contas também trava e define a validade:</p>\n<pre><code class=\"language-console\">$ usermod -L ana\n$ passwd -S ana\nana L 1970-01-01 7 90 14 5\n$ usermod -U ana\n$ usermod -e 2027-01-01 ana\n$ usermod -s /sbin/nologin bob\n$ getent passwd bob\nbob:x:1001:1001::/home/bob:/sbin/nologin</code></pre>\n<p><code>usermod -L</code>/<code>-U</code> trava e destrava a senha (igual a <code>passwd -l</code>/<code>-u</code>), <code>-e</code> define a data de expiração da conta e <code>-s /sbin/nologin</code> impede logins interativos (o usuário existe, mas não ganha shell).</p>\n<div class=\"callout\"><strong>NOTA</strong>Travar a senha (<code>-L</code>) <strong>não impede</strong> o login por chave SSH. Para bloquear a conta por completo, combine <code>usermod -e 1</code> (expirar a conta) ou use <code>-s /sbin/nologin</code>.</div>"
    },
    {
      "id": "portas",
      "title": "Portas abertas: nmap, netstat, lsof e fuser",
      "body": "<p>Descobrir o que escuta na máquina é o primeiro passo para reduzir a superfície de ataque. <strong>Por dentro</strong>, com <code>netstat</code> (ou <code>ss</code>):</p>\n<pre><code class=\"language-console\">$ netstat -tulpn\nActive Internet connections (only servers)\nProto Recv-Q Send-Q Local Address           Foreign Address         State       PID/Program name\ntcp        0      0 127.0.0.1:8080          0.0.0.0:*               LISTEN      7/python3</code></pre>\n<p><code>-t</code> TCP, <code>-u</code> UDP, <code>-l</code> só em escuta, <code>-p</code> processo, <code>-n</code> números. <strong>Por fora</strong>, o <code>nmap</code> varre portas como um atacante enxergaria (só execute contra máquinas suas ou autorizadas; aqui, apenas <code>127.0.0.1</code>):</p>\n<pre><code class=\"language-console\">$ nmap -sT -p 1-10000 127.0.0.1\nNot shown: 9999 closed tcp ports (conn-refused)\nPORT     STATE SERVICE\n8080/tcp open  http-proxy\n$ nmap -sV -p 8080 127.0.0.1\nPORT     STATE SERVICE VERSION\n8080/tcp open  http    SimpleHTTPServer 0.6 (Python 3.11.2)</code></pre>\n<table><thead><tr><th>Opção do <code>nmap</code></th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>-p 1-1000</code>, <code>-p-</code></td><td>portas a varrer (<code>-p-</code> são todas, 65535)</td></tr>\n<tr><td><code>-sT</code></td><td>conexão TCP completa (não exige root)</td></tr>\n<tr><td><code>-sS</code></td><td>varredura SYN \"meia-abertura\" (exige root)</td></tr>\n<tr><td><code>-sU</code></td><td>varredura UDP (lenta)</td></tr>\n<tr><td><code>-sV</code></td><td>identifica o serviço e a versão</td></tr>\n<tr><td><code>-O</code></td><td>tenta detectar o sistema operacional</td></tr>\n</tbody></table>\n<p>Estados de porta: <code>open</code> (alguém atende), <code>closed</code> (acessível, mas ninguém atende) e <code>filtered</code> (um firewall descarta e não dá para saber). Para ligar a <strong>porta ao processo</strong>, use <code>fuser</code> e <code>lsof</code>:</p>\n<pre><code class=\"language-console\">$ fuser -v 8080/tcp\n                     USER        PID ACCESS COMMAND\n8080/tcp:            root          7 F.... python3\n$ lsof -i :8080\nCOMMAND PID USER   FD   TYPE DEVICE SIZE/OFF NODE NAME\npython3   7 root    3u  IPv4 512905      0t0  TCP localhost:http-alt (LISTEN)\n$ lsof -i tcp -sTCP:LISTEN -P -n\npython3   7 root    3u  IPv4 512905      0t0  TCP 127.0.0.1:8080 (LISTEN)\n$ fuser -v /tmp/aberto.txt\n                     USER        PID ACCESS COMMAND\n/tmp/aberto.txt:     root         22 f.... tail</code></pre>\n<p>O <code>fuser</code> lista os processos que usam um arquivo, diretório ou porta (<code>-v</code> detalha, <code>-k</code> envia sinal e <strong>mata</strong> esses processos, <code>-m</code> considera todo o sistema de arquivos de um ponto de montagem). O <code>lsof</code> lista <strong>arquivos abertos</strong> (inclusive sockets): <code>-i</code> filtra por rede, <code>-p PID</code> por processo, <code>-u USUARIO</code> por dono. Útil para o clássico \"não consigo desmontar: *device is busy*\".</p>"
    },
    {
      "id": "limites",
      "title": "Limites de recursos: ulimit",
      "body": "<p>O <code>ulimit</code> é um comando interno do shell que define limites para o shell e seus filhos. Há dois tipos: <strong>soft</strong> (o valor em vigor, que o usuário pode alterar até o hard) e <strong>hard</strong> (o teto, que só o root eleva). <code>-S</code> e <code>-H</code> escolhem o tipo, <code>-a</code> lista tudo.</p>\n<pre><code class=\"language-console\">$ ulimit -a | head -9\nreal-time non-blocking time  (microseconds, -R) unlimited\ncore file size              (blocks, -c) unlimited\ndata seg size               (kbytes, -d) unlimited\nscheduling priority                 (-e) 0\nfile size                   (blocks, -f) unlimited\npending signals                     (-i) 28892\nmax locked memory           (kbytes, -l) 8192\nmax memory size             (kbytes, -m) unlimited\nopen files                          (-n) 1024\n$ ulimit -Sn\n1024</code></pre>\n<table><thead><tr><th>Opção</th><th>Limita</th></tr></thead><tbody>\n<tr><td><code>-n</code></td><td>arquivos abertos</td></tr>\n<tr><td><code>-u</code></td><td>processos do usuário</td></tr>\n<tr><td><code>-f</code></td><td>tamanho de arquivo criado</td></tr>\n<tr><td><code>-v</code></td><td>memória virtual</td></tr>\n<tr><td><code>-c</code></td><td>tamanho de arquivo de core (despejo de memória)</td></tr>\n<tr><td><code>-t</code></td><td>tempo de CPU</td></tr>\n</tbody></table>\n<p>Efeito real: com <code>ulimit -v 100000</code> (cerca de 100 MB), um programa que pede 300 MB falha:</p>\n<pre><code class=\"language-console\">$ bash -c 'ulimit -v 100000; python3 -c \"x=bytearray(300*1024*1024)\"'\nMemoryError\n$ bash -c 'ulimit -u 20; ulimit -u'\n20</code></pre>\n<p>O limite do usuário comum só desce: reduzir o hard é irreversível naquele shell.</p>\n<pre><code class=\"language-console\">$ su ana -c 'ulimit -Sn 400; ulimit -Hn 600; ulimit -Hn 900'\nbash: line 1: ulimit: open files: cannot modify limit: Operation not permitted</code></pre>\n<p>O <code>ulimit</code> vale só para a sessão. Para <strong>tornar permanente</strong>, o arquivo é <code>/etc/security/limits.conf</code> (e <code>/etc/security/limits.d/*.conf</code>), lido pelo módulo PAM <code>pam_limits</code>, que no Debian vem referenciado em <code>/etc/pam.d/login</code> e <code>/etc/pam.d/su</code>. O formato é <code>domínio tipo item valor</code>:</p>\n<pre><code class=\"language-text\">#&lt;domain&gt;      &lt;type&gt;  &lt;item&gt;         &lt;value&gt;\n*               soft    core            0\n@alunos         hard    nproc           50\nana             -       maxlogins       2\nroot            hard    core            100000</code></pre>\n<p>O domínio pode ser um usuário, <code>@grupo</code> ou <code>*</code>; o tipo é <code>soft</code>, <code>hard</code> ou <code>-</code> (os dois); os itens incluem <code>nofile</code>, <code>nproc</code>, <code>core</code>, <code>maxlogins</code> (sessões simultâneas) e <code>maxsyslogins</code>.</p>"
    },
    {
      "id": "quem",
      "title": "Quem está logado: who, w e last",
      "body": "<p>Os registros de sessão ficam em arquivos binários: <code>/var/run/utmp</code> (quem está logado agora), <code>/var/log/wtmp</code> (histórico de logins) e <code>/var/log/btmp</code> (tentativas <strong>falhas</strong>, lidas com <code>lastb</code>). Nos comandos, <code>who</code> e <code>w</code> leem o utmp, <code>last</code> lê o wtmp. Como o contêiner não tem sessões reais, usei arquivos de teste no mesmo formato, que os comandos aceitam como argumento (usuários fictícios e endereços reservados para documentação):</p>\n<pre><code class=\"language-console\">$ who /tmp/utmp\nana      pts/0        Dec  8 03:33 (192.0.2.15)\nbob      pts/1        Dec  8 04:23 (192.0.2.77)\n$ who -H /tmp/utmp\nNAME     LINE         TIME         COMMENT\nana      pts/0        Dec  8 03:33 (192.0.2.15)\nbob      pts/1        Dec  8 04:23 (192.0.2.77)\n$ who -q /tmp/utmp\nana bob\n# users=2\n$ last -f /tmp/wtmp -F\nana      pts/0        192.0.2.15       Tue Dec  8 03:33:27 2026   gone - no logout\nbob      pts/0        192.0.2.77       Mon Dec  7 04:40:07 2026 - Mon Dec  7 04:56:47 2026  (00:16)\nreboot   system boot  6.1.0            Mon Dec  7 03:33:27 2026   still running\n\nwtmp begins Mon Dec  7 03:33:27 2026</code></pre>\n<table><thead><tr><th>Comando</th><th>Mostra</th></tr></thead><tbody>\n<tr><td><code>who</code></td><td>quem está logado agora (usuário, terminal, hora, origem)</td></tr>\n<tr><td><code>w</code></td><td>o mesmo, mais o que cada um executa, carga e tempo de ociosidade</td></tr>\n<tr><td><code>last</code></td><td>histórico de logins e reinícios (<code>last -n 5</code>, <code>last USUARIO</code>)</td></tr>\n<tr><td><code>lastb</code></td><td>tentativas de login <strong>falhas</strong> (lê o btmp; exige root)</td></tr>\n<tr><td><code>lastlog</code></td><td>último login de cada conta</td></tr>\n<tr><td><code>users</code>, <code>whoami</code>, <code>id</code></td><td>usuários logados; usuário atual; UID e grupos</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ lastlog -u ana\nUsername         Port     From                                       Latest\nana                                                                 **Never logged in**</code></pre>\n<p>Vários logins falhos seguidos no <code>lastb</code> vindos do mesmo endereço indicam tentativa de força bruta.</p>"
    },
    {
      "id": "sudo",
      "title": "sudo e su",
      "body": "<p>O <strong>sudo</strong> deixa usuários autorizados executarem comandos como root (ou como outro usuário), com registro e sem compartilhar a senha de root. A política fica em <code>/etc/sudoers</code> (e <code>/etc/sudoers.d/</code>). **Edite sempre com <code>visudo</code>**, que valida a sintaxe antes de gravar: um erro no <code>sudoers</code> pode trancar o acesso administrativo.</p>\n<pre><code class=\"language-console\">$ grep -vE '^#|^$' /etc/sudoers\nDefaults\tenv_reset\nDefaults\tmail_badpass\nDefaults\tsecure_path=\"/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\"\nDefaults\tuse_pty\nroot\tALL=(ALL:ALL) ALL\n%sudo\tALL=(ALL:ALL) ALL\n@includedir /etc/sudoers.d</code></pre>\n<p>A regra tem o formato <code>QUEM ONDE=(COMO_QUEM:GRUPO) COMANDOS</code>:</p>\n<table><thead><tr><th>Parte</th><th>Exemplo</th><th>Significado</th></tr></thead><tbody>\n<tr><td>quem</td><td><code>ana</code>, <code>%sudo</code> (grupo)</td><td>usuário ou grupo</td></tr>\n<tr><td>onde</td><td><code>ALL</code></td><td>em qual máquina</td></tr>\n<tr><td>como quem</td><td><code>(ALL:ALL)</code>, <code>(root)</code></td><td>usuário e grupo que ele pode assumir</td></tr>\n<tr><td>comandos</td><td><code>ALL</code>, <code>/usr/bin/id</code></td><td>o que pode executar</td></tr>\n<tr><td><code>NOPASSWD:</code></td><td>| dispensa a senha</td></tr>\n</tbody></table>\n<p>Arquivos em <code>/etc/sudoers.d/</code> (modo 0440) permitem regras modulares. Dois exemplos testados:</p>\n<pre><code class=\"language-console\">$ echo 'ana ALL=(ALL:ALL) ALL' &gt; /etc/sudoers.d/ana\n$ echo 'bob ALL=(root) NOPASSWD: /usr/bin/whoami, /usr/bin/id' &gt; /etc/sudoers.d/bob\n$ chmod 440 /etc/sudoers.d/ana /etc/sudoers.d/bob\n$ visudo -c\n/etc/sudoers: parsed OK\n/etc/sudoers.d/README: parsed OK\n/etc/sudoers.d/ana: parsed OK\n/etc/sudoers.d/bob: parsed OK\n$ sudo -l -U bob\nUser bob may run the following commands on d64a77b80a97:\n    (root) NOPASSWD: /usr/bin/whoami, /usr/bin/id\n$ su - bob -c 'sudo -n whoami; sudo -n id; sudo -n cat /etc/shadow'\nroot\nuid=0(root) gid=0(root) groups=0(root)\nsudo: a password is required</code></pre>\n<p>Bob pôde rodar só os dois comandos liberados; o <code>cat</code> não está na lista e o <code>sudo</code> pediu senha (que o modo <code>-n</code>, não interativo, recusa). Um arquivo com erro é detectado antes do estrago:</p>\n<pre><code class=\"language-console\">$ visudo -cf /tmp/bad\n/tmp/bad:1:19: syntax error\nana ALL=(ALL) ALL ERRADO\n                  ^~~~~~</code></pre>\n<p>Uso do dia a dia: <code>sudo comando</code>, <code>sudo -u usuario comando</code> (como outro usuário), <code>sudo -l</code> (lista o que posso), <code>sudo -i</code> ou <code>sudo -s</code> (shell de root), <code>sudo -k</code> (esquece a senha em cache). Para registrar em arquivo, acrescente <code>Defaults logfile=/var/log/sudo.log</code>; as linhas ficam assim:</p>\n<pre><code class=\"language-console\">$ cat /var/log/sudo.log\nDec  8 04:33:08 : bob : PWD=/home/bob ; USER=root ; COMMAND=/usr/bin/id\nDec  8 04:33:08 : root : PWD=/ ; USER=bob ; COMMAND=/usr/bin/id</code></pre>\n<p>O <strong>su</strong> troca de usuário. A diferença entre <code>su</code> e <code>su -</code> (login shell) importa:</p>\n<pre><code class=\"language-console\">$ su bob -c 'pwd; echo $HOME'\n/\n/home/bob\n$ su - bob -c 'pwd'\n/home/bob</code></pre>\n<p>Sem o hífen, o <code>su</code> mantém o ambiente e o diretório de quem chamou; com <code>su -</code> (ou <code>su -l</code>), carrega o ambiente do destino, como num login novo. Sem usuário, <code>su</code> vai para root e <strong>pede a senha do destino</strong>; o <code>sudo</code>, em contrapartida, pede a <strong>senha de quem o chama</strong>.</p>"
    }
  ],
  "examFocus": [
    "<code>find -perm -4000</code> (suid), <code>-2000</code> (sgid) e <code>-perm /6000</code> (qualquer um dos dois); suid aparece como <code>s</code> no lugar do <code>x</code> do dono.",
    "<code>passwd -l/-u/-e/-d/-S</code>; <code>usermod -L/-U/-e/-s</code>; <code>chage -M -m -W -I -E -d -l</code>.",
    "Validade da <strong>conta</strong> (<code>chage -E</code>, <code>usermod -e</code>) é diferente da validade da <strong>senha</strong> (<code>chage -M</code>).",
    "<code>nmap</code> varre de fora (<code>-sT</code>, <code>-sS</code>, <code>-sV</code>); <code>netstat -tulpn</code> e <code>ss -tulpn</code> mostram de dentro; <code>lsof -i</code> e <code>fuser -v PORTA/tcp</code> ligam porta a processo.",
    "<code>ulimit -S/-H</code>: soft pode subir até o hard; só o root eleva o hard; permanente em <code>/etc/security/limits.conf</code>.",
    "<code>who</code>/<code>w</code> (agora), <code>last</code> (histórico, wtmp), <code>lastb</code> (falhas, btmp).",
    "Sempre <code>visudo</code> para editar o <code>/etc/sudoers</code>; <code>%grupo</code> na regra; <code>NOPASSWD:</code>; sudo pede a <strong>sua</strong> senha, su pede a do <strong>destino</strong>."
  ],
  "commonMistakes": [
    "Editar o <code>/etc/sudoers</code> com um editor comum e deixar um erro de sintaxe.",
    "Achar que <code>passwd -l</code> impede o login por chave SSH.",
    "Confundir <code>chage -E</code> (expira a conta) com <code>chage -M</code> (expira a senha).",
    "Usar <code>su</code> sem <code>-</code> e estranhar o PATH e o diretório do usuário original.",
    "Esquecer que o <code>ulimit</code> vale só para o shell atual e seus filhos.",
    "Rodar <code>nmap</code> contra redes que não são suas."
  ],
  "tools": [
    "find",
    "passwd",
    "fuser",
    "lsof",
    "nmap",
    "chage",
    "netstat",
    "sudo",
    "/etc/sudoers",
    "su",
    "usermod",
    "ulimit",
    "who, w, last"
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
      "title": "sudoers(5)",
      "url": "https://manpages.debian.org/bookworm/sudo/sudoers.5.en.html",
      "note": "Formato da política do sudo."
    },
    {
      "type": "man",
      "title": "chage(1)",
      "url": "https://manpages.debian.org/bookworm/passwd/chage.1.en.html",
      "note": "Validade de senhas e contas."
    },
    {
      "type": "man",
      "title": "limits.conf(5)",
      "url": "https://manpages.debian.org/bookworm/libpam-modules/limits.conf.5.en.html",
      "note": "Limites permanentes via PAM."
    },
    {
      "type": "doc",
      "title": "Nmap, referência",
      "url": "https://nmap.org/book/man.html",
      "note": "Opções do nmap."
    }
  ]
};

window.LESSON_CONTENT['lpi-110-2-seguranca-host'] = {
  "id": "lpi-110-2-seguranca-host",
  "title": "Segurança do host",
  "tagline": "Senhas shadow, desligar serviços que ninguém usa, restringir contas com nologin e controlar o acesso com TCP wrappers.",
  "tags": [
    "shadow",
    "tcp-wrappers",
    "xinetd"
  ],
  "intro": "",
  "sections": [
    {
      "id": "shadow",
      "title": "Senhas shadow",
      "body": "<p>Antigamente os *hashes* das senhas ficavam em <code>/etc/passwd</code>, que <strong>todo usuário precisa ler</strong> (para converter UID em nome, por exemplo). Isso expunha os hashes a quebra offline. A solução, <strong>shadow passwords</strong>, moveu os hashes para o <code>/etc/shadow</code>, legível só pelo root (e pelo grupo <code>shadow</code>), e deixou no <code>passwd</code> um <code>x</code> como marcador.</p>\n<pre><code class=\"language-console\">$ ls -l /etc/passwd /etc/shadow /etc/group /etc/gshadow\n-rw-r--r-- 1 root root    562 Dec  8 04:33 /etc/group\n-rw-r----- 1 root shadow  463 Dec  8 04:33 /etc/gshadow\n-rw-r--r-- 1 root root   1084 Dec  8 04:33 /etc/passwd\n-rw-r----- 1 root shadow  587 Dec  8 04:33 /etc/shadow\n$ getent passwd ana\nana:x:1000:1000::/home/ana:/bin/bash\n$ getent shadow ana\nana:!:20795:0:99999:7:::</code></pre>\n<table><thead><tr><th>Arquivo</th><th>Conteúdo</th><th>Leitura</th></tr></thead><tbody>\n<tr><td><code>/etc/passwd</code></td><td>usuário, <code>x</code>, UID, GID, comentário, home, shell</td><td>todos</td></tr>\n<tr><td><code>/etc/shadow</code></td><td>usuário, <strong>hash</strong>, validade e limites</td><td>só root e grupo <code>shadow</code></td></tr>\n<tr><td><code>/etc/group</code></td><td>grupos e membros</td><td>todos</td></tr>\n<tr><td><code>/etc/gshadow</code></td><td>senhas de grupos</td><td>só root e grupo <code>shadow</code></td></tr>\n</tbody></table>\n<p>Os campos do <code>/etc/shadow</code>, separados por dois-pontos:</p>\n<table><thead><tr><th>#</th><th>Campo</th><th>Exemplo</th><th>Significado</th></tr></thead><tbody>\n<tr><td>1</td><td>login</td><td><code>ana</code></td><td>nome do usuário</td></tr>\n<tr><td>2</td><td>senha (hash)</td><td><code>!</code>, <code>*</code> ou <code>$6$...</code></td><td>o hash; <code>!</code> na frente = <strong>travada</strong>; <code>*</code> ou <code>!</code> sozinho = <strong>sem login por senha</strong></td></tr>\n<tr><td>3</td><td>última troca</td><td><code>20795</code></td><td>dias desde 1/1/1970</td></tr>\n<tr><td>4</td><td>mínimo</td><td><code>0</code></td><td>dias mínimos entre trocas</td></tr>\n<tr><td>5</td><td>máximo</td><td><code>99999</code></td><td>dias de validade da senha</td></tr>\n<tr><td>6</td><td>aviso</td><td><code>7</code></td><td>dias de aviso antes de expirar</td></tr>\n<tr><td>7</td><td>inatividade</td><td>| dias após expirar até bloquear</td></tr>\n<tr><td>8</td><td>expiração da conta</td><td>| dias desde 1970</td></tr>\n<tr><td>9</td><td>reservado</td><td>|</td></tr>\n</tbody></table>\n<p>No <code>/etc/passwd</code>, o hash <code>x</code> indica \"consulte o shadow\". Contas de sistema (<code>daemon</code>, <code>nobody</code>) têm <code>*</code> no shadow: não podem logar por senha. O tipo de hash vem do prefixo: <code>$6$</code> SHA-512 (o padrão do Debian, confirmado em <code>ENCRYPT_METHOD SHA512</code> no <code>/etc/login.defs</code>), <code>$5$</code> SHA-256, <code>$y$</code> yescrypt, <code>$1$</code> MD5 (obsoleto). Os utilitários <code>pwconv</code> e <code>pwunconv</code> migram entre os dois modos e <code>pwck</code> verifica a consistência dos arquivos.</p>\n<pre><code class=\"language-console\">$ grep -E '^(root|daemon|nobody|ana):' /etc/shadow | cut -d: -f1-3\nroot:*:20780\ndaemon:*:20780\nnobody:*:20780\nana:!:20795\n$ awk -F: '$2==\"\"{print $1}' /etc/shadow\n$</code></pre>\n<p>A segunda consulta lista contas com <strong>senha vazia</strong> (qualquer resultado é um problema); aqui, nenhuma.</p>"
    },
    {
      "id": "nologin",
      "title": "Restringir logins: nologin",
      "body": "<p>Existem dois usos de \"nologin\" que a prova distingue:</p>\n<p>**1. O shell <code>/usr/sbin/nologin</code>** impede logins interativos de uma conta, imprimindo uma mensagem. É o shell de quase todas as contas de serviço.</p>\n<pre><code class=\"language-console\">$ grep nologin /etc/passwd | head -2\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nbin:x:2:2:bin:/bin:/usr/sbin/nologin\n$ /usr/sbin/nologin; echo rc=$?\nThis account is currently not available.\nrc=1\n$ usermod -s /usr/sbin/nologin bob</code></pre>\n<p>**2. O arquivo <code>/etc/nologin</code><strong>: se existir, </strong>só o root** consegue logar; os demais veem o conteúdo do arquivo e são recusados. Serve para manutenção (é um aviso temporário que vale para todos, e a limpeza é remover o arquivo). Quem aplica a regra é o módulo PAM <code>pam_nologin</code>.</p>\n<pre><code class=\"language-console\">$ echo 'Manutencao ate as 22h' &gt; /etc/nologin\n$ cat /etc/nologin\nManutencao ate as 22h\n$ rm /etc/nologin</code></pre>\n<div class=\"callout\"><strong>NOTA</strong>O <code>su</code> e o <code>sudo</code> <strong>não</strong> sofrem o efeito do <code>/etc/nologin</code> do mesmo jeito que um login pelo terminal ou SSH; o arquivo age no passo de autenticação de login (PAM). Ele não encerra sessões já abertas.</div>"
    },
    {
      "id": "servicos",
      "title": "Desligar serviços de rede que não se usam",
      "body": "<p>Cada porta aberta é superfície de ataque. A regra: <strong>se não usa, desliga</strong> (e remova o pacote se possível). O fluxo é achar o que escuta e depois parar o serviço e impedi-lo de voltar.</p>\n<pre><code class=\"language-console\">$ ss -tulpn\nNetid State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process\ntcp   LISTEN 0      5      127.0.0.1:8080     0.0.0.0:*     users:((\"python3\",pid=7,fd=3))</code></pre>\n<p>Os caminhos para parar o serviço dependem do sistema de inicialização:</p>\n<table><thead><tr><th>Sistema</th><th>Parar agora</th><th>Impedir no boot</th><th>Observação</th></tr></thead><tbody>\n<tr><td><strong>systemd</strong></td><td><code>systemctl stop ssh</code></td><td><code>systemctl disable ssh</code> (ou <code>disable --now</code>)</td><td><code>systemctl mask</code> bloqueia por completo</td></tr>\n<tr><td><strong>SysV init</strong></td><td><code>/etc/init.d/ssh stop</code></td><td><code>update-rc.d ssh disable</code> (Debian) ou <code>chkconfig ssh off</code> (Red Hat)</td><td>scripts em <code>/etc/init.d/</code></td></tr>\n<tr><td><strong>xinetd</strong></td><td>edite o arquivo do serviço</td><td><code>disable = yes</code> em <code>/etc/xinetd.d/NOME</code> e reinicie o <code>xinetd</code></td><td>superservidor</td></tr>\n<tr><td><strong>systemd socket</strong></td><td><code>systemctl stop NOME.socket</code></td><td><code>systemctl disable NOME.socket</code></td><td>ativação por socket</td></tr>\n</tbody></table>\n<p>(As linhas de <code>systemctl</code> são sintaxe, <strong>conceituais</strong> no contêiner.) No SysV clássico, a tabela de *runlevels* ficava em <code>/etc/inittab</code> (linha <code>id:3:initdefault:</code> define o nível padrão) e os scripts em <code>/etc/init.d/</code>. O Debian 12 não tem <code>/etc/inittab</code> (o init é systemd), mas mantém <code>/etc/init.d/</code>:</p>\n<pre><code class=\"language-console\">$ ls /etc/inittab\nls: cannot access '/etc/inittab': No such file or directory\n$ ls /etc/init.d\natd  chrony  cron  hwclock.sh  postfix  procps  ssh  sudo  xinetd</code></pre>\n<p><strong>Superservidores.</strong> O <strong>inetd</strong> e o <strong>xinetd</strong> escutam em várias portas e <strong>iniciam o serviço só quando chega uma conexão</strong>. Cada serviço tem um arquivo em <code>/etc/xinetd.d/</code>, e o arquivo geral é <code>/etc/xinetd.conf</code>. O que importa na prova é a diretiva <code>disable</code>:</p>\n<pre><code class=\"language-console\">$ grep -vE '^#|^$' /etc/xinetd.conf\ndefaults\n{\n}\nincludedir /etc/xinetd.d\n$ ls /etc/xinetd.d\nchargen  chargen-udp  daytime  daytime-udp  discard  discard-udp  echo  echo-udp  servers  services  time  time-udp\n$ sed -n '1p;6,16p' /etc/xinetd.d/daytime\n# default: off\nservice daytime\n{\n\tdisable\t\t= yes\n\ttype\t\t= INTERNAL\n\tid\t\t= daytime-stream\n\tsocket_type\t= stream\n\tprotocol\t= tcp\n\tuser\t\t= root\n\twait\t\t= no\n}</code></pre>\n<p><code>disable = yes</code> mantém o serviço <strong>desligado</strong>; para ativá-lo, mude para <code>no</code> e reinicie o <code>xinetd</code>. Para desligar de vez, deixe <code>yes</code> (como acima) ou remova o pacote. Os serviços internos (<code>echo</code>, <code>chargen</code>, <code>daytime</code>) são de teste e <strong>nunca devem ficar ativos</strong>.</p>\n<p><strong>systemd.socket.</strong> O equivalente moderno do superservidor: uma unidade <code>.socket</code> escuta a porta e o systemd inicia o serviço (<code>.service</code>) na primeira conexão. No Debian 12, o SSH tem uma:</p>\n<pre><code class=\"language-console\">$ ls /lib/systemd/system/*.socket\n/lib/systemd/system/ssh.socket</code></pre>\n<p>Para o endurecimento, **desabilitar um serviço que usa ativação por socket exige parar a unidade <code>.socket</code> também**; do contrário, o systemd o reinicia na próxima conexão (<code>systemctl disable --now NOME.socket</code>, conceitual).</p>"
    },
    {
      "id": "wrappers",
      "title": "TCP wrappers: hosts.allow e hosts.deny",
      "body": "<p>O <strong>TCP wrappers</strong> é um filtro de acesso por endereço para serviços que o usam (pela biblioteca <code>libwrap</code> ou pelo programa <code>tcpd</code>, que se põe entre o superservidor e o serviço real). Duas listas decidem:</p>\n<ul>\n<li><code>/etc/hosts.allow</code>: o que é <strong>permitido</strong>;</li>\n<li><code>/etc/hosts.deny</code>: o que é <strong>negado</strong>.</li>\n</ul>\n<p>A <strong>ordem</strong> é o ponto central da prova e vem do <code>man hosts_access</code>: o sistema consulta <code>hosts.allow</code> primeiro e, <strong>na primeira regra que casar, para</strong>; se não casou, consulta <code>hosts.deny</code>; se <strong>nada</strong> casar em nenhum dos dois, o acesso é <strong>liberado</strong>. O formato de cada linha é <code>lista_de_serviços : lista_de_clientes</code>. Curingas úteis: <code>ALL</code>, <code>EXCEPT</code>, e padrões de rede como <code>192.0.2.</code> ou <code>192.0.2.0/255.255.255.0</code> (a forma <code>/24</code> com prefixo não é aceita pelo tcpd clássico).</p>\n<p>Receita de <strong>negar tudo e liberar o necessário</strong>:</p>\n<pre><code class=\"language-text\"># /etc/hosts.deny\nALL: ALL\n\n# /etc/hosts.allow\nsshd: 192.0.2.0/255.255.255.0\nALL: 127.0.0.1</code></pre>\n<p>O <code>tcpdchk</code> valida a sintaxe e o <code>tcpdmatch</code> simula: dado um serviço e um cliente, diz se o acesso é concedido.</p>\n<pre><code class=\"language-console\">$ tcpdchk -v\n&gt;&gt;&gt; Rule /etc/hosts.allow line 1:\ndaemons:  sshd\nclients:  192.0.2.0/255.255.255.0\naccess:   granted\n\n&gt;&gt;&gt; Rule /etc/hosts.allow line 2:\ndaemons:  ALL\nclients:  127.0.0.1\naccess:   granted\n$ tcpdmatch in.telnetd 192.0.2.9\nclient:   address  192.0.2.9\nserver:   process  in.telnetd\naccess:   denied\n$ tcpdmatch sshd 192.0.2.9\naccess:   granted\n$ tcpdmatch sshd 203.0.113.9\naccess:   denied</code></pre>\n<p>O <code>in.telnetd</code> não está em nenhuma regra de <code>hosts.allow</code> e cai no <code>ALL: ALL</code> do <code>hosts.deny</code>: <strong>negado</strong>. Para ver o efeito real, usei o <code>sshd</code> do contêiner (que no Debian 12 é ligado à <code>libwrap</code>, o que se confirma com <code>ldd /usr/sbin/sshd | grep wrap</code>). Com <code>sshd: 127.0.0.1</code> no <code>hosts.deny</code> e o <code>hosts.allow</code> vazio, a conexão local foi derrubada antes da autenticação:</p>\n<pre><code class=\"language-console\">$ ssh -o BatchMode=yes lab id -un\nConnection reset by 127.0.0.1 port 2222</code></pre>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>Os TCP wrappers estão <strong>em desuso</strong>: o OpenSSH removeu o suporte à <code>libwrap</code> em versões novas e várias distribuições retiraram o pacote. Hoje o controle de acesso por origem é feito principalmente por <strong>firewall</strong> (nftables, iptables) e pelas diretivas do próprio serviço. Para a prova, saiba o funcionamento e a ordem de consulta.</div>"
    }
  ],
  "examFocus": [
    "Shadow: o hash saiu do <code>/etc/passwd</code> (legível por todos) para o <code>/etc/shadow</code> (só root e grupo <code>shadow</code>); o <code>x</code> no <code>passwd</code> aponta para ele; <code>!</code> ou <code>*</code> no campo do hash bloqueia o login por senha.",
    "Campos do shadow: login, hash, última troca, mínimo, máximo, aviso, inatividade, expiração da conta.",
    "<code>/sbin/nologin</code> (shell) barra o login da conta; <code>/etc/nologin</code> (arquivo) barra <strong>todos menos o root</strong>.",
    "Desligar serviços: <code>systemctl disable --now</code>, <code>update-rc.d NOME disable</code> ou <code>chkconfig NOME off</code>; no xinetd, <code>disable = yes</code> em <code>/etc/xinetd.d/</code>.",
    "<code>/etc/inittab</code> é do SysV init (<code>initdefault</code>); <code>/etc/init.d/</code> guarda os scripts de serviço.",
    "TCP wrappers: consulta <strong>hosts.allow primeiro</strong>, depois <strong>hosts.deny</strong>; se nenhuma regra casar, o acesso é <strong>permitido</strong>.",
    "<code>tcpdchk</code> valida e <code>tcpdmatch</code> simula as regras."
  ],
  "commonMistakes": [
    "Inverter a ordem: achar que <code>hosts.deny</code> é lido primeiro.",
    "Achar que a ausência de regra bloqueia: sem correspondência, o tcp wrappers <strong>libera</strong>.",
    "Desabilitar o serviço mas deixar a unidade <code>.socket</code> ativa, que o reinicia na próxima conexão.",
    "Confundir o shell <code>nologin</code> (por conta) com o arquivo <code>/etc/nologin</code> (global, exceto root).",
    "Deixar <code>echo</code>, <code>chargen</code> e <code>daytime</code> do xinetd habilitados.",
    "Esquecer que <code>update-rc.d</code> e <code>chkconfig</code> são do SysV, e <code>systemctl</code>, do systemd."
  ],
  "tools": [
    "/etc/nologin",
    "/etc/passwd",
    "/etc/shadow",
    "/etc/xinetd.d/",
    "/etc/xinetd.conf",
    "systemd.socket",
    "/etc/inittab",
    "/etc/init.d/",
    "/etc/hosts.allow",
    "/etc/hosts.deny"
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
      "title": "shadow(5)",
      "url": "https://manpages.debian.org/bookworm/passwd/shadow.5.en.html",
      "note": "Formato do /etc/shadow."
    },
    {
      "type": "man",
      "title": "hosts_access(5)",
      "url": "https://manpages.debian.org/bookworm/tcpd/hosts_access.5.en.html",
      "note": "Regras do TCP wrappers."
    },
    {
      "type": "man",
      "title": "xinetd.conf(5)",
      "url": "https://manpages.debian.org/bookworm/xinetd/xinetd.conf.5.en.html",
      "note": "Configuração do xinetd."
    },
    {
      "type": "man",
      "title": "systemd.socket(5)",
      "url": "https://manpages.debian.org/bookworm/systemd/systemd.socket.5.en.html",
      "note": "Unidades de socket do systemd."
    }
  ]
};

window.LESSON_CONTENT['lpi-110-3-criptografia'] = {
  "id": "lpi-110-3-criptografia",
  "title": "Proteção de dados com criptografia",
  "tagline": "OpenSSH (chaves de usuário e de host, ssh-agent, túneis) e GnuPG (cifrar, assinar, verificar e revogar).",
  "tags": [
    "ssh",
    "gpg",
    "tunel",
    "chaves"
  ],
  "intro": "",
  "sections": [
    {
      "id": "ssh",
      "title": "O cliente ssh e a autenticação",
      "body": "<p>O <code>ssh</code> abre uma sessão remota cifrada. A sintaxe é <code>ssh [-p porta] [usuario@]host [comando]</code>. Na primeira conexão, o cliente pede para <strong>confiar na chave do servidor</strong>, que depois fica em <code>~/.ssh/known_hosts</code> (e, para todo o sistema, em <code>/etc/ssh/ssh_known_hosts</code>, o <code>ssh_known_hosts</code> da prova). A autenticação costuma ser por <strong>senha</strong> ou, melhor, por <strong>par de chaves</strong> (privada que fica com o usuário, pública que vai ao servidor).</p>\n<pre><code class=\"language-console\">$ ssh -p 2222 -o StrictHostKeyChecking=accept-new bob@127.0.0.1 \"whoami; hostname -s\"\nWarning: Permanently added '[127.0.0.1]:2222' (ED25519) to the list of known hosts.\nbob\n8f6ed4271d19</code></pre>\n<p>Com o arquivo <code>~/.ssh/config</code>, as opções ganham apelidos e o comando encurta:</p>\n<pre><code class=\"language-text\">Host lab\n    HostName 127.0.0.1\n    Port 2222\n    User bob\n    IdentityFile ~/.ssh/id_ed25519</code></pre>\n<pre><code class=\"language-console\">$ ssh lab id -un\nbob\n$ ssh -G lab | grep -E \"^(hostname|port|user) \"\nuser bob\nhostname 127.0.0.1\nport 2222\n$ scp -q -P 2222 /etc/hostname bob@127.0.0.1:/tmp/h &amp;&amp; echo scp-ok\nscp-ok</code></pre>\n<p>O <code>scp</code> (cópia) e o <code>sftp</code> usam o mesmo canal. O <code>ssh -G</code> mostra a configuração efetiva. Os arquivos do cliente: <code>/etc/ssh/ssh_config</code> (global) e <code>~/.ssh/config</code> (do usuário, modo 600).</p>"
    },
    {
      "id": "chaves",
      "title": "Chaves de usuário: ssh-keygen e authorized_keys",
      "body": "<p>O <code>ssh-keygen</code> gera o par. Os tipos e nomes de arquivo padrão que a prova lista:</p>\n<table><thead><tr><th>Tipo (<code>-t</code>)</th><th>Chave privada</th><th>Chave pública</th><th>Observação</th></tr></thead><tbody>\n<tr><td><code>rsa</code></td><td><code>~/.ssh/id_rsa</code></td><td><code>~/.ssh/id_rsa.pub</code></td><td>use 3072 bits ou mais (<code>-b 3072</code>)</td></tr>\n<tr><td><code>dsa</code></td><td><code>~/.ssh/id_dsa</code></td><td><code>~/.ssh/id_dsa.pub</code></td><td><strong>obsoleto</strong>, desabilitado nas versões atuais</td></tr>\n<tr><td><code>ecdsa</code></td><td><code>~/.ssh/id_ecdsa</code></td><td><code>~/.ssh/id_ecdsa.pub</code></td><td>curvas elípticas NIST</td></tr>\n<tr><td><code>ed25519</code></td><td><code>~/.ssh/id_ed25519</code></td><td><code>~/.ssh/id_ed25519.pub</code></td><td>o recomendado hoje: curto e rápido</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ ssh-keygen -t ed25519 -N \"\" -C ana@lab -f ~/.ssh/id_ed25519 -q\n$ ls -l ~/.ssh\n-rw------- 1 ana ana 399 Dec  8 04:34 id_ed25519\n-rw-r--r-- 1 ana ana  89 Dec  8 04:34 id_ed25519.pub\n$ ssh-keygen -lf ~/.ssh/id_ed25519.pub\n256 SHA256:w7ICk429HiWaXFGV0ZeHBpDVhrcEW5CuKXI8BB842Jk ana@lab (ED25519)\n$ ssh-keygen -t rsa -b 3072 -N \"\" -f ~/.ssh/id_rsa -q\n$ ssh-keygen -lf ~/.ssh/id_rsa.pub\n3072 SHA256:j8wwbIjCfwdvQVsEB+00sQLchgVnEAuUOit8xEDDmnw ana@8f6ed4271d19 (RSA)</code></pre>\n<p>A chave <strong>privada</strong> tem modo 600 e nunca sai da máquina. <code>-N</code> define a <strong>senha de proteção</strong> (*passphrase*) da chave (vazia só em teste), <code>-C</code> o comentário, <code>-l -f</code> mostra a impressão digital (fingerprint) e <code>-p</code> troca a senha:</p>\n<pre><code class=\"language-console\">$ ssh-keygen -p -N segredo -f ~/.ssh/id_prot\nYour identification has been saved with the new passphrase.</code></pre>\n<p>A chave pública é instalada no servidor, no <code>~/.ssh/authorized_keys</code> do usuário de destino (uma chave por linha). O <code>ssh-copy-id usuario@host</code> faz isso automaticamente. <strong>Permissões</strong> importam: se o arquivo for gravável por outros, o <code>sshd</code> o ignora.</p>\n<pre><code class=\"language-console\">$ cat id_ed25519.pub &gt; /home/bob/.ssh/authorized_keys\n$ chmod 700 /home/bob/.ssh; chmod 600 /home/bob/.ssh/authorized_keys\n$ ssh -p 2222 -o BatchMode=yes bob@127.0.0.1 true; echo rc=$?\nrc=0\n$ chmod 666 /home/bob/.ssh/authorized_keys\n$ ssh -p 2222 -o BatchMode=yes bob@127.0.0.1 true\nbob@127.0.0.1: Permission denied (publickey,keyboard-interactive).\n$ tail -2 /tmp/sshd.log\nAuthentication refused: bad ownership or modes for file /home/bob/.ssh/authorized_keys</code></pre>\n<p>Com <code>PasswordAuthentication no</code> no servidor, a tentativa por senha também é rejeitada.</p>"
    },
    {
      "id": "agent",
      "title": "ssh-agent e ssh-add",
      "body": "<p>Com a chave protegida por senha, digitá-la a cada conexão cansa. O <strong>ssh-agent</strong> guarda as chaves decifradas <strong>na memória</strong> durante a sessão, e o <strong>ssh-add</strong> as inclui.</p>\n<pre><code class=\"language-console\">$ eval $(ssh-agent -s)\n$ ssh-add ~/.ssh/id_ed25519\nIdentity added: /home/ana/.ssh/id_ed25519 (ana@lab)\n$ ssh-add -l\n256 SHA256:w7ICk429HiWaXFGV0ZeHBpDVhrcEW5CuKXI8BB842Jk ana@lab (ED25519)\n$ ssh-add -L | cut -c1-40\nssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIJaC\n$ ssh-add -D\nAll identities removed.</code></pre>\n<table><thead><tr><th>Comando</th><th>Efeito</th></tr></thead><tbody>\n<tr><td><code>eval $(ssh-agent -s)</code></td><td>inicia o ssh-agent e exporta <code>SSH_AUTH_SOCK</code> e <code>SSH_AGENT_PID</code> ao shell</td></tr>\n<tr><td><code>ssh-add ARQUIVO</code></td><td>carrega a chave (pede a senha uma vez)</td></tr>\n<tr><td><code>ssh-add -l</code> / <code>-L</code></td><td>lista fingerprints / chaves públicas</td></tr>\n<tr><td><code>ssh-add -d ARQUIVO</code>, <code>-D</code></td><td>remove uma chave / todas</td></tr>\n<tr><td><code>ssh -A</code></td><td>encaminha o ssh-agent (use só com hosts de confiança)</td></tr>\n</tbody></table>"
    },
    {
      "id": "host",
      "title": "Chaves de host do servidor",
      "body": "<p>Cada servidor tem as <strong>chaves de host</strong>, que o identificam ao cliente (é o que evita ataque do homem no meio). Ficam em <code>/etc/ssh/</code>, uma por tipo, e são geradas por <code>ssh-keygen -A</code> (no pacote Debian, na instalação).</p>\n<pre><code class=\"language-console\">$ ls -l /etc/ssh/ | grep host\n-rw------- 1 root root   513 Dec  8 04:08 ssh_host_ecdsa_key\n-rw-r--r-- 1 root root   182 Dec  8 04:08 ssh_host_ecdsa_key.pub\n-rw------- 1 root root   411 Dec  8 04:08 ssh_host_ed25519_key\n-rw-r--r-- 1 root root   102 Dec  8 04:08 ssh_host_ed25519_key.pub\n-rw------- 1 root root  2610 Dec  8 04:08 ssh_host_rsa_key\n-rw-r--r-- 1 root root   574 Dec  8 04:08 ssh_host_rsa_key.pub\n$ ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub\n256 SHA256:VBi++T19qtxZCoDfPhVdP1hBZLjeJ33XoyQXNBwqxwg root@buildkitsandbox (ED25519)</code></pre>\n<p>Os nomes seguem <code>ssh_host_TIPO_key</code> (privada, modo 600) e <code>ssh_host_TIPO_key.pub</code> (pública), para <code>rsa</code>, <code>dsa</code> (obsoleto), <code>ecdsa</code> e <code>ed25519</code>. O cliente guarda a impressão digital do servidor em <code>known_hosts</code>. Se a chave <strong>mudar</strong>, o <code>ssh</code> recusa e avisa:</p>\n<pre><code class=\"language-console\">$ ssh lab id -un\n@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @\n@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\nIT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!</code></pre>\n<p>Se a mudança for legítima (reinstalação), remova a linha antiga com <code>ssh-keygen -R host</code>. Antes de confiar, confira a impressão digital por outro canal. O <code>ssh-keyscan -t ed25519 host</code> coleta a chave pública do servidor, e <code>ssh-keygen -F host</code> procura no <code>known_hosts</code>. As diretivas do servidor ficam em <code>/etc/ssh/sshd_config</code>; <code>sshd -t</code> valida e <code>sshd -T</code> mostra a configuração efetiva (<code>PermitRootLogin</code>, <code>PasswordAuthentication</code>, <code>X11Forwarding</code>, <code>AllowTcpForwarding</code>).</p>"
    },
    {
      "id": "tuneis",
      "title": "Túneis de porta e X11",
      "body": "<p>O SSH leva outras conexões dentro do canal cifrado (*port forwarding*). Os testes usaram um servidor web local em <code>127.0.0.1:8080</code> como destino.</p>\n<table><thead><tr><th>Tipo</th><th>Opção</th><th>Quem escuta</th><th>Uso</th></tr></thead><tbody>\n<tr><td><strong>Local</strong></td><td><code>-L porta_local:destino:porta</code></td><td>o <strong>cliente</strong></td><td>acessar, daqui, um serviço que só o servidor alcança</td></tr>\n<tr><td><strong>Remoto</strong></td><td><code>-R porta_remota:destino:porta</code></td><td>o <strong>servidor</strong></td><td>expor, no servidor, um serviço daqui</td></tr>\n<tr><td><strong>Dinâmico</strong></td><td><code>-D porta</code></td><td>o cliente (proxy SOCKS)</td><td>navegar pela rede do servidor</td></tr>\n</tbody></table>\n<p><code>-f</code> manda o ssh para o segundo plano depois de autenticar e <code>-N</code> não executa comando (só o túnel).</p>\n<pre><code class=\"language-console\">$ ssh -p 2222 -f -N -L 9090:127.0.0.1:8080 bob@127.0.0.1\n$ ss -tlnp | grep 9090\nLISTEN 0      128        127.0.0.1:9090      0.0.0.0:*    users:((\"ssh\",pid=162,fd=5))\n$ python3 -c \"import urllib.request as u;print(u.urlopen('http://127.0.0.1:9090/').status)\"\n200\n$ ssh -p 2222 -f -N -D 1080 bob@127.0.0.1\n$ ss -tlnp | grep 1080\nLISTEN 0      128        127.0.0.1:1080      0.0.0.0:*\n$ ssh -p 2222 -f -N -R 7070:127.0.0.1:8080 bob@127.0.0.1\n$ ss -tlnp | grep 7070\nLISTEN 0      128        127.0.0.1:7070      0.0.0.0:*</code></pre>\n<p>A consulta à porta local 9090 devolveu <code>200</code>: a requisição saiu do cliente, atravessou o túnel e chegou ao serviço de <code>127.0.0.1:8080</code> do lado do servidor. Em <code>-L</code> e <code>-R</code>, o <code>127.0.0.1</code> do destino é resolvido <strong>do lado oposto</strong> ao de quem escuta.</p>\n<p><strong>Túnel X11.</strong> <code>ssh -X host</code> (ou <code>-Y</code>, confiável) encaminha programas gráficos: o <code>sshd</code> cria um <code>DISPLAY</code> remoto e a janela aparece na tela local. Exige <code>X11Forwarding yes</code> no servidor, o <code>xauth</code> e um servidor X no cliente. Como o contêiner não tem tela, o resultado real foi <code>DISPLAY=</code> vazio. O comportamento <strong>conceitual</strong> em uma máquina com tela:</p>\n<pre><code class=\"language-console\">$ ssh -X bob@servidor\n$ echo $DISPLAY\nlocalhost:10.0\n$ xclock &amp;</code></pre>\n<p>(Saída \"exemplo típico\"; não executada.) Os túneis <code>-L</code>, <code>-R</code> e <code>-D</code> valem para qualquer protocolo TCP e são uma forma de <strong>cifrar</strong> serviços que não são cifrados, mas, ao mesmo tempo, podem <strong>contornar um firewall</strong>, e por isso <code>AllowTcpForwarding</code> pode ser desligado no servidor.</p>"
    },
    {
      "id": "gpg",
      "title": "GnuPG: chaves, cifrar, assinar e verificar",
      "body": "<p>O <strong>GnuPG</strong> (<code>gpg</code>, o OpenPGP) protege arquivos e mensagens com criptografia de chave pública. Cada usuário tem um chaveiro em <code>~/.gnupg/</code> (<code>pubring.kbx</code> com as chaves públicas, <code>private-keys-v1.d/</code> com as privadas, <code>trustdb.gpg</code> com a confiança). O processo <strong>gpg-agent</strong> guarda as chaves privadas em memória e cuida das senhas, e o <code>gpg</code> o inicia sozinho. Duas propriedades:</p>\n<ul>\n<li><strong>Confidencialidade</strong>: cifra-se com a chave <strong>pública do destinatário</strong>; só a <strong>privada</strong> dele decifra.</li>\n<li><strong>Autenticidade e integridade</strong>: assina-se com a chave <strong>privada</strong> do remetente; qualquer um verifica com a <strong>pública</strong> dele.</li>\n</ul>\n<p>Gerar um par de chaves (aqui em modo de lote e sem senha, só para teste; no uso real, <code>gpg --full-generate-key</code> interativo):</p>\n<pre><code class=\"language-console\">$ gpg --version | head -1\ngpg (GnuPG) 2.2.40\n$ gpg --batch --gen-key /tmp/gen\ngpg: revocation certificate stored as '/home/ana/.gnupg/openpgp-revocs.d/663F562A0BDD2E14498B46AF5E6998CE17D0924C.rev'\n$ gpg --list-keys\n/home/ana/.gnupg/pubring.kbx\n----------------------------\npub   ed25519 2026-12-08 [SC] [expires: 2027-12-08]\n      663F562A0BDD2E14498B46AF5E6998CE17D0924C\nuid           [ultimate] Ana Teste &lt;ana@lab.test&gt;\nsub   cv25519 2026-12-08 [E] [expires: 2027-12-08]\n$ gpg --list-secret-keys --keyid-format long\nsec   ed25519/5E6998CE17D0924C 2026-12-08 [SC] [expires: 2027-12-08]\nuid                 [ultimate] Ana Teste &lt;ana@lab.test&gt;\nssb   cv25519/D76F739BE576B0D5 2026-12-08 [E] [expires: 2027-12-08]\n$ gpg --fingerprint ana@lab.test | head -2\npub   ed25519 2026-12-08 [SC] [expires: 2027-12-08]\n      663F 562A 0BDD 2E14 498B  46AF 5E69 98CE 17D0 924C</code></pre>\n<p><code>sec</code> é a chave privada e <code>pub</code> a pública; <code>sub</code>/<code>ssb</code> são subchaves (<code>[S]</code> assinar, <code>[E]</code> cifrar, <code>[C]</code> certificar). A <strong>impressão digital</strong> é como se confere a identidade da chave.</p>\n<p><strong>Cifrar e decifrar</strong> para um destinatário:</p>\n<pre><code class=\"language-console\">$ echo 'conteudo secreto' &gt; msg.txt\n$ gpg --armor --encrypt --recipient ana@lab.test msg.txt\n$ head -3 msg.txt.asc\n-----BEGIN PGP MESSAGE-----\n\nhF4D129zm+V2sNUSAQdA9KPe9OCh72z4ujs5Zb84SJiVUEiq0nIXYaPLpsgtTVQw\n$ gpg --decrypt msg.txt.asc\ngpg: encrypted with 255-bit ECDH key, ID D76F739BE576B0D5, created 2026-12-08\n      \"Ana Teste &lt;ana@lab.test&gt;\"\nconteudo secreto</code></pre>\n<p><code>--armor</code> (<code>-a</code>) gera texto ASCII (<code>.asc</code>) em vez de binário (<code>.gpg</code>). Sem chaves, é possível cifrar com uma <strong>senha</strong> (cifra simétrica):</p>\n<pre><code class=\"language-console\">$ gpg --symmetric --batch --passphrase 'frase-teste' -o msg.sym msg.txt\n$ gpg --batch --passphrase 'frase-teste' --decrypt msg.sym</code></pre>\n<p><strong>Assinar e verificar.</strong> Três formas de assinatura:</p>\n<table><thead><tr><th>Comando</th><th>Resultado</th></tr></thead><tbody>\n<tr><td><code>gpg --sign arq</code></td><td>assina e embute o arquivo em um binário <code>arq.gpg</code></td></tr>\n<tr><td><code>gpg --clearsign arq</code></td><td>assinatura em texto legível, <code>arq.asc</code> (o texto continua visível)</td></tr>\n<tr><td><code>gpg --detach-sign --armor arq</code></td><td>assinatura <strong>separada</strong> do arquivo (<code>arq.asc</code>; com <code>-o</code> escolhe-se o nome)</td></tr>\n</tbody></table>\n<pre><code class=\"language-console\">$ gpg --sign msg.txt &amp;&amp; gpg --verify msg.txt.gpg\ngpg: Signature made Tue Dec  8 04:35:45 2026 UTC\ngpg:                using EDDSA key 6A12583EF63B8AADB85B48AE54E4832BDB4EBF36\ngpg: Good signature from \"Ana Teste &lt;ana@lab.test&gt;\" [ultimate]\n$ gpg --clearsign msg.txt &amp;&amp; head -4 msg.txt.asc\n-----BEGIN PGP SIGNED MESSAGE-----\nHash: SHA256\n\nconteudo secreto\n$ gpg --detach-sign --armor -o msg.sig msg.txt\n$ gpg --verify msg.sig msg.txt\ngpg: Good signature from \"Ana Teste &lt;ana@lab.test&gt;\" [ultimate]\n$ echo alterado &gt;&gt; msg.txt\n$ gpg --verify msg.sig msg.txt\ngpg: BAD signature from \"Ana Teste &lt;ana@lab.test&gt;\" [ultimate]</code></pre>\n<p>Uma alteração de um único byte no arquivo faz a verificação dar <strong>BAD signature</strong> (e o <code>gpg</code> sai com código diferente de zero). (As saídas acima vêm de execuções com chaves de teste diferentes; por isso os identificadores variam entre os blocos.)</p>\n<p><strong>Compartilhar chaves.</strong> Para o outro lado poder cifrar para você ou verificar sua assinatura, exporte a chave <strong>pública</strong> e ele a importa:</p>\n<pre><code class=\"language-console\">$ gpg --armor --export ana@lab.test &gt; pub.asc\n$ gpg --homedir /tmp/gh2 --import pub.asc\ngpg: imported: 1\n$ gpg --homedir /tmp/gh2 --list-keys | sed -n 2,5p\npub   ed25519 2026-12-08 [SC] [expires: 2027-12-08]\n      6A12583EF63B8AADB85B48AE54E4832BDB4EBF36\nuid           [ unknown] Ana Teste &lt;ana@lab.test&gt;</code></pre>\n<p>(<code>[unknown]</code> é a confiança: quem importa ainda não <strong>assinou</strong> nem declarou confiança na chave.) Outras opções: <code>--export-secret-keys</code> (a chave <strong>privada</strong>, para backup, jamais compartilhar), <code>--send-keys</code> e <code>--recv-keys</code> (servidor de chaves), <code>--edit-key</code> (menu interativo: <code>trust</code>, <code>sign</code>, <code>expire</code>, <code>adduid</code>) e <code>--delete-key</code>.</p>"
    },
    {
      "id": "revogar",
      "title": "Revogar uma chave",
      "body": "<p>Se a chave privada for comprometida, perdida ou aposentada, publica-se um <strong>certificado de revogação</strong>: um aviso assinado que diz \"não use mais esta chave\". O GnuPG moderno <strong>já cria um</strong> na geração, em <code>~/.gnupg/openpgp-revocs.d/&lt;fingerprint&gt;.rev</code>; o comando manual é <code>gpg --output rev.asc --gen-revoke ana@lab.test</code> (interativo: pede o motivo e a confirmação). Guarde-o <strong>fora</strong> do computador (impresso ou em mídia segura), pois quem o tiver pode revogar a chave. O arquivo vem desativado por uma proteção: a linha <code>-----BEGIN</code> começa com <code>:</code>, que é preciso remover.</p>\n<pre><code class=\"language-console\">$ grep -n BEGIN ~/.gnupg/openpgp-revocs.d/*.rev\n21::-----BEGIN PGP PUBLIC KEY BLOCK-----\n$ sed 's/^:-----BEGIN/-----BEGIN/' ~/.gnupg/openpgp-revocs.d/*.rev &gt; rev.asc\n$ gpg --homedir /tmp/gh2 --import rev.asc\ngpg:    new key revocations: 1\n$ gpg --homedir /tmp/gh2 --list-keys | sed -n 2,5p\npub   ed25519 2026-12-08 [SC] [revoked: 2026-12-08]\n      49C1A03F107564A2907CD74A77017BB66A5367E4\nuid           [ revoked] Ana Teste &lt;ana@lab.test&gt;</code></pre>\n<p>Depois de importado (e publicado em um servidor de chaves), a chave aparece como <code>[revoked]</code> e o GnuPG deixa de aceitá-la para novas cifragens e assinaturas; as assinaturas antigas continuam existindo, mas passam a avisar da revogação.</p>\n<div class=\"callout warn\"><strong>ATENÇÃO</strong>O certificado de revogação é a <strong>única</strong> saída se você perder a senha ou a chave privada. Gere e guarde-o no momento em que criar o par.</div>"
    }
  ],
  "examFocus": [
    "Arquivos de usuário: <code>~/.ssh/id_rsa(.pub)</code>, <code>id_dsa</code>, <code>id_ecdsa</code>, <code>id_ed25519</code>; chave pública vai em <code>~/.ssh/authorized_keys</code> do destino; <code>known_hosts</code> guarda as chaves de servidores.",
    "Chaves de host: <code>/etc/ssh/ssh_host_*_key</code> e <code>.pub</code> (rsa, dsa, ecdsa, ed25519); a privada em modo 600.",
    "Se a chave do host mudar, o ssh avisa; <code>ssh-keygen -R host</code> remove a entrada antiga.",
    "<code>ssh-agent</code> guarda as chaves decifradas; <code>ssh-add</code> carrega (<code>-l</code> lista, <code>-D</code> apaga); <code>ssh-copy-id</code> instala a pública.",
    "Túneis: <code>-L</code> (porta local), <code>-R</code> (porta remota), <code>-D</code> (SOCKS); <code>-X</code>/<code>-Y</code> para X11; <code>-N -f</code> só o túnel em segundo plano.",
    "GnuPG: <code>--encrypt</code> usa a pública do destinatário; <code>--sign</code> usa a sua privada; <code>--verify</code> confere; <code>--armor</code> gera ASCII; <code>~/.gnupg/</code> é o chaveiro.",
    "<code>--gen-revoke</code> cria o certificado de revogação; <code>--import</code> dele marca a chave como revogada."
  ],
  "commonMistakes": [
    "Compartilhar ou enviar a chave <strong>privada</strong> em vez da pública.",
    "Deixar permissões frouxas em <code>~/.ssh</code> ou <code>authorized_keys</code> (o <code>sshd</code> ignora o arquivo).",
    "Confundir <code>-L</code> (escuta no cliente) com <code>-R</code> (escuta no servidor).",
    "Ignorar o aviso <code>REMOTE HOST IDENTIFICATION HAS CHANGED</code> e aceitar a nova chave sem conferir.",
    "Cifrar com a própria chave privada em vez da pública do destinatário.",
    "Não gerar (ou perder) o certificado de revogação.",
    "Esquecer o <code>--armor</code> ao enviar por e-mail e mandar binário."
  ],
  "tools": [
    "ssh",
    "ssh-keygen",
    "ssh-agent",
    "ssh-add",
    "~/.ssh/id_rsa e id_rsa.pub",
    "~/.ssh/id_dsa e id_dsa.pub",
    "~/.ssh/id_ecdsa e id_ecdsa.pub",
    "~/.ssh/id_ed25519 e id_ed25519.pub",
    "/etc/ssh/ssh_host_rsa_key e .pub",
    "/etc/ssh/ssh_host_dsa_key e ssh_host_dsa_key.pub",
    "/etc/ssh/ssh_host_ecdsa_key e .pub",
    "/etc/ssh/ssh_host_ed25519_key e .pub",
    "~/.ssh/authorized_keys",
    "ssh_known_hosts",
    "gpg",
    "gpg-agent",
    "~/.gnupg/"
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
      "title": "ssh(1)",
      "url": "https://manpages.debian.org/bookworm/openssh-client/ssh.1.en.html",
      "note": "Cliente OpenSSH."
    },
    {
      "type": "man",
      "title": "ssh-keygen(1)",
      "url": "https://manpages.debian.org/bookworm/openssh-client/ssh-keygen.1.en.html",
      "note": "Geração de chaves."
    },
    {
      "type": "man",
      "title": "sshd_config(5)",
      "url": "https://manpages.debian.org/bookworm/openssh-server/sshd_config.5.en.html",
      "note": "Configuração do servidor."
    },
    {
      "type": "doc",
      "title": "Manual do GnuPG",
      "url": "https://www.gnupg.org/documentation/manuals/gnupg/",
      "note": "Guia oficial do GnuPG."
    }
  ]
};
