"""The sketch page as one file, everything inside it: python3 art/glass-3d/samle.py <out.html> (after npm run build:produkt)"""
import base64, json, pathlib, sys
R = pathlib.Path(__file__).parents[2]
u = lambda g, k: 'data:image/webp;base64,' + base64.b64encode((R / f'assets/glass3d/nan-3d-{g}-{k}.webp').read_bytes()).decode()
d = {g: {k: u(g, k) for k in ('etikett', 'lokk')} for g in ('pistasjel', 'cashewdrom-med-matcha', 'cashewdrom-med-jordbaer', 'cashewdrom', 'sunntella', 'mandelykke')}
js = (R / 'dist/glass3d.min.js').read_text().replace('</script', '<\\/script')
s = (R / 'art/glass-3d/side.html').read_text()
t = '<script src="../../dist/glass3d.min.js"></script>'
assert t in s
pathlib.Path(sys.argv[1]).write_text(s.replace(t, '<script>' + js + '</script><script>const F_=' + json.dumps(d) + ';window.FILER=g=>F_[g]</script>'))
