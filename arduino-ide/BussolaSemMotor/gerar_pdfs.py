"""Gera os PDFs de código e montagem das variantes sem motor.

Mesmo layout dos PDFs de 18/11 (work/build-arduino-pdfs.py): páginas de código com
numeração de linhas e uma página final "Montagem e teste".
Uso: python gerar_pdfs.py   (requer reportlab e pymupdf)
"""
import re
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
import fitz

HERE = Path(__file__).resolve().parent
W, H = A4
DATA = '07/12/2026'

def color(h): return HexColor(h)
def txt(c, x, y, s, size=10, ink='#26373d', font='Helvetica'):
    c.setFillColor(color(ink)); c.setFont(font, size); c.drawString(x, y, s)
def box(c, x, y, w, h, ink):
    c.setFillColor(color(ink)); c.roundRect(x, y, w, h, 6, stroke=0, fill=1)
def head(c, title, subtitle):
    txt(c, 36, H - 40, title, 20, '#007d8d', 'Helvetica-Bold')
    txt(c, 36, H - 61, subtitle, 10)
def foot(c, p):
    c.setStrokeColor(color('#c9d7da')); c.line(36, 35, W - 36, 35)
    txt(c, 36, 22, f'Projetos I  |  Grupo 12  |  Sistemas Digitais  |  {DATA}', 8, '#57696f')
    txt(c, W - 52, 22, str(p), 8)
def notes(c, y, title, items):
    txt(c, 36, y, title, 12, '#007d8d', 'Helvetica-Bold'); y -= 17
    for item in items:
        for row in simpleSplit(item, 'Helvetica', 10, W - 72):
            txt(c, 36, y, row); y -= 14
        y -= 6
    return y

KW = re.compile(r'\b(const|bool|byte|int|unsigned|long|void|struct|if|else|for|return|true|false)\b')
def code_rows(source):
    rows = []
    for line in source.split('\n'):
        cells = []
        cpos = line.find('//')
        for i, ch in enumerate(line):
            if cpos >= 0 and i >= cpos: ink = '#a5b8c0'
            else: ink = '#e8f1f3'
            cells.append([ch, ink])
        if cpos != 0:
            code = line if cpos < 0 else line[:cpos]
            for m in KW.finditer(code):
                for i in range(m.start(), m.end()): cells[i][1] = '#66d5e3'
            for m in re.finditer(r'\b\d+UL?\b|\b\d+\b', code):
                for i in range(m.start(), m.end()): cells[i][1] = '#b4d980'
            for m in re.finditer(r'"[^"]*"', code):
                for i in range(m.start(), m.end()): cells[i][1] = '#ffd48a'
        rows.append(cells)
    if rows and not rows[-1]: rows.pop()
    return [(str(n) if i == 0 else '+', row[i:i + 102]) for n, row in enumerate(rows, 1) for i in range(0, max(1, len(row)), 102)]

def draw_code(c, rows, name):
    top = H - 77; bottom = top - 27 - len(rows) * 11.4
    box(c, 36, bottom, W - 72, top - bottom, '#1e282b'); box(c, 36, top - 23, W - 72, 23, '#152023')
    txt(c, 47, top - 15, name, 8, '#e8f1f3', 'Courier')
    for i, (line, row) in enumerate(rows):
        y = top - 35 - i * 11.4
        txt(c, 46, y, line, 7.2, '#a5b8c0', 'Courier'); x = 74
        for ch, h in row:
            txt(c, x, y, ch, 7.45, h, 'Courier'); x += 4.47
    return bottom

