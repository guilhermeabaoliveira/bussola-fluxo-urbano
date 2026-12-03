# Bússola de Fluxo Urbano

**Projetos I · Grupo 12 · CESAR School · 2026.2**

Uma bússola física torna visível qual das três rotas apresenta mais passagens no intervalo de observação. A maquete de 60 × 40 cm demonstra a cadeia de detecção, contagem, comparação e movimento do ponteiro.

**Firmware em C++ para Arduino UNO** · [Teste com 1 sensor (.ino)](arduino-ide/TesteHCSR04/TesteHCSR04.ino) · [Integração com 3 sensores e servo (.ino)](arduino-ide/BussolaFluxoUrbano/BussolaFluxoUrbano.ino)

[Explorar a maquete 3D](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/atlas-3d/) · [Blueprint interativa](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/blueprint/) · [Explainer](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/explainer/) · [Apresentação](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/apresentacao/) · [Manual](docs/manual.md) · [Montagens e códigos Arduino ↓](#montagem-arduino)

![Maquete da Bússola de Fluxo Urbano](atlas-3d/modelos/perspectiva.png)

## O que está disponível

| Material | O que apresenta |
|---|---|
| Maquete 3D | Rotação, zoom, camadas, transparência, peças isoladas e ligações identificadas |
| [Colagens personalizadas](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/colagens-personalizadas/?v=fachadas-ilustradas) | Vista 3D opcional do acabamento em vinil inspirado no Recife Antigo, com a montagem original para comparação |
| Blueprint | Caminho das leituras até a decisão do ponteiro, com exemplos interativos |
| Explainer | Documento estruturado sobre propósito, componentes, funcionamento e limitações |
| Arduino: um sensor | Diagnóstico de distância com HC-SR04, TRIG D2 e ECHO D3 |
| Arduino: três sensores | Integração A D2/D3, B D4/D5, C D6/D7, servo D9 |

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
| Três unidades e servo | [Código, PDF e montagem](https://guilhermeabaoliveira.github.io/bussola-fluxo-urbano/arduino-ide/BussolaFluxoUrbano/) | [Abrir Tinkercad](https://www.tinkercad.com/things/b0Wd2hCfCxH/editel) |

Os projetos Tinkercad permanecem privados na conta da equipe e podem solicitar login. As imagens das montagens, os sketches e os PDFs estão disponíveis no portfólio público.

### Um sensor · teste de distância

O HC-SR04 A mede distância. Confira TRIG no D2, ECHO no D3 e abra o Monitor Serial em 9600 baud.

[![Montagem de um HC-SR04 com Arduino UNO e protoboard no Tinkercad](arduino-ide/TesteHCSR04/Montagem-exportada-Tinkercad.png)](arduino-ide/TesteHCSR04/Montagem-exportada-Tinkercad.png)

*PNG exportado diretamente do Tinkercad. TRIG no D2 e ECHO no D3.*

[Mapa das 6 ligações](arduino-ide/TesteHCSR04/Mapa-de-ligacoes.svg) · [Esquema ampliável](arduino-ide/TesteHCSR04/Vista-de-montagem.svg) · [Abrir sketch .ino](arduino-ide/TesteHCSR04/TesteHCSR04.ino) · [Abrir Tinkercad](https://www.tinkercad.com/things/9I4VWpiVhHj/editel)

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

### Três sensores · integração das rotas

A usa D2/D3, B usa D4/D5 e C usa D6/D7. O servo recebe o sinal no D9 e usa uma fonte regulada de 5 V com GND comum.

[![Montagem de três HC-SR04 com Arduino UNO, protoboard, servo e fonte externa no Tinkercad](arduino-ide/BussolaFluxoUrbano/Montagem-exportada-Tinkercad.png)](arduino-ide/BussolaFluxoUrbano/Montagem-exportada-Tinkercad.png)

*PNG exportado diretamente do Tinkercad. Use fonte regulada externa de 5 V no servo e GND comum.*

[Mapa das 18 ligações](arduino-ide/BussolaFluxoUrbano/Mapa-de-ligacoes.svg) · [Esquema ampliável](arduino-ide/BussolaFluxoUrbano/Vista-de-montagem.svg) · [Abrir sketch .ino](arduino-ide/BussolaFluxoUrbano/BussolaFluxoUrbano.ino) · [Abrir Tinkercad](https://www.tinkercad.com/things/b0Wd2hCfCxH/editel)

<details>
<summary>Código completo de BussolaFluxoUrbano.ino</summary>

<!-- sketch:BussolaFluxoUrbano -->
```cpp
// Grupo12 - Tinkercad/Arduino UNO:3HC-SR04,servoD9,LEDopcionalD10.
// Arquivo unico. Assinaturas usam somente tipos Arduino primitivos para o preprocessor1.8.8.
// Kit documentado tem somente1HC-SR04; a arquitetura requer3.
#include <Servo.h>
const byte TRIG[3]={2,4,6};
const byte ECHO[3]={3,5,7};
const byte SERVO_PIN=9;
const byte LED_PIN=10;
const bool USE_LED=false;
const int ANGLE[3]={40,90,140};
const int NEUTRAL_ANGLE=15;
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
  pointer.write(reportWinner<0?NEUTRAL_ANGLE:ANGLE[reportWinner]);
  if(USE_LED)digitalWrite(LED_PIN,reportWinner<0?LOW:HIGH);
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
  }
  if(USE_LED){pinMode(LED_PIN,OUTPUT);digitalWrite(LED_PIN,LOW);}
  pointer.attach(SERVO_PIN);pointer.write(NEUTRAL_ANGLE);
  Serial.println(F("Bussola US:3canais, entrada<=9cm, saida>=12cm,2amostras."));
  Serial.println(F("Inicializacao:deixe TODAS rotas livres a14cm ate obter3amostras validas."));
  Serial.println(F("Semeco e INVALIDO;posicao neutra nao garante ausencia de pessoas."));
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

## Evidências e limites

O grupo relatou funcionamento de uma unidade HC-SR04 em 18/11/2026. A integração física dos três sensores e do servo permanece como ensaio a realizar. A animação representa entradas controladas e não comprova desempenho em parque público.

O HC-SR04 mede distância; não classifica pessoas, cães ou outros alvos. Tecnologias de implantação urbana são discutidas separadamente na [pesquisa de escala real](docs/escala-real.md).

[Montagem por contato](docs/montagem.md) · [Escopo](docs/escopo.md) · [Ensaios](docs/testes.md) · [Segurança e publicação](docs/seguranca.md) · [Histórico](CHANGELOG.md)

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

## Dependências e direitos

A visualização usa Three.js e componentes locais. Veja [terceiros](THIRD_PARTY_NOTICES.md). Uma licença para o trabalho autoral do grupo ainda precisa ser definida pelos responsáveis; a preparação desta pasta não concede licença sobre imagens ou materiais de terceiros.

