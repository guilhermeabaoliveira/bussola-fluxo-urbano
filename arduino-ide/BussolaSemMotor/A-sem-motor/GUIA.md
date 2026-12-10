# AV2 · Três HC-SR04 e servo

Três HC-SR04 e um servo SG90. Sensores A em D2/D3, B em D4/D5 e C em D6/D7. O sinal do servo vai ao D9. Conecte a UNO por USB e selecione 9600 baud no Monitor Serial.

Uma rota detectada comanda A (140°), B (90°) ou C (40°). Com duas ou três rotas ativas, o ponteiro vai ao neutro de 15°. Para o teste, aproxime um alvo plano a 6–8 cm. O sensor registra a entrada até cerca de 9 cm. Duas leituras a partir de 9,7 cm ou sem eco rearmam a rota. Os ecos de fundo observados na bancada ficaram perto de 600–632 µs.

Na Serial, `P` mostra as rotas ativas, `D` mostra a direção e `ang` mostra o ângulo enviado ao servo. Com as três rotas livres, `P=0` e o ponteiro conserva a última indicação.

[Sketch do AV2](A-sem-motor.ino) · [Diagrama HD](Montagem-AV2-HD.svg) · [Tinkercad usado no AV2](https://www.tinkercad.com/things/2YuvWpiERtR/editel)

Na bancada, use alimentação regulada de 5 V dimensionada para o servo e GND comum com a UNO. No circuito do Tinkercad, o servo recebe 5 V do trilho da protoboard. [Guia da Arduino para servos](https://docs.arduino.cc/learn/electronics/servo-motors/)

<details>
<summary>Registro da montagem alternativa anterior com LEDs</summary>

# Variante A · três HC-SR04 e três LEDs (sem motor)

**Diferencial:** sem motor, com três LEDs em D9/D10/D11; energia pelo USB do computador. O Arduino executa as leituras e a decisão. O computador serve para gravar o sketch e acompanhar o Monitor Serial.

**Armazenamento:** o programa permanece na flash após desligar. As contagens e o estado atual ficam na RAM e reiniciam com a placa. Esta versão não salva histórico em EEPROM, cartão ou nuvem e não usa IA.

Sketch de referência da variante com LEDs: `../B-sem-motor-sem-computador/B-sem-motor-sem-computador.ino`. Diagrama: `Vista-de-montagem.svg` e `Mapa-de-ligacoes.svg`. Materiais: `lista-de-materiais.csv`.

O sketch usa TRIG D2/D4/D6 e ECHO D3/D5/D7, com o mesmo intervalo de 60,3 ms por sensor da versão com servo. Uma rota ativa acende o LED dela. Se houver duas ou três rotas ativas, os LEDs apagam para indicar o neutro.

## Ligações

| Componente e pino | Destino | Função / cor do jumper |
|---|---|---|
| HC-SR04 A · TRIG / ECHO | UNO D2 / D3 | disparo (marrom) / eco (azul) |
| HC-SR04 B · TRIG / ECHO | UNO D4 / D5 | disparo / eco |
| HC-SR04 C · TRIG / ECHO | UNO D6 / D7 | disparo / eco |
| HC-SR04 A · VCC / GND | P+3 / N−9 | 5 V (vermelho) / GND (cinza) |
| HC-SR04 B · VCC / GND | P+10 / N−16 | 5 V / GND |
| HC-SR04 C · VCC / GND | P+17 / N−23 | 5 V / GND |
| UNO 5V / GND (barra de alimentação) | P+1 / N−2 | 5 V / GND |
| UNO D9 → 300 Ω → LED A (perna longa) | rosa, seta A | comando do LED (roxo) |
| UNO D10 → 300 Ω → LED B | rosa, seta B | comando do LED |
| UNO D11 → 300 Ω → LED C | rosa, seta C | comando do LED |
| Pernas curtas dos 3 LEDs | barramento GND da rosa | GND |
| UNO GND (ao lado do D13) | barramento GND da rosa | GND |

P+ e N− são os trilhos do par superior da protoboard 830, com contatos 1 a 25 contados da esquerda na vista de cima. Os números diferem dos do mapa com servo (P+5, N−4…) para que nenhum fio cruze outro. Os pinos da UNO não mudaram.

## Lista de materiais

| Item | Qtd | Preço adicional | Fonte (consulta) |
|---|---:|---:|---|
| Arduino UNO, protoboard 830, cabo USB A-B, 1 HC-SR04 | 1 | R$ 0 (kit) | `kit-recebido-21-10/inventario-verificado.md` |
| HC-SR04 extra | 2 | R$ 18,80 (R$ 9,40 cada) | [MakerHero](https://www.makerhero.com/produto/sensor-de-distancia-ultrassonico-hc-sr04/), cotação do `orcamento.md` em 18/10/2026; a página recusou o leitor (403) em 06/12/2026 |
| LED 5 mm do kit | 3 | R$ 0 (kit) | inventário: seção de LEDs coloridos |
| ou LED 10 mm alto brilho | 3 | R$ 1,77 (R$ 0,59 cada) | [MakerHero](https://www.makerhero.com/produto/led-alto-brilho-10mm-vermelho/), índice de busca, 06/12/2026 |
| Resistor 300 Ω | 3 | R$ 0 (kit) · R$ 0,75 o pacote de 10 | [RoboCore](https://www.robocore.net/resistor-potenciometro/resistor-300ohm-pacote-com-10-unidades), página consultada em 06/12/2026 |
| Jumpers macho-fêmea 20 cm | 1 pacote de 40 | R$ 11,90 | [Casa do Resistor](https://www.casadoresistor.com.br/jumper-macho-x-femea-20cm-40-unidades), cotação do `orcamento.md` em 18/10/2026 |
| Mini protoboard 170 pontos (opcional, atrás da rosa) | 1 | ~R$ 9,30 | Magazine Luiza, índice de busca, 06/12/2026. Dispensável: dá para usar a matriz livre da protoboard 830 e levar os jumpers macho-fêmea até a rosa |
| **Subtotal** | | **R$ 30,70** (R$ 32,47 com LEDs de 10 mm) | sem MDF, cabo manga, frete e corte |

Saem da lista da montagem com servo: **fonte 5 V 5 A (R$ 49,90) e adaptador P4 (R$ 3,90)**. O SG90 do kit fica livre.

## Passo a passo

1. **Desligue tudo.** Monte sem USB conectado.
2. **Protoboard:** use o par de trilhos superior. Confira as marcas impressas: a fileira **+** é o P+ e a fileira **−** é o N−. Teste a continuidade dos contatos 1 a 25 com multímetro, porque há protoboards com o trilho interrompido no meio.
3. **Alimentação dos trilhos:** jumper vermelho do pino **5V** da UNO ao **P+1**; jumper cinza do **GND** ao lado do 5V ao **N−2**.
4. **Sensores** (HC-SR04 de 4 pinos, na ordem VCC–TRIG–ECHO–GND):
   - A: VCC→P+3, GND→N−9, TRIG→D2, ECHO→D3;
   - B: VCC→P+10, GND→N−16, TRIG→D4, ECHO→D5;
   - C: VCC→P+17, GND→N−23, TRIG→D6, ECHO→D7.
   Na maquete, use o cabo manga de 4 vias com terminais, como descreve o `orcamento.md`.
5. **Rosa:** fure o MDF ou o acetato na ponta de cada seta (5 mm ou 10 mm, conforme o LED) e encaixe o LED pela frente. Atrás da rosa, na mini protoboard ou na matriz livre da 830, ligue em cada LED um resistor de 300 Ω na **perna longa (anodo)**. Junte as **pernas curtas (catodo)** num barramento de GND.
6. **Comando dos LEDs:** jumpers roxos de **D9→resistor do LED A**, **D10→LED B** e **D11→LED C**. Um jumper cinza do **GND ao lado do D13** vai ao barramento de GND da rosa.
7. **Revisão antes de energizar:** confira se nenhum 5 V encosta no GND (resistência entre P+ e N− bem maior que zero no multímetro) e se cada LED está com a perna longa no lado do resistor.
8. **Gravar:** ligue a UNO no computador pelo USB, abra `A-sem-motor.ino` na Arduino IDE, escolha a placa **Arduino Uno** e a porta, e clique em Carregar.
9. **Teste:** Monitor Serial a 9600 baud, com as três rotas livres e os anteparos a cerca de 14 cm. Espere `PRONTO`. Faça uma passagem só na A (alvo a 8 cm e retirado). **O LED A acende na hora** e a Serial mostra `EVENTO;...;A;1`. Passe por B e depois por C: o LED segue cada passagem. Ao fechar a janela, o relatório `A=1 B=1 C=1` aparece só na Serial. Depois teste alvo parado (não pode contar de novo), empate e perda de eco (LEDs apagados e `NEUTRO: janela incompleta`), como em `docs/testes.md`.

## Tinkercad

[Abrir a montagem A](https://www.tinkercad.com/things/45OkR0UliSD/editel) (cópia do circuito de 18/11; o original não foi alterado). Imagem: `Montagem-Tinkercad.jpg`. O código compilou e rodou no simulador. Uma passagem em cada sensor acendeu o LED da rota certa ao fechar a janela: A → LED da direita (D9), B → LED do meio (D10), C → LED da esquerda (D11). As capturas estão em `Tinkercad-simulacao-rota-A.jpg`, `-B.jpg` e `-C.jpg`. Esse primeiro teste usou a versão anterior do código (janela de 10 s).

**Modo maquete, simulado em 07/12/2026.** O código daquela revisão (`MODO_MAQUETE=true`) foi colado na cópia, compilou e rodou. A Serial mostrou `PRONTO:modo maquete, LED segue cada passagem`. Em seguida, cada passagem acendeu o LED da rota **na hora**, sem esperar a janela: `EVENTO;60385;A;1` → LED da direita (A); `EVENTO;94734;C;1` → LED da esquerda (C); `EVENTO;98882;B;1` → LED do meio (B). O relatório da janela continuou só na Serial (`A=1 B=0 C=0 -> A` e depois `A=0 B=1 C=1 -> NEUTRO: empate sem anterior elegivel`) e não apagou nem trocou o LED aceso. As capturas estão em `Tinkercad-modo-maquete-A.jpg`, `-C.jpg` e `-B.jpg`. Nesse teste, o alvo de cada sensor foi aproximado a cerca de 7 cm e afastado pelo modelo do simulador, em vez de arrastar com o mouse.

Na protoboard do Tinkercad, cada LED tem o catodo na coluna da esquerda e o anodo na da direita, e o resistor de 300 Ω vai do anodo até a coluna onde chega o fio roxo:

| LED | Catodo / anodo | Resistor 300 Ω | Fio de comando | Catodo ao GND |
|---|---|---|---|---|
| C (esquerda) | F44 / F45 | H45–H49 | J49 → D11 | J44 → trilho GND |
| B (meio) | G51 / G52 | I52–I56 | J56 → D10 | J51 → trilho GND |
| A (direita) | G57 / G58 | I58–I62 | J62 → D9 | J57 → trilho GND |

## Limites

O sketch foi compilado e simulado no Tinkercad, com alvos ideais. Ainda não foi gravado numa placa real nem testado na bancada. LEDs apagados não garantem ausência de pessoas: o neutro também cobre janela incompleta.

</details>
