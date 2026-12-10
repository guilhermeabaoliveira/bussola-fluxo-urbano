# Bússola · Rede IoT de contagem no Recife

## Onde faz sentido usar radar

Quem chega a uma bifurcação quer saber em que direção houve passagem recente. Para responder, a Bússola precisa de totais por rota. O Hi-Link HLK-LD6001C é uma referência para contar entradas e saídas em passagens sob teto. O módulo opera em 60–64 GHz, transmite por serial TTL e mede trajetórias dentro de uma região configurável. A leitura independe da luminosidade. O nó publica totais e estado técnico, com processamento local e sem captura de rostos ou imagens. [Hi-Link](https://www.hlktech.net/index.php?cateid=769&id=1311)

A LidEye oferece videomonitoramento com câmeras, análise por IA e central de atendimento. Esse serviço atende a demandas que envolvem contexto visual, alertas e apuração. A Bússola atua no recorte de contagem e orientação no local. O radar permite dispensar a captura, o envio e a guarda de vídeo nesse uso. O controlador pode continuar somando passagens e atualizando o indicador durante uma queda de rede. [LidEye](https://lideye.ai/) · [EITA Labs Recife](https://eitalabs.recife.pe.gov.br/solucoes-implantadas/lideye-rede-colaborativa-de-seguranca-inteligente/)

O LD6001C aparece como módulo na loja do fabricante e em um anúncio indexado no varejo brasileiro, com estoque a confirmar. Também há produtos integrados de contagem por radar. A Pilz apresenta o PSENradar live para aplicações industriais internas e informa disponibilidade em mercados selecionados. A oportunidade no recorte local é entregar passagens urbanas cobertas calibradas, com dados agregados e integração municipal. A distribuição e a demanda desse recorte devem ser avaliadas com integradores, terminais e compradores públicos. [Loja do fabricante](https://www.hlktech.net/index.php?cateid=769&id=1311) · [Anúncio indexado do LD6001C](https://produto.mercadolivre.com.br/MLB-4994596180-sensor-ld6001c-60-ghz-mmwave-ch340-board-passenger-flow-sta-_JM) · [Pilz Brasil](https://www.pilz.com/pt-BR/products/sensor-technology/safe-radar-systems/psenradar-live-radar-sensor).

## Como os pontos se conectam

1. Um LD6001C por passagem sob teto envia pela serial TTL de 3,3 V. Um controlador local mantém os contadores por sentido, detecta falhas e consolida o intervalo.
2. O nó envia um pacote pequeno com identificador da zona, início do intervalo, totais de entrada e saída, sequência e saúde do dispositivo. Uma referência de 24 bytes a cada cinco minutos dá cerca de 0,21 MB de carga útil por nó por mês de 30 dias. Cabeçalhos, retransmissões e gestão vêm à parte.
3. LoRaWAN AU915 conecta os nós aos gateways. Os gateways usam Ethernet onde houver infraestrutura ou 4G de retorno. O dimensionamento depende de vistoria de cobertura e ensaio do enlace de cada local. Terminais com rede cabeada disponível também podem integrar o agregador diretamente.
4. O agregador deduplica cada lote pela zona e pela sequência, armazena os totais e publica para o painel municipal. Em queda de rede, o nó retém lotes recentes e o indicador local continua operando se houver leituras válidas. Se a leitura envelhecer, o painel marca indisponibilidade.

## Investimento por ponto coberto

Um ponto neste cenário é **uma passagem coberta com um sensor**, usando energia e infraestrutura de fixação existentes. Para uma bifurcação com três passagens, conte as três zonas de leitura e orce o indicador e sua instalação. O [orçamento de ponto urbano com três vias](Arquitetura-e-custo-escala-real.md) cobre uma arquitetura diferente, com indicador, estrutura e radar de avaliação apropriado ao estudo externo.

| Item por passagem | Faixa projetada |
|---|---:|
| LD6001C entregue, com reserva de importação e frete | R$ 220–380 |
| Controlador, interface serial e módulo LoRaWAN | R$ 150–320 |
| Caixa, regulação, cabos e fixação | R$ 180–420 |
| Instalação, configuração e calibração local | R$ 260–580 |
| **Ponto coberto instalado** | **R$ 810–1.700** |

A página do fabricante exibe **US$ 26,52** para o módulo. Com um câmbio de planejamento de R$ 5,50, isso representa R$ 145,86 antes de frete e encargos. O restante da linha é reserva de projeto, sujeita à cotação. O gateway instalado usa provisão de **R$ 4–8 mil**, incluindo equipamento, antena, alimentação/proteção e instalação. Uma vitrine brasileira lista gateway de oito canais com 4G por cerca de **R$ 3,25 mil**. [Hi-Link](https://www.hlktech.net/index.php?cateid=769&id=1311) · [IE Tecnologia](https://www.ietecnologia.com/lorawan)

## Escalonamento da rede

| Cenário | Pontos | Gateways previstos | Implantação física | Com integração inicial | Operação mensal |
|---|---:|---:|---:|---:|---:|
| Piloto em terminais e passagens cobertas | 10 | 2 | R$ 16,1–33 mil | R$ 28,1–63 mil | R$ 0,54–1,50 mil |
| Corredores prioritários | 100 | 8 | R$ 113–234 mil | R$ 125–264 mil | R$ 2,07–6,09 mil |
| Rede distribuída em vários bairros | 500 | 30 | R$ 525 mil–1,09 milhão | R$ 537 mil–1,12 milhão | R$ 7,97–23,96 mil |

A implantação física é o número de pontos multiplicado pela faixa por passagem, mais a quantidade de gateways multiplicada pela faixa instalada do gateway. Some **R$ 12–30 mil uma vez** para integração do controlador, agregador, provisionamento e ensaio do piloto. Os gateways são quantidades para orçamento e precisam de verificação de cobertura. O cenário de 500 pontos ilustra uma rede distribuída. O total necessário para cobertura municipal depende do mapa de locais atendidos.

A operação mensal considera **3–8 W por ponto** com energia de referência a R$ 1/kWh, reserva anual de manutenção de **5–10%** do investimento do nó, **R$ 90–200 por gateway por mês** para energia, retorno e manutenção e uma provisão compartilhada de **R$ 300–900**, **R$ 800–2.500** ou **R$ 2.500–8.000** para infraestrutura central e suporte técnico nos três níveis. Cotação de dados, operação e disponibilidade fica para cada implantação. [Exemplo brasileiro de serviço M2M](https://lojabsten.com.br/p/chipm2mplataforma)

Antes de passar do piloto para 100 pontos, compare a contagem com observação manual em entradas opostas, grupos e horários distintos. Para praça sem cobertura, poste ou calçada aberta, qualifique radar, proteção, posição de instalação, energia e conformidade na implantação externa. Indicadores adicionais, novas ligações de energia, obras civis extensas e taxas de conformidade exigem orçamento próprio. [Orçamento técnico do ponto de três vias](Arquitetura-e-custo-escala-real.md)
