"""Teste ESTATICO dos sketches sem motor (nao substitui compilacao nem bancada).

Uso:  python verificar_estatico.py
Confere, sem compilar:
 1. o bloco de contagem (incrementSaturated .. measureRoute) e as constantes de sensor/janela
    sao identicos, byte a byte, aos do firmware original com servo;
 2. nenhuma referencia a Servo/pointer/ANGLE sobrou;
 3. chaves, parenteses e colchetes balanceados (fora de strings e comentarios);
 4. toda funcao prototipada e definida exatamente uma vez;
 5. pinos sem conflito: TRIG 2/4/6, ECHO 3/5/7, LEDs 9/10/11, status 13 (so B), nada em 0/1 (Serial).
"""
import re, sys, pathlib

HERE = pathlib.Path(__file__).resolve().parent
ORIG = HERE.parent / 'BussolaFluxoUrbano' / 'BussolaFluxoUrbano.ino'
SKETCHES = [HERE / 'A-sem-motor' / 'A-sem-motor.ino',
            HERE / 'B-sem-motor-sem-computador' / 'B-sem-motor-sem-computador.ino']

def load(p): return p.read_text(encoding='ascii').replace('\r\n', '\n')

def block(src, a, b): return src[src.index(a):src.index(b)]

def strip_code(src):
    src = re.sub(r'//[^\n]*', '', src)
    src = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
    src = re.sub(r'"(\\.|[^"\\])*"', '""', src)
    src = re.sub(r"'(\\.|[^'\\])*'", "''", src)
    return src

def pins(src, name):
    m = re.search(r'const byte ' + name + r'(\[3\])?=\{?([0-9,]+)\}?;', src)
    return [int(x) for x in m.group(2).split(',')] if m else []

orig = load(ORIG)
core_o = block(orig, 'byte incrementSaturated(byte n){return', 'void outputReport(){')
const_o = block(orig, 'const unsigned long TRIGGER_GAP_MS', 'ChannelData channels[3];')
fails = 0
for sk in SKETCHES:
    s = load(sk); code = strip_code(s)
    res = []
    res.append(('logica de contagem identica ao original', block(s, 'byte incrementSaturated(byte n){return', 'void showRoute(int winner){') == core_o))
    res.append(('constantes/struct identicas ao original', block(s, 'const unsigned long TRIGGER_GAP_MS', 'ChannelData channels[3];') == const_o))
    res.append(('sem Servo/pointer/ANGLE', not re.search(r'\bServo\b|\bpointer\b|\bANGLE\b|NEUTRAL_ANGLE', code)))
    res.append(('{} balanceadas', code.count('{') == code.count('}')))
    res.append(('() balanceados', code.count('(') == code.count(')')))
    res.append(('[] balanceados', code.count('[') == code.count(']')))
    protos = re.findall(r'^(?:byte|bool|void|int)\s+(\w+)\([^)]*\);', s, flags=re.M)
    defs = re.findall(r'^(?:byte|bool|void|int)\s+(\w+)\([^)]*\)\{', s, flags=re.M)
    res.append((f'prototipos definidos uma vez ({len(protos)})', all(defs.count(p) == 1 for p in protos) and set(defs) <= set(protos)))
    used = pins(s, 'TRIG') + pins(s, 'ECHO') + pins(s, 'LED_PIN') + pins(s, 'STATUS_PIN')
    res.append((f'pinos sem conflito {sorted(used)}', len(used) == len(set(used)) and not ({0, 1} & set(used))))
    res.append(('setup() e loop() presentes', 'void setup(){' in s and 'void loop(){' in s))
    print(f'\n{sk.relative_to(HERE)}')
    for name, ok in res:
        print(('  OK   ' if ok else '  FALHA ') + name)
        fails += 0 if ok else 1
print('\nResultado:', 'todas as verificacoes estaticas passaram' if fails == 0 else f'{fails} falha(s)')
print('Limite: isto NAO e compilacao (avr-gcc/arduino-cli) nem ensaio na bancada.')
sys.exit(1 if fails else 0)
