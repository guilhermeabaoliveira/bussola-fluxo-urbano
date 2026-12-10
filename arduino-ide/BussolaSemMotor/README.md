# Bússola sem motor — variantes A e B

**AV2:** a montagem atual usa três HC-SR04 e servo, com o Monitor Serial em 9600 baud. Consulte o [guia e o código do AV2](A-sem-motor/GUIA.md). O registro com LEDs abaixo corresponde à montagem alternativa.

**A · sem motor:** três HC-SR04 e três LEDs; USB do computador para alimentação e diagnóstico Serial. **B · sem motor e sem computador:** a mesma fiação, com power bank no USB e sinalização de partida e falha. Em ambas, quem executa a decisão é o Arduino; a variante B não usa IA, câmera nem nuvem.

**Programa e dados:** o sketch fica gravado na memória flash. As contagens e o estado da rota ficam na RAM e são reiniciados quando a placa desliga ou reinicia. O código atual não salva histórico em EEPROM ou cartão. O computador é necessário para gravar o programa e é opcional para acompanhar o Monitor Serial.

**Montagens ampliáveis:** [desenho vetorial da A](A-sem-motor/Vista-de-montagem.svg) · [desenho vetorial da B](B-sem-motor-sem-computador/Vista-de-montagem.svg). Os SVGs mantêm nitidez no zoom e são esquemas de ligação; não são fotografias ou exportações do Tinkercad. As capturas originais continuam disponíveis nas páginas de cada montagem.

Revisão de 06/12/2026. Duas montagens **adicionais** da maquete de três sensores. A montagem com servo (`../BussolaFluxoUrbano/`), o teste de um sensor (`../TesteHCSR04/`) e os Tinkercads salvos continuam como estavam.

| Pasta | O que é | Indicação | Alimentação |
|---|---|---|---|
| [A-sem-motor/](A-sem-motor/GUIA.md) | Servo trocado por 3 LEDs, um por rota | LED da rota vencedora aceso | USB do computador (gravar e ler a Serial) |
| [B-sem-motor-sem-computador/](B-sem-motor-sem-computador/GUIA.md) | Mesma montagem, programa autônomo para o evento | Igual à A, mais avisos de partida, espera e falha | Power bank no USB; reserva com 6 pilhas AA no P4 |

O sketch usa TRIG D2/D4/D6 e ECHO D3/D5/D7, com o mesmo intervalo de 60,3 ms por sensor da versão com servo. Uma rota ativa acende o LED dela. Se houver duas ou três rotas ativas, os LEDs apagam para indicar o neutro.

## 1. Qual era o motor caro?

A documentação do repositório especifica **um único motor, o microservo SG90** (sinal no D9). Ele aparece em `GUIA.md`, `docs/montagem.md`, no PDF de 18/11, no `atlas-3d/catalog.json` e no `orcamento.md`, sempre como item **do kit**, com custo adicional de R$ 0,00. Procurei nos `.md`, `.csv`, `.json` e no PDF por NEMA, motor de passo, MG996, servo industrial e preços entre R$ 200 e R$ 600. **Nenhum documento do projeto cita um motor de R$ 300 a 500.**

- **Preço real do SG90 hoje:** cerca de R$ 12,90 na RoboCore e R$ 17,71 (Pix) no modelo genérico da Usinainfo. A versão Tower Pro original fica entre R$ 26,92 e R$ 36,52. Valores tirados do índice de busca em 06/12/2026; não conferi o carrinho.
- **De onde vem a faixa de R$ 300 a 500:** não consegui identificar. O mais provável é que uma busca genérica por "servo motor" ou "servomotor" tenha mostrado servos industriais ou de alto torque, que são outra classe de produto. Se você lembrar onde viu esse valor (link, loja, slide), me mande e eu confiro.
- **O que de fato encarecia a montagem com motor:** a **fonte regulada de 5 V / 5 A (R$ 49,90) mais o adaptador P4 (R$ 3,90) = R$ 53,80**, listados no `orcamento.md` só para alimentar o servo separado da UNO. Sem motor, esses dois itens saem da lista.
- **O motor é necessário?** Não. O ponteiro foi uma escolha de design para mostrar a rota escolhida. Três LEDs mostram a mesma decisão com a mesma lógica, sem peça móvel, sem fonte extra e sem ruído elétrico de motor. Não houve erro na especificação: o SG90 é barato e veio no kit. O preço de R$ 300 a 500 não vem dos documentos.

