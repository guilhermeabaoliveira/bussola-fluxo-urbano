// Montagens da Bússola exibidas a partir do mesmo modelo 3D.

const SERVO_PARTS = ['servo', 'ponteiro', 'fonte'];

export const VARIANTS = {
  servo: {
    label: ['Com servo', 'With servo'],
    note: ['Montagem atual: três HC-SR04 e o ponteiro no servo SG90, com fonte de 5 V.', 'Current build: three HC-SR04 sensors and the SG90 servo pointer, with a 5 V supply.'],
    folder: '../arduino-ide/BussolaFluxoUrbano/',
    hideGroups: [],
    hideNets: [],
    routes: [0, 1, 2],
    output: 'servo',
    parts: [
      ['Arduino UNO + protoboard 830 + cabo USB A-B', 'Arduino UNO + 830 breadboard + USB A-B cable', 1],
      ['Sensor ultrassônico HC-SR04', 'HC-SR04 ultrasonic sensor', 3],
      ['Micro servo SG90 com ponteiro', 'SG90 micro servo with pointer', 1],
      ['Fonte 5 V 5 A com adaptador P4', '5 V 5 A supply with P4 adapter', 1],
      ['Jumpers macho-fêmea 20 cm', '20 cm male-female jumpers', '1 pacote'],
    ],
  },
  um: {
    label: ['Um sensor', 'One sensor'],
    note: ['Teste de um HC-SR04 na rota A: TRIG D2, ECHO D3, leitura no Monitor Serial. Sem ponteiro, sem fonte.', 'Single HC-SR04 test on route A: TRIG D2, ECHO D3, read on the Serial Monitor. No pointer, no external supply.'],
    folder: '../arduino-ide/TesteHCSR04/',
    hideGroups: ['sensor_B', 'sensor_C', 'anteparo_B', 'anteparo_C', 'alvo_B', 'alvo_C', 'totem', 'carenagem_fonte', ...SERVO_PARTS],
    hideNets: [/^HC_[BC]_/, /^SERVO_/, /^FONTE_/],
    routes: [0],
    output: 'serial',
    parts: [
      ['Arduino UNO + protoboard 830 + cabo USB A-B', 'Arduino UNO + 830 breadboard + USB A-B cable', 1],
      ['Sensor ultrassônico HC-SR04', 'HC-SR04 ultrasonic sensor', 1],
      ['Jumpers', 'Jumpers', 6],
    ],
  },
};

VARIANTS.servoAutonomo = {
  ...VARIANTS.servo,
  label: ['MostraTech · carregador USB', 'MostraTech · USB wall charger'],
  note: ['O carregador de tomada alimenta a UNO pelo USB. O SG90 segue no D9, com 5 V regulados em uma ramificação própria e GND comum. O carregador fica fora da maquete exibida.', 'The wall charger powers the UNO over USB. The SG90 still takes its signal on D9 and draws regulated 5 V through its own branch, with a shared ground. The charger sits outside the displayed scale model.'],
  parts: [
    ...VARIANTS.servo.parts.filter(([name]) => !name.startsWith('Fonte 5 V')),
    ['Carregador USB de tomada 5 V', '5 V USB wall charger', 1],
    ['Distribuidor USB de alimentação e adaptador a bornes de 5 V', 'USB power splitter and 5 V terminal adapter', 1],
  ],
};

export function filterNets(nets, variant) {
  const v = VARIANTS[variant] ?? VARIANTS.servo;
  return nets.filter(n => !v.hideNets.some(re => re.test(n.id ?? '')));
}