def wiring(c, variant):
    box(c, 36, 470, W - 72, 291, '#f1f6f7')
    for i, (route, trig, echo) in enumerate([('A', 'D2', 'D3'), ('B', 'D4', 'D5'), ('C', 'D6', 'D7')]):
        y = 717 - 40 * i
        box(c, 52, y - 15, 125, 32, '#087e93'); txt(c, 62, y - 3, f'UNO  {trig} / {echo}', 11, '#ffffff', 'Helvetica-Bold')
        txt(c, 191, y + 3, 'TRIG / ECHO', 9); c.setStrokeColor(color('#087e93')); c.line(178, y - 5, 316, y - 5)
        box(c, 318, y - 15, 223, 32, '#dcebee'); txt(c, 330, y - 3, f'HC-SR04 {route}', 11, '#26373d', 'Helvetica-Bold')
    for i, (pin, led) in enumerate([('D9', 'LED A (direita)'), ('D10', 'LED B (meio)'), ('D11', 'LED C (esquerda)')]):
        y = 597 - 26 * i
        txt(c, 53, y, f'{pin} → resistor 300 Ω → perna longa do {led}; perna curta → GND', 10, '#5b3b8c')
    txt(c, 53, 509, '5 V da UNO → VCC dos três sensores. GND da UNO, sensores e LEDs em comum.', 10, '#9f2937')
    if variant == 'A':
        txt(c, 53, 489, 'Alimentação: USB do computador para gravar e ler o Monitor Serial.', 10)
    else:
        txt(c, 53, 489, 'Alimentação: power bank no USB, ou 6 pilhas AA (9 V) com chave no conector P4.', 10)

def make(variant):
    folder = 'A-sem-motor' if variant == 'A' else 'B-sem-motor-sem-computador'
    name = folder
    title = 'Bússola de Fluxo Urbano'
    subtitle = ('Três HC-SR04 e três LEDs, sem motor' if variant == 'A'
                else 'Três HC-SR04 e três LEDs, sem motor e sem computador')
    pdf_name = ('Bussola-sem-motor-Codigo-e-montagem-07dez2026.pdf' if variant == 'A'
                else 'Bussola-sem-motor-sem-computador-Codigo-e-montagem-07dez2026.pdf')
    path = HERE / folder / pdf_name
    src = (HERE / folder / f'{name}.ino').read_text(encoding='utf-8-sig').replace('\r\n', '\n')
    rows = code_rows(src)
    chunks = [rows[i:i + 49] for i in range(0, len(rows), 49)]
    c = canvas.Canvas(str(path), pagesize=A4); c.setTitle(title + ' | ' + subtitle)
    for n, chunk in enumerate(chunks, 1):
        head(c, title, subtitle + f'  |  Código {n}/{len(chunks)}')
        draw_code(c, chunk, name + '.ino'); foot(c, n); c.showPage()
    head(c, 'Montagem e teste', 'Arduino UNO + três sensores + três LEDs' + ('' if variant == 'A' else ' + alimentação própria'))
    wiring(c, variant)
    como = [
        '1. O Arduino alterna A, B e C com pelo menos 61 ms entre disparos. Duas amostras estáveis confirmam a mudança de estado: presença até 9 cm, livre a partir de 12 cm.',
        '2. MODO_MAQUETE = true: a cada passagem contada, o LED da rota acende na hora. A janela de 10 s continua contando e imprime o relatório na Serial, sem mudar o LED.',
        '3. MODO_MAQUETE = false (escala real): o LED só muda quando a janela de 10 s fecha, com a rota de maior contagem. Neutro = todos apagados.',
    ]
    if variant == 'B':
        como.append('4. Sem computador: varredura A → B → C ao ligar, os três LEDs piscam até PRONTO, e o LED "L" (D13) pisca 1 vez por segundo, ou rápido se algum sensor estiver em falha.')
    y = notes(c, 448, 'Como funciona', como)
    teste = ['Comece com as três rotas livres (anteparos a 14 cm) e aguarde PRONTO. Passe um alvo a 8 cm em A: o LED A acende na hora. Repita em C e em B.']
    teste.append('Monitor Serial a 9600 baud: linhas EVENTO a cada passagem e o relatório A= B= C= a cada 10 s.' if variant == 'A'
                 else 'Ligue o power bank e deixe rodando 30 min para conferir que ele não desliga com cerca de 80 mA.')
    y = notes(c, y - 8, 'Teste na bancada', teste)
    assert notes(c, y - 8, 'Estado da verificação', [
        'Compilado e simulado no Tinkercad em 06 e 07/12/2026 (LED seguiu cada passagem). Gravação em placa real e ensaio físico pendentes.']) > 44
    foot(c, len(chunks) + 1); c.save()
    doc = fitz.open(path)
    assert len(doc) == len(chunks) + 1 and 'Montagem e teste' in doc[-1].get_text()
    for page in doc:
        assert all(b[0] >= 30 and b[2] <= W - 29 and b[3] <= H for b in page.get_text('blocks'))
    print(path.name, len(doc), 'páginas')

make('A'); make('B')
