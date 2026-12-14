# Bússola · Três sensores em tempo real

[Sketch para Arduino UNO](BussolaFluxoUrbano.ino) · [Diagrama ampliável da MostraTec](MostraTec-servo-D9.svg)

| Componente | Ligação à UNO |
|---|---|
| HC-SR04 A | TRIG D2, ECHO D3 |
| HC-SR04 B | TRIG D4, ECHO D5 |
| HC-SR04 C | TRIG D6, ECHO D7 |
| SG90 · laranja ou amarelo | Sinal no pino digital D9 da UNO |
| SG90 · vermelho | VCC no +5 V regulado da ramificação do servo |
| SG90 · marrom ou preto | GND comum com a UNO |

## Conector do SG90

[![Conector do servo com GND no fio marrom ou preto, VCC de 5 V no vermelho e sinal D9 no laranja ou amarelo.](Conector-SG90.svg)](Conector-SG90.svg)

Na vista do conector acima, com os fios saindo para baixo, GND fica à esquerda, VCC no centro e sinal à direita. Se virar o plugue, use as cores do próprio cabo para identificar cada fio. No Tinkercad, o VCC do servo vai ao trilho de 5 V da protoboard.

[Captura da montagem atual](Montagem-Tinkercad-atual.jpg) · [Abrir o circuito no Tinkercad](https://www.tinkercad.com/things/2YuvWpiERtR/editel)

## Montagem sem computador

Grave o sketch na UNO uma vez pelo USB do computador. Na montagem sem computador, o carregador USB de tomada fornece 5 V. A UNO recebe energia pela porta USB-B e executa o sketch gravado na memória flash.

Use um distribuidor USB de alimentação de 5 V adequado à corrente total para separar as duas ramificações antes da UNO. Uma saída vai à UNO pelo cabo USB A–B. A outra, por um adaptador USB de 5 V com bornes, alimenta o fio vermelho do SG90. Una os GNDs da UNO e do servo. O fio de sinal do servo vai ao D9 e os três HC-SR04 recebem 5 V e GND da UNO. O positivo da ramificação do servo fica separado do pino 5V da UNO.

Confirme os 5 V na etiqueta do carregador. Antes de usar a montagem, confirme que a UNO permanece ligada enquanto o servo movimenta o ponteiro sob carga. [Alimentação da UNO](https://docs.arduino.cc/learn/electronics/power-pins/) · [Alimentação do servo](https://docs.arduino.cc/learn/electronics/servo-motors/)

## Resposta das três rotas

O SG90 é o atuador desta montagem. O AV2 usa o USB do computador para gravar o sketch e acompanhar o Monitor Serial a 9600 baud.

Cada HC-SR04 dispara aproximadamente a cada 60,3 ms, com 20,1 ms entre canais. O ECHO é lido sem bloquear e o indicador muda assim que uma leitura altera o estado. Uma rota presente comanda A (140°), B (90°) ou C (40°). Duas ou três presenças comandam 15°, posição neutra. Sem presença, conserva-se o último comando.

1. Alinhe os três HC-SR04 e use o mesmo alvo plano em cada passagem. Teste a 6–8 cm. O sensor registra a entrada até cerca de 9 cm. Duas leituras a partir de 9,7 cm ou sem eco rearmam a rota.
2. Abra a Serial a 9600 baud. Compare os três valores de `eco_us` e os contadores `total`. A máscara `P=7` indica as três rotas ocupadas e `D=N` indica neutro. `ang` mostra o ângulo comandado no D9.
3. Se um módulo apresentar eco baixo, repita na mesma distância e troque só esse módulo com o de outra rota. Se a diferença acompanhar o sensor, verifique orientação, alvo e o módulo. Se ficar na rota, verifique alimentação, GND, cabos e pinagem.
4. Em emulação do binário da UNO, o mesmo instante em relação ao ciclo de cada sensor deu diferença inferior a 0,02 ms na saída de LEDs. A saída variou de 1 a 61 ms entre as fases do ciclo. No SG90, o próximo pulso PWM acrescenta uma fase própria. Os pontos ensaiados deram cerca de 6–77 ms até o pulso de destino. Com três alvos simultâneos, observamos o neutro em cerca de 19 ms no caso ensaiado.

A cópia MostraTec foi reaberta com a revisão de 60,3 ms, SG90 no trilho de 5 V da UNO e GND comum. Com B sozinha, o Monitor Serial registrou P=2 D=B. Com os três alvos próximos, registrou P=7 D=N e o servo voltou ao repouso. O sketch comanda 15° no neutro. O braço virtual ficou perto de 18° no desenho do simulador. O ensaio com o carregador de tomada está pendente de registro. [Cópia MostraTec no Tinkercad](https://www.tinkercad.com/things/2YuvWpiERtR/editel)

Como as leituras são intercaladas, a primeira presença pode iniciar uma indicação antes de a segunda ser lida. A segunda manda neutro imediatamente. O fabricante sugere mais de 60 ms entre disparos do mesmo módulo. A equivalência física e o movimento do ponteiro ainda exigem ensaio. [Ficha técnica HC-SR04](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf)

## Atualização de 18/11/2026

Sensor confirmado nas fotos: HC-SR04 de quatro pinos, 5 V. Uma unidade funcionou conforme relato do grupo. Consulte [mapa por contato](index.html) e [topologia completa](../../atlas-3d/conexoes-conferidas.md). Firmware original preservado; o resultado não comprova o conjunto de três sensores.

## Circuito salvo e conferido em 18/11

[Abrir montagem no Tinkercad](https://www.tinkercad.com/things/b0Wd2hCfCxH/editel). Três HC-SR04 de quatro pinos, fonte externa de 5 V para servo e GND comum. O firmware compacto compilou; Serial confirmou A=1 B=0 C=0 → A, A=0 B=1 C=0 → B e A=0 B=0 C=1 → C em janelas diferentes. Esse registro de 18/11 corresponde ao modo anterior por janela e foi realizado em simulação.
