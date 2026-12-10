# Bússola de Fluxo Urbano — arquitetura e custo em escala real

Referência: 08/12/2026. Unidade de reprodução:**um ponto urbano com três vias, três radares, processamento local e indicador físico**. Não é o custo da maquete 600 × 400 mm. A arquitetura orçada usa três radares de referência para leitura e classificação locais. Os sensores HC-SR04 pertencem somente à maquete.

**Estimativa instalada por integração: R$ 9,0–20,3 mil por ponto**, antes de frete, tributos, homologação e obras civis extensas. **Dez pontos: R$ 89,9–203,1 mil**, sob as mesmas exclusões. São cenários reproduzíveis de engenharia, não preço de venda, orçamento aprovado nem equipamento pronto homologado. A opção de radar OEM protegido para uso externo continua a cotar: não confundir o preço da placa de referência com o do sensor industrial acabado.

## Problema, causa e solução

Problema: quem chega a uma bifurcação à noite não dispõe de uma indicação física do movimento recente em cada caminho. Causa delimitada: a iluminação permite ver o espaço, mas não informa a distribuição recente de passagens entre as vias. Isso não é diagnóstico causal de criminalidade.

Solução: três zonas de leitura, uma por via; processamento embarcado classifica e acompanha alvos, registra cruzamentos de linhas virtuais e atualiza um indicador no encontro dos caminhos. A rede compartilha contagens agregadas, não rostos. Mais movimento não equivale a caminho seguro.

## Arquitetura funcional de reprodução

```text
Via A: radar + processamento → ponte UART 3,3 V / RS-485 isolada ┐
Via B: radar + processamento → ponte UART 3,3 V / RS-485 isolada ├→ central → driver → ponteiro
Via C: radar + processamento → ponte UART 3,3 V / RS-485 isolada ┘       └→ Ethernet / Wi-Fi → agregador
Rede elétrica → proteções → fonte 24 V → ramais protegidos → conversores 5 V locais
```

Cada radar precisa produzir trajetórias/classificação, não apenas um contato “movimento”. O controlador recebe identificador de zona, cruzamento, sequência, instante e estado de saúde; mantém contagens recentes comparáveis e comanda o indicador. Deve rejeitar mensagens antigas/duplicadas e mostrar indisponibilidade quando o dado deixa de ser confiável. A janela e a estabilização do produto precisam de ensaio com pedestres; não transportar automaticamente o modo de resposta instantânea da placa de MDF para o espaço urbano.

### Radar escolhido para orçar, sem fechar o componente do produto

