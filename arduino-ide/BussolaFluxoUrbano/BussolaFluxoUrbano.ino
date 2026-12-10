// Grupo 12 — três HC-SR04 e servo SG90 no D9.
// D2/D3 = A, D4/D5 = B, D6/D7 = C. Monitor Serial: 9600 baud.
#include <Servo.h>

const byte TRIG[] = {2, 4, 6};
const byte ECHO[] = {3, 5, 7};
const byte NUM_ROTAS = 3;
const unsigned long SLOT_US = 20100UL;      // Três slots dão 60,3 ms por HC-SR04.
const unsigned long ECO_LIMITE_US = 3000UL; // Alcance útil de bancada de cerca de 48 cm.
const unsigned int ECO_MIN_US = 116;        // Cerca de 2 cm.
// Na maquete, o eco de fundo observado ficou perto de 600–632 us.
const unsigned int ENTRADA_US = 520;        // Cerca de 9 cm.
const unsigned int SAIDA_US = 560;          // Cerca de 9,7 cm, antes do fundo.
const byte AMOSTRAS_LIVRES = 2;

const byte PINO_SERVO = 9;
const byte ANGULOS[] = {140, 90, 40}; // A, B e C, na montagem fisica.
const byte POSICAO_NEUTRA = 15; // Posição distinta de B (90°).
Servo ponteiro;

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

byte anguloDaRota(int rotaEscolhida) {
  return rotaEscolhida < 0 ? POSICAO_NEUTRA : ANGULOS[rotaEscolhida];
}

void mostrarRota(int rotaEscolhida) {
  indicado = rotaEscolhida;
  ponteiro.write(anguloDaRota(rotaEscolhida));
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
  char linha[64];
  const int n = snprintf(linha, sizeof linha, "eco_us=%u,%u,%u total=%u,%u,%u P=%u D=%c ang=%u\n",
                         ultimoEco[0], ultimoEco[1], ultimoEco[2],
                         passagens[0], passagens[1], passagens[2],
                         (unsigned int)presentes, indicado < 0 ? 'N' : 'A' + indicado,
                         (unsigned int)anguloDaRota(indicado));
  if (n > 0 && n < (int)sizeof linha && Serial.availableForWrite() >= n) {
    Serial.write((const uint8_t *)linha, n);
    ultimaSerialMs = agora;
  }
}

void setup() {
  Serial.begin(9600);
  for (byte i = 0; i < NUM_ROTAS; ++i) {
    pinMode(TRIG[i], OUTPUT);
    digitalWrite(TRIG[i], LOW);
    pinMode(ECHO[i], INPUT);
  }
  ponteiro.attach(PINO_SERVO);
  mostrarRota(-1);
  disparoUs = micros() - SLOT_US;
}

void loop() {
  lerSensores(micros());
  // Deixa margem de execução antes do próximo disparo para o diagnóstico.
  if (faseEco == 0 && micros() - disparoUs < SLOT_US - 1600UL) diagnostico();
}
