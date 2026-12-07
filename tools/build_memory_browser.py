"""Generate classic browser scripts, avoiding file:// ES-module restrictions.
Run from any directory after editing the original JS modules.
"""
from pathlib import Path
import re
root = Path(__file__).resolve().parents[1] / 'demos' / 'memory-canvas'
jquery = (root / 'library/jquery-4.0.0.slim.module.min.js').read_text()
jquery = jquery.replace('export default e;export{e as jQuery,e as $};', 'window.MemoryJQuery=e;')
assert 'export' not in jquery[-100:]
(root / 'library/jquery.browser.js').write_text(jquery)
core = (root / 'js/memory.js').read_text().replace('export ', '')
exports = 'get gameItems(){return gameItems;},clickCard,selectCards,startGame,initCard,saveGame'
(root / 'js/memory.browser.js').write_text('/* Generated from memory.js. */\nwindow.MemoryGame = (() => {\n' + core + '\nreturn {' + exports + '};\n})();\n')
for name in ['canvasgame', 'game', 'options', 'load']:
    source = (root / f'js/{name}.js').read_text()
    source = re.sub(r'^import[^\n]*\n', '', source, flags=re.M)
    source = re.sub(r'\bgameItems\b', 'window.MemoryGame.gameItems', source)
    preamble = 'const $ = window.MemoryJQuery;\n'
    if name in ['canvasgame', 'game']:
        preamble += 'const {clickCard,selectCards,startGame,initCard,saveGame}=window.MemoryGame;\n'
    (root / f'js/{name}.browser.js').write_text('/* Generated classic-script build. */\n(() => {\n' + preamble + source + '\n})();\n')
for name in ['canvasgame', 'game', 'options', 'load']:
    path = root / f'html/{name}.html'
    html = path.read_text()
    scripts = '<script defer src="../library/jquery.browser.js"></script>'
    if name in ['canvasgame', 'game']:
        scripts += '<script defer src="../js/memory.browser.js"></script>'
    scripts += f'<script defer src="../js/{name}.browser.js?v=4"></script>'
    html = re.sub(r'<script\b[^>]*src="../js/' + name + r'\.js"[^>]*>\s*</script>', scripts, html)
    path.write_text(html)
print('Classic Memory Canvas builds generated')