A referência reproduzível é **3 IWRL6432BOOST**, com 57–64 GHz, processamento embarcado e saída de nuvem de pontos. A TI documenta antena 3 RX / 2 TX e campo de visão nominal 120° horizontal/80° vertical. Isso sustenta estudar localização e trajetória; não constitui aprovação do conjunto em ambiente externo. [Placa TI](https://www.ti.com/tool/IWRL6432BOOST).

O SDK apresenta cadeia com rastreamento e classificação por micro-Doppler. A TI também demonstra classificação humano/não humano e possibilidade de adaptar o modelo. Esse software é uma base técnica, não prova de acerto com cães, aves, vegetação, bicicletas ou grupos no Recife. Não adotar “95%” como desempenho do produto sem reproduzir o protocolo e medir a cena-alvo. [SDK](https://software-dl.ti.com/ra-processors/esd/MMWAVE-L-SDK/05_05_00_02/exports/api_guide_xwrL64xx/MOTION_AND_PRESENCE_DETECTION_DEMO.html), [classificação TI](https://www.ti.com/de-de/technologies/edge-ai/use-cases/object-classification-radar.html).

Alternativas com escopo diferente:**RFbeam V-LD3-RFB** já anuncia rastreamento e classificador humano/não humano sobre IWRL6432, mas é módulo OEM e precisa integração/caixa; **SensMax TAC-B EWP PoE** é um contador integrado para uso externo com proteção IP68 e API/MQTT. Nenhum deles teve preço comercial confirmado nesta pesquisa. São caminhos para reduzir integração, não substitutos com preço presumido. Solicitar 3 unidades, licença/API, homologação brasileira e operação offline por escrito. [RFbeam](https://dev.rfbeam.ch/product/v-ld3-object-tracking-sensor/), [SensMax](https://sensmax.de/produkte/sensmax-tac-b-ewp-poe-radar-personenzaehlsensor-fuer-innen-und-aussenbereiche/).

RCWL-0516, sensores binários de presença e ultrassom não oferecem, por si, a separação humano/animal necessária. Um radar de distância industrial também não vira contador de pessoas apenas por trabalhar em 60 GHz.

### Posição, alcance e exclusividade de rota

Hipótese inicial de instalação: um sensor por via, depois da bifurcação, a 2,2–3,0 m do solo, com inclinação ajustável; zona de contagem inicialmente entre 1–6 m à frente e largura correspondente à calçada medida. Esses números são **hipóteses de implantação**, não especificação garantida do radar. A altura depende de acessibilidade, vandalismo, obstáculos e orientação de antena. O alcance anunciado de até 20 m em demonstrações não é o alcance de contagem contratado. [Demonstração TI](https://www.ti.com/video/6325071464112).

Selecionar polígonos por zona e linhas virtuais com sentido; mascarar veículos/árvores e evitar dupla contagem entre sensores. Validar um alvo em cada via e nas outras duas, depois simultâneos, filas e grupos. Cones não são paredes; avaliar interferência entre os três radares e sincronização/perfis quando necessário. Não fabricar anteparos metálicos ou radomes arbitrários para tentar corrigir software.

### Energia, ligação e indicador

A base elétrica orçada distribui 24 V em ramais com proteção e converte para 5 V junto às placas; GPIO/UART continuam 3,3 V. Não aplicar 24 V ao radar. A fonte de referência HDR-60-24 entrega 24 V/2,5 A; 60 W é capacidade, não consumo previsto. A seleção final precisa de orçamento de potência, partida do motor, aquecimento e queda de tensão por distância/bitola. A fonte fica em caixa adequada, com proteção/aterramento conforme o projeto elétrico. [Ficha MEANWELL](https://www.meanwell.com/Upload/PDF/HDR-60/HDR-60-SPEC.PDF).

O ramo do motor é 24 V com driver regulador de corrente e motor dimensionado; 12 V é alternativa se o conjunto e a queda de tensão permitirem. O ponteiro recebe mancal e referência de posição/home: o eixo do motor não deve sustentar sozinho um mostrador urbano. NEMA 17/TB6600 são referências de custo; torque, vento, acesso público, interface 3,3 V e retenção em falta de energia precisam de dimensionamento. Uma indicação luminosa selada pode substituir o movimento se o produto aceitar esse formato; recalcular o BOM, não somar ambas as soluções sem necessidade.

RS485 transmite **eventos processados**, não ADC bruto. Cada ponta tem MCU/endereço/protocolo e interface isolada; UART da placa não é RS485. Usar tronco com derivações curtas, terminação nas duas extremidades e proteção compatível com instalação externa. Se a geometria exigir estrela com três trechos longos, usar três canais isolados no central e rever o item de interfaces: não forçar um barramento estrela passivo. Os 60 m do orçamento são uma premissa, não comprimento medido. [Guia TI](https://www.ti.com/lit/an/slla272d/slla272d.pdf).

Ethernet é a alternativa local preferível se houver dutos/rede adequados. PoE pode alimentar módulos através de PD/conversores dimensionados; a placa PoE do controlador **não garante potência para motor e todos os radares**. Não alimentar o mesmo módulo simultaneamente por PoE e fonte externa sem esquema aprovado. LoRa/LoRaWAN é opção para eventos entre pontos, não transporte de nuvens de pontos ou precisão de contagem; requer cobertura, gateway e equipamentos homologados. O produto deve continuar indicando localmente durante perda de internet. [Controlador Olimex](https://www.olimex.com/Products/IoT/ESP32/ESP32-POE-ISO/open-source-hardware).

Caixa IP65/66 não garante desempenho do radar atrás de qualquer tampa. Reservar radome com material/espessura adequados; testar água/condensação, UV, temperatura e corrosão. A estrutura/totem, a vedação e a janela RF fazem parte da reprodução física. [Projeto de radome TI](https://www.ti.com/lit/an/swra705/swra705.pdf).

## BOM e cálculo de CAPEX

Legenda: preço de catálogo é referência do fabricante/vendedor encontrada em 08/12, podendo ser conteúdo indexado; **reserva de engenharia** é uma hipótese explícita para viabilizar o cálculo e ainda exige cotação. Nenhum preço foi conferido em checkout. Câmbios de sensibilidade: US$ 1 = R$ 5,00–6,50; € 1 = R$ 5,50–7,00. **Não são taxas observadas**, não incluem spread, IOF ou importação. Atualizar câmbio e propostas antes da compra.

| Item | Quantidade | Base de cálculo | Total estimado R$ | Evidência / natureza |
|---|---:|---|---:|---|
| Radar de referência IWRL6432BOOST | 3 | US$ 193,75 × dólar cenário 5,00–6,50 | 2.906,25–3.778,12 | Preço de catálogo indexado; confirmar checkout [Fonte](https://www.digikey.com.br/pt/products/detail/texas-instruments/IWRL6432BOOST/21296838) |
| Controladores ESP32-POE-ISO: 3 pontes locais + 1 central | 4 | € 24,95 × euro cenário 5,50–7,00 | 548,90–698,60 | Preço fabricante; conversão é hipótese [Fonte](https://www.olimex.com/prices) |
| Interfaces RS485 isoladas + adaptação 3,3 V | 4 | Reserva 60–180/un | 240,00–720,00 | RESERVA DE ENGENHARIA; a cotar |
| Conversores 24 → 5 V e proteção das 4 bordas | 4 | Reserva 40–100/un | 160,00–400,00 | RESERVA DE ENGENHARIA; a cotar |
| Caixas dos 3 radares e radomes adequados | 3 | Reserva 150–400/un | 450,00–1.200,00 | RESERVA DE ENGENHARIA; a cotar |
| Caixa elétrica central IP65/66 | 1 | Reserva 250–650 | 250,00–650,00 | RESERVA DE ENGENHARIA; a cotar |
| NEMA 17 + driver TB6600 de referência | 1 | 69,90 + 79,90 | 149,80–149,80 | Referências vendedor; torque/interface ainda a dimensionar [Fonte](https://www.robocore.net/robotica-automacao) |
| Indicador: ponteiro leve, mancal, acoplamento, referência/home e suporte | 1 | Reserva 300–900 | 300,00–900,00 | RESERVA DE ENGENHARIA; a cotar |
| Fonte 24 V e distribuição | 1 | Reserva 250–550; classe 60 W a verificar | 250,00–550,00 | RESERVA DE ENGENHARIA; a cotar [Fonte](https://www.meanwell.com/Upload/PDF/HDR-60/HDR-60-SPEC.PDF) |
| DPS/fusíveis/terminais/terra/conectores/prensa-cabos | 1 | Reserva 300–900 | 300,00–900,00 | RESERVA DE ENGENHARIA; a cotar |
| Cabo sinal 60 m + cabo energia 60 m | 1 | 60 × (7–16) + 60 × (4–10) | 660,00–1.560,00 | RESERVA DE ENGENHARIA; comprimento a levantar |
| Totem/poste/fixação/fabricação/acabamento | 1 | Reserva 1500–4000 | 1.500,00–4.000,00 | RESERVA DE ENGENHARIA; sem obra civil extensa |
| Instalação e comissionamento | 1 | 2 pessoas × 8–16 h × R$ 80–150/h | 1.280,00–4.800,00 | HIPÓTESE DE MÃO DE OBRA; não cotação |

**Soma por ponto: R$ 8.994,95–20.306,53.** Os 3 radares representam R$ 2.906,25–3.778,13; o restante não desaparece quando o sensor fica barato. Os 4 controladores permitem 3 pontes e 1 central; não significa que o radar dependa de quatro computadores para inferência. Uma placa OEM própria pode reduzir módulos, mas agrega engenharia/certificação e não teve preço seriado cotado. A quantidade de interfaces aumenta se forem três ligações RS485 ponto a ponto.

Não usar desconto de quantidade no cenário de dez pontos sem proposta do vendedor. Não incluir novamente esses mesmos itens como “infraestrutura de rede” em outro total. Cada ponto já inclui seu controlador central, energia, estrutura e mão de obra.

### Engenharia única, implantação e dez pontos

- Desenvolvimento/integração/classificação/ensaios de campo: NRE de 80–200 h × R$ 120–200/h = **R$ 9.600–40.000**, hipótese de esforço, não proposta contratada. Não multiplicar esse desenvolvimento comum por dez.
- Um ponto, com esse desenvolvimento inicial:**R$ 18.594,95–60.306,53**, mais exclusões.
- Dez pontos físicos iguais:**R$ 89.949,50–203.065,25**, sem descontos assumidos.
- Integração do agregador/rede: 20–60 h × R$ 120–200/h = **R$ 2.400–12.000**, NRE adicional explícito.
- Dez pontos + desenvolvimento comum + integração de rede:**R$ 101.949,50–255.065,25**, mais exclusões. Isso é capital para uma implantação integrada de referência, não custo industrial validado de produção em série.

**Fora dos totais:** frete, tributos/spread de importação, ensaios e homologação Anatel/OCD, licenças proprietárias de radar/SDK se exigidas pelo fornecedor, permissões, disponibilidade de energia, obras de fundação/eletrodutos, recuperação de calçada, atendimento de acessibilidade, equipamento de elevação/interdição e eventual conexão nova à distribuidora. Não substituir custos desconhecidos por zero. Uma intervenção urbana que dependa dessas parcelas não pode ser contratada pelo subtotal acima.

Para usar sensores externos integrados, trocar a linha dos radares e retirar somente as interfaces/caixas/conversores que o produto realmente incorporar. Fórmula: CAPEX = 3 × preço de sensor entregue + central/indicador/totem + integração/instalação. Como RFbeam/SensMax não têm cotação fechada nesta pesquisa, não há faixa comercial validada para essa alternativa.

## OPEX e operação em rede

Veja o [cenário de telemetria para 10, 100 e 500 passagens cobertas](Rede-IoT-Recife.md).

Modelo paramétrico, sem assumir tarifa ou plano: consumo médio do ponto 15–35 W → 10,8–25,2 kWh/mês em 30 dias. OPEX de energia = esse valor × tarifa local R$/kWh. Medir o consumo real; a fonte 60 W não implica 60 W constantes. Apenas como cenário, tarifa R$ 1/kWh produz R$ 10,80–25,20/mês.

Reserva de manutenção 4–8% do CAPEX físico/ano → R$ 359,80–1.624,52/ano por ponto; é provisão de planejamento, não taxa de falhas observada. Abrange inspeção/limpeza/verificação do indicador; vandalismo e reposições extraordinárias podem ultrapassá-la.

Rede de dez pontos: processar no local e enviar contagens/saúde agregadas para um servidor. Reserva do serviço R$ 50–200/mês total, sem cotação de hospedagem; conectividade Wi-Fi/Ethernet existente não é automaticamente gratuita ou disponível. Se cada ponto exigir 4G, reservar R$ 450–1.200 de roteador/antena por ponto e R$ 20–80/mês por SIM **como hipótese ainda a cotar**, não oferta de operadora. Isso adicionaria R$ 4.500–12.000 ao CAPEX da rede e R$ 200–800/mês ao OPEX. Não somar LoRa e dez SIMs se a arquitetura usar um único gateway 4G; recalcular a topologia escolhida.

## Dados, animais e conformidade

O radar pode captar distância, ângulo, velocidade radial, intensidade e informações temporais/micro-Doppler. Isso permite inferências; não torna o sistema incapaz de observar comportamento. Proposta de minimização: características e trajetórias temporárias em RAM, identificadores locais que expiram ao sair da zona, descarte após processamento e envio somente de totais por intervalo/rota e estado técnico. Não gravar ADC/nuvem de pontos por padrão, não cruzar IDs entre totens, não coletar rostos/áudio/MACs. Em validação, qualquer gravação de dados necessita protocolo próprio e retenção delimitada. Dado sem rosto não é automaticamente anônimo; trajetórias/horários podem permitir associação. [ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-transparencia-e-protecao-de-dados.pdf/@@display-file/file).

Medir separadamente falsos positivos de animais/vegetação e falsos negativos de pessoas, inclusive crianças, cadeirantes, pessoas paradas, sombrinhas, grupos e bicicletas. Contar apenas trajetórias aceitas que cruzem a linha; classificações incertas devem aparecer como incerteza/saúde, não como pessoas inventadas. Nenhum hardware deste BOM comprova essa taxa de acerto.

57–64 GHz não é um atestado de segurança nem autorização de uso. Verificar o enquadramento no texto consolidado do Ato 14448 e alterações, a configuração RF e a homologação aplicável ao produto integrado, com OCD/Anatel; CE/FCC da placa não substituem isso. A exposição depende também de potência, antena e instalação, sob Resolução 700 e Ato 17865. Não declarar “faz mal” ou “é inofensivo” apenas pela frequência. [Homologação](https://www.gov.br/pt-br/servicos/homologar-produtos-de-telecomunicacoes-anatel), [requisitos RF](https://informacoes.anatel.gov.br/legislacao/atos-de-certificacao-de-produtos/2017/1139-ato-14448), [exposição](https://informacoes.anatel.gov.br/legislacao/atos-de-requisitos-tecnicos-de-gestao-do-espectro/1914-ato-17865).

## Glossário

- **BOM:** lista de materiais, quantidades e custos.
- **CAPEX:** investimento inicial em equipamentos e instalação.
- **OPEX:** custos recorrentes de energia, manutenção e conectividade.
- **NRE:** engenharia e desenvolvimento iniciais, sem repetição automática por ponto.
- **OEM:** módulo fornecido para integração em um produto.
- **UART:** interface serial local da placa; não substitui a camada elétrica RS-485.
- **RS-485:** comunicação elétrica diferencial por cabo; necessita protocolo e interfaces apropriados.
- **PoE / PD:** alimentação pela rede Ethernet e dispositivo que a recebe.
- **GPIO / MCU / ADC:** pinos digitais, microcontrolador e conversão analógico-digital.
- **Radome:** janela de proteção compatível com a passagem do sinal de radar.
- **OCD:** organismo designado para avaliação de conformidade.

## Fontes de preço e reprodução do cálculo

- [DigiKey: IWRL6432BOOST](https://www.digikey.com.br/pt/products/detail/texas-instruments/IWRL6432BOOST/21296838): US$ 193,75/un exibido em conteúdo consultado/indexado; moeda USD mesmo no domínio brasileiro.
- [Olimex: lista oficial](https://www.olimex.com/prices): ESP32-POE-ISO€ 24,95/un, lista líquida sem VAT.
- [RoboCore: categoria](https://www.robocore.net/robotica-automacao): NEMA 17 R$ 69,90 e TB6600 R$ 79,90 como referências regulares; promoções e Pix não usados. [Driver](https://www.robocore.net/driver-motor/driver-para-motor-de-passo-tb6600).
- [Lista de materiais e premissas](dados-escala-real/bom.csv) e [memória de cálculo](dados-escala-real/calculo.json): quantidades, fontes, reservas e somas. Reservas sem SKU/fonte não são preços encontrados na internet.
