# Bússola · Três sensores em tempo real

[Sketch para Arduino UNO](BussolaFluxoUrbano.ino) · [Diagrama ampliável da MostraTec](MostraTec-servo-D9.svg)

| Componente | Ligação à UNO |
|---|---|
| HC-SR04 A | TRIG D2, ECHO D3 |
| HC-SR04 B | TRIG D4, ECHO D5 |
| HC-SR04 C | TRIG D6, ECHO D7 |
| SG90 | Sinal D9 |

## Montagem sem computador

O ATmega328P da UNO guarda o sketch compilado na memória flash. Carregue uma vez pela Arduino IDE. Depois, a placa executa o programa sempre que recebe energia.

Na MostraTec, um único power bank de 5 V alimenta as duas ramificações. Conecte a UNO pelo cabo USB em uma porta. Na outra, use um adaptador USB de alimentação para levar +5 V ao fio vermelho do SG90 e o negativo ao GND comum. O fio de sinal liga-se ao D9. A UNO fornece 5 V aos três sensores. Os dois positivos ficam em ramificações separadas. Monte o ponteiro leve no braço do servo e confira o curso mecânico.

Na SR2, o USB do computador pode alimentar a UNO e exibir o Monitor Serial. Com o power bank, o Arduino inicia assim que recebe energia. Faça uma prova em repouso e durante movimentação do servo antes da MostraTec.

## Resposta das três rotas

Cada HC-SR04 dispara no mesmo ritmo, aproximadamente a cada 66 ms, com 22 ms entre rotas. O programa lê o ECHO sem bloquear e usa 47 ms para reunir os estados. Uma rota presente comanda A (40°), B (90°) ou C (140°). Duas ou três presenças comandam 15°, posição neutra. Sem presença, conserva-se o último comando.

1. Alinhe os três HC-SR04 e use o mesmo alvo plano em cada passagem. Teste a 6, 8 e 10 cm. Recuar a pelo menos 12 cm ou sair da faixa por duas leituras rearma a rota.
2. Abra a Serial a 115200 baud. Compare os três valores de \`eco_us\` e os contadores \`total\`. A máscara \`P=7\` indica as três rotas ocupadas e \`D=N\` indica neutro.
3. Se um módulo apresentar eco baixo, repita na mesma distância e troque só esse módulo com o de outra rota. Se a diferença acompanhar o sensor, verifique orientação, alvo e o módulo. Se ficar na rota, verifique alimentação, GND, cabos e pinagem.
4. O comando de D9 foi conferido em emulação do binário AVR. Os seis casos de disparo distribuídos pelo ciclo deram 60–123 ms até a atualização do sinal. A montagem física e a resposta mecânica precisam de ensaio na bancada.

A cópia MostraTec foi reaberta com o sketch novo, SG90 no trilho de 5 V da UNO e GND comum. Com B sozinha, o Monitor Serial registrou P=2 D=B. Com os três alvos próximos, registrou P=7 D=N e o servo voltou ao repouso. O sketch comanda 15° no neutro. O braço virtual ficou perto de 18° no desenho do simulador. Para a maquete física, use as duas saídas do power bank conforme o diagrama. [Cópia MostraTec no Tinkercad](https://www.tinkercad.com/things/2YuvWpiERtR/editel)

## Arduino e bateria

Uma [placa compatível UNO R3 SMD da MakerHero](https://www.makerhero.com/produto/placa-uno-r3-smd-cabo-usb-para-arduino/) foi encontrada por **R$ 38,90**. Um [power bank 2Plug SL10 de 10.000 mAh na Kalunga](https://www.kalunga.com.br/prod/carregador-portatil-power-bank-usb-10000mah-branco-sl10-2plug-cx-1-un/746188) foi encontrado por **R$ 109,90**. Total de **R$ 148,80**, antes do adaptador e do frete.

Para estimar autonomia, se a bateria tiver 37 Wh nominais e entregar 80% dessa energia no USB, sobram cerca de 29,6 Wh. A 5 V e 300 mA médios, isso dá cerca de 20 h. Registre a corrente média e teste a parada automática do seu power bank para estimar a autonomia da montagem real.

## Atualização de 18/11/2026

Sensor confirmado nas fotos: HC-SR04 de quatro pinos, 5 V. Uma unidade funcionou conforme relato do grupo. Consulte [mapa por contato](index.html) e [topologia completa](../../atlas-3d/conexoes-conferidas.md). Firmware original preservado; o resultado não comprova o conjunto de três sensores.

## Circuito salvo e conferido em 18/11

[Abrir montagem no Tinkercad](https://www.tinkercad.com/things/b0Wd2hCfCxH/editel). Três HC-SR04 de quatro pinos, fonte externa de 5 V para servo e GND comum. O firmware compacto compilou; Serial confirmou A=1 B=0 C=0 → A, A=0 B=1 C=0 → B e A=0 B=0 C=1 → C em janelas diferentes. Esse registro de 18/11 corresponde ao modo anterior por janela e foi realizado em simulação.
