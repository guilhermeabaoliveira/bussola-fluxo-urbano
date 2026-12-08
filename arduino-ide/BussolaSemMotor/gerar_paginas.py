"""Gera A-sem-motor/index.html e B-sem-motor-sem-computador/index.html no visual do portal.

Usa ../../../portal.css (noite, placas de papel, fonte Archivo, botões em pílula),
o mesmo cabeçalho e rodapé do index.html da raiz. Uso: python gerar_paginas.py
"""
from pathlib import Path
from html import escape

HERE = Path(__file__).resolve().parent
CSS = '../../../portal.css'
HOME = '../../../index.html'

EXTRA = """<style>
.pratica .section-head{display:block;padding-top:28px}
.pratica h1{font-size:clamp(34px,5.4vw,64px);margin:0 0 14px}
.pratica .lead{color:var(--night-mute);font-size:17px;max-width:70ch}
.pratica .arduino-practice{margin-top:18px}
.pratica .arduino-practice h2{font-size:clamp(22px,2vw,30px);margin-bottom:10px}
.pratica .sketch-links{margin:14px 0 4px}
.pratica .arduino-practice figure{max-width:none;margin:14px 0 0}
.pratica .tabela{overflow-x:auto;margin-top:10px;-webkit-overflow-scrolling:touch}
.pratica table{border-collapse:collapse;width:100%;font-size:15px;color:var(--ink)}
.pratica th,.pratica td{border-bottom:1px solid var(--rule);padding:9px 10px 9px 0;text-align:left;vertical-align:top}
.pratica th{font-weight:700;font-size:13.5px;color:var(--mute);text-transform:lowercase}
.pratica code{font-size:.92em;overflow-wrap:anywhere}
.pratica .rotas{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 0;padding:0;list-style:none}
.pratica .rotas li{border-top:5px solid var(--c);background:var(--wash);padding:8px 12px;border-radius:3px;font-weight:700;color:var(--ink);font-size:14.5px}
.pratica main p{overflow-wrap:anywhere}
@media(max-width:640px){.pratica table,.pratica tbody,.pratica tr,.pratica td{display:block;width:100%}.pratica tr:first-child{display:none}.pratica tr{border-bottom:1px solid var(--rule);padding:10px 0}.pratica td{border:0;padding:2px 0}.pratica td::before{content:attr(data-label);display:block;font-size:12.5px;font-weight:700;color:var(--mute);text-transform:lowercase}.pratica td:first-child{font-weight:700}.pratica td:first-child::before{display:none}}
.pratica main{padding-bottom:56px}
</style>"""

def links(items):
    return '<nav class="sketch-links" aria-label="Arquivos da prática">' + ''.join(
        f'<a class="secondary" href="{h}"{" download" if d else ""}>{escape(t)} <span aria-hidden="true">{"↓" if d else "↗"}</span></a>' for t, h, d in items) + '</nav>'

def table(rows, head=('Origem', 'Destino', 'Função')):
    return ('<div class="tabela"><table><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr>' +
            ''.join('<tr>' + ''.join(f'<td data-label="{h}">{escape(c)}</td>' for h, c in zip(head, r)) + '</tr>' for r in rows) + '</table></div>')

CONTATOS = [
    ('HC-SR04 A VCC', 'P+3', '5 V sensores'), ('HC-SR04 A GND', 'N−9', 'GND'), ('HC-SR04 A TRIG', 'UNO D2', 'Sinal'), ('HC-SR04 A ECHO', 'UNO D3', 'Sinal'),
    ('HC-SR04 B VCC', 'P+10', '5 V sensores'), ('HC-SR04 B GND', 'N−16', 'GND'), ('HC-SR04 B TRIG', 'UNO D4', 'Sinal'), ('HC-SR04 B ECHO', 'UNO D5', 'Sinal'),
    ('HC-SR04 C VCC', 'P+17', '5 V sensores'), ('HC-SR04 C GND', 'N−23', 'GND'), ('HC-SR04 C TRIG', 'UNO D6', 'Sinal'), ('HC-SR04 C ECHO', 'UNO D7', 'Sinal'),
    ('UNO 5 V', 'P+1', '5 V sensores'), ('UNO GND', 'N−2', 'GND'),
    ('UNO D9 → resistor 300 Ω', 'LED A, perna longa', 'Comando do LED'), ('UNO D10 → resistor 300 Ω', 'LED B, perna longa', 'Comando do LED'),
    ('UNO D11 → resistor 300 Ω', 'LED C, perna longa', 'Comando do LED'), ('Pernas curtas dos LEDs', 'Barramento GND da rosa', 'GND'),
    ('UNO GND (ao lado do 13)', 'Barramento GND da rosa', 'GND'),
]
ROTAS = '<ul class="rotas" aria-label="LEDs por rota"><li style="--c:var(--A)">A · D9</li><li style="--c:var(--B)">B · D10</li><li style="--c:var(--C)">C · D11</li></ul>'

