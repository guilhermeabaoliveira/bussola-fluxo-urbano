# Bússola de Fluxo Urbano

**Projetos I · Grupo 12 · CESAR School · 2026.2**

[**Google Sites do Grupo 12 — portfólio e registros do projeto**](https://sites.google.com/cesar.school/projetos-1-grupo-12/)

## Equipe

| Integrante | GitHub | E-mail institucional |
|---|---|---|
| Guilherme Alcântara Batista Alencar de Oliveira | [@guilhermeabaoliveira](https://github.com/guilhermeabaoliveira) | [gabao@cesar.school](mailto:gabao@cesar.school) |
| Pedro Henrique de Freitas Veloso | [@pedro-de-freitas](https://github.com/pedro-de-freitas) | [phfv2@cesar.school](mailto:phfv2@cesar.school) |
| Maria Alice Rocha de Alcantara | [@mara768](https://github.com/mara768) | [mara@cesar.school](mailto:mara@cesar.school) |
| Enzo Leal Cavalcanti | [@enzolealcav](https://github.com/enzolealcav) | [elc@cesar.school](mailto:elc@cesar.school) |
| Samuel Bernardi Sá | [@Samuel-Bernardi-Sa](https://github.com/Samuel-Bernardi-Sa) | [sbs@cesar.school](mailto:sbs@cesar.school) |
| Mateus Dias Dino | [@mateusdiasdino-lgtm](https://github.com/mateusdiasdino-lgtm) | [mdd@cesar.school](mailto:mdd@cesar.school) |
| João Guilherme Sousa Gomes | [@Joao-Guilherme-Sousa-Gomes](https://github.com/Joao-Guilherme-Sousa-Gomes) | [jgsg@cesar.school](mailto:jgsg@cesar.school) |
| João Victor Teixeira de Albuquerque Maranhão | [@jvtam-tech](https://github.com/jvtam-tech) | [jvtam@cesar.school](mailto:jvtam@cesar.school) |

A Bússola de Fluxo Urbano transforma a leitura de movimento nas vias em uma indicação física. Na maquete de 60 × 40 cm, o modo de demonstração aponta para a rota da passagem confirmada mais recente. O código também oferece um modo alternativo que compara contagens por janela de tempo.

**Firmware em C++ para Arduino UNO** · [Teste com 1 sensor (.ino)](arduino-ide/TesteHCSR04/TesteHCSR04.ino) · [Integração com 3 sensores e servo (.ino)](arduino-ide/BussolaFluxoUrbano/BussolaFluxoUrbano.ino) · [Sem motor, com LEDs (.ino)](arduino-ide/BussolaSemMotor/A-sem-motor/A-sem-motor.ino) · [Sem motor e sem computador (.ino)](arduino-ide/BussolaSemMotor/B-sem-motor-sem-computador/B-sem-motor-sem-computador.ino)

[Explorar a maquete 3D](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/atlas-3d/) · [Blueprint interativa](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/blueprint/) · [Explainer](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/explainer/) · [Apresentação SR2](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/pitch/) · [Manual](docs/manual.md) · [Montagens e códigos Arduino ↓](#montagem-arduino)

![Maquete da Bússola de Fluxo Urbano](assets/maquete-3d.png)

## O que está disponível

| Material | O que apresenta |
|---|---|
| Maquete 3D | Rotação, zoom, camadas, transparência, peças isoladas e ligações identificadas |
| [Colagens personalizadas](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/colagens-personalizadas/?v=fachadas-ilustradas) | Vista 3D opcional do acabamento em vinil inspirado no Recife Antigo, com a montagem original para comparação |
| Blueprint | Caminho das leituras até a decisão do ponteiro, com exemplos interativos |
| Explainer | Documento estruturado sobre propósito, componentes, funcionamento e limitações |
| Arduino: um sensor | Diagnóstico de distância com HC-SR04, TRIG D2 e ECHO D3 |
| Arduino: três sensores | Integração A D2/D3, B D4/D5, C D6/D7, servo D9 |
| Arduino: três sensores sem motor | Mesmos sensores; três LEDs em D9/D10/D11 no lugar do servo |
| Arduino: sem motor e sem computador | Mesma montagem, rodando sozinha com power bank ou pilhas |

## Abrir no computador

Baixe e extraia a pasta completa. Para explorar o modelo sem instalar dependências, abra `atlas-3d/atlas-autonomo.html` no navegador com WebGL habilitado. Para abrir o portal com todos os materiais, execute na raiz:

```sh
python -m http.server 8767 --bind 127.0.0.1
```

Abra `http://127.0.0.1:8767/`. O servidor fica restrito ao próprio computador. O [manual](docs/manual.md) explica navegação e apresentação no Acer Nitro.

## Montagem Arduino

| Componente | Pinos na UNO | Identificação no sketch |
|---|---|---|
| HC-SR04 · rota A | TRIG D2 / ECHO D3 | `TRIG[0]` / `ECHO[0]` |
| HC-SR04 · rota B | TRIG D4 / ECHO D5 | `TRIG[1]` / `ECHO[1]` |
| HC-SR04 · rota C | TRIG D6 / ECHO D7 | `TRIG[2]` / `ECHO[2]` |
| Servo do ponteiro | Sinal D9 | `SERVO_PIN` |

Os três HC-SR04 usam 5 V e GND da UNO. O servo usa fonte regulada externa de 5 V, com GND comum e positivos separados. O [mapa de montagem](docs/montagem.md) identifica cada fio e seu contato na protoboard.

| Prática | Montagem e material de estudo | Simulação |
|---|---|---|
| Uma unidade | [Código, PDF e montagem](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/arduino-ide/TesteHCSR04/) | [Abrir Tinkercad](https://www.tinkercad.com/things/9I4VWpiVhHj/editel) |
| Três unidades e servo | [Código, PDF e montagem](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/arduino-ide/BussolaFluxoUrbano/) | [Abrir Tinkercad](https://www.tinkercad.com/things/2YuvWpiERtR/editel) |
| Três unidades e LEDs, sem motor | [Código, PDF e montagem](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/arduino-ide/BussolaSemMotor/A-sem-motor/) | [Abrir Tinkercad](https://www.tinkercad.com/things/45OkR0UliSD/editel) |
| Alternativa com LEDs e power bank | [Código, PDF e montagem](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/arduino-ide/BussolaSemMotor/B-sem-motor-sem-computador/) | [Abrir Tinkercad](https://www.tinkercad.com/things/hmuALp1Ltpg/editel) |

Os projetos Tinkercad permanecem privados na conta da equipe e podem solicitar login. As imagens das montagens, os sketches e os PDFs estão disponíveis no portfólio público.

### Um sensor · teste de distância

O HC-SR04 A mede distância. Confira TRIG no D2, ECHO no D3 e abra o Monitor Serial em 9600 baud.

[![Montagem original do Tinkercad em alta resolução: um HC-SR04, UNO e distribuição de energia](arduino-ide/TesteHCSR04/Montagem-Tinkercad-HD.png)](arduino-ide/TesteHCSR04/Montagem-Tinkercad-HD.svg)

*Montagem do editor Tinkercad em 3200 px de largura. Clique para abrir o original vetorial ampliável e conferir os detalhes dos componentes e fios.*

[Captura original do Tinkercad](arduino-ide/TesteHCSR04/Montagem-exportada-Tinkercad.png) · [Diagrama de ligações](arduino-ide/TesteHCSR04/Vista-de-montagem.svg)

[Mapa das 6 ligações](arduino-ide/TesteHCSR04/Mapa-de-ligacoes.svg) · [Esquema ampliável](arduino-ide/TesteHCSR04/Montagem-Tinkercad-HD.svg) · [Abrir sketch .ino](arduino-ide/TesteHCSR04/TesteHCSR04.ino) · [Abrir Tinkercad](https://www.tinkercad.com/things/9I4VWpiVhHj/editel)

<details>
<summary>Código completo de TesteHCSR04.ino</summary>

<!-- sketch:TesteHCSR04 -->
```cpp
int trig = 2;
int echo = 3;
unsigned long duracao;
float distancia;

void setup() {
  pinMode(trig, OUTPUT);
  pinMode(echo, INPUT);
  digitalWrite(trig, LOW);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(trig, LOW);
  delayMicroseconds(2);
  digitalWrite(trig, HIGH);
  delayMicroseconds(10);
  digitalWrite(trig, LOW);

  duracao = pulseIn(echo, HIGH, 25000UL);

  if (duracao == 0) {
    Serial.println("Sem eco");
  } else {
    // O som percorre a ida e a volta. Divida o percurso por dois.
    distancia = duracao * 0.0343 / 2.0;
    Serial.print("Distancia: ");
    Serial.print(distancia, 1);
    Serial.println(" cm");
  }

  delay(250);
}
```
<!-- /sketch -->

</details>

### Três sensores e servo · SR2 e MostraTec

A usa D2/D3, B usa D4/D5 e C usa D6/D7. O SG90 move o ponteiro com o sinal no D9 e uma fonte de 5 V com GND comum. Na MostraTec a UNO roda o mesmo sketch gravado em sua memória flash, com alimentação USB pelo power bank. Passagens simultâneas mantêm a última indicação.

[Ligação do servo e do power bank](arduino-ide/BussolaFluxoUrbano/MostraTec-servo-D9.svg) · [Como gravar e ensaiar](arduino-ide/BussolaFluxoUrbano/GUIA.md)

Cada HC-SR04 dispara no mesmo ritmo, aproximadamente a cada 66 ms, com 22 ms entre rotas. O programa lê o ECHO sem bloquear e usa 47 ms para reunir os estados. Uma rota presente comanda A (40°), B (90°) ou C (140°). Duas ou três presenças comandam 15°, posição neutra. Sem presença, conserva-se o último comando.


[![Montagem original do Tinkercad em alta resolução: três HC-SR04, UNO, servo e alimentação separada](arduino-ide/BussolaFluxoUrbano/Montagem-Tinkercad-HD.png)](arduino-ide/BussolaFluxoUrbano/Montagem-Tinkercad-HD.svg)

*Montagem do editor Tinkercad em 3200 px de largura. Clique para abrir o original vetorial ampliável e conferir os detalhes dos componentes e fios.*

[Captura original do Tinkercad](arduino-ide/BussolaFluxoUrbano/Montagem-exportada-Tinkercad.png) · [Diagrama de ligações](arduino-ide/BussolaFluxoUrbano/Vista-de-montagem.svg)

[Mapa das 18 ligações](arduino-ide/BussolaFluxoUrbano/Mapa-de-ligacoes.svg) · [Esquema ampliável](arduino-ide/BussolaFluxoUrbano/Montagem-Tinkercad-HD.svg) · [Abrir sketch .ino](arduino-ide/BussolaFluxoUrbano/BussolaFluxoUrbano.ino) · [Abrir Tinkercad](https://www.tinkercad.com/things/2YuvWpiERtR/editel)

<details>
<summary>Código completo de BussolaFluxoUrbano.ino</summary>

<!-- sketch:BussolaFluxoUrbano -->
```cpp
// Grupo 12 — três HC-SR04 com o mesmo perfil de bancada, em tempo real.
// D2/D3 = A, D4/D5 = B, D6/D7 = C. Serial: 115200 baud.
#define SAIDA_SERVO 1
#if SAIDA_SERVO
#include <Servo.h>
#endif

const byte TRIG[] = {2, 4, 6};
const byte ECHO[] = {3, 5, 7};
const byte NUM_ROTAS = 3;
const unsigned long SLOT_US = 22000UL;      // Cada módulo dispara a cada 66 ms.
const unsigned long ECO_LIMITE_US = 3000UL; // Alcance útil de bancada de cerca de 48 cm.
const unsigned long GRUPO_US = 47000UL;     // Confere as outras duas rotas antes de decidir.
const unsigned int ECO_MIN_US = 116;        // Cerca de 2 cm.
const unsigned int ENTRADA_US = 580;        // 10 cm.
const unsigned int SAIDA_US = 696;          // 12 cm.
const byte AMOSTRAS_LIVRES = 2;

#if SAIDA_SERVO
const byte PINO_SERVO = 9;
const byte ANGULOS[] = {40, 90, 140};
const byte POSICAO_NEUTRA = 15; // Posição distinta de B (90°).
Servo ponteiro;
#else
const byte LEDS[] = {9, 10, 11};
#endif

byte rota = 0;
byte faseEco = 0; // 0: aguardando disparo, 1: aguardando subida, 2: aguardando descida.
byte presentes = 0;
byte livres[NUM_ROTAS] = {};
unsigned int ultimoEco[NUM_ROTAS] = {};
unsigned int passagens[NUM_ROTAS] = {};
unsigned long disparoUs = 0;
unsigned long subidaUs = 0;
unsigned long mudouUs = 0;
unsigned long ultimaSerialMs = 0;
bool aguardandoGrupo = false;
int indicado = -1;

void mostrarRota(int rotaEscolhida) {
  indicado = rotaEscolhida;
#if SAIDA_SERVO
  ponteiro.write(rotaEscolhida < 0 ? POSICAO_NEUTRA : ANGULOS[rotaEscolhida]);
#else
  for (byte i = 0; i < NUM_ROTAS; ++i) {
    digitalWrite(LEDS[i], rotaEscolhida == i ? HIGH : LOW);
  }
#endif
}

void registrarEco(unsigned int duracao, unsigned long agora) {
  ultimoEco[rota] = duracao;
  const byte bitRota = 1 << rota;
  const bool estavaOcupada = (presentes & bitRota) != 0;
  if (duracao >= ECO_MIN_US && duracao <= ENTRADA_US) {
    livres[rota] = 0;
    presentes |= bitRota;
    if (!estavaOcupada && passagens[rota] < 65535U) ++passagens[rota];
  } else if (duracao == 0 || duracao >= SAIDA_US) {
    if (livres[rota] < AMOSTRAS_LIVRES) ++livres[rota];
    if (livres[rota] == AMOSTRAS_LIVRES) presentes &= ~bitRota;
  } else {
    livres[rota] = 0; // Histerese ou eco curto demais: mantém a presença anterior.
  }
  if (estavaOcupada != ((presentes & bitRota) != 0) && !aguardandoGrupo) {
    mudouUs = agora;
    aguardandoGrupo = true;
  }
  faseEco = 0;
  rota = (rota + 1) % NUM_ROTAS;
}

void lerSensores(unsigned long agora) {
  if (faseEco == 0) {
    if (agora - disparoUs < SLOT_US) return;
    // Uma linha ECHO já em nível alto não é uma subida válida deste disparo.
    const bool livreParaDisparar = digitalRead(ECHO[rota]) == LOW;
    disparoUs = micros();
    if (!livreParaDisparar) {
      registrarEco(0, disparoUs);
      return;
    }
    digitalWrite(TRIG[rota], HIGH);
    delayMicroseconds(10);
    digitalWrite(TRIG[rota], LOW);
    faseEco = 1;
    return;
  }

  if (agora - disparoUs >= ECO_LIMITE_US) {
    registrarEco(0, agora);
    return;
  }
  const bool alto = digitalRead(ECHO[rota]) == HIGH;
  if (faseEco == 1 && alto) {
    subidaUs = agora;
    faseEco = 2;
  } else if (faseEco == 2 && !alto) {
    registrarEco((unsigned int)(agora - subidaUs), agora);
  }
}

void decidir(unsigned long agora) {
  if (!aguardandoGrupo || agora - mudouUs < GRUPO_US) return;
  aguardandoGrupo = false;
  if (presentes == 0) return; // Ao terminar a passagem, conserva o último comando.
  int destino = -1;
  if ((presentes & (presentes - 1)) == 0) {
    for (byte i = 0; i < NUM_ROTAS; ++i) {
      if (presentes == (1 << i)) destino = i;
    }
  }
  if (destino != indicado) mostrarRota(destino);
}

void diagnostico() {
  const unsigned long agora = millis();
  if (agora - ultimaSerialMs < 250UL) return;
  // Só transmite se a linha inteira couber no buffer. Não espera a Serial.
  char linha[56];
  const int n = snprintf(linha, sizeof linha, "eco_us=%u,%u,%u total=%u,%u,%u P=%u D=%c\n",
                         ultimoEco[0], ultimoEco[1], ultimoEco[2],
                         passagens[0], passagens[1], passagens[2],
                         (unsigned int)presentes, indicado < 0 ? 'N' : 'A' + indicado);
  if (n > 0 && n < (int)sizeof linha && Serial.availableForWrite() >= n) {
    Serial.write((const uint8_t *)linha, n);
    ultimaSerialMs = agora;
  }
}

void setup() {
  Serial.begin(115200);
  for (byte i = 0; i < NUM_ROTAS; ++i) {
    pinMode(TRIG[i], OUTPUT);
    digitalWrite(TRIG[i], LOW);
    pinMode(ECHO[i], INPUT);
#if !SAIDA_SERVO
    pinMode(LEDS[i], OUTPUT);
#endif
  }
#if SAIDA_SERVO
  ponteiro.attach(PINO_SERVO);
#endif
  mostrarRota(-1);
  disparoUs = micros() - SLOT_US;
}

void loop() {
  lerSensores(micros());
  // Fora do pulso de eco, a conversão para texto não prejudica a medição.
  if (faseEco == 0) {
    decidir(micros());
    diagnostico();
  }
}
```
<!-- /sketch -->

</details>

### Três sensores sem motor · LEDs no lugar do servo

Mesmos sensores em D2/D3, D4/D5 e D6/D7. O servo vira três LEDs com resistor de 300 Ω: A no D9, B no D10 e C no D11. Sem fonte separada.

[![Montagem original do Tinkercad em alta resolução: três HC-SR04 e LEDs A/B/C sem motor](arduino-ide/BussolaSemMotor/A-sem-motor/Montagem-Tinkercad-HD.png)](arduino-ide/BussolaSemMotor/A-sem-motor/Montagem-Tinkercad-HD.svg)

*Montagem do editor Tinkercad em 3200 px de largura. Clique para abrir o original vetorial ampliável e conferir os detalhes dos componentes e fios.*

[Captura original do Tinkercad](arduino-ide/BussolaSemMotor/A-sem-motor/Montagem-exportada-Tinkercad.png) · [Diagrama de ligações](arduino-ide/BussolaSemMotor/A-sem-motor/Vista-de-montagem.svg)

[Mapa das 22 ligações](arduino-ide/BussolaSemMotor/A-sem-motor/Mapa-de-ligacoes.svg) · [Esquema ampliável](arduino-ide/BussolaSemMotor/A-sem-motor/Montagem-Tinkercad-HD.svg) · [Abrir sketch .ino](arduino-ide/BussolaSemMotor/A-sem-motor/A-sem-motor.ino) · [Guia](arduino-ide/BussolaSemMotor/A-sem-motor/GUIA.md) · [Abrir Tinkercad](https://www.tinkercad.com/things/45OkR0UliSD/editel)

<details>
<summary>Código completo de A-sem-motor.ino</summary>

<!-- sketch:A-sem-motor -->
```cpp
// Grupo 12 — três HC-SR04 com o mesmo perfil de bancada, em tempo real.
// D2/D3 = A, D4/D5 = B, D6/D7 = C. Serial: 115200 baud.
#define SAIDA_SERVO 0
#if SAIDA_SERVO
#include <Servo.h>
#endif

const byte TRIG[] = {2, 4, 6};
const byte ECHO[] = {3, 5, 7};
const byte NUM_ROTAS = 3;
const unsigned long SLOT_US = 22000UL;      // Cada módulo dispara a cada 66 ms.
const unsigned long ECO_LIMITE_US = 3000UL; // Alcance útil de bancada de cerca de 48 cm.
const unsigned long GRUPO_US = 47000UL;     // Confere as outras duas rotas antes de decidir.
const unsigned int ECO_MIN_US = 116;        // Cerca de 2 cm.
const unsigned int ENTRADA_US = 580;        // 10 cm.
const unsigned int SAIDA_US = 696;          // 12 cm.
const byte AMOSTRAS_LIVRES = 2;

#if SAIDA_SERVO
const byte PINO_SERVO = 9;
const byte ANGULOS[] = {40, 90, 140};
const byte POSICAO_NEUTRA = 15; // Posição distinta de B (90°).
Servo ponteiro;
#else
const byte LEDS[] = {9, 10, 11};
#endif

byte rota = 0;
byte faseEco = 0; // 0: aguardando disparo, 1: aguardando subida, 2: aguardando descida.
byte presentes = 0;
byte livres[NUM_ROTAS] = {};
unsigned int ultimoEco[NUM_ROTAS] = {};
unsigned int passagens[NUM_ROTAS] = {};
unsigned long disparoUs = 0;
unsigned long subidaUs = 0;
unsigned long mudouUs = 0;
unsigned long ultimaSerialMs = 0;
bool aguardandoGrupo = false;
int indicado = -1;

void mostrarRota(int rotaEscolhida) {
  indicado = rotaEscolhida;
#if SAIDA_SERVO
  ponteiro.write(rotaEscolhida < 0 ? POSICAO_NEUTRA : ANGULOS[rotaEscolhida]);
#else
  for (byte i = 0; i < NUM_ROTAS; ++i) {
    digitalWrite(LEDS[i], rotaEscolhida == i ? HIGH : LOW);
  }
#endif
}

void registrarEco(unsigned int duracao, unsigned long agora) {
  ultimoEco[rota] = duracao;
  const byte bitRota = 1 << rota;
  const bool estavaOcupada = (presentes & bitRota) != 0;
  if (duracao >= ECO_MIN_US && duracao <= ENTRADA_US) {
    livres[rota] = 0;
    presentes |= bitRota;
    if (!estavaOcupada && passagens[rota] < 65535U) ++passagens[rota];
  } else if (duracao == 0 || duracao >= SAIDA_US) {
    if (livres[rota] < AMOSTRAS_LIVRES) ++livres[rota];
    if (livres[rota] == AMOSTRAS_LIVRES) presentes &= ~bitRota;
  } else {
    livres[rota] = 0; // Histerese ou eco curto demais: mantém a presença anterior.
  }
  if (estavaOcupada != ((presentes & bitRota) != 0) && !aguardandoGrupo) {
    mudouUs = agora;
    aguardandoGrupo = true;
  }
  faseEco = 0;
  rota = (rota + 1) % NUM_ROTAS;
}

void lerSensores(unsigned long agora) {
  if (faseEco == 0) {
    if (agora - disparoUs < SLOT_US) return;
    // Uma linha ECHO já em nível alto não é uma subida válida deste disparo.
    const bool livreParaDisparar = digitalRead(ECHO[rota]) == LOW;
    disparoUs = micros();
    if (!livreParaDisparar) {
      registrarEco(0, disparoUs);
      return;
    }
    digitalWrite(TRIG[rota], HIGH);
    delayMicroseconds(10);
    digitalWrite(TRIG[rota], LOW);
    faseEco = 1;
    return;
  }

  if (agora - disparoUs >= ECO_LIMITE_US) {
    registrarEco(0, agora);
    return;
  }
  const bool alto = digitalRead(ECHO[rota]) == HIGH;
  if (faseEco == 1 && alto) {
    subidaUs = agora;
    faseEco = 2;
  } else if (faseEco == 2 && !alto) {
    registrarEco((unsigned int)(agora - subidaUs), agora);
  }
}

void decidir(unsigned long agora) {
  if (!aguardandoGrupo || agora - mudouUs < GRUPO_US) return;
  aguardandoGrupo = false;
  if (presentes == 0) return; // Ao terminar a passagem, conserva o último comando.
  int destino = -1;
  if ((presentes & (presentes - 1)) == 0) {
    for (byte i = 0; i < NUM_ROTAS; ++i) {
      if (presentes == (1 << i)) destino = i;
    }
  }
  if (destino != indicado) mostrarRota(destino);
}

void diagnostico() {
  const unsigned long agora = millis();
  if (agora - ultimaSerialMs < 250UL) return;
  // Só transmite se a linha inteira couber no buffer. Não espera a Serial.
  char linha[56];
  const int n = snprintf(linha, sizeof linha, "eco_us=%u,%u,%u total=%u,%u,%u P=%u D=%c\n",
                         ultimoEco[0], ultimoEco[1], ultimoEco[2],
                         passagens[0], passagens[1], passagens[2],
                         (unsigned int)presentes, indicado < 0 ? 'N' : 'A' + indicado);
  if (n > 0 && n < (int)sizeof linha && Serial.availableForWrite() >= n) {
    Serial.write((const uint8_t *)linha, n);
    ultimaSerialMs = agora;
  }
}

void setup() {
  Serial.begin(115200);
  for (byte i = 0; i < NUM_ROTAS; ++i) {
    pinMode(TRIG[i], OUTPUT);
    digitalWrite(TRIG[i], LOW);
    pinMode(ECHO[i], INPUT);
#if !SAIDA_SERVO
    pinMode(LEDS[i], OUTPUT);
#endif
  }
#if SAIDA_SERVO
  ponteiro.attach(PINO_SERVO);
#endif
  mostrarRota(-1);
  disparoUs = micros() - SLOT_US;
}

void loop() {
  lerSensores(micros());
  // Fora do pulso de eco, a conversão para texto não prejudica a medição.
  if (faseEco == 0) {
    decidir(micros());
    diagnostico();
  }
}
```
<!-- /sketch -->

</details>

### Alternativa com LEDs e power bank

Mesma fiação da versão sem motor. O programa fica gravado na placa e roda sozinho: power bank no USB, ou 6 pilhas AA (9 V) com chave no P4.

[![Montagem original do Tinkercad em alta resolução: montagem sem motor com power bank e alternativa de pilhas](arduino-ide/BussolaSemMotor/B-sem-motor-sem-computador/Montagem-Tinkercad-HD.png)](arduino-ide/BussolaSemMotor/B-sem-motor-sem-computador/Montagem-Tinkercad-HD.svg)

*Montagem do editor Tinkercad em 3200 px de largura. Clique para abrir o original vetorial ampliável e conferir os detalhes dos componentes e fios.*

[Captura original do Tinkercad](arduino-ide/BussolaSemMotor/B-sem-motor-sem-computador/Montagem-exportada-Tinkercad.png) · [Diagrama de ligações](arduino-ide/BussolaSemMotor/B-sem-motor-sem-computador/Vista-de-montagem.svg)

[Mapa das 23 ligações](arduino-ide/BussolaSemMotor/B-sem-motor-sem-computador/Mapa-de-ligacoes.svg) · [Esquema ampliável](arduino-ide/BussolaSemMotor/B-sem-motor-sem-computador/Montagem-Tinkercad-HD.svg) · [Abrir sketch .ino](arduino-ide/BussolaSemMotor/B-sem-motor-sem-computador/B-sem-motor-sem-computador.ino) · [Guia](arduino-ide/BussolaSemMotor/B-sem-motor-sem-computador/GUIA.md) · [Abrir Tinkercad](https://www.tinkercad.com/things/hmuALp1Ltpg/editel)

<details>
<summary>Código completo de B-sem-motor-sem-computador.ino</summary>

<!-- sketch:B-sem-motor-sem-computador -->
```cpp
// Grupo 12 — três HC-SR04 com o mesmo perfil de bancada, em tempo real.
// D2/D3 = A, D4/D5 = B, D6/D7 = C. Serial: 115200 baud.
#define SAIDA_SERVO 0
#if SAIDA_SERVO
#include <Servo.h>
#endif

const byte TRIG[] = {2, 4, 6};
const byte ECHO[] = {3, 5, 7};
const byte NUM_ROTAS = 3;
const unsigned long SLOT_US = 22000UL;      // Cada módulo dispara a cada 66 ms.
const unsigned long ECO_LIMITE_US = 3000UL; // Alcance útil de bancada de cerca de 48 cm.
const unsigned long GRUPO_US = 47000UL;     // Confere as outras duas rotas antes de decidir.
const unsigned int ECO_MIN_US = 116;        // Cerca de 2 cm.
const unsigned int ENTRADA_US = 580;        // 10 cm.
const unsigned int SAIDA_US = 696;          // 12 cm.
const byte AMOSTRAS_LIVRES = 2;

#if SAIDA_SERVO
const byte PINO_SERVO = 9;
const byte ANGULOS[] = {40, 90, 140};
const byte POSICAO_NEUTRA = 15; // Posição distinta de B (90°).
Servo ponteiro;
#else
const byte LEDS[] = {9, 10, 11};
#endif

byte rota = 0;
byte faseEco = 0; // 0: aguardando disparo, 1: aguardando subida, 2: aguardando descida.
byte presentes = 0;
byte livres[NUM_ROTAS] = {};
unsigned int ultimoEco[NUM_ROTAS] = {};
unsigned int passagens[NUM_ROTAS] = {};
unsigned long disparoUs = 0;
unsigned long subidaUs = 0;
unsigned long mudouUs = 0;
unsigned long ultimaSerialMs = 0;
bool aguardandoGrupo = false;
int indicado = -1;

void mostrarRota(int rotaEscolhida) {
  indicado = rotaEscolhida;
#if SAIDA_SERVO
  ponteiro.write(rotaEscolhida < 0 ? POSICAO_NEUTRA : ANGULOS[rotaEscolhida]);
#else
  for (byte i = 0; i < NUM_ROTAS; ++i) {
    digitalWrite(LEDS[i], rotaEscolhida == i ? HIGH : LOW);
  }
#endif
}

void registrarEco(unsigned int duracao, unsigned long agora) {
  ultimoEco[rota] = duracao;
  const byte bitRota = 1 << rota;
  const bool estavaOcupada = (presentes & bitRota) != 0;
  if (duracao >= ECO_MIN_US && duracao <= ENTRADA_US) {
    livres[rota] = 0;
    presentes |= bitRota;
    if (!estavaOcupada && passagens[rota] < 65535U) ++passagens[rota];
  } else if (duracao == 0 || duracao >= SAIDA_US) {
    if (livres[rota] < AMOSTRAS_LIVRES) ++livres[rota];
    if (livres[rota] == AMOSTRAS_LIVRES) presentes &= ~bitRota;
  } else {
    livres[rota] = 0; // Histerese ou eco curto demais: mantém a presença anterior.
  }
  if (estavaOcupada != ((presentes & bitRota) != 0) && !aguardandoGrupo) {
    mudouUs = agora;
    aguardandoGrupo = true;
  }
  faseEco = 0;
  rota = (rota + 1) % NUM_ROTAS;
}

void lerSensores(unsigned long agora) {
  if (faseEco == 0) {
    if (agora - disparoUs < SLOT_US) return;
    // Uma linha ECHO já em nível alto não é uma subida válida deste disparo.
    const bool livreParaDisparar = digitalRead(ECHO[rota]) == LOW;
    disparoUs = micros();
    if (!livreParaDisparar) {
      registrarEco(0, disparoUs);
      return;
    }
    digitalWrite(TRIG[rota], HIGH);
    delayMicroseconds(10);
    digitalWrite(TRIG[rota], LOW);
    faseEco = 1;
    return;
  }

  if (agora - disparoUs >= ECO_LIMITE_US) {
    registrarEco(0, agora);
    return;
  }
  const bool alto = digitalRead(ECHO[rota]) == HIGH;
  if (faseEco == 1 && alto) {
    subidaUs = agora;
    faseEco = 2;
  } else if (faseEco == 2 && !alto) {
    registrarEco((unsigned int)(agora - subidaUs), agora);
  }
}

void decidir(unsigned long agora) {
  if (!aguardandoGrupo || agora - mudouUs < GRUPO_US) return;
  aguardandoGrupo = false;
  if (presentes == 0) return; // Ao terminar a passagem, conserva o último comando.
  int destino = -1;
  if ((presentes & (presentes - 1)) == 0) {
    for (byte i = 0; i < NUM_ROTAS; ++i) {
      if (presentes == (1 << i)) destino = i;
    }
  }
  if (destino != indicado) mostrarRota(destino);
}

void diagnostico() {
  const unsigned long agora = millis();
  if (agora - ultimaSerialMs < 250UL) return;
  // Só transmite se a linha inteira couber no buffer. Não espera a Serial.
  char linha[56];
  const int n = snprintf(linha, sizeof linha, "eco_us=%u,%u,%u total=%u,%u,%u P=%u D=%c\n",
                         ultimoEco[0], ultimoEco[1], ultimoEco[2],
                         passagens[0], passagens[1], passagens[2],
                         (unsigned int)presentes, indicado < 0 ? 'N' : 'A' + indicado);
  if (n > 0 && n < (int)sizeof linha && Serial.availableForWrite() >= n) {
    Serial.write((const uint8_t *)linha, n);
    ultimaSerialMs = agora;
  }
}

void setup() {
  Serial.begin(115200);
  for (byte i = 0; i < NUM_ROTAS; ++i) {
    pinMode(TRIG[i], OUTPUT);
    digitalWrite(TRIG[i], LOW);
    pinMode(ECHO[i], INPUT);
#if !SAIDA_SERVO
    pinMode(LEDS[i], OUTPUT);
#endif
  }
#if SAIDA_SERVO
  ponteiro.attach(PINO_SERVO);
#endif
  mostrarRota(-1);
  disparoUs = micros() - SLOT_US;
}

void loop() {
  lerSensores(micros());
  // Fora do pulso de eco, a conversão para texto não prejudica a medição.
  if (faseEco == 0) {
    decidir(micros());
    diagnostico();
  }
}
```
<!-- /sketch -->

</details>

As duas versões sem motor foram montadas e simuladas no Tinkercad em 06 e 07/12/2026 (cópias; o circuito de 18/11 ficou intacto). O sketch usa TRIG D2/D4/D6 e ECHO D3/D5/D7, com o mesmo intervalo de 66 ms por sensor da versão com servo. Uma rota ativa acende o LED dela. Se houver duas ou três rotas ativas, os LEDs apagam para indicar o neutro. Gravação em placa real e ensaio físico pendentes. Detalhes, custos e autonomia em [arduino-ide/BussolaSemMotor/README.md](arduino-ide/BussolaSemMotor/README.md).

## Evidências e limites

O grupo relatou funcionamento de uma unidade HC-SR04 em 18/11/2026. A integração física dos três sensores e do servo permanece como ensaio a realizar. A animação representa entradas controladas e não comprova desempenho em parque público.

O HC-SR04 mede distância; não classifica pessoas, cães ou outros alvos. Tecnologias de implantação urbana são discutidas separadamente na [pesquisa de escala real](docs/escala-real.md).

[Montagem por contato](docs/montagem.md) · [Escopo](docs/escopo.md) · [Ensaios](docs/testes.md) · [Segurança e publicação](docs/seguranca.md) · [Histórico](CHANGELOG.md)

## Dependências e direitos

A visualização usa Three.js e componentes locais. Veja [terceiros](THIRD_PARTY_NOTICES.md). O código e a documentação autoral são disponibilizados sob a [licença MIT](LICENSE). Imagens, fontes e componentes de terceiros mantêm suas próprias licenças, identificadas nos avisos de terceiros.


## Implantação em escala real

[Arquitetura e estimativa de implantação urbana](docs/Arquitetura-e-custo-escala-real.md) — sensores, processamento embarcado, energia, comunicação e composição de custos por ponto e em rede.