## 2. Precisa de computador ligado o tempo todo?

**Não.** O computador só é necessário para **gravar** o programa uma vez (e, se você quiser, para ler o Monitor Serial).

- O programa compilado fica na **memória flash**, que não é volátil. Ao ligar a placa, ela executa o sketch sozinha. Sem energia, só a RAM é apagada, ou seja, as contagens daquele momento. Fonte oficial: [Arduino Memory Guide](https://docs.arduino.cc/learn/programming/memory-guide/).
- A UNO R3 funciona com **5 V no USB**, vindos de um carregador ou power bank, ou com fonte externa no **conector P4 / VIN, na faixa recomendada de 7 a 12 V**. Fontes oficiais: [Powering Alternatives for Arduino Boards](https://docs.arduino.cc/learn/electronics/power-pins/) e [datasheet A000066 da UNO R3](https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf).
- Ressalva honesta: nesta sessão, o leitor automático não conseguiu extrair o texto dessas páginas da Arduino (vieram vazias ou como PDF binário). Os trechos citados vieram do índice de busca das próprias páginas oficiais, consultado em 06/12/2026.
- **O motor dependia de computador?** O ATmega328P da UNO guarda o sketch compilado na memória flash. Carregue uma vez pela Arduino IDE. Depois, a placa executa o programa sempre que recebe energia. Na MostraTec, um único power bank de 5 V alimenta as duas ramificações. Conecte a UNO pelo cabo USB em uma porta. Na outra, use um adaptador USB de alimentação para levar +5 V ao fio vermelho do SG90 e o negativo ao GND comum. O fio de sinal liga-se ao D9. A UNO fornece 5 V aos três sensores. Os dois positivos ficam em ramificações separadas.

## 3. LEDs simples ou anel WS2812? Escolha: 3 LEDs

| Critério | 3 LEDs (um por rota) | Anel WS2812 de 12 LEDs |
|---|---|---|
| Custo adicional | **R$ 0** com os LEDs de 5 mm e os resistores de 300 Ω do kit; R$ 1,77 se trocar por 3 LEDs de 10 mm de alto brilho (MakerHero, R$ 0,59 cada) | R$ 9,90 (MakerHero), R$ 9,99 (Casa da Robótica), R$ 12,90 (Eletrogate); R$ 49,90 na versão Gravity da RoboCore |
| Peças extras | 3 resistores, já no kit | Anel, conexão soldada ou com garras, e normalmente um resistor no dado e um capacitor na alimentação |
| Software | `digitalWrite`, sem biblioteca | Biblioteca Adafruit NeoPixel |
| Legibilidade | Cada LED fica **na ponta da seta da rota**, na maquete. O LED aceso aponta o caminho de 60 cm, sem precisar de legenda | O anel tem 50 mm. O setor aceso aponta a rota só se o anel ficar no centro da rosa e as rotas coincidirem com setores de 120° |
| Risco no evento | Mínimo: três saídas digitais de cerca de 10 mA | Corrente maior com o anel muito aceso, e sensível a mau contato no fio de dado |

**Decisão: 3 LEDs.** É a opção mais barata (zero com o kit), a mais simples de montar e testar, e a mais legível para o público, porque a luz fica onde a rota está. O anel faz sentido se o grupo quiser animação ou cores, mas acrescenta custo, uma biblioteca e pontos de falha sem melhorar a resposta à pergunta "para onde ir?".

Fontes dos preços (índice de busca, 06/12/2026): [anel MakerHero](https://www.makerhero.com/produto/anel-de-led-rgb-x12-ws2812-5050-enderecavel/), [anel Casa da Robótica](https://www.casadarobotica.com/ver-mais/modulo-anel-de-led-rgb-5050-ws2812-enderecavel-12-bits), [anel Eletrogate](https://www.eletrogate.com/modulo-12-leds-rgb-ws2812-anel-50mm), [LED 10 mm MakerHero](https://www.makerhero.com/produto/led-alto-brilho-10mm-vermelho/). As páginas da MakerHero recusaram o leitor automático (HTTP 403), então esses valores não foram conferidos na página.

## 4. Custo de cada versão

Valores adicionais ao que o kit já tem (UNO, protoboard 830, 1 HC-SR04, jumpers, LEDs e resistores de 300 Ω). Detalhes e fontes em cada `lista-de-materiais.csv`.

| | Montagem com servo (`orcamento.md`) | **A · sem motor** | **B · sem motor e sem computador** |
|---|---:|---:|---:|
| 2 HC-SR04 extras | R$ 18,80 | R$ 18,80 | R$ 18,80 |
| Jumpers macho-fêmea (40) | R$ 11,90 | R$ 11,90 | R$ 11,90 |
| Fonte 5 V 5 A + adaptador P4 (para o servo) | R$ 53,80 | — | — |
| Indicação | SG90 do kit | LEDs do kit: R$ 0 (ou R$ 1,77 com LEDs de 10 mm) | igual à A |
| Alimentação no evento | — | computador | power bank do grupo: R$ 0. Se for preciso comprar, cerca de R$ 65 num genérico de 10 000 mAh (Magalu) |
| **Subtotal eletrônico** | **R$ 84,50** | **R$ 30,70 a R$ 32,47** | **R$ 30,70 a R$ 32,47 com power bank próprio**; cerca de R$ 96 comprando o power bank |
| Reserva opcional da B | | | 6 pilhas AA no suporte da RoboCore (R$ 12,90) + chave gangorra (cerca de R$ 3 por unidade em kits) + plug P4 macho (preço não confirmado) + pilhas |

MDF, cabo manga, fita, frete e corte continuam como no `orcamento.md` e não estão somados aqui.

## 5. Consumo e autonomia (estimativa, não medida)

| Carga | Corrente | Fonte |
|---|---:|---|
| UNO R3 com sketch rodando | ~50 mA | Nick Gammon, [Power saving techniques](http://www.gammon.com.au/power): medição de cerca de 50 mA pelo jack e 49 mA pelo pino 5V |
| 3 × HC-SR04 | 15 mA cada medindo, menos de 2 mA parado. Pior caso: 45 mA | Manual HC-SR04 da Cytron ([PDF](https://embedded.fel.cvut.cz/sites/default/files/kurzy/lpe/ultrasonic_hc-sr04/HCSR04_DS_Cytron.pdf)); só um sensor dispara por vez, então o consumo típico fica perto de 19 mA |
| LEDs com 300 Ω | ~10 mA cada no vermelho ou amarelo, ~6 mA no verde ou azul. Um aceso por vez; três só durante a espera inicial | cálculo (5 V − Vf) / 300 Ω |
| LED "L" (D13) | ~2 mA | estimativa |
| **Total** | **típico ~80 mA · pior caso ~130 mA** | |

Um power bank de **10 000 mAh** (células de 3,7 V, cerca de 37 Wh) entrega na prática uns 5 900 mAh em 5 V, supondo 80% de eficiência. Isso dá **~45 h no pior caso e ~70 h no típico**. Uma tarde de 6 h gasta menos de 15% da carga. Mesmo um power bank de 5 000 mAh passa de 20 h. A dúvida não é a carga, e sim o **desligamento automático**: muitos power banks cortam a saída quando o consumo fica abaixo de 30 a 100 mA, que é justamente a faixa desta montagem ([fórum Arduino](https://forum.arduino.cc/t/powerbank-that-does-not-stop/648867), [0110.be](https://0110.be/posts/Powering_low_current_electronics_projects_with_power_banks)). Por isso, a variante B pede um **teste de 30 minutos com o próprio power bank** e traz alternativas.

Bateria de 9 V no P4: **não recomendada para a tarde inteira**. Uma bateria alcalina de 9 V tem algumas centenas de mAh, e o regulador linear da UNO puxa os mesmos ~80 a 130 mA, o que dá poucas horas. É uma estimativa sem datasheet conferido nesta sessão. Seis pilhas AA em série (9 V) têm várias vezes essa capacidade.

## 6. Tinkercad

Em 10/12/2026, as montagens A e B receberam os sketches de 60,3 ms por sensor. Ambas rodaram e exibiram `P=0 D=N` no Monitor Serial com as rotas livres. O código continuou salvo após reabrir. As capturas e os eventos da tabela abaixo registram os ensaios iniciais de dezembro.

Os dois circuitos foram montados no Tinkercad a partir de **cópias** do circuito de 3 sensores de 18/11. O original `b0Wd2hCfCxH` não foi alterado.

| Versão | Link (privado, na conta do grupo) | O que mudou em relação ao original | Simulação |
|---|---|---|---|
| A | [tinkercad.com/things/45OkR0UliSD](https://www.tinkercad.com/things/45OkR0UliSD/editel) | Servo e fonte do servo removidos. 3 LEDs com 300 Ω na protoboard (colunas 44–62, metade de baixo), catodos no trilho GND, fios roxos de D11/D10/D9 | Compilou e rodou. Uma passagem em cada sensor acendeu o LED certo: `EVENTO;…;A;1` → `A=1 B=0 C=0 -> A` (LED da direita, D9); B → LED do meio (D10); C → LED da esquerda (D11). Capturas em `A-sem-motor/Tinkercad-simulacao-rota-*.jpg` |
| B | [tinkercad.com/things/hmuALp1Ltpg](https://www.tinkercad.com/things/hmuALp1Ltpg/editel) | Igual à A, mais bateria de 9 V → chave deslizante → Vin e negativo → GND, com o código B | Compilou e rodou: mensagem "Bussola autonoma…", `PRONTO` e passagem na rota A → `A=1 B=0 C=0 -> A` com o LED A aceso. Captura em `B-sem-motor-sem-computador/Tinkercad-simulacao-rota-A.jpg` |

Imagens das montagens: `A-sem-motor/Montagem-Tinkercad.jpg` e `B-sem-motor-sem-computador/Montagem-Tinkercad.jpg`.

Limites do Tinkercad:
- O Tinkercad não tem power bank. A bateria de 9 V representa a reserva de 6 pilhas AA (também 9 V no Vin).
- O simulador mantém a placa ligada mesmo sem fonte, então a simulação **não prova** autonomia nem consumo.
- Na UNO real, os pinos ficam na ordem 11, 10, 9 da esquerda para a direita. Por isso, na protoboard, o LED C fica à esquerda e o LED A à direita: assim os fios não se cruzam. Na rosa, cada LED vai na seta da sua rota.
- Para abrir espaço para a bateria na versão B, desci os dois fios originais de 5 V e GND da UNO até a protoboard. Eles já se cruzavam uma vez no circuito de 18/11, e esse cruzamento continua. Os fios novos (LEDs, bateria e chave) não cruzam nenhum outro.

## 7. Validação feita e pendente

- **Feito:** compilação e simulação no Tinkercad das duas versões, descritas acima. A compilação do Tinkercad usa o compilador AVR. O `arduino-cli` **não está instalado** nesta máquina.
- **Feito:** `python verificar_estatico.py`, um teste **estático**, com o resultado em `verificacao-estatica.txt`. Lógica de contagem e constantes idênticas ao original byte a byte, sem resto de Servo, delimitadores balanceados, protótipos definidos e pinos sem conflito.
- **Feito:** diagramas gerados por `gerar_diagramas.py`, com a UNO na orientação real e verificação automática de que nenhum fio cruza outro e todos os percursos são ortogonais (0 cruzamentos nas duas variantes). Renderizados em PNG e conferidos visualmente.
- **Pendente na bancada física:** compilar e gravar na IDE; conferir o brilho e a visibilidade dos LEDs com a luz do evento; repetir os testes de `docs/testes.md` (uma passagem por rota, alvo parado, empate, perda de eco); medir a corrente real com multímetro; testar o power bank escolhido por pelo menos 30 minutos com a montagem completa; verificar que nenhum fio solta com o transporte. Nada disso foi feito nesta revisão.
