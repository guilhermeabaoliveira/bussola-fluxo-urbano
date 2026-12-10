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

O SG90 é o único atuador desta montagem. No ensaio do SR2, o USB da UNO pode ficar no computador para acompanhar a Serial. Na MostraTec, a flash executa o mesmo sketch com a alimentação do power bank. A alternativa usa três LEDs e dispensa o servo.

Cada HC-SR04 dispara aproximadamente a cada 60,3 ms, com 20,1 ms entre canais. O ECHO é lido sem bloquear e o indicador muda assim que uma leitura altera o estado. Uma rota presente comanda A (140°), B (90°) ou C (40°). Duas ou três presenças comandam 15°, posição neutra. Sem presença, conserva-se o último comando.

1. Alinhe os três HC-SR04 e use o mesmo alvo plano em cada passagem. Teste a 6–8 cm. O sensor registra a entrada até cerca de 9 cm. Duas leituras a partir de 9,7 cm ou sem eco rearmam a rota.
2. Abra a Serial a 9600 baud. Compare os três valores de \`eco_us\` e os contadores \`total\`. A máscara \`P=7\` indica as três rotas ocupadas e \`D=N\` indica neutro. `ang` mostra o ângulo comandado no D9.
3. Se um módulo apresentar eco baixo, repita na mesma distância e troque só esse módulo com o de outra rota. Se a diferença acompanhar o sensor, verifique orientação, alvo e o módulo. Se ficar na rota, verifique alimentação, GND, cabos e pinagem.
4. Em emulação do binário da UNO, o mesmo instante em relação ao ciclo de cada sensor deu diferença inferior a 0,02 ms na saída de LEDs. A saída variou de 1 a 61 ms entre as fases do ciclo. No SG90, o próximo pulso PWM acrescenta uma fase própria. Os pontos ensaiados deram cerca de 6–77 ms até o pulso de destino. Com três alvos simultâneos, observamos o neutro em cerca de 19 ms no caso ensaiado.

A cópia MostraTec foi reaberta com a revisão de 60,3 ms, SG90 no trilho de 5 V da UNO e GND comum. Com B sozinha, o Monitor Serial registrou P=2 D=B. Com os três alvos próximos, registrou P=7 D=N e o servo voltou ao repouso. O sketch comanda 15° no neutro. O braço virtual ficou perto de 18° no desenho do simulador. Para a maquete física, use as duas saídas do power bank conforme o diagrama. [Cópia MostraTec no Tinkercad](https://www.tinkercad.com/things/2YuvWpiERtR/editel)

Como as leituras são intercaladas, a primeira presença pode iniciar uma indicação antes de a segunda ser lida. A segunda manda neutro imediatamente. O fabricante sugere mais de 60 ms entre disparos do mesmo módulo. A equivalência física e o movimento do ponteiro ainda exigem ensaio. [Ficha técnica HC-SR04](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf)

## Arduino e bateria

Uma [placa compatível UNO R3 SMD da MakerHero](https://www.makerhero.com/produto/placa-uno-r3-smd-cabo-usb-para-arduino/) foi encontrada por **R$ 38,90**. Um [power bank 2Plug SL10 de 10.000 mAh na Kalunga](https://www.kalunga.com.br/prod/carregador-portatil-power-bank-usb-10000mah-branco-sl10-2plug-cx-1-un/746188) foi encontrado por **R$ 109,90**. Total de **R$ 148,80**, antes do adaptador e do frete.

Para estimar autonomia, se a bateria tiver 37 Wh nominais e entregar 80% dessa energia no USB, sobram cerca de 29,6 Wh. A 5 V e 300 mA médios, isso dá cerca de 20 h. Registre a corrente média e teste a parada automática do seu power bank para estimar a autonomia da montagem real.

## Atualização de 18/11/2026

Sensor confirmado nas fotos: HC-SR04 de quatro pinos, 5 V. Uma unidade funcionou conforme relato do grupo. Consulte [mapa por contato](index.html) e [topologia completa](../../atlas-3d/conexoes-conferidas.md). Firmware original preservado; o resultado não comprova o conjunto de três sensores.

## Circuito salvo e conferido em 18/11

[Abrir montagem no Tinkercad](https://www.tinkercad.com/things/b0Wd2hCfCxH/editel). Três HC-SR04 de quatro pinos, fonte externa de 5 V para servo e GND comum. O firmware compacto compilou; Serial confirmou A=1 B=0 C=0 → A, A=0 B=1 C=0 → B e A=0 B=0 C=1 → C em janelas diferentes. Esse registro de 18/11 corresponde ao modo anterior por janela e foi realizado em simulação.
