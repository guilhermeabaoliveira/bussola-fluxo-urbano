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
