# AV2 · Três HC-SR04 e servo

Três HC-SR04 e um servo SG90. Sensores A em D2/D3, B em D4/D5 e C em D6/D7. O sinal do servo vai ao D9. Conecte a UNO por USB e selecione 9600 baud no Monitor Serial.

Uma rota detectada comanda A (140°), B (90°) ou C (40°). Com duas ou três rotas ativas, o ponteiro vai ao neutro de 15°. Para o teste, aproxime um alvo plano a 6–8 cm. O sensor registra a entrada até cerca de 9 cm. Duas leituras a partir de 9,7 cm ou sem eco rearmam a rota. Os ecos de fundo observados na bancada ficaram perto de 600–632 µs.

Na Serial, `P` mostra as rotas ativas, `D` mostra a direção e `ang` mostra o ângulo enviado ao servo. Com as três rotas livres, `P=0` e o ponteiro conserva a última indicação.

[Sketch do AV2](A-sem-motor.ino) · [Captura do Tinkercad](../../BussolaFluxoUrbano/Montagem-Tinkercad-atual.jpg) · [Conector do servo](../../BussolaFluxoUrbano/Conector-SG90.svg) · [Tinkercad usado no AV2](https://www.tinkercad.com/things/2YuvWpiERtR/editel)

Na bancada, use alimentação regulada de 5 V dimensionada para o servo e GND comum com a UNO. No circuito do Tinkercad, o servo recebe 5 V do trilho da protoboard. [Guia da Arduino para servos](https://docs.arduino.cc/learn/electronics/servo-motors/)

**Fios do SG90.** Marrom ou preto → **GND comum**. Vermelho → **VCC de 5 V regulados**. Laranja ou amarelo → **pino digital D9**.

[![Detalhe dos três fios do SG90](../../BussolaFluxoUrbano/Conector-SG90.svg)](../../BussolaFluxoUrbano/Conector-SG90.svg)
