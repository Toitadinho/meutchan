# embute scripts e css nas páginas da pasta publicada (cada página vira um arquivo só, não mistura versões)
import re, sys, os
R = sys.argv[1]
def T(p): return open(os.path.join(R, p), encoding='utf8').read()
for n in ['pet.html', 'gacha.html', 'lontra.html', 'fazenda.html', 'index.html']:
    h = T(n); k = [0]
    def js(m):
        if not os.path.isfile(os.path.join(R, m[1])): return m[0]
        k[0] += 1; return '<script>' + T(m[1]).replace('</script', '<\\/script') + '</script>'
    def css(m):
        if '/' in m[1] or not os.path.isfile(os.path.join(R, m[1])): return m[0]  # css em pasta tem caminho relativo
        k[0] += 1; return '<style>' + T(m[1]) + '</style>'
    h = re.sub(r'<script src="([^"?#]+)[^"]*"></script>', js, h); h = re.sub(r'<link rel="stylesheet" href="([^"?#]+)[^"]*">', css, h)
    open(os.path.join(R, n), 'w', encoding='utf8').write(h); print(n, k[0], 'embutidos', len(h))