def page(v):
    if v == 'A':
        k, pdf, tk, anchor = 'A-sem-motor', 'Bussola-sem-motor-Codigo-e-montagem-07dez2026.pdf', '45OkR0UliSD', 'sem-motor'
        title = 'Três sensores e LEDs, sem motor'
        eyebrow = 'Montagem Arduino · sem motor'
        lead = ('Mesmos três HC-SR04 de quatro pinos e mesma contagem da montagem com servo. O ponteiro com motor vira três LEDs, '
                'um na seta de cada rota, cada um com resistor de 300 Ω. Não precisa de fonte separada.')
        diferencial = ('<strong>Diferencial:</strong> três sensores + três LEDs, sem motor; alimentação pelo USB do computador. '
                       'O Arduino faz a leitura e decide qual LED acender. O computador permite gravar o sketch e acompanhar o Monitor Serial; não faz a decisão.')
        tinker = ('Cópia do circuito de três sensores de 18/11, com o servo trocado por LEDs. Compilada e simulada em 06 e 07/12/2026. '
                  'Com <code>MODO_MAQUETE=true</code>, cada passagem acendeu o LED da rota na hora (A, B e C).')
        cap_png = 'Captura do editor Tinkercad, 07/12/2026.'
        alt_png = 'Circuito sem motor no Tinkercad, com três LEDs e resistores na protoboard'
        alt_vista = 'Vista de bancada de três HC-SR04, Arduino UNO na orientação real e três LEDs com resistores, com fios por função sem cruzamentos.'
        extra_blocks = ''
        contatos = ('<p>P+ e N− são os trilhos positivo dos sensores e GND comum, com contatos numerados da esquerda para a direita na vista superior. '
                    'Não confundir com as colunas a–j.</p>' + table(CONTATOS) +
                    '<p>Use a primeira metade dos trilhos e confira a continuidade antes de ligar. Na UNO real os pinos ficam na ordem 11, 10, 9 da esquerda '
                    'para a direita: por isso o LED C fica à esquerda e o LED A à direita na protoboard.</p>')
        estado = ('Compilado e simulado no Tinkercad. Ainda não gravado numa placa real nem testado na bancada. A simulação ideal não reproduz ecos '
                  'entre rotas nem o brilho dos LEDs com a luz do evento. Os alvos representam passagens; o sensor não classifica pessoas.')
    else:
        k, pdf, tk, anchor = 'B-sem-motor-sem-computador', 'Bussola-sem-motor-sem-computador-Codigo-e-montagem-07dez2026.pdf', 'hmuALp1Ltpg', 'sem-computador'
        title = 'Sem motor e sem computador'
        eyebrow = 'Montagem Arduino · para o evento'
        lead = ('Mesma fiação da versão sem motor. O programa fica gravado na placa e roda sozinho: power bank no USB, ou 6 pilhas AA (9 V) '
                'com chave no conector P4. Sem computador, os LEDs fazem uma varredura ao ligar, piscam até PRONTO, e o LED “L” (D13) mostra se está rodando ou em falha.')
        diferencial = ('<strong>Diferencial:</strong> três sensores + três LEDs, sem motor e sem computador durante a demonstração. '
                       'O power bank fornece energia pelo USB; o próprio Arduino executa o programa já gravado. Não há IA, câmera ou conexão com a nuvem nesta montagem.')
        tinker = ('Igual à versão sem motor, com bateria de 9 V → chave → Vin. Compilada e simulada em 06 e 07/12/2026. Com <code>MODO_MAQUETE=true</code>, '
                  'cada passagem acendeu o LED da rota na hora (A, C e B). O Tinkercad não tem power bank e mantém a placa ligada de qualquer jeito: '
                  'a simulação não prova autonomia.')
        cap_png = 'Captura do editor Tinkercad, 07/12/2026. A bateria de 9 V com chave representa a reserva de 6 pilhas AA.'
        alt_png = 'Circuito sem computador no Tinkercad, com bateria de 9 V e chave ligadas ao Vin'
        alt_vista = 'Vista de bancada de três HC-SR04, Arduino UNO, três LEDs, power bank no USB e reserva de pilhas no P4, com fios por função sem cruzamentos.'
        alim = table([
            ('Power bank 5 V (principal)', 'Saída USB-A → cabo USB A–B do kit → UNO', 'Encaixar ou soltar o cabo', '~45 a 70 h com 10 000 mAh (consumo ~80 a 130 mA)'),
            ('6 pilhas AA = 9 V (reserva)', '+ → chave → plug P4 (centro +) · − → corpo do P4', 'Chave gangorra no fio +', '~15 a 25 h (estimativa)'),
        ], head=('Opção', 'Ligação', 'Interruptor', 'Autonomia estimada'))
        extra_blocks = (f'<article class="arduino-practice" aria-labelledby="alim"><h2 id="alim">Alimentação</h2>{alim}'
                        '<p>Use uma fonte por vez. Teste o power bank por 30 min com a montagem: alguns desligam sozinhos com consumo baixo.</p></article>')
        contatos = ('<p>Igual à <a href="../A-sem-motor/index.html"><u>versão sem motor</u></a>: sensores em D2–D7; trilhos P+1/N−2 (UNO), P+3/N−9 (A), '
                    'P+10/N−16 (B), P+17/N−23 (C); LEDs A, B e C em D9, D10 e D11 com 300 Ω; GND ao lado do 13 no barramento dos catodos.</p>')
        estado = 'Compilado e simulado no Tinkercad. Ainda não gravado numa placa real nem testado na bancada. A autonomia é estimada, não medida.'
    nav = links([
        ('Baixar .ino', f'{k}.ino', True),
        ('Código copiável e montagem', f'{HOME}#{anchor}', False),
        ('Mapa das ligações', 'Mapa-de-ligacoes.svg', False),
        ('Guia da prática', 'GUIA.md', False),
        ('PDF de código e montagem', pdf, False),
        ('Lista de materiais', 'lista-de-materiais.csv', False),
        ('Abrir Tinkercad', f'https://www.tinkercad.com/things/{tk}/editel', False),
    ])
    memoria = ('<article class="arduino-practice" aria-labelledby="memoria"><h2 id="memoria">O que fica guardado na placa</h2>'
               '<p>O microcontrolador do Arduino UNO é o “cérebro” desta montagem. O sketch compilado fica na memória flash e continua gravado ao desligar. '
               'As leituras, contagens e a rota atual ficam na RAM: são reiniciadas quando a placa desliga ou reinicia. '
               'O código atual não grava histórico em EEPROM, cartão de memória ou internet.</p>'
               '<p>Na configuração padrão <code>MODO_MAQUETE=true</code>, cada passagem acende o LED da rota detectada. '
               'A janela de 10 s continua produzindo o relatório Serial; não é um arquivo de histórico. '
               'Guardar dados após desligar seria uma função adicional, ainda não implementada.</p></article>')
    return f'''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>Bússola · {escape(title.lower() if False else title)}</title><link rel="stylesheet" href="{CSS}">{EXTRA}</head>
<body class="pratica"><header class="top"><a class="brand" href="{HOME}"><span class="compass" aria-hidden="true">✦</span> BÚSSOLA <span>DE FLUXO URBANO</span></a><span class="tag">GRUPO 12 · MATERIAL DA EQUIPE</span></header>
<main><section class="section-head"><span class="eyebrow">{escape(eyebrow)}</span><h1>{escape(title)}</h1><p class="lead">{diferencial}</p><p class="lead">{escape(lead)}</p>{ROTAS}</section>
<article class="arduino-practice" aria-labelledby="arquivos"><h2 id="arquivos">Arquivos e simulação</h2><p>{tinker}</p>{nav}
<figure><a href="Vista-de-montagem.svg"><img src="Vista-de-montagem.svg" alt="{escape(alt_vista)}" width="1440" height="975"></a><figcaption>Montagem em desenho vetorial (SVG), nítida ao ampliar. Clique para abrir em tamanho livre. Este esquema é distinto da captura do Tinkercad preservada abaixo.</figcaption></figure>
<details><summary>Ver captura do Tinkercad</summary><figure><a href="Montagem-exportada-Tinkercad.png"><img src="Montagem-exportada-Tinkercad.png" alt="{escape(alt_png)}" loading="lazy"></a><figcaption>{escape(cap_png)}</figcaption></figure>
<figure><a href="Tinkercad-modo-maquete-A.jpg"><img src="Tinkercad-modo-maquete-A.jpg" alt="Simulação: passagem na rota A acende o LED da direita na hora" loading="lazy"></a><figcaption>Simulação no modo maquete: passagem em A, LED A aceso.</figcaption></figure></details></article>
{memoria}{extra_blocks}<article class="arduino-practice" aria-labelledby="contatos"><h2 id="contatos">Mapa de contatos</h2>{contatos}</article>
<article class="arduino-practice" aria-labelledby="estado"><h2 id="estado">Estado dos testes</h2><p>{escape(estado)}</p></article>
</main><footer><span>GRUPO 12 · PROJETOS I · 2026.2</span><p>Modelo didático da montagem. A simulação não substitui os ensaios físicos dos sensores e do mecanismo.</p></footer></body></html>
'''

for v, folder in (('A', 'A-sem-motor'), ('B', 'B-sem-motor-sem-computador')):
    (HERE / folder / 'index.html').write_text(page(v), encoding='utf-8', newline='\n')
    print(folder, 'index.html')
