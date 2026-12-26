"""Ugrađuje Stockfish (.js i .wasm) u stockfish-ugradeni.js, da igra radi i s file://.
Pokreni ponovno samo nakon zamjene engine datoteka: python ugradi.py"""
import base64, json, pathlib
D = pathlib.Path(__file__).parent
N = 'stockfish-19-lite-single'
js = (D / f'{N}.js').read_text(encoding='utf-8')
wasm = base64.b64encode((D / f'{N}.wasm').read_bytes()).decode()
lic = js[:js.index('*/') + 2]
(D / 'stockfish-ugradeni.js').write_bytes((
    f"{lic}\n// Generirano skriptom ugradi.py iz {N}.js i {N}.wasm. Tekst licence: COPYING.txt\n"
    f"window.SF={{js:{json.dumps(js)},wasm:'{wasm}'}};dispatchEvent(new Event('sf'));\n").encode('utf-8'))
