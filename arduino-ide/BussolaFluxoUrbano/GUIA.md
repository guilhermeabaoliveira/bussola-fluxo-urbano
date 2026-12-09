# Bússola · Protótipo com três sensores

Abra [BussolaFluxoUrbano.ino](BussolaFluxoUrbano.ino) na Arduino IDE. A maquete usa o mesmo sketch na SR2 e na MostraTec. [Esquema ampliável do servo e da alimentação](MostraTec-servo-D9.svg)

| Componente | Ligação à UNO |
|---|---|
| HC-SR04 A | TRIG D2, ECHO D3 |
| HC-SR04 B | TRIG D4, ECHO D5 |
| HC-SR04 C | TRIG D6, ECHO D7 |
| SG90 | Sinal D9 |

O SG90 já contém o motor. O ponteiro encaixa no braço plástico do servo, chamado horn, que gira junto com o eixo. Confira o curso com o ponteiro leve e sem encostar no mostrador.

[Abrir a cópia MostraTec no Tinkercad](https://www.tinkercad.com/things/5Hztxkx20sU/editel). O sketch da cópia foi compilado no simulador, com uma passagem observada em cada rota. O power bank é mostrado no esquema físico.

## Cabo do servo e alimentação

- **Sinal**, laranja, amarelo ou branco conforme o servo → **D9** da UNO.
- **Positivo**, normalmente vermelho → **+5 V da fonte regulada externa**. Se passar pela protoboard, use uma fileira exclusiva do servo.
- **Terra**, geralmente marrom ou preto → **trilho GND da protoboard**. Ligue nesse mesmo trilho o negativo da fonte externa, o GND da UNO e os terras dos sensores. Os três VCC dos sensores vão ao 5 V da UNO.

Na **SR2**, o computador alimenta a UNO pelo USB e permite ver a Serial. Na **MostraTec**, carregue o sketch uma vez com a opção **Carregar** da IDE. Ele fica na memória flash do ATmega328P da UNO e inicia quando ela recebe energia. Desplugue o PC e conecte o cabo USB a um power bank de 5 V. O servo continua na fonte externa regulada de 5 V. Teste o power bank com a maquete em repouso, pois alguns desligam com carga baixa.

## Teste das três rotas

1. No modo maquete padrão, abra o Monitor Serial a **115200 baud**. Passe uma placa ou a mão a cerca de **6–10 cm** de cada sensor, segurando brevemente. Confira `PASSAGEM A`, `B` e `C`, e o destino físico da agulha. Os comandos são A 40°, B 90° e C 140°. O sentido visual depende de como o servo e o horn estão montados.
2. A primeira leitura próxima dispara o evento. Cada sensor é disparado a cada 75 ms, de forma intercalada. O comando do ponteiro sai ao fim da rodada A/B/C. A agulha demora o tempo mecânico do servo para chegar à posição.
3. Segure o alvo perto. O evento é único. Para repetir, retire a mão até pelo menos 12 cm e dê tempo para duas leituras livres. Um sensor sem eco pode ficar livre sem travar os demais. O estado “sem eco perto” sozinho também pode indicar alvo fora da faixa de teste ou sinal desconectado.
4. Se houver duas ou três presenças na mesma rodada com uma entrada nova, a Serial indica `SIMULTANEO` e o ponteiro **mantém o último rumo**. Se ainda não havia rumo, permanece na posição inicial. A amostragem é sequencial. Passagens muito rápidas perto da divisão entre duas rodadas podem ser percebidas em rodadas distintas.
5. Se uma via continuar sem leitura com um alvo na frente, desligue a alimentação e troque só o módulo com o de uma via que funciona. Se a falha acompanhar o módulo, o suspeito é o sensor. Se ficar na via, confira TRIG/ECHO e se o 5 V e o GND chegam naquela seção do trilho. Identifique as rotas por pino antes de trocar as letras dos adesivos.

A alternativa `MODO_MAQUETE=false` preserva o modo de janela de 10 segundos.

## Atualização de 18/11/2026

Sensor confirmado nas fotos: HC-SR04 de quatro pinos, 5 V. Uma unidade funcionou conforme relato do grupo. Consulte [mapa por contato](index.html) e [topologia completa](../../atlas-3d/conexoes-conferidas.md). Firmware original preservado; o resultado não comprova o conjunto de três sensores.

## Circuito salvo e conferido em 18/11

[Abrir montagem no Tinkercad](https://www.tinkercad.com/things/b0Wd2hCfCxH/editel). Três HC-SR04 de quatro pinos, fonte externa de 5 V para servo e GND comum. O firmware compacto compilou; Serial confirmou A=1 B=0 C=0 → A, A=0 B=1 C=0 → B e A=0 B=0 C=1 → C em janelas diferentes. Esse registro de 18/11 corresponde ao modo anterior por janela; não substitui a explicação do modo maquete atual acima e não equivale a ensaio físico.
