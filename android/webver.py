# gera assets/version.json: versão do "miolo" + sha256 de cada arquivo
import hashlib, json, os, sys
root = sys.argv[1]; web = int(sys.argv[2]); min_apk = int(sys.argv[3]) if len(sys.argv) > 3 else 0
files = {}
for d, _, fs in os.walk(root):
    for f in fs:
        p = os.path.relpath(os.path.join(d, f), root).replace(os.sep, '/')
        if p == 'version.json': continue
        files[p] = hashlib.sha256(open(os.path.join(d, f), 'rb').read()).hexdigest()
# as páginas ficam por último: se dois downloads se atropelarem no celular, são elas que sobrevivem
LAST = ['pet.html', 'gacha.html', 'lontra.html', 'fazenda.html', 'index.html']
FIRST = ['inteiro.txt']  # primeiro da lista: se faltar no celular, a instalação ficou pela metade
open(os.path.join(root, 'inteiro.txt'), 'w').write(str(web)); files['inteiro.txt'] = hashlib.sha256(str(web).encode()).hexdigest()
files = {**{k: files[k] for k in FIRST}, **{k: v for k, v in files.items() if k not in LAST}, **{k: files[k] for k in LAST if k in files}}
out = {'web': web, 'minApk': min_apk, 'files': files}
if len(sys.argv) > 5: out['apk'] = {'code': int(sys.argv[4]), 'url': sys.argv[5]}
json.dump(out, open(os.path.join(root, 'version.json'), 'w'), separators=(',', ':'))
print('version.json', web, len(files), 'arquivos')
