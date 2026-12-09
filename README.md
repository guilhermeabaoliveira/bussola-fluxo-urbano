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
| Três unidades e servo | [Código, PDF e montagem](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/arduino-ide/BussolaFluxoUrbano/) | [Abrir Tinkercad](https://www.tinkercad.com/things/5Hztxkx20sU/editel) |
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

[![Montagem original do Tinkercad em alta resolução: três HC-SR04, UNO, servo e alimentação separada](arduino-ide/BussolaFluxoUrbano/Montagem-Tinkercad-HD.png)](arduino-ide/BussolaFluxoUrbano/Montagem-Tinkercad-HD.svg)

*Montagem do editor Tinkercad em 3200 px de largura. Clique para abrir o original vetorial ampliável e conferir os detalhes dos componentes e fios.*

[Captura original do Tinkercad](arduino-ide/BussolaFluxoUrbano/Montagem-exportada-Tinkercad.png) · [Diagrama de ligações](arduino-ide/BussolaFluxoUrbano/Vista-de-montagem.svg)

[Mapa das 18 ligações](arduino-ide/BussolaFluxoUrbano/Mapa-de-ligacoes.svg) · [Esquema ampliável](arduino-ide/BussolaFluxoUrbano/Montagem-Tinkercad-HD.svg) · [Abrir sketch .ino](arduino-ide/BussolaFluxoUrbano/BussolaFluxoUrbano.ino) · [Abrir Tinkercad](https://www.tinkercad.com/things/5Hztxkx20sU/editel)

<details>
<summary>Código completo de BussolaFluxoUrbano.ino</summary>

<!-- sketch:BussolaFluxoUrbano -->
```cpp
// Grupo 12 - Arduino UNO, tres HC-SR04 e um microservo SG90 no D9.
#include <Servo.h>
const byte TRIG[3]={2,4,6};
const byte ECHO[3]={3,5,7};
const byte SERVO_PIN=9;
const byte LED_PIN=10;
const bool USE_LED=false;
const int ANGLE[3]={40,90,140};
const int NEUTRAL_ANGLE=15;
// true: demonstracao direta, com ou sem USB de dados.
// false: mantem o comportamento anterior da janela de 10 s.
const bool MODO_MAQUETE=true;
const unsigned long DEMO_TRIGGER_GAP_US = 25000UL;
const unsigned long DEMO_ECHO_TIMEOUT_US = 3000UL;
const unsigned int DEMO_ENTER_CM = 10;
const unsigned int DEMO_EXIT_CM = 12;
const byte DEMO_CLEAR_SAMPLES = 2;
const unsigned long TRIGGER_GAP_MS=61UL;
const unsigned long ECHO_TIMEOUT_US=25000UL;
const unsigned long MIN_ECHO_US=116UL;
const unsigned long MAX_ECHO_US=23200UL;
const unsigned long WINDOW_MS=10000UL;
// Perfil INICIAL de bancada, nao validado fisicamente. Outro ensaio possivel100/120cm.
const unsigned int ENTER_CM=9;
const unsigned int EXIT_CM=12;
const byte STABLE_SAMPLES=2;
const byte INVALID_TO_FAULT=3;
const byte VALID_TO_RECOVER=3;
const byte UNKNOWN_ZONE=0;
const byte CLEAR_ZONE=1;
const byte PRESENT_ZONE=2;
struct ChannelData {
  byte state;
  byte candidate;
  byte candidateSamples;
  byte invalidSamples;
  byte validSamples;
  bool armed;
  bool ready;
  bool fault;
  bool tainted;
  unsigned long count;
};
ChannelData channels[3];
Servo pointer;
struct DemoChannel {
  unsigned int distanceCm;
  byte clearSamples;
  bool present;
};
DemoChannel demoChannels[3];
unsigned long demoLastTriggerUs = 0;
unsigned long demoLastReportMs = 0;
byte demoRoute = 0;
byte demoEntries = 0;
bool demoTriggered = false;
byte nextRoute=0;
unsigned long lastTrigger=0;
bool triggered=false;
bool active=false;
unsigned long startedAt=0;
int previousWinner=-1;
// Estado da leitura e relatorio: sem tipos customizados em assinaturas de funcoes.
bool measuredValid=false;
unsigned int measuredCm=0;
unsigned long reportCount[3]={0,0,0};
bool reportUsable[3]={false,false,false};
int reportWinner=-1;
bool reportIncomplete=false;
bool reportTie=false;

byte incrementSaturated(byte n);
bool allReadyAndClear();
void observeRoute(byte index,bool valid,unsigned int cm,unsigned long now);
bool closeWindow(unsigned long now);
void measureRoute(byte index);
void outputReport();
void setup();
void loop();

byte incrementSaturated(byte n){return n==255?n:(byte)(n+1);}
bool allReadyAndClear(){
  for(byte i=0;i<3;i++)if(!channels[i].ready||channels[i].state!=CLEAR_ZONE)return false;
  return true;
}
void observeRoute(byte index,bool valid,unsigned int cm,unsigned long now){
  if(index>=3)return;
  ChannelData &c=channels[index];
  if(!valid){
    c.invalidSamples=incrementSaturated(c.invalidSamples);
    c.validSamples=0;c.tainted=true;c.ready=false;c.armed=false;
    c.state=UNKNOWN_ZONE;c.candidate=UNKNOWN_ZONE;c.candidateSamples=0;
    if(c.invalidSamples>=INVALID_TO_FAULT)c.fault=true;
    return;
  }
  c.invalidSamples=0;c.validSamples=incrementSaturated(c.validSamples);
  byte zone=cm<=ENTER_CM?PRESENT_ZONE:cm>=EXIT_CM?CLEAR_ZONE:UNKNOWN_ZONE;
  if(zone==UNKNOWN_ZONE){c.candidate=c.state;c.candidateSamples=0;return;}
  if(zone!=c.candidate){c.candidate=zone;c.candidateSamples=1;}
  else c.candidateSamples=incrementSaturated(c.candidateSamples);
  if(c.candidateSamples>=STABLE_SAMPLES&&zone!=c.state){
    c.state=zone;
    if(zone==CLEAR_ZONE)c.armed=true;
    else{
      if(c.ready&&c.armed&&active&&c.count!=0xFFFFFFFFUL)c.count++;
      c.armed=false;
    }
  }
  if(!c.ready&&zone==CLEAR_ZONE&&c.state==CLEAR_ZONE&&
     c.validSamples>=VALID_TO_RECOVER&&c.candidateSamples>=STABLE_SAMPLES){
    c.ready=true;c.fault=false;c.armed=true;
  }
  if(!active&&allReadyAndClear()){
    active=true;startedAt=now;
    for(byte i=0;i<3;i++){channels[i].count=0;channels[i].tainted=false;}
  }
}
bool closeWindow(unsigned long now){
  if(!active||(unsigned long)(now-startedAt)<WINDOW_MS)return false;
  unsigned long maximum=0;
  reportIncomplete=false;reportTie=false;reportWinner=-1;
  for(byte i=0;i<3;i++){
    reportCount[i]=channels[i].count;
    reportUsable[i]=channels[i].ready&&!channels[i].tainted;
    if(!reportUsable[i])reportIncomplete=true;
    if(channels[i].count>maximum)maximum=channels[i].count;
  }
  if(!reportIncomplete&&maximum>0){
    byte ties=0;int candidate=-1;
    for(byte i=0;i<3;i++)if(channels[i].count==maximum){ties++;candidate=i;}
    reportTie=ties>1;
    if(ties==1)reportWinner=candidate;
    else if(previousWinner>=0&&channels[previousWinner].count==maximum)reportWinner=previousWinner;
  }
  previousWinner=reportWinner;
  for(byte i=0;i<3;i++){
    channels[i].count=0;channels[i].tainted=!channels[i].ready;
    // Nao zerar estado/armado: presenca continua nao pode recontar na janela seguinte.
  }
  startedAt=now;return true;
}
void measureRoute(byte index){
  digitalWrite(TRIG[index],LOW);delayMicroseconds(2);
  lastTrigger=millis();triggered=true;
  digitalWrite(TRIG[index],HIGH);delayMicroseconds(10);digitalWrite(TRIG[index],LOW);
  unsigned long duration=pulseIn(ECHO[index],HIGH,ECHO_TIMEOUT_US);
  measuredValid=duration>=MIN_ECHO_US&&duration<=MAX_ECHO_US;
  measuredCm=measuredValid?(unsigned int)(duration/58UL):0;
}
void outputReport(){
  if(!MODO_MAQUETE){
    pointer.write(reportWinner<0?NEUTRAL_ANGLE:ANGLE[reportWinner]);
    if(USE_LED)digitalWrite(LED_PIN,reportWinner<0?LOW:HIGH);
  }
  for(byte i=0;i<3;i++){
    Serial.print((char)('A'+i));Serial.print('=');Serial.print(reportCount[i]);
    if(!reportUsable[i])Serial.print(F(" [INVALIDA]"));Serial.print(' ');
  }
  Serial.print(F("-> "));
  if(reportIncomplete)Serial.println(F("NEUTRO: janela incompleta; nao comparar rotas"));
  else if(reportWinner<0)Serial.println(reportTie?F("NEUTRO: empate sem anterior elegivel"):F("NEUTRO: sem eventos"));
  else{Serial.print((char)('A'+reportWinner));Serial.println(reportTie?F(" (empate elegivel)"):F(""));}
}
void reportDemo() {
  for (byte route = 0; route < 3; route++) {
    Serial.print((char)('A' + route));
    Serial.print('=');
    if (demoChannels[route].distanceCm == 0) Serial.print(F("sem eco perto"));
    else {
      Serial.print(demoChannels[route].distanceCm);
      Serial.print(F(" cm"));
    }
    Serial.print(' ');
  }
  Serial.println();
}

void demoStep() {
  const unsigned long now = micros();
  if (demoTriggered && now - demoLastTriggerUs < DEMO_TRIGGER_GAP_US) return;
  demoLastTriggerUs = now;
  demoTriggered = true;

  // Dispare um modulo por vez. Cada um tem 75 ms antes do proximo pulso.
  digitalWrite(TRIG[demoRoute], HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG[demoRoute], LOW);
  const unsigned long echo = pulseIn(ECHO[demoRoute], HIGH, DEMO_ECHO_TIMEOUT_US);
  DemoChannel &channel = demoChannels[demoRoute];
  channel.distanceCm = echo >= MIN_ECHO_US ? (unsigned int)((echo + 29) / 58) : 0;

  if (channel.distanceCm >= 2 && channel.distanceCm <= DEMO_ENTER_CM) {
    if (!channel.present) demoEntries |= (byte)(1 << demoRoute);
    channel.present = true;
    channel.clearSamples = 0;
  } else if (channel.distanceCm >= DEMO_EXIT_CM || echo == 0) {
    // Uma falha isolada de eco nao rearma nem duplica a passagem.
    if (channel.clearSamples < DEMO_CLEAR_SAMPLES) channel.clearSamples++;
    if (channel.clearSamples >= DEMO_CLEAR_SAMPLES) channel.present = false;
  } else {
    channel.clearSamples = 0;
  }

  if (++demoRoute != 3) return;
  demoRoute = 0;

  // Compare A, B e C depois de uma rodada para nao dar prioridade a ordem dos pinos.
  if (demoEntries) {
    byte presence = 0;
    for (byte route = 0; route < 3; route++) {
      if (demoChannels[route].present) presence |= (byte)(1 << route);
    }
    if (presence & (presence - 1)) {
      Serial.println(F("SIMULTANEO: ponteiro mantido"));
    } else {
      for (byte route = 0; route < 3; route++) {
        if (!(demoEntries & (1 << route))) continue;
        pointer.write(ANGLE[route]);
        Serial.print(F("PASSAGEM "));
        Serial.println((char)('A' + route));
      }
    }
    demoEntries = 0;
  }

  const unsigned long nowMs = millis();
  if (nowMs - demoLastReportMs >= 400UL) {
    demoLastReportMs = nowMs;
    reportDemo();
  }
}

void setup(){
  Serial.begin(MODO_MAQUETE ? 115200 : 9600);
  for(byte i=0;i<3;i++){
    channels[i].state=UNKNOWN_ZONE;channels[i].candidate=UNKNOWN_ZONE;
    channels[i].candidateSamples=0;channels[i].invalidSamples=0;channels[i].validSamples=0;
    channels[i].armed=false;channels[i].ready=false;channels[i].fault=false;
    channels[i].tainted=true;channels[i].count=0;
    pinMode(TRIG[i],OUTPUT);digitalWrite(TRIG[i],LOW);pinMode(ECHO[i],INPUT);
  }
  if(USE_LED){pinMode(LED_PIN,OUTPUT);digitalWrite(LED_PIN,LOW);}
  pointer.attach(SERVO_PIN);pointer.write(NEUTRAL_ANGLE);
  if (MODO_MAQUETE) {
    Serial.println(F("MAQUETE: A/B/C, entrada ate 10 cm e saida a partir de 12 cm."));
    return;
  }
  Serial.println(F("Bussola US:3canais, entrada<=9cm, saida>=12cm,2amostras."));
  Serial.println(F("Inicializacao:deixe TODAS rotas livres a14cm ate obter3amostras validas."));
  Serial.println(F("Semeco e INVALIDO;posicao neutra nao garante ausencia de pessoas."));
}
void loop(){
  if (MODO_MAQUETE) {
    demoStep();
    return;
  }
  unsigned long now=millis();
  if(closeWindow(now))outputReport();
  now=millis(); // Report pode bloquear no Serial: renovar antes do gate.
  if(triggered&&(unsigned long)(now-lastTrigger)<TRIGGER_GAP_MS)return;
  measureRoute(nextRoute);now=millis();
  if(closeWindow(now))outputReport();
  bool wasActive=active;
  bool wasReady=channels[nextRoute].ready;
  bool wasFault=channels[nextRoute].fault;
  unsigned long countBefore=channels[nextRoute].count;
  observeRoute(nextRoute,measuredValid,measuredCm,now);
  if(channels[nextRoute].count>countBefore){
    Serial.print(F("EVENTO;"));Serial.print(now);Serial.print(';');
    Serial.print((char)('A'+nextRoute));Serial.print(';');Serial.println(channels[nextRoute].count);
  }
  if(!measuredValid){Serial.print((char)('A'+nextRoute));Serial.println(F(":leitura INVALIDA(timeout/fora de faixa)"));}
  if(!wasFault&&channels[nextRoute].fault){Serial.print((char)('A'+nextRoute));Serial.println(F(":FALHA persistente;recuperar com leituras livres validas"));}
  if(!wasReady&&channels[nextRoute].ready){Serial.print((char)('A'+nextRoute));Serial.println(F(":pronto;janela afetada continua invalida ate fechar"));}
  if(!wasActive&&active)Serial.println(F("PRONTO:janela comum10s iniciada"));
  nextRoute=(nextRoute+1)%3;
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
// Grupo12 - Bussola de Fluxo Urbano - VARIANTE A: sem motor (3 LEDs, um por rota).
// Derivado de ../../BussolaFluxoUrbano/BussolaFluxoUrbano.ino (servo D9 + janela 10 s).
// Mudanca unica: o ponteiro com servo virou 3 LEDs. A=D9, B=D10, C=D11 (cada um com 300 ohm).
// A logica de contagem (observeRoute, closeWindow, measureRoute) e copia literal do original.
// Indicacao: acende so o LED da rota vencedora; NEUTRO (sem eventos, empate sem anterior
// elegivel ou janela incompleta) = todos apagados. Era o angulo 15 graus do servo.
// Pinos dos sensores iguais: TRIG 2/4/6, ECHO 3/5/7. Nao usa biblioteca externa.
// Teste estatico apenas; compilacao na IDE e bancada fisica pendentes.
const byte TRIG[3]={2,4,6};
const byte ECHO[3]={3,5,7};
const byte LED_PIN[3]={9,10,11}; // A, B, C - substituem SERVO_PIN=9 e ANGLE[3]
// MODO_MAQUETE true: o LED aceso vai para a rota NO MOMENTO em que cada passagem e contada
// (demonstracao na bancada: passou a placa, o ponteiro muda). A janela de 10 s continua
// contando e imprimindo o relatorio na Serial, mas nao move o LED aceso.
// false: comportamento da escala real - o LED aceso so muda quando a janela de 10 s fecha.
const bool MODO_MAQUETE=true;
const unsigned long TRIGGER_GAP_MS=61UL;
const unsigned long ECHO_TIMEOUT_US=25000UL;
const unsigned long MIN_ECHO_US=116UL;
const unsigned long MAX_ECHO_US=23200UL;
const unsigned long WINDOW_MS=10000UL;
// Perfil INICIAL de bancada, nao validado fisicamente. Outro ensaio possivel100/120cm.
const unsigned int ENTER_CM=9;
const unsigned int EXIT_CM=12;
const byte STABLE_SAMPLES=2;
const byte INVALID_TO_FAULT=3;
const byte VALID_TO_RECOVER=3;
const byte UNKNOWN_ZONE=0;
const byte CLEAR_ZONE=1;
const byte PRESENT_ZONE=2;
struct ChannelData {
  byte state;
  byte candidate;
  byte candidateSamples;
  byte invalidSamples;
  byte validSamples;
  bool armed;
  bool ready;
  bool fault;
  bool tainted;
  unsigned long count;
};
ChannelData channels[3];
byte nextRoute=0;
unsigned long lastTrigger=0;
bool triggered=false;
bool active=false;
unsigned long startedAt=0;
int previousWinner=-1;
// Estado da leitura e relatorio: sem tipos customizados em assinaturas de funcoes.
bool measuredValid=false;
unsigned int measuredCm=0;
unsigned long reportCount[3]={0,0,0};
bool reportUsable[3]={false,false,false};
int reportWinner=-1;
bool reportIncomplete=false;
bool reportTie=false;

byte incrementSaturated(byte n);
bool allReadyAndClear();
void observeRoute(byte index,bool valid,unsigned int cm,unsigned long now);
bool closeWindow(unsigned long now);
void measureRoute(byte index);
void showRoute(int winner);
void outputReport();
void setup();
void loop();

byte incrementSaturated(byte n){return n==255?n:(byte)(n+1);}
bool allReadyAndClear(){
  for(byte i=0;i<3;i++)if(!channels[i].ready||channels[i].state!=CLEAR_ZONE)return false;
  return true;
}
void observeRoute(byte index,bool valid,unsigned int cm,unsigned long now){
  if(index>=3)return;
  ChannelData &c=channels[index];
  if(!valid){
    c.invalidSamples=incrementSaturated(c.invalidSamples);
    c.validSamples=0;c.tainted=true;c.ready=false;c.armed=false;
    c.state=UNKNOWN_ZONE;c.candidate=UNKNOWN_ZONE;c.candidateSamples=0;
    if(c.invalidSamples>=INVALID_TO_FAULT)c.fault=true;
    return;
  }
  c.invalidSamples=0;c.validSamples=incrementSaturated(c.validSamples);
  byte zone=cm<=ENTER_CM?PRESENT_ZONE:cm>=EXIT_CM?CLEAR_ZONE:UNKNOWN_ZONE;
  if(zone==UNKNOWN_ZONE){c.candidate=c.state;c.candidateSamples=0;return;}
  if(zone!=c.candidate){c.candidate=zone;c.candidateSamples=1;}
  else c.candidateSamples=incrementSaturated(c.candidateSamples);
  if(c.candidateSamples>=STABLE_SAMPLES&&zone!=c.state){
    c.state=zone;
    if(zone==CLEAR_ZONE)c.armed=true;
    else{
      if(c.ready&&c.armed&&active&&c.count!=0xFFFFFFFFUL)c.count++;
      c.armed=false;
    }
  }
  if(!c.ready&&zone==CLEAR_ZONE&&c.state==CLEAR_ZONE&&
     c.validSamples>=VALID_TO_RECOVER&&c.candidateSamples>=STABLE_SAMPLES){
    c.ready=true;c.fault=false;c.armed=true;
  }
  if(!active&&allReadyAndClear()){
    active=true;startedAt=now;
    for(byte i=0;i<3;i++){channels[i].count=0;channels[i].tainted=false;}
  }
}
bool closeWindow(unsigned long now){
  if(!active||(unsigned long)(now-startedAt)<WINDOW_MS)return false;
  unsigned long maximum=0;
  reportIncomplete=false;reportTie=false;reportWinner=-1;
  for(byte i=0;i<3;i++){
    reportCount[i]=channels[i].count;
    reportUsable[i]=channels[i].ready&&!channels[i].tainted;
    if(!reportUsable[i])reportIncomplete=true;
    if(channels[i].count>maximum)maximum=channels[i].count;
  }
  if(!reportIncomplete&&maximum>0){
    byte ties=0;int candidate=-1;
    for(byte i=0;i<3;i++)if(channels[i].count==maximum){ties++;candidate=i;}
    reportTie=ties>1;
    if(ties==1)reportWinner=candidate;
    else if(previousWinner>=0&&channels[previousWinner].count==maximum)reportWinner=previousWinner;
  }
  previousWinner=reportWinner;
  for(byte i=0;i<3;i++){
    channels[i].count=0;channels[i].tainted=!channels[i].ready;
    // Nao zerar estado/armado: presenca continua nao pode recontar na janela seguinte.
  }
  startedAt=now;return true;
}
void measureRoute(byte index){
  digitalWrite(TRIG[index],LOW);delayMicroseconds(2);
  lastTrigger=millis();triggered=true;
  digitalWrite(TRIG[index],HIGH);delayMicroseconds(10);digitalWrite(TRIG[index],LOW);
  unsigned long duration=pulseIn(ECHO[index],HIGH,ECHO_TIMEOUT_US);
  measuredValid=duration>=MIN_ECHO_US&&duration<=MAX_ECHO_US;
  measuredCm=measuredValid?(unsigned int)(duration/58UL):0;
}
void showRoute(int winner){
  // Equivale a pointer.write(): -1 = neutro (todos apagados).
  for(byte i=0;i<3;i++)digitalWrite(LED_PIN[i],(int)i==winner?HIGH:LOW);
}
void outputReport(){
  if(!MODO_MAQUETE)showRoute(reportWinner);
  for(byte i=0;i<3;i++){
    Serial.print((char)('A'+i));Serial.print('=');Serial.print(reportCount[i]);
    if(!reportUsable[i])Serial.print(F(" [INVALIDA]"));Serial.print(' ');
  }
  Serial.print(F("-> "));
  if(reportIncomplete)Serial.println(F("NEUTRO: janela incompleta; nao comparar rotas"));
  else if(reportWinner<0)Serial.println(reportTie?F("NEUTRO: empate sem anterior elegivel"):F("NEUTRO: sem eventos"));
  else{Serial.print((char)('A'+reportWinner));Serial.println(reportTie?F(" (empate elegivel)"):F(""));}
}
void setup(){
  Serial.begin(9600);
  for(byte i=0;i<3;i++){
    channels[i].state=UNKNOWN_ZONE;channels[i].candidate=UNKNOWN_ZONE;
    channels[i].candidateSamples=0;channels[i].invalidSamples=0;channels[i].validSamples=0;
    channels[i].armed=false;channels[i].ready=false;channels[i].fault=false;
    channels[i].tainted=true;channels[i].count=0;
    pinMode(TRIG[i],OUTPUT);digitalWrite(TRIG[i],LOW);pinMode(ECHO[i],INPUT);
    pinMode(LED_PIN[i],OUTPUT);digitalWrite(LED_PIN[i],LOW);
  }
  Serial.println(F("Bussola US sem motor (LEDs D9/D10/D11):3canais, entrada<=9cm, saida>=12cm,2amostras."));
  Serial.println(F("Inicializacao:deixe TODAS rotas livres a14cm ate obter3amostras validas."));
  Serial.println(F("Semeco e INVALIDO;LEDs apagados nao garantem ausencia de pessoas."));
}
void loop(){
  unsigned long now=millis();
  if(closeWindow(now))outputReport();
  now=millis(); // Report pode bloquear no Serial: renovar antes do gate.
  if(triggered&&(unsigned long)(now-lastTrigger)<TRIGGER_GAP_MS)return;
  measureRoute(nextRoute);now=millis();
  if(closeWindow(now))outputReport();
  bool wasActive=active;
  bool wasReady=channels[nextRoute].ready;
  bool wasFault=channels[nextRoute].fault;
  unsigned long countBefore=channels[nextRoute].count;
  observeRoute(nextRoute,measuredValid,measuredCm,now);
  if(channels[nextRoute].count>countBefore){
    if(MODO_MAQUETE)showRoute(nextRoute);
    Serial.print(F("EVENTO;"));Serial.print(now);Serial.print(';');
    Serial.print((char)('A'+nextRoute));Serial.print(';');Serial.println(channels[nextRoute].count);
  }
  if(!measuredValid){Serial.print((char)('A'+nextRoute));Serial.println(F(":leitura INVALIDA(timeout/fora de faixa)"));}
  if(!wasFault&&channels[nextRoute].fault){Serial.print((char)('A'+nextRoute));Serial.println(F(":FALHA persistente;recuperar com leituras livres validas"));}
  if(!wasReady&&channels[nextRoute].ready){Serial.print((char)('A'+nextRoute));Serial.println(F(":pronto;janela afetada continua invalida ate fechar"));}
  if(!wasActive&&active)Serial.println(MODO_MAQUETE?F("PRONTO:modo maquete, LED segue cada passagem"):F("PRONTO:janela comum10s iniciada"));
  nextRoute=(nextRoute+1)%3;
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
// Grupo12 - Bussola de Fluxo Urbano - VARIANTE B: sem motor e sem computador.
// Mesma montagem da variante A (LEDs A=D9, B=D10, C=D11 com 300 ohm) e mesma logica de
// contagem, copiada literalmente de ../../BussolaFluxoUrbano/BussolaFluxoUrbano.ino.
// Depois de UM upload o programa fica na flash do ATmega328P e roda ao ligar a placa em
// qualquer fonte valida (power bank USB, carregador USB 5 V, ou 7-12 V no conector P4).
// Acrescimos so de sinalizacao, para operar sem Monitor Serial:
//  1) ao ligar: varredura A -> B -> C -> todos (teste visual dos 3 LEDs);
//  2) antes de PRONTO: os 3 LEDs piscam juntos devagar = "liberar as rotas";
//  3) LED da placa (D13, "L"): pisca 1 vez/s = rodando; pisca rapido = algum sensor em FALHA.
// A Serial continua ativa (9600) para diagnostico se um notebook for ligado; sem PC ela
// apenas transmite pelo TX, sem esperar resposta.
// Teste estatico apenas; compilacao na IDE e bancada fisica pendentes.
const byte TRIG[3]={2,4,6};
const byte ECHO[3]={3,5,7};
const byte LED_PIN[3]={9,10,11}; // A, B, C - substituem SERVO_PIN=9 e ANGLE[3]
// MODO_MAQUETE true: o LED aceso vai para a rota NO MOMENTO em que cada passagem e contada
// (demonstracao na bancada: passou a placa, o ponteiro muda). A janela de 10 s continua
// contando e imprimindo o relatorio na Serial, mas nao move o LED aceso.
// false: comportamento da escala real - o LED aceso so muda quando a janela de 10 s fecha.
const bool MODO_MAQUETE=true;
const byte STATUS_PIN=13;        // LED "L" da propria UNO; nenhum fio extra
const unsigned long BOOT_STEP_MS=300UL;
const unsigned long WAIT_BLINK_MS=500UL;
const unsigned long HEART_MS=500UL;
const unsigned long FAULT_BLINK_MS=125UL;
const unsigned long TRIGGER_GAP_MS=61UL;
const unsigned long ECHO_TIMEOUT_US=25000UL;
const unsigned long MIN_ECHO_US=116UL;
const unsigned long MAX_ECHO_US=23200UL;
const unsigned long WINDOW_MS=10000UL;
// Perfil INICIAL de bancada, nao validado fisicamente. Outro ensaio possivel100/120cm.
const unsigned int ENTER_CM=9;
const unsigned int EXIT_CM=12;
const byte STABLE_SAMPLES=2;
const byte INVALID_TO_FAULT=3;
const byte VALID_TO_RECOVER=3;
const byte UNKNOWN_ZONE=0;
const byte CLEAR_ZONE=1;
const byte PRESENT_ZONE=2;
struct ChannelData {
  byte state;
  byte candidate;
  byte candidateSamples;
  byte invalidSamples;
  byte validSamples;
  bool armed;
  bool ready;
  bool fault;
  bool tainted;
  unsigned long count;
};
ChannelData channels[3];
byte nextRoute=0;
unsigned long lastTrigger=0;
bool triggered=false;
bool active=false;
unsigned long startedAt=0;
int previousWinner=-1;
// Estado da leitura e relatorio: sem tipos customizados em assinaturas de funcoes.
bool measuredValid=false;
unsigned int measuredCm=0;
unsigned long reportCount[3]={0,0,0};
bool reportUsable[3]={false,false,false};
int reportWinner=-1;
bool reportIncomplete=false;
bool reportTie=false;

byte incrementSaturated(byte n);
bool allReadyAndClear();
void observeRoute(byte index,bool valid,unsigned int cm,unsigned long now);
bool closeWindow(unsigned long now);
void measureRoute(byte index);
void showRoute(int winner);
void outputReport();
void bootSweep();
void updateStatus(unsigned long now);
void setup();
void loop();

byte incrementSaturated(byte n){return n==255?n:(byte)(n+1);}
bool allReadyAndClear(){
  for(byte i=0;i<3;i++)if(!channels[i].ready||channels[i].state!=CLEAR_ZONE)return false;
  return true;
}
void observeRoute(byte index,bool valid,unsigned int cm,unsigned long now){
  if(index>=3)return;
  ChannelData &c=channels[index];
  if(!valid){
    c.invalidSamples=incrementSaturated(c.invalidSamples);
    c.validSamples=0;c.tainted=true;c.ready=false;c.armed=false;
    c.state=UNKNOWN_ZONE;c.candidate=UNKNOWN_ZONE;c.candidateSamples=0;
    if(c.invalidSamples>=INVALID_TO_FAULT)c.fault=true;
    return;
  }
  c.invalidSamples=0;c.validSamples=incrementSaturated(c.validSamples);
  byte zone=cm<=ENTER_CM?PRESENT_ZONE:cm>=EXIT_CM?CLEAR_ZONE:UNKNOWN_ZONE;
  if(zone==UNKNOWN_ZONE){c.candidate=c.state;c.candidateSamples=0;return;}
  if(zone!=c.candidate){c.candidate=zone;c.candidateSamples=1;}
  else c.candidateSamples=incrementSaturated(c.candidateSamples);
  if(c.candidateSamples>=STABLE_SAMPLES&&zone!=c.state){
    c.state=zone;
    if(zone==CLEAR_ZONE)c.armed=true;
    else{
      if(c.ready&&c.armed&&active&&c.count!=0xFFFFFFFFUL)c.count++;
      c.armed=false;
    }
  }
  if(!c.ready&&zone==CLEAR_ZONE&&c.state==CLEAR_ZONE&&
     c.validSamples>=VALID_TO_RECOVER&&c.candidateSamples>=STABLE_SAMPLES){
    c.ready=true;c.fault=false;c.armed=true;
  }
  if(!active&&allReadyAndClear()){
    active=true;startedAt=now;
    for(byte i=0;i<3;i++){channels[i].count=0;channels[i].tainted=false;}
  }
}
bool closeWindow(unsigned long now){
  if(!active||(unsigned long)(now-startedAt)<WINDOW_MS)return false;
  unsigned long maximum=0;
  reportIncomplete=false;reportTie=false;reportWinner=-1;
  for(byte i=0;i<3;i++){
    reportCount[i]=channels[i].count;
    reportUsable[i]=channels[i].ready&&!channels[i].tainted;
    if(!reportUsable[i])reportIncomplete=true;
    if(channels[i].count>maximum)maximum=channels[i].count;
  }
  if(!reportIncomplete&&maximum>0){
    byte ties=0;int candidate=-1;
    for(byte i=0;i<3;i++)if(channels[i].count==maximum){ties++;candidate=i;}
    reportTie=ties>1;
    if(ties==1)reportWinner=candidate;
    else if(previousWinner>=0&&channels[previousWinner].count==maximum)reportWinner=previousWinner;
  }
  previousWinner=reportWinner;
  for(byte i=0;i<3;i++){
    channels[i].count=0;channels[i].tainted=!channels[i].ready;
    // Nao zerar estado/armado: presenca continua nao pode recontar na janela seguinte.
  }
  startedAt=now;return true;
}
void measureRoute(byte index){
  digitalWrite(TRIG[index],LOW);delayMicroseconds(2);
  lastTrigger=millis();triggered=true;
  digitalWrite(TRIG[index],HIGH);delayMicroseconds(10);digitalWrite(TRIG[index],LOW);
  unsigned long duration=pulseIn(ECHO[index],HIGH,ECHO_TIMEOUT_US);
  measuredValid=duration>=MIN_ECHO_US&&duration<=MAX_ECHO_US;
  measuredCm=measuredValid?(unsigned int)(duration/58UL):0;
}
void showRoute(int winner){
  // Equivale a pointer.write(): -1 = neutro (todos apagados).
  for(byte i=0;i<3;i++)digitalWrite(LED_PIN[i],(int)i==winner?HIGH:LOW);
}
void outputReport(){
  if(!MODO_MAQUETE)showRoute(reportWinner);
  for(byte i=0;i<3;i++){
    Serial.print((char)('A'+i));Serial.print('=');Serial.print(reportCount[i]);
    if(!reportUsable[i])Serial.print(F(" [INVALIDA]"));Serial.print(' ');
  }
  Serial.print(F("-> "));
  if(reportIncomplete)Serial.println(F("NEUTRO: janela incompleta; nao comparar rotas"));
  else if(reportWinner<0)Serial.println(reportTie?F("NEUTRO: empate sem anterior elegivel"):F("NEUTRO: sem eventos"));
  else{Serial.print((char)('A'+reportWinner));Serial.println(reportTie?F(" (empate elegivel)"):F(""));}
}
void bootSweep(){
  // Teste visual: A, B, C, todos, apagado. Roda uma vez (cerca de 1,5 s).
  for(byte i=0;i<3;i++){showRoute(i);delay(BOOT_STEP_MS);}
  for(byte i=0;i<3;i++)digitalWrite(LED_PIN[i],HIGH);
  delay(BOOT_STEP_MS*2);
  showRoute(-1);
}
void updateStatus(unsigned long now){
  bool anyFault=false;
  for(byte i=0;i<3;i++)if(channels[i].fault)anyFault=true;
  unsigned long period=anyFault?FAULT_BLINK_MS:HEART_MS;
  digitalWrite(STATUS_PIN,((now/period)&1UL)?HIGH:LOW);
  if(!active){
    // Aguardando PRONTO: os 3 LEDs de rota piscam juntos. So enquanto inativo.
    bool on=((now/WAIT_BLINK_MS)&1UL)!=0;
    for(byte i=0;i<3;i++)digitalWrite(LED_PIN[i],on?HIGH:LOW);
  }
}
void setup(){
  Serial.begin(9600);
  pinMode(STATUS_PIN,OUTPUT);digitalWrite(STATUS_PIN,LOW);
  for(byte i=0;i<3;i++){
    channels[i].state=UNKNOWN_ZONE;channels[i].candidate=UNKNOWN_ZONE;
    channels[i].candidateSamples=0;channels[i].invalidSamples=0;channels[i].validSamples=0;
    channels[i].armed=false;channels[i].ready=false;channels[i].fault=false;
    channels[i].tainted=true;channels[i].count=0;
    pinMode(TRIG[i],OUTPUT);digitalWrite(TRIG[i],LOW);pinMode(ECHO[i],INPUT);
    pinMode(LED_PIN[i],OUTPUT);digitalWrite(LED_PIN[i],LOW);
  }
  bootSweep();
  Serial.println(F("Bussola autonoma (LEDs D9/D10/D11, status D13):3canais, entrada<=9cm, saida>=12cm,2amostras."));
  Serial.println(F("Inicializacao:LEDs piscando juntos = deixe TODAS rotas livres a14cm."));
  Serial.println(F("Semeco e INVALIDO;LEDs apagados nao garantem ausencia de pessoas."));
}
void loop(){
  unsigned long now=millis();
  updateStatus(now);
  if(closeWindow(now))outputReport();
  now=millis(); // Report pode bloquear no Serial: renovar antes do gate.
  if(triggered&&(unsigned long)(now-lastTrigger)<TRIGGER_GAP_MS)return;
  measureRoute(nextRoute);now=millis();
  if(closeWindow(now))outputReport();
  bool wasActive=active;
  bool wasReady=channels[nextRoute].ready;
  bool wasFault=channels[nextRoute].fault;
  unsigned long countBefore=channels[nextRoute].count;
  observeRoute(nextRoute,measuredValid,measuredCm,now);
  if(channels[nextRoute].count>countBefore){
    if(MODO_MAQUETE)showRoute(nextRoute);
    Serial.print(F("EVENTO;"));Serial.print(now);Serial.print(';');
    Serial.print((char)('A'+nextRoute));Serial.print(';');Serial.println(channels[nextRoute].count);
  }
  if(!measuredValid){Serial.print((char)('A'+nextRoute));Serial.println(F(":leitura INVALIDA(timeout/fora de faixa)"));}
  if(!wasFault&&channels[nextRoute].fault){Serial.print((char)('A'+nextRoute));Serial.println(F(":FALHA persistente;recuperar com leituras livres validas"));}
  if(!wasReady&&channels[nextRoute].ready){Serial.print((char)('A'+nextRoute));Serial.println(F(":pronto;janela afetada continua invalida ate fechar"));}
  if(!wasActive&&active)Serial.println(MODO_MAQUETE?F("PRONTO:modo maquete, LED segue cada passagem"):F("PRONTO:janela comum10s iniciada"));
  if(!wasActive&&active)showRoute(-1); // fim do pisca de espera: neutro ate a 1a janela fechar
  nextRoute=(nextRoute+1)%3;
}
```
<!-- /sketch -->

</details>

As duas versões sem motor foram montadas e simuladas no Tinkercad em 06 e 07/12/2026 (cópias; o circuito de 18/11 ficou intacto). Com `MODO_MAQUETE=true`, cada passagem acende o LED da rota na hora. Gravação em placa real e ensaio físico pendentes. Detalhes, custos e autonomia em [arduino-ide/BussolaSemMotor/README.md](arduino-ide/BussolaSemMotor/README.md).

## Evidências e limites

O grupo relatou funcionamento de uma unidade HC-SR04 em 18/11/2026. A integração física dos três sensores e do servo permanece como ensaio a realizar. A animação representa entradas controladas e não comprova desempenho em parque público.

O HC-SR04 mede distância; não classifica pessoas, cães ou outros alvos. Tecnologias de implantação urbana são discutidas separadamente na [pesquisa de escala real](docs/escala-real.md).

[Montagem por contato](docs/montagem.md) · [Escopo](docs/escopo.md) · [Ensaios](docs/testes.md) · [Segurança e publicação](docs/seguranca.md) · [Histórico](CHANGELOG.md)

## Dependências e direitos

A visualização usa Three.js e componentes locais. Veja [terceiros](THIRD_PARTY_NOTICES.md). O código e a documentação autoral são disponibilizados sob a [licença MIT](LICENSE). Imagens, fontes e componentes de terceiros mantêm suas próprias licenças, identificadas nos avisos de terceiros.


## Implantação em escala real

[Arquitetura e estimativa de implantação urbana](docs/Arquitetura-e-custo-escala-real.md) — sensores, processamento embarcado, energia, comunicação e composição de custos por ponto e em rede.
