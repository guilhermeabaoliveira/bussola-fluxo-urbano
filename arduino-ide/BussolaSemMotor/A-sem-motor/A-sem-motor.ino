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
