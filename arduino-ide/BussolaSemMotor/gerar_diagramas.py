"""Gera Mapa-de-ligacoes-{A,B}.svg e verifica que nenhum fio cruza outro.

Uso: python gerar_diagramas.py .
Arduino UNO desenhada na orientacao real (vista de cima, USB a esquerda, conector digital
em cima), igual ao Tinkercad. Ordem dos LEDs igual a montagem no Tinkercad:
LED C (D11) a esquerda, LED B (D10) no meio, LED A (D9) a direita.
"""
import sys, itertools
from xml.sax.saxutils import escape

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
C = dict(trig='#8a5100', echo='#0e6592', v5='#b32342', gnd='#394861', led='#6b3fa0',
         usb='#8a96a6', v9='#d9731a', ink='#182b42', sub='#42617e', line='#cbd7e5')
FONT = 'Segoe UI,Arial,sans-serif'
W = 1440

# ---------- UNO, orientacao real ----------
UNO = (200, 380, 840, 610)
TOP_Y = 400          # ponta dos pinos do conector digital (fios saem para cima)
BOT_Y = 594          # ponta dos pinos de alimentacao (fios saem para baixo)
top_names = ['SCL', 'SDA', 'AREF', 'GND', '13', '12', '11', '10', '9', '8', None,
             '7', '6', '5', '4', '3', '2', '1', '0']
topx = {}; x = 400
for n in top_names:
    if n is None: x += 12; continue
    topx[n] = x; x += 24
bot_names = ['IOREF', 'RESET', '3V3', '5V', 'GND', 'GND2', 'VIN', None, 'A0', 'A1', 'A2', 'A3', 'A4', 'A5']
botx = {}; x = 440
for n in bot_names:
    if n is None: x += 22; continue
    botx[n] = x; x += 24

PY, NY = 880, 906                       # trilhos P+ e N-
SENS_Y = 720                            # ponta dos pinos dos sensores (para cima)
sensors = {'A': 640, 'B': 860, 'C': 1080}
def spin(s, k): return sensors[s] + 25 + 35 * k     # 0 VCC 1 TRIG 2 ECHO 3 GND
LEDX = {'C': 300, 'B': 420, 'A': 540}
LED_Y, RES_TOP, RES_BOT, BUS_Y = 232, 262, 306, 176

wires = []
def wire(name, color, pts, func, src, dst, hop=None, dash=False, width=4):
    wires.append(dict(name=name, color=color, pts=pts, func=func, src=src, dst=dst, hop=hop, dash=dash, width=width))

# UNO -> trilhos (descida direta da barra de alimentacao)
wire('UNO 5V', C['v5'], [(botx['5V'], BOT_Y), (botx['5V'], PY)], '5 V dos sensores', 'UNO · 5V (barra POWER)', 'Protoboard P+1')
wire('UNO GND', C['gnd'], [(botx['GND'], BOT_Y), (botx['GND'], NY)], 'GND comum', 'UNO · GND (barra POWER)', 'Protoboard N−2', hop=botx['GND'])

dpin = {('A', 1): '2', ('A', 2): '3', ('B', 1): '4', ('B', 2): '5', ('C', 1): '6', ('C', 2): '7'}
turn = {('C', 2): 690, ('C', 1): 680, ('B', 2): 670, ('B', 1): 660, ('A', 2): 650, ('A', 1): 640}
corr = {('C', 2): 1400, ('C', 1): 1390, ('B', 2): 1380, ('B', 1): 1370, ('A', 2): 1360, ('A', 1): 1350}
top = {('C', 2): 300, ('C', 1): 310, ('B', 2): 320, ('B', 1): 330, ('A', 2): 340, ('A', 1): 350}
STUB = 704
vcc = {'A': (3, 600), 'B': (10, 830), 'C': (17, 1050)}
gnd = {'A': (9, 805), 'B': (16, 1025), 'C': (23, 1245)}
for s in 'ABC':
    for k, kind in ((1, 'trig'), (2, 'echo')):
        xs = spin(s, k); key = (s, k); xh = topx[dpin[key]]
        wire(f'{s} {kind}', C[kind],
             [(xs, SENS_Y), (xs, turn[key]), (corr[key], turn[key]), (corr[key], top[key]), (xh, top[key]), (xh, TOP_Y)],
             'Disparo' if kind == 'trig' else 'Eco', f'HC-SR04 {s} · {"TRIG" if kind == "trig" else "ECHO"}', f'UNO D{dpin[key]}')
    n, xd = vcc[s]
    wire(f'{s} vcc', C['v5'], [(spin(s, 0), SENS_Y), (spin(s, 0), STUB), (xd, STUB), (xd, PY)], '5 V dos sensores', f'HC-SR04 {s} · VCC', f'Protoboard P+{n}')
    n, xd = gnd[s]
    wire(f'{s} gnd', C['gnd'], [(spin(s, 3), SENS_Y), (spin(s, 3), STUB), (xd, STUB), (xd, NY)], 'GND comum', f'HC-SR04 {s} · GND', f'Protoboard N−{n}', hop=xd)

