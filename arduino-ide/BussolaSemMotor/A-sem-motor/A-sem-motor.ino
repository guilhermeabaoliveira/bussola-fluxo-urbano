// Grupo 12 — três HC-SR04 com o mesmo perfil de bancada, em tempo real.
// D2/D3 = A, D4/D5 = B, D6/D7 = C. Serial: 115200 baud.
#define SAIDA_SERVO 0
#if SAIDA_SERVO
#include <Servo.h>
#endif

const byte TRIG[] = {2, 4, 6};
const byte ECHO[] = {3, 5, 7};
const byte NUM_ROTAS = 3;
const unsigned long SLOT_US = 20100UL;      // Três slots dão 60,3 ms por HC-SR04.
const unsigned long ECO_LIMITE_US = 3000UL; // Alcance útil de bancada de cerca de 48 cm.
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
unsigned long ultimaSerialMs = 0;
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

void atualizarIndicador() {
  if (presentes == 0) return; // Sem passagem, conserva a última indicação.
  int destino = -1;
  for (byte i = 0; i < NUM_ROTAS; ++i) {
    if (presentes == (1 << i)) destino = i;
  }
  if (destino != indicado) mostrarRota(destino);
}

void registrarEco(unsigned int duracao) {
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
  // Assim que o estado muda, usa a leitura mais recente de cada rota.
  if (estavaOcupada != ((presentes & bitRota) != 0)) atualizarIndicador();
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
      registrarEco(0);
      return;
    }
    digitalWrite(TRIG[rota], HIGH);
    delayMicroseconds(10);
    digitalWrite(TRIG[rota], LOW);
    faseEco = 1;
    return;
  }

  if (agora - disparoUs >= ECO_LIMITE_US) {
    registrarEco(0);
    return;
  }
  const bool alto = digitalRead(ECHO[rota]) == HIGH;
  if (faseEco == 1 && alto) {
    subidaUs = agora;
    faseEco = 2;
  } else if (faseEco == 2 && !alto) {
    registrarEco((unsigned int)(agora - subidaUs));
  }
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
  // Deixa margem de execução antes do próximo disparo para o diagnóstico.
  if (faseEco == 0 && micros() - disparoUs < SLOT_US - 1600UL) diagnostico();
}
