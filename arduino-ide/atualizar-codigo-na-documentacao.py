"""Sincroniza os blocos copiáveis com os dois sketches oficiais do projeto."""

import argparse
from html import escape
from pathlib import Path


ARDUINO = Path(__file__).resolve().parent
ROOT = ARDUINO.parent
SKETCHES = ('TesteHCSR04', 'BussolaFluxoUrbano',
            'BussolaSemMotor/A-sem-motor', 'BussolaSemMotor/B-sem-motor-sem-computador')


def replace_code(document, sketch, rendered_code):
    start = f'<!-- sketch:{sketch} -->'
    end = '<!-- /sketch -->'
    before, section, remainder = document.partition(start)
    _, closing, after = remainder.partition(end)
    if not section or not closing or start in after:
        raise ValueError(f'Marcadores ausentes ou duplicados para {sketch}')
    return f'{before}{start}\n{rendered_code}\n{end}{after}'


def synchronize(check):
    files = {path: path.read_text(encoding='utf-8') for path in (
        ROOT / 'README.md', ROOT / 'index.html',
    )}
    updated = files.copy()

    for sketch in SKETCHES:
        folder, sketch = sketch, sketch.rsplit('/', 1)[-1]
        source = (ARDUINO / folder / f'{sketch}.ino').read_text(encoding='utf-8').replace('\r\n', '\n')
        markdown = f'```cpp\n{source.removesuffix(chr(10))}\n```'
        html = (
            f'<pre tabindex="0" aria-label="Código do sketch {sketch}">'
            f'<code id="codigo-{sketch}">{escape(source, quote=False)}</code></pre>'
        )
        for path, rendered in zip(files, (markdown, html)):
            updated[path] = replace_code(updated[path], sketch, rendered)

    modified = [path for path in files if files[path] != updated[path]]
    if check and modified:
        print('Código desatualizado em: ' + ', '.join(path.name for path in modified))
        return 1
    for path in modified:
        path.write_text(updated[path], encoding='utf-8', newline='\n')
    print('Os blocos copiáveis correspondem aos sketches .ino.')
    return 0


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Confere os blocos sem gravar.')
    raise SystemExit(synchronize(parser.parse_args().check))