# LEDs: D11 -> C, D10 -> B, D9 -> A (pino mais a direita dobra mais alto)
ledturn = {'11': 370, '10': 360, '9': 350}
ledmap = {'11': 'C', '10': 'B', '9': 'A'}
for d in ('11', '10', '9'):
    r = ledmap[d]
    wire(f'LED {r}', C['led'], [(topx[d], TOP_Y), (topx[d], ledturn[d]), (LEDX[r], ledturn[d]), (LEDX[r], RES_BOT)],
         'Comando do LED', f'UNO D{d}', f'Resistor 300 Ω → LED {r} (perna longa)')
    wire(f'cat {r}', C['gnd'], [(LEDX[r], LED_Y - 18), (LEDX[r], BUS_Y)], 'GND comum', f'LED {r} · perna curta (catodo)', 'Barramento GND da rosa')
wire('UNO GND dig', C['gnd'], [(topx['GND'], TOP_Y), (topx['GND'], 385), (260, 385), (260, BUS_Y), (LEDX['C'], BUS_Y)],
     'GND comum', 'UNO · GND (ao lado do 13)', 'Barramento GND da rosa')

def segs(w): p = w['pts']; return list(zip(p, p[1:]))
def inter(s1, s2):
    (a, b), (c, d) = s1, s2
    def o(p, q, r):
        v = (q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0]); return (v > 0) - (v < 0)
    def on(p, q, r): return min(p[0], r[0]) <= q[0] <= max(p[0], r[0]) and min(p[1], r[1]) <= q[1] <= max(p[1], r[1])
    o1, o2, o3, o4 = o(a, b, c), o(a, b, d), o(c, d, a), o(c, d, b)
    if o1 != o2 and o3 != o4: return True
    return (o1 == 0 and on(a, c, b)) or (o2 == 0 and on(a, d, b)) or (o3 == 0 and on(c, a, d)) or (o4 == 0 and on(c, b, d))
def check(allw):
    bad = []
    for w1, w2 in itertools.combinations(allw, 2):
        if 'cat' in (w1['name'][:3], w2['name'][:3]) and w1['color'] == w2['color'] == C['gnd']: continue
        for s1 in segs(w1):
            for s2 in segs(w2):
                if inter(s1, s2): bad.append((w1['name'], w2['name']))
    for w in allw:
        for a, b in segs(w): assert a[0] == b[0] or a[1] == b[1], w['name']
    return bad

def T(x, y, s, size=16, color=None, weight=400, anchor='start', italic=False, extra=''):
    st = ' font-style="italic"' if italic else ''
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{color or C["ink"]}" font-weight="{weight}" text-anchor="{anchor}"{st}{extra}>{escape(s)}</text>'
def path_d(w):
    p = w['pts']; d = f'M{p[0][0]} {p[0][1]}'
    for (x0, y0), (x1, y1) in zip(p, p[1:]):
        if w['hop'] is not None and x0 == x1 == w['hop'] and min(y0, y1) < PY < max(y0, y1):
            d += f'V{PY-7}A7 7 0 0 1 {x1} {PY+7}V{y1}'
        else:
            d += f'H{x1}' if y0 == y1 else f'V{y1}'
    return d

def build(v):
    extra = []
    if v == 'B':
        extra.append(dict(name='USB', color=C['usb'], pts=[(170, 425), (50, 425), (50, 740)], hop=None, dash=False, width=7,
                          func='Alimentação 5 V', src='Power bank · saída USB-A', dst='UNO · USB-B (cabo A–B do kit)'))
        extra.append(dict(name='P4', color=C['v9'], pts=[(175, 540), (130, 540), (130, 640)], hop=None, dash=True, width=5,
                          func='Reserva 9 V', src='6 pilhas AA + chave', dst='UNO · conector P4 (jack DC)'))
    else:
        extra.append(dict(name='USB', color=C['usb'], pts=[(170, 425), (50, 425), (50, 700)], hop=None, dash=True, width=7,
                          func='USB do computador', src='Computador · USB', dst='UNO · USB-B'))
    allw = wires + extra
    bad = check(allw)
    H = 2230
    title = 'Variante A · três HC-SR04 e três LEDs (sem motor)' if v == 'A' else 'Variante B · sem motor e sem computador'
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title desc">',
         f'<title id="title">{escape(title)}</title>',
         '<desc id="desc">Vista de cima esquemática. Arduino UNO na orientação real, como no Tinkercad. Fios ortogonais coloridos por função; nenhum fio cruza outro.</desc>',
         f'<rect width="{W}" height="{H}" fill="#edf2f7"/><rect x="16" y="16" width="{W-32}" height="{H-32}" rx="24" fill="#fff" stroke="{C["line"]}"/>',
         f'<g font-family="{FONT}">',
         T(48, 56, 'BÚSSOLA DE FLUXO URBANO  /  GRUPO 12  /  VARIANTE ' + v, 14, C['sub'], 700),
         T(48, 90, title, 30, C['ink'], 700),
         T(48, 116, ('Sensores nos mesmos pinos (D2–D7). O servo do D9 vira 3 LEDs: A=D9, B=D10, C=D11. Computador só para gravar.' if v == 'A'
                     else 'Mesma fiação da A. Alimentação: power bank no USB (principal) ou 6 pilhas AA com chave no P4 (reserva).'), 15, C['sub'])]
    # rosa
    o.append(f'<rect x="230" y="136" width="400" height="200" rx="14" fill="#fbf7ef" stroke="#d8c9a8" stroke-width="2"/>')
    o.append(T(430, 158, 'Rosa dos ventos · LEDs nas setas das rotas', 13, C['ink'], 700, 'middle'))
    o.append(f'<line x1="{LEDX["C"]}" y1="{BUS_Y}" x2="{LEDX["A"]}" y2="{BUS_Y}" stroke="{C["gnd"]}" stroke-width="4"/>')
    for r, lx in LEDX.items():
        o.append(f'<circle cx="{lx}" cy="{LED_Y}" r="17" fill="#ffd34d" stroke="#b8860b" stroke-width="3"/>')
        o.append(f'<path d="M{lx-7} {LED_Y+6}L{lx+7} {LED_Y+6}L{lx} {LED_Y-6}Z" fill="#7a5600"/><rect x="{lx-8}" y="{LED_Y-8}" width="16" height="2" fill="#7a5600"/>')
        o.append(f'<line x1="{lx}" y1="{LED_Y+17}" x2="{lx}" y2="{RES_TOP}" stroke="{C["led"]}" stroke-width="4"/>')
        o.append(f'<rect x="{lx-9}" y="{RES_TOP}" width="18" height="{RES_BOT-RES_TOP}" rx="6" fill="#e9d9b8" stroke="#8a7550"/>')
        for k, cc in enumerate(('#e07b00', '#000', '#8b4513')):
            o.append(f'<rect x="{lx-9}" y="{RES_TOP+10+k*9}" width="18" height="4" fill="{cc}"/>')
        o.append(T(lx + 24, LED_Y + 5, f'rota {r}', 14, C['ink'], 700))
        o.append(T(lx + 14, RES_TOP + 28, '300 Ω', 11, C['sub'], 700))
    # UNO
    x0, y0, x1, y1 = UNO
    o.append(f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" rx="14" fill="#0f6f8f" stroke="#0a4d63" stroke-width="2"/>')
    o.append(f'<rect x="170" y="402" width="44" height="46" rx="4" fill="#9aa5b1" stroke="#5c6670"/>' + T(222, 430, 'USB-B', 11, '#fff', 700, 'start'))
    o.append(f'<rect x="175" y="520" width="40" height="40" rx="5" fill="#1d2733"/>' + T(222, 545, 'P4 (DC)', 11, '#fff', 700, 'start'))
    o.append(T(520, 478, 'Arduino UNO', 28, '#fff', 700, 'middle'))
    o.append(T(520, 500, 'vista de cima, USB à esquerda (como no Tinkercad)', 13, '#d8eef6', 400, 'middle'))
    o.append(T(520, 520, 'LED "L" = D13: status na variante B' if v == 'B' else 'D12, D13, A0–A5 livres', 12, '#d8eef6', 400, 'middle'))
    o.append(T(700, 455, 'DIGITAL (PWM ~)', 12, '#d8eef6', 700, 'middle'))
    used_top = {'GND', '11', '10', '9', '2', '3', '4', '5', '6', '7'}
    for n, px in topx.items():
        o.append(f'<rect x="{px-9}" y="{TOP_Y-2}" width="18" height="18" rx="2" fill="{"#ffd166" if n in used_top else "#1d2733"}"/>')
        lab = n if not n.isdigit() else ('~' + n if n in ('11', '10', '9', '6', '5', '3') else n)
        o.append(f'<text x="{px}" y="{TOP_Y+24}" font-size="11" fill="#fff" text-anchor="end" transform="rotate(-90 {px} {TOP_Y+24})" dy="4">{lab}</text>')
    used_bot = {'5V', 'GND'}
    for n, px in botx.items():
        o.append(f'<rect x="{px-9}" y="{BOT_Y-16}" width="18" height="18" rx="2" fill="{"#ffd166" if n in used_bot else "#1d2733"}"/>')
        o.append(f'<text x="{px}" y="{BOT_Y-22}" font-size="11" fill="#fff" text-anchor="start" transform="rotate(-90 {px} {BOT_Y-22})" dy="4">{"GND" if n == "GND2" else n}</text>')
    # sensores
    for s, sx in sensors.items():
        o.append(f'<rect x="{sx}" y="{SENS_Y}" width="160" height="90" rx="8" fill="#1f5fa8" stroke="#123f72" stroke-width="2"/>')
        for cx in (sx + 42, sx + 118):
            o.append(f'<circle cx="{cx}" cy="{SENS_Y+56}" r="24" fill="#c7ced6" stroke="#6b7480" stroke-width="3"/><circle cx="{cx}" cy="{SENS_Y+56}" r="11" fill="#47505b"/>')
        for k, lab in enumerate(('VCC', 'TRIG', 'ECHO', 'GND')):
            px = spin(s, k)
            o.append(f'<rect x="{px-5}" y="{SENS_Y-2}" width="10" height="12" fill="#e0b040"/>' + T(px, SENS_Y + 24, lab, 10, '#fff', 700, 'middle'))
        o.append(T(sx + 80, SENS_Y + 112, f'HC-SR04 · rota {s}', 15, C['ink'], 700, 'middle'))
    # protoboard (trilhos esquematicos)
    o.append(f'<rect x="440" y="858" width="880" height="74" rx="10" fill="#f6f4ee" stroke="#c9c2b0" stroke-width="2"/>')
    o.append(f'<line x1="452" y1="{PY}" x2="1305" y2="{PY}" stroke="#e3a1ad" stroke-width="8" stroke-linecap="round"/>')
    o.append(f'<line x1="452" y1="{NY}" x2="1305" y2="{NY}" stroke="#a9b6c8" stroke-width="8" stroke-linecap="round"/>')
    o.append(T(1312, PY + 5, 'P+ 5 V', 13, C['v5'], 700) + T(1312, NY + 5, 'N− GND', 13, C['gnd'], 700))
    o.append(T(452, 952, 'Protoboard 830 · par de trilhos superior · contatos 1–25 da metade esquerda (desenho fora de escala; vale o número do contato)', 12, C['sub']))
    for w in allw:
        if w['pts'][-1][1] in (PY, NY) and w['name'] not in ('USB', 'P4'):
            lab = w['dst'].replace('Protoboard ', '')
            left = w['name'] == 'UNO 5V'
            o.append(T(w['pts'][-1][0] + (-6 if left else 6), 852 if w['pts'][-1][1] == PY else 924, lab, 11, w['color'], 700, 'end' if left else 'start'))
    # fontes
    if v == 'B':
        o.append(f'<rect x="20" y="740" width="230" height="78" rx="12" fill="#eef1f4" stroke="#8b95a1" stroke-width="2"/>')
        o.append(T(32, 764, 'Power bank 5 V', 15, C['ink'], 700) + T(32, 784, '≥ 5 000 mAh · saída USB-A', 12, C['sub']) + T(32, 804, 'liga/desliga = encaixar o cabo', 12, C['sub'], 400, 'start', True))
        o.append(f'<rect x="80" y="640" width="190" height="76" rx="12" fill="#fff" stroke="{C["v9"]}" stroke-width="2" stroke-dasharray="6 5"/>')
        o.append(T(92, 662, 'Reserva: 6 × AA = 9 V', 14, C['ink'], 700) + T(92, 682, 'chave no fio + → plug P4', 12, C['sub']) + T(92, 702, 'uma fonte por vez', 12, C['v9'], 700, 'start', True))
    else:
        o.append(f'<rect x="20" y="700" width="230" height="78" rx="12" fill="#eef1f4" stroke="#8b95a1" stroke-width="2"/>')
        o.append(T(32, 724, 'Computador (USB)', 15, C['ink'], 700) + T(32, 744, 'gravar e ler o Monitor Serial', 12, C['sub']) + T(32, 764, 'depois do upload é opcional', 12, C['sub'], 400, 'start', True))
    for w in allw:
        dash = ' stroke-dasharray="10 6"' if w.get('dash') else ''
        o.append(f'<path d="{path_d(w)}" fill="none" stroke="{w["color"]}" stroke-width="{w.get("width", 4)}" stroke-linejoin="round" stroke-linecap="round"{dash}/>')
        for p in (w['pts'][0], w['pts'][-1]):
            o.append(f'<circle cx="{p[0]}" cy="{p[1]}" r="4.5" fill="{w["color"]}"/>')
    # legenda
    ly = 1000
    o.append(T(48, ly, 'CORES DOS JUMPERS POR FUNÇÃO', 14, C['sub'], 700))
    items = [('trig', 'TRIG · disparo'), ('echo', 'ECHO · eco'), ('v5', '5 V'), ('gnd', 'GND comum'), ('led', 'comando dos LEDs')]
    items += [('usb', 'cabo USB'), ('v9', '9 V das pilhas')] if v == 'B' else [('usb', 'cabo USB')]
    xx = 48
    for k, lab in items:
        o.append(f'<line x1="{xx}" y1="{ly+26}" x2="{xx+40}" y2="{ly+26}" stroke="{C[k]}" stroke-width="5" stroke-linecap="round"/>' + T(xx + 48, ly + 31, lab, 14, C['ink'], 600)); xx += 190
    o.append(T(48, ly + 60, 'Salto ⌒ no fio de GND = o jumper passa por cima do trilho P+ sem tocar nele. Nenhum fio cruza outro fio.', 13, C['sub']))
    ty = ly + 96
    o.append(T(68, ty, 'COMPONENTE E PINO', 14, C['sub'], 700) + T(900, ty, 'CONTATO DE DESTINO', 14, C['sub'], 700))
    order = ['A trig', 'A echo', 'A vcc', 'A gnd', 'B trig', 'B echo', 'B vcc', 'B gnd', 'C trig', 'C echo', 'C vcc', 'C gnd',
             'UNO 5V', 'UNO GND', 'LED A', 'cat A', 'LED B', 'cat B', 'LED C', 'cat C', 'UNO GND dig', 'USB', 'P4']
    by = {w['name']: w for w in allw}
    yy = ty + 14
    for i, n in enumerate([n for n in order if n in by]):
        w = by[n]
        o.append(f'<rect x="48" y="{yy}" width="{W-96}" height="36" rx="7" fill="{"#f3f7fb" if i % 2 == 0 else "#f9fafc"}"/>')
        o.append(T(64, yy + 24, w['src'], 15, C['ink'], 600))
        o.append(f'<path d="M470 {yy+18}H880" stroke="{w["color"]}" stroke-width="3"{" stroke-dasharray=\"8 5\"" if w.get("dash") else ""}/>')
        o.append(f'<rect x="580" y="{yy+5}" width="190" height="26" rx="7" fill="#fff" stroke="#dbe3ec"/>' + T(675, yy + 23, w['func'], 13, w['color'], 700, 'middle'))
        o.append(T(900, yy + 24, w['dst'], 15, C['ink'], 600))
        yy += 40
    notes = ['LED: perna longa (anodo) no resistor de 300 Ω; perna curta (catodo) no GND. Corrente ≈ 6–10 mA por LED.',
             'Pinos D2–D7 iguais à montagem com servo. D9 deixou de ser servo e virou LED A; D10 e D11 são novos.',
             'Na UNO real os pinos ficam na ordem 11, 10, 9 da esquerda para a direita; por isso LED C fica à esquerda e LED A à direita.',
             'Resistores e catodos numa mini protoboard atrás da rosa (ou na matriz livre da protoboard 830, com jumpers macho-fêmea).',
             'Tinkercad: A = tinkercad.com/things/45OkR0UliSD · B = tinkercad.com/things/hmuALp1Ltpg (privados da conta do grupo).']
    if v == 'B':
        notes.append('Uma fonte por vez: power bank no USB OU pilhas no P4. Os sensores recebem 5 V pelo pino 5V da UNO.')
    for n in notes:
        yy += 26; o.append(T(48, yy, n, 13, C['sub']))
    o.append('</g></svg>')
    return '\n'.join(o), bad, yy

import re
CUT = 975   # acima: vista de montagem; abaixo: mapa de ligacoes (mesmo padrao das praticas de 18/11)
for v, folder in (('A', 'A-sem-motor'), ('B', 'B-sem-motor-sem-computador')):
    svg, bad, last = build(v)
    m = re.search(r'width="(\d+)" height="(\d+)" viewBox="0 0 \d+ \d+"', svg)
    full_h = int(m.group(2))
    nlig = len([w for w in wires]) + (2 if v == 'B' else 1)
    # Vista-de-montagem.svg: so o desenho
    vista = svg.replace(m.group(0), f'width="{W}" height="{CUT}" viewBox="0 0 {W} {CUT}"', 1)
    vista = vista.replace('<title id="title">', '<title id="title">Vista de montagem · ', 1)
    open(f'{OUT}/{folder}/Vista-de-montagem.svg', 'w', encoding='utf-8').write(vista)
    # Mapa-de-ligacoes.svg: so a legenda e a tabela por contato
    top = 860; mh = full_h - top
    mapa = svg.replace(m.group(0), f'width="{W}" height="{mh}" viewBox="0 {top} {W} {mh}"', 1)
    head = (f'<rect x="0" y="{top}" width="{W}" height="112" fill="#edf2f7"/>'
            f'<text x="48" y="{top+40}" font-size="14" fill="{C["sub"]}" font-weight="700" font-family="{FONT}">BÚSSOLA DE FLUXO URBANO  /  GRUPO 12  /  VARIANTE {v}</text>'
            f'<text x="48" y="{top+76}" font-size="28" fill="{C["ink"]}" font-weight="700" font-family="{FONT}">Mapa das {nlig} ligações</text>')
    mapa = mapa.replace('</g></svg>', '</g>' + head + '</svg>')
    mapa = mapa.replace('<title id="title">', '<title id="title">Mapa de ligações · ', 1)
    open(f'{OUT}/{folder}/Mapa-de-ligacoes.svg', 'w', encoding='utf-8').write(mapa)
    print(v, 'cruzamentos:', len(bad), bad[:6], 'ultima linha y =', last, 'ligacoes =', nlig)
