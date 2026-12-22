/* ===== Peças do Gatchan: bordas, banners e ícones em 3D (imagem no app, animação baixada uma vez e guardada) =====
   Usado pelo gacha.html (loja, cartão, coleção) e pelo index.html (pins do mapa, nome e chat).
   gx/<id>.webp = imagem parada. A animação mora fora da pasta web, em an1/, e só baixa quando aparece. */
(function () {
  const ANI = "bn-ondas bn-nuvens bn-bolhas bn-cerejeira bn-aurora bn-galaxia bn-chamas bn-lava bn-vapor bn-chuva bn-coracoes bn-vagalumes bn-aquario bn-janela bn-tempestade bn-holo bn-glitch bn-estrelas bn-nebulosa fr-pulso fr-bat fr-agua fr-folhas fr-neon fr-redemoinho fr-prisma fr-orbita fr-fliper fr-arco fr-bolhas fr-fogo fr-estrelinhas fr-holo fr-cometa fr-glitch8 fr-eletrico fr-coracao fr-galaxia fr-asas fr-coroa bn-natal bn-neve bn-luzes fr-pisca bn-fogos bn-champanhe fr-purpurina fr-fogos bn-confete fr-mascara fr-confete bn-coelho fr-coelho bn-beijos bn-petalas fr-rosas bn-bandeirinhas bn-fogueira fr-fogueira bn-primavera bn-lua bn-aboboras bn-nossadata bn-bolo bn-baloes bn-balao bn-cafe bn-lofi bn-medusa bn-trem bn-universo fr-headset fr-astro fr-mel fr-eclipse fr-borboletas bn-farol bn-cachoeira bn-revoada bn-camping bn-cinema bn-constela fr-dragao fr-nuvem fr-fenix fr-diamante".split(' ').reduce((o, k) => (o[k] = 1, o), {});
  const IC = {"☕":0,"😴":1,"📺":2,"🍕":3,"🤗":4,"👻":5,"🥬":6,"⏰":7,"🍿":8,"🚿":9,"🎬":10,"🍬":11,"🍳":12,"🎧":13,"🎭":14,"💌":15,"🎮":16,"🐾":17,"📸":19,"✈️":20,"🗂️":21,"🗣️":22,"💗":23,"🔎":24,"🪩":25,"🎨":26,"🧸":27,"🌙":29,"🏆":30,"💞":31,"👼":32,"🍄":33,"🐱":34,"🎤":37,"🍓":38,"🐶":36,"🍩":39,"🌵":40,"🍦":41,"🌹":42,"🦋":43,"🍀":44,"⚡":45,"🚀":46,"🔮":47,"📷":18,"🎸":48,"🦊":35,"🐼":28,"🎲":49,"👑":50,"🐉":51,"💎":52,"🔥":53,"🪐":54,"🌈":55,"🐙":56,"🌠":57,"💘":58,"🦄":59,"💍":60,"🧝":61,"🎅":62,"🎄":63,"🎁":64,"⛄":65,"🥂":66,"🎆":67,"🎉":68,"💃":69,"🪅":70,"🥚":71,"🐰":72,"🍫":73,"💋":74,"💐":75,"🤠":76,"🌽":77,"🪗":78,"🌸":79,"🌻":80,"🧙":81,"🎃":82,"🦇":83,"💑":84,"🎂":85,"🎈":86,"🛌":87,"🍟":88,"⏳":89,"🧭":90,"🛒":91,"😂":92,"🪴":93,"🎀":94,"🛡️":95,"💖":96,"🥑":97,"🐧":98,"🐢":99,"🍉":100,"🐝":101,"🎡":102,"🦦":103,"🦖":104,"🧿":105,"💝":106,"ar":107,"senha":108,"celular":113,"bicho":109,"sofa":110,"audio":111,"entrega":112,"vitoria":114,"colo":115,"lar":116,"abacaxi":117,"sapo":118,"coala":119,"picole":120,"joaninha":121,"baleia":122,"chave":123,"sereia":124,"ovni":125,"infinito":126};
  const URL_AN = 'https://raw.githubusercontent.com/Toitadinho/meutchan/main/an1/';
  const arq = id => id + (id.slice(0, 2) === 'fr' ? '.webm' : '.mp4');
  /* ---------- guarda as animações no celular ---------- */
  let bd = null; const banco = () => bd || (bd = new Promise((ok, no) => { const r = indexedDB.open('mt_pecas', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }).catch(() => { bd = null; return null; }));
  const le = async n => { const d = await banco(); if (!d) return null; return new Promise(ok => { try { const r = d.transaction('a').objectStore('a').get(n); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); } catch (e) { ok(null); } }); };
  const grava = async (n, b) => { const d = await banco(); if (!d) return; try { d.transaction('a', 'readwrite').objectStore('a').put(b, n); } catch (e) {} };
  const mem = {}, indo = {}; let fila = Promise.resolve();
  const link = (n, b) => mem[n] = URL.createObjectURL(new Blob([b], { type: n.endsWith('webm') ? 'video/webm' : 'video/mp4' }));
  async function pega(n, baixa) { if (mem[n]) return mem[n]; const b = await le(n); if (mem[n]) return mem[n]; if (b) return link(n, b); if (!baixa || navigator.onLine === false) return null;
    if (indo[n]) return indo[n]; const p = indo[n] = fila.then(async () => { if (mem[n]) return mem[n]; try { const c = new AbortController(), t = setTimeout(() => c.abort(), 45000), r = await fetch(URL_AN + n, { signal: c.signal }); if (!r.ok) { clearTimeout(t); return null; } const x = await r.arrayBuffer(); clearTimeout(t); if (x.byteLength < 2000) return null; grava(n, x); return link(n, x); } catch (e) { return null; } });
    fila = p.then(() => { delete indo[n]; }); return p; }
  /* ---------- só anima o que está na tela ---------- */
  const calmo = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const para = t => { t._on = 0; const v = t._v; t._v = null; t.classList.remove('on'); if (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} v.remove(); } };
  async function anda(t) { if (t._on || calmo()) return; t._on = 1; const u = await pega(arq(t.dataset.mv), t.dataset.q !== '1'); if (!u || !t._on || !t.isConnected || t._v) { if (!u) t._on = 0; return; }
    const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.disablePictureInPicture = true; v.src = u; t._v = v;
    v.addEventListener('playing', () => { if (t._v === v) t.classList.add('on'); }, { once: true }); v.addEventListener('loadeddata', () => v.play().catch(() => {}), { once: true }); t.appendChild(v); }
  const vis = new Set(), IO = new IntersectionObserver(l => l.forEach(e => { const t = e.target; if (e.isIntersecting && t.isConnected) { vis.add(t); anda(t); } else { vis.delete(t); para(t); if (!t.isConnected) IO.unobserve(t); } }));
  document.addEventListener('visibilitychange', () => { vis.forEach(t => { if (!t.isConnected) { vis.delete(t); para(t); return; } if (t._v) document.hidden ? t._v.pause() : t._v.play().catch(() => {}); }); });
  const anima = raiz => { vis.forEach(t => { if (!t.isConnected) { vis.delete(t); IO.unobserve(t); para(t); } }); raiz.querySelectorAll('[data-mv]').forEach(t => { if (!t._ob) { t._ob = 1; IO.observe(t); } }); };
  /* ---------- desenho ---------- */
  const temPeca = id => /^(fr|bn)-/.test(id || '') && !!TEM[id];
  const TEM = "bn-menta bn-pessego bn-ceu bn-lavanda bn-carvao bn-xadrez bn-oceano bn-floresta bn-algodao bn-morango bn-praia bn-montanha bn-noite bn-campo bn-por bn-neon bn-arco bn-pixel bn-ondas bn-nuvens bn-bolhas bn-cerejeira bn-cidade bn-aurora bn-galaxia bn-chamas bn-lava bn-vapor bn-chuva bn-coracoes bn-vagalumes bn-aquario bn-janela bn-tempestade bn-holo bn-glitch bn-estrelas bn-nebulosa bn-natal bn-neve bn-luzes bn-fogos bn-champanhe bn-confete bn-serpentina bn-ninho bn-coelho bn-beijos bn-petalas bn-bandeirinhas bn-fogueira bn-jardim bn-primavera bn-lua bn-aboboras bn-nossadata bn-bolo bn-baloes bn-girassois bn-abacate bn-piquenique bn-balao bn-cafe bn-deserto bn-lofi bn-medusa bn-trem bn-universo bn-patinhas bn-cerejas bn-donuts bn-lago bn-farol bn-cachoeira bn-revoada bn-camping bn-cinema bn-constela fr-prata fr-bronze fr-grama fr-rosa fr-ciano fr-madeira fr-marmore fr-chocolate fr-ouro fr-perola fr-duplo fr-gelo fr-aquarela fr-pulso fr-bat fr-agua fr-folhas fr-gatinho fr-laco fr-neon fr-redemoinho fr-prisma fr-orbita fr-fliper fr-arco fr-bolhas fr-fogo fr-estrelinhas fr-chifres fr-holo fr-cometa fr-glitch8 fr-eletrico fr-coracao fr-galaxia fr-asas fr-coroa fr-guirlanda fr-gorro fr-pisca fr-purpurina fr-fogos fr-mascara fr-confete fr-coelho fr-beijo fr-rosas fr-palha fr-fogueira fr-flores fr-bruxa fr-teia fr-baloes fr-biscoito fr-jeans fr-melancia fr-ursinho fr-sapinho fr-headset fr-astro fr-mel fr-eclipse fr-borboletas fr-donut fr-queijo fr-corda fr-panda fr-raposa fr-girassol fr-dragao fr-nuvem fr-fenix fr-diamante".split(' ').reduce((o, k) => (o[k] = 1, o), {});
  const mv = (id, q) => ANI[id] ? ` data-mv="${id}"${q ? ' data-q="1"' : ''}` : '';
  /* q = 1: grade da coleção, anima só se a animação já estiver guardada */
  function borda(id, z, letra, foto, q) { const p = temPeca(id), bg = letra === 'G' ? '#8E63E8' : '#E6336E';
    return `<div class="av pc${p ? '' : ' pc0'}" style="width:${z}px;height:${z}px"><div class="ph" style="background:${bg};font-size:${Math.round(z * .32)}px;${foto ? `background-image:url(${foto});background-size:cover;background-position:center` : ''}">${foto ? '' : letra}</div>${p ? `<div class="pcm"${mv(id, q)}><img src="gx/${id}.webp" alt="" draggable="false"${q == null ? '' : ' loading="lazy" decoding="async"'}></div>` : ''}</div>`; }
  function banner(id, st, cl, q) { const i = temPeca(id) ? id : 'bn-carvao'; return `<div class="bn pcb ${cl || ''}"${st ? ` style="${st}"` : ''}${mv(i, q)}><img src="gx/${i}.webp" alt="" draggable="false"${q == null ? '' : ' loading="lazy" decoding="async"'}></div>`; }
  function icone(v, z) { const n = IC[v]; if (n == null) return v || ''; return `<b class="pci" style="width:${z}px;height:${z}px;background-position:${(n % 12 * 100 / 11).toFixed(3)}% ${((n / 12 | 0) * 10).toFixed(2)}%"></b>`; }
  /* ---------- nome, fonte e balão ---------- */
  const ESTILO = (() => {
  let sd = 7; const R = (a, b) => { sd = (sd * 16807) % 2147483647; return +(a + (sd / 2147483647) * (b - a)).toFixed(1); }, N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const lg = (id, c, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${c.map((k, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${k}"/>`).join('')}</linearGradient>`;
  const rg = (id, c, cx = .35, cy = .3, r = .8) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${c.map((k, i) => { const [col, op] = k.split('@'); return `<stop offset="${i / (c.length - 1)}" stop-color="${col}"${op ? ` stop-opacity="${op}"` : ''}/>`; }).join('')}</radialGradient>`;
  const mv = (v, d, b = 0) => `<animateTransform attributeName="transform" type="translate" values="${v}" dur="${d}s" begin="-${b}s" repeatCount="indefinite" calcMode="spline" keySplines="${v.split(';').slice(1).map(() => '.4 0 .6 1').join(';')}" keyTimes="${v.split(';').map((_, i, a) => (i / (a.length - 1)).toFixed(3)).join(';')}"/>`;
  const op = (v, d, b = 0) => `<animate attributeName="opacity" values="${v}" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/>`;
  const rot = (v, c, d, b = 0) => `<animateTransform attributeName="transform" type="rotate" values="${v.map(x => x + ' ' + c).join(';')}" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/>`;
  const HE = 'M0 5C-6 1-7-3-4-5c2-1 3.500 0 4 1.500C.5-5 2-6 4-5c3 2 2 6-4 10z';
  const star = (x, y, r, an) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff">${an ? op('.2;1;.2', R(1.6, 4), R(0, 4)) : ''}</circle>`;
  const cena = (defs, body, par = 'xMidYMid slice', vb = '0 0 400 120') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="${par}"><defs>${defs}</defs>${body}</svg>`;

  const u = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const NOITE = cena(lg('s', ['#141B52', '#3B2A86', '#7A3F9A'], 1, 1), `<rect width="200" height="80" fill="url(#s)"/>${N(26, i => star(R(2, 198), R(2, 78), R(.5, 1.2), i % 2))}<path d="M178 12a11 11 0 1 0 9 17 9 9 0 0 1-9-17z" fill="#FFF0B8"/><path d="M0 0h20" stroke="#fff" stroke-width="1.200" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.6;.65;.78;1" dur="5s" repeatCount="indefinite"/><animateMotion dur="5s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.6;.78;1" calcMode="linear" rotate="auto" path="M150-6L40 60"/></path>`, 'xMaxYMin slice', '0 0 200 80');
  const ORELHA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 54 16"><path d="M2 16 6 2q1-2 3-1l12 9M52 16 48 2q-1-2-3-1l-12 9" fill="#FFB87A"/><path d="M6 14 8.500 5l7 6M48 14 45.500 5l-7 6" fill="#FF8FA8"/><path d="M2 16h50v-3q-25-7-50 0z" fill="#FFB87A"/></svg>`;
  const GLIT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40">${N(12, i => N(8, j => `<rect x="${i * 5}" y="${j * 5}" width="4.600" height="4.600" fill="${['#FF7AD0', '#FFE27A', '#7AF0FF', '#C79BFF', '#FFFFFF', '#FF9A6B'][Math.floor(R(0, 5.99))]}"/>`))}</svg>`;
  const EST = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60">${N(26, i => `<circle cx="${R(0, 120)}" cy="${R(0, 60)}" r="${R(.6, 1.7)}" fill="#fff">${op('.3;1;.3', R(1.200, 3), R(0, 3))}</circle>`)}</svg>`;
  const css2 = `
.nm-turquesa{color:#2EE0C8}.nm-coral{color:#FF8570}.nm-lilas{color:#CDB4FF}
.nm-morango{background-image:linear-gradient(180deg,#FFC4D4 15%,#FF8FB0 52%,#FF3D70)}
.nm-mentachoc{background-image:linear-gradient(95deg,#5FE3AE 0 50%,#C98A5E 78%,#9A5B35)}
.nm-napolitano{background-image:linear-gradient(180deg,#FF8FAE 0 40%,#FFCB73 40% 62%,#A8683E 62%)}
.nm-chiclete{color:#FF9AD5;text-shadow:0 1px 0 #F56DBE,0 2px 0 #E0529F,0 3px 0 #C43D88,0 4px 0 #A22C6E,0 6px 7px #0008}
.nm-mar{background-image:radial-gradient(circle at 20% 30%,#ffffffd9 0 3%,transparent 5%),radial-gradient(circle at 62% 66%,#ffffffb3 0 2.500%,transparent 4.500%),linear-gradient(100deg,#7AF0FF,#2E9BFF 30%,#2EE0C8 55%,#4D7BFF 78%,#7AF0FF);background-size:60px 40px,44px 36px,260% 100%;animation:nmMar 6s linear infinite;filter:drop-shadow(0 0 5px #2EB5FF77)}
@keyframes nmMar{to{background-position:0 -40px,0 -36px,-260% 0}}
.nm-disco{background-image:linear-gradient(115deg,transparent 40%,#fff 50%,transparent 60%),${u(GLIT)};background-size:260% 100%,30px 20px;animation:nmDisco 2.6s linear infinite;filter:drop-shadow(0 0 1px #7A2E8A) drop-shadow(0 0 5px #FF9AE677)}
@keyframes nmDisco{from{background-position:150% 0,0 0}to{background-position:-100% 0,30px 0}}
.nm-galaxia{background-image:${u(EST)},linear-gradient(110deg,#FF7AD8,#8E6BFF 28%,#4DB8FF 52%,#B06CFF 76%,#FF7AD8);background-size:70px 35px,260% 100%;animation:nmGal 9s linear infinite;filter:drop-shadow(0 0 7px #A06CFFAA)}
@keyframes nmGal{to{background-position:70px 0,-260% 0}}
.bb-pessego{background:#FFB08A;color:#5A2410}.bb-cacau{background:#6B4130;color:#FFF0E0}.bb-turquesa{background:#17A79B;color:#fff}
.bb-jornal{background:#F3EFE4;color:#26221C;border-radius:3px;border:1px solid #CFC7B4;border-top:4px double #26221C;border-bottom:4px double #26221C;font-family:Georgia,'Times New Roman',serif}
.bb-jeans{background:repeating-linear-gradient(45deg,#ffffff12 0 1px,transparent 1px 3px),linear-gradient(135deg,#5F8CC4,#2F5590);color:#fff;outline:1.500px dashed #FFB04D;outline-offset:-5px;padding:12px 17px}
.bb-melancia{background:radial-gradient(ellipse 1.500px 2.500px at 12px 8px,#4A1218 95%,transparent) 0 0/34px 22px,radial-gradient(ellipse 1.500px 2.500px at 28px 18px,#4A1218 95%,transparent) 0 0/34px 22px,#E8394F;color:#fff;border-bottom:7px solid #2E8B3E;box-shadow:inset 0 -3px 0 #EFFBD8;text-shadow:0 0 4px #A8142C,0 0 4px #A8142C,0 1px 2px #A8142C;padding-bottom:12px}
.bb-ingresso{background:linear-gradient(135deg,#FFD36B,#FF9F43);color:#5A2A05;border-radius:8px;padding:11px 24px;-webkit-mask:radial-gradient(circle 7px at 0 50%,transparent 96%,#000) left/51% 100% no-repeat,radial-gradient(circle 7px at 100% 50%,transparent 96%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 7px at 0 50%,transparent 96%,#000) left/51% 100% no-repeat,radial-gradient(circle 7px at 100% 50%,transparent 96%,#000) right/51% 100% no-repeat}
.bb-ingresso:before,.bb-ingresso:after{content:'';position:absolute;top:6px;bottom:6px;left:13px;border-left:2px dashed #5A2A0577}.bb-ingresso:after{left:auto;right:13px}
.bb-janelinha{background:#FFF7FC;color:#4A2458;border:2px solid #4A2458;border-radius:6px;padding:29px 13px 9px;min-width:104px;box-shadow:3px 3px 0 #4A245855}
.bb-janelinha:before{content:'amor.exe';text-align:left;position:absolute;left:0;right:0;top:0;height:20px;line-height:20px;padding-left:8px;background:linear-gradient(90deg,#FF8AC4,#B08AFF);color:#fff;font:800 11px/20px Nunito,sans-serif;border-bottom:2px solid #4A2458}
.bb-janelinha:after{content:'×';position:absolute;right:4px;top:3px;width:14px;height:14px;border-radius:3px;background:#fff;color:#4A2458;font:900 12px/13px Nunito,sans-serif;text-align:center}
.bb-gatinho{background:#FFB87A;color:#4A2410;overflow:visible;border-radius:20px;margin-top:13px}
.bb-gatinho:before{content:'';position:absolute;left:13px;top:-12px;width:46px;height:14px;background:${u(ORELHA)} center/100% 100% no-repeat}
.bb-gatinho:after{content:'';position:absolute;right:12px;top:0;width:22px;height:9px;background:repeating-linear-gradient(90deg,#D9813F 0 4px,transparent 4px 9px);border-radius:0 0 5px 5px}
.bb-noite{background:${u(NOITE)} right top/100% 100% no-repeat #2A2270;color:#fff;border:1px solid #A08BFF;box-shadow:0 0 12px #7A5BFF66;padding-right:34px;text-shadow:0 1px 3px #0A0A30}
html body .ft-bilhete{font-family:'MT Bilhete',cursive!important;font-weight:700!important;font-size:1.22em;letter-spacing:0}
html body .ft-diario{font-family:'MT Diario',cursive!important;font-weight:400!important;font-size:1.06em;letter-spacing:.2px}
html body .ft-desenho{font-family:'MT Desenho',cursive!important;font-weight:400!important;font-size:1.1em;letter-spacing:.5px}
html body .ft-canetao{font-family:'MT Canetao',cursive!important;font-weight:400!important;letter-spacing:.2px}
html body .ft-futuro{font-family:'MT Futuro',sans-serif!important;font-weight:700!important;letter-spacing:.8px;font-size:.94em}
html body .ft-faroeste{font-family:'MT Faroeste',serif!important;font-weight:400!important;letter-spacing:.6px;font-size:.96em}
html body .ft-praiana{font-family:'MT Praiana',cursive!important;font-weight:400!important;letter-spacing:0}
html body .ft-convite{font-family:'MT Convite',cursive!important;font-weight:400!important;font-size:1.5em;letter-spacing:.4px;line-height:1}
html body .ft-gotica{font-family:'MT Gotica',serif!important;font-weight:700!important;font-size:1.2em;letter-spacing:.3px}
html body .ft-letreiro{font-family:'MT Letreiro',sans-serif!important;font-weight:400!important;letter-spacing:1px;text-shadow:0 0 8px #FFC84D99}`;
  sd = 11;
  const DIA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40">${N(6, i => N(4, j => { const x = i * 10, y = j * 10, c = ['#FFFFFF', '#CDEBFF', '#9FD2FF', '#E9DCFF', '#FFE3F3', '#B9E8FF'], k = () => c[Math.min(5, Math.floor(R(0, 5.9)))]; return `<path d="M${x} ${y}h10l-5 5z" fill="${k()}"/><path d="M${x + 10} ${y}v10l-5-5z" fill="${k()}"/><path d="M${x + 10} ${y + 10}h-10l5-5z" fill="${k()}"/><path d="M${x} ${y + 10}v-10l5 5z" fill="${k()}"/>`; }))}</svg>`;
  const VAGA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 50"><defs><radialGradient id="g"><stop offset="0" stop-color="#FFFFF0"/><stop offset=".3" stop-color="#EEFF8A"/><stop offset="1" stop-color="#EEFF8A" stop-opacity="0"/></radialGradient></defs>${N(9, i => `<circle cx="${i * 13 + R(3, 10)}" cy="${R(10, 42)}" r="${R(5, 8)}" fill="url(#g)"><animate attributeName="opacity" values="0;1;0" dur="${R(1.6, 3.4)}s" begin="-${R(0, 3)}s" repeatCount="indefinite"/></circle>`)}</svg>`;
  const URSO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 18"><circle cx="11" cy="11" r="10" fill="#C98B58"/><circle cx="53" cy="11" r="10" fill="#C98B58"/><circle cx="11" cy="11.500" r="5.500" fill="#FFC9B4"/><circle cx="53" cy="11.500" r="5.500" fill="#FFC9B4"/></svg>`;
  const LACO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 24"><path d="M17 12C11 1 2 0 2 6s8 9 15 6zM17 12C23 1 32 0 32 6s-8 9-15 6z" fill="#FFD23F"/><path d="M17 12C12 6 6 4 5.500 6.500S11 12 17 12zM17 12c5-6 11-8 11.500-5.500S23 12 17 12z" fill="#E8A818"/><path d="M15 13 8 23l5-1 2 2 3-10zM19 13l7 10-5-1-2 2-3-10z" fill="#F5BC2A"/><circle cx="17" cy="12" r="3.800" fill="#FFE27A"/></svg>`;
  const BOL = N(9, i => { const x = R(6, 194), d = R(3.5, 7), r = R(1.2, 3.4); return `<circle cx="${x}" cy="90" r="${r}" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".65" stroke-width=".7"><animate attributeName="cy" values="90;-8" dur="${d}s" begin="-${R(0, 6)}s" repeatCount="indefinite"/></circle>`; });
  const PEI = (y, c, d, s, v) => `<g><animateTransform attributeName="transform" type="translate" values="${v ? '-20 ' + y + ';220 ' + y : '220 ' + y + ';-20 ' + y}" dur="${d}s" begin="-${d * .4}s" repeatCount="indefinite"/><g transform="scale(${v ? -s : s} ${s})" opacity=".55"><ellipse rx="7" ry="4.200" fill="${c}"/><path d="M5.500 0l6-4v8z" fill="${c}"/><circle cx="-3.500" cy="-1" r="1" fill="#0B2A5E"/></g></g>`;
  const MAR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C9CC8"/><stop offset="1" stop-color="#0D3F8A"/></linearGradient></defs><rect width="200" height="80" fill="url(#a)"/>${N(4, i => `<path d="M${20 + i * 50}-6l-16 92h16l18-92z" fill="#BFF4FF" opacity=".09"/>`)}${PEI(20, '#FFB45A', 11, .9, 0)}${PEI(60, '#FF8AC4', 15, .75, 1)}${N(7, i => `<path d="M${i * 32 + 6} 82q-5-9 0-15t0-13" stroke="#2FD0A0" stroke-width="3" stroke-linecap="round" fill="none" opacity=".5"/>`)}${BOL}</svg>`;
  const css3 = `
.nm-vinho{color:#D6456B}.nm-caramelo{color:#E0964A}.nm-bebe{color:#8CCBFF}
.nm-limonada{background-image:linear-gradient(180deg,#F6FF9A 12%,#C6EC3C 52%,#5CB82E)}
.nm-algodao{background-image:linear-gradient(95deg,#FF9AD0,#D9B0FF 48%,#86D3FF)}
.nm-uva{background-image:linear-gradient(180deg,#E6CCFF 14%,#A66BFF 52%,#5E2EC4)}
.nm-camadas{color:#FF4F8F;text-shadow:1.5px 1.5px 0 #FFC23A,3px 3px 0 #35C8D8,4.5px 4.5px 0 #7A5BF0}
.nm-lava{background-image:radial-gradient(ellipse 14px 9px at 30% 40%,#FFF3A8 0 20%,transparent 75%),radial-gradient(ellipse 18px 10px at 75% 70%,#FFD23F 0 15%,transparent 75%),linear-gradient(180deg,#FFB02E,#F0401A 55%,#8E1020);background-size:58px 38px,74px 46px,100% 100%;animation:nmLava 5s ease-in-out infinite alternate;filter:drop-shadow(0 0 6px #FF5A1A88)}
@keyframes nmLava{to{background-position:58px 38px,-74px 46px,0 0}}
.nm-vagalume{background-image:${u(VAGA)},linear-gradient(180deg,#7FCB86,#2E8A66);background-size:120px 50px,100% 100%;background-position:center;filter:drop-shadow(0 0 7px #D9FF7A66)}
.nm-diamante{background-image:linear-gradient(115deg,transparent 42%,#fff 50%,transparent 58%),${u(DIA)};background-size:280% 100%,48px 32px;animation:nmDia 3.4s ease-in-out infinite;filter:drop-shadow(0 1px 0 #5B8FC8) drop-shadow(0 0 6px #A8DCFFAA)}
@keyframes nmDia{0%{background-position:160% 0,0 0}55%,100%{background-position:-90% 0,24px 0}}
.bb-creme{background:#FFF1D6;color:#5A3A1C}.bb-goiaba{background:#F2607A;color:#fff}.bb-petroleo{background:#14606E;color:#fff}
.bb-lousa{background:radial-gradient(ellipse at 25% 20%,#ffffff1f,transparent 55%),radial-gradient(ellipse at 80% 85%,#ffffff17,transparent 50%),#24503F;color:#F4FBF2;border:4px solid #B07A45;border-radius:10px;box-shadow:inset 0 0 0 1px #17372B,0 2px 4px #0003}
.bb-lousa:after{content:'';position:absolute;right:12px;bottom:-5px;width:20px;height:4px;border-radius:2px;background:#fff}
.bb-madeira{background:repeating-linear-gradient(3deg,#0000 0 6px,#5A2E1422 6px 7px,#0000 7px 13px,#5A2E1433 13px 14px),linear-gradient(180deg,#D79A5C,#B4743C);color:#3A1C08;border:2px solid #8A5226;border-radius:9px;text-shadow:0 1px 0 #F2C48C;padding:12px 24px}
.bb-madeira:before,.bb-madeira:after{content:'';position:absolute;top:50%;width:7px;height:7px;margin-top:-3.500px;left:7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F4F0EA,#8E8276);box-shadow:0 1px 1px #0006}.bb-madeira:after{left:auto;right:7px}
.bb-presente{background:repeating-linear-gradient(135deg,#F0508A 0 12px,#E63C78 12px 24px);color:#fff;border-radius:12px;padding-right:46px;overflow:visible;text-shadow:0 1px 2px #8E1440}
.bb-presente:before{content:'';position:absolute;right:17px;top:0;bottom:0;width:9px;background:#FFD23F}
.bb-presente:after{content:'';position:absolute;right:4px;top:-11px;width:35px;height:25px;background:${u(LACO)} center/100% 100% no-repeat}
.bb-cupom{background:#FFFEFA;color:#2A2A33;border-radius:0;padding:12px 15px 16px;font-family:'Courier New',monospace;--z:6px;-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50% 100%/12px 7px repeat-x,linear-gradient(#000 0 0) top/100% calc(100% - 6.500px) no-repeat;mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50% 100%/12px 7px repeat-x,linear-gradient(#000 0 0) top/100% calc(100% - 6.500px) no-repeat}
.bb-cupom{background:linear-gradient(#FFFEFA,#F1ECDF)}.bb-cupom:before{content:'';position:absolute;left:12px;right:12px;top:6px;border-top:1.500px dashed #2A2A3377}
.bb-ursinho{background:#C98B58;color:#fff;overflow:visible;border-radius:22px;margin-top:12px;text-shadow:0 1px 2px #6A3A18}
.bb-ursinho:before{content:'';position:absolute;left:10px;top:-10px;width:60px;height:12px;background:${u(URSO)} center top/60px 17px no-repeat}
.bb-fita{background:linear-gradient(180deg,#FFB02E 0 5px,#FF5C8A 5px 10px,#8E63E8 10px 15px,#2B2540 15px);color:#fff;border-radius:9px;padding:25px 40px 11px;min-width:128px;text-align:center;box-shadow:inset 0 0 0 2px #2B2540}
.bb-fita:before,.bb-fita:after{content:'';position:absolute;bottom:11px;left:10px;width:19px;height:19px;border-radius:50%;background:radial-gradient(circle,#2B2540 0 3px,transparent 3.500px),repeating-conic-gradient(#2B2540 0 18deg,#F4EEFF 18deg 60deg);box-shadow:0 0 0 2px #F4EEFF}.bb-fita:after{left:auto;right:10px}
.bb-mar{background:${u(MAR)} center/cover no-repeat #0F5FA0;color:#fff;border:1px solid #7FE0FF;box-shadow:0 0 12px #2EB5FF66;text-shadow:0 1px 3px #06285A,0 0 6px #06285A}
html body .ft-redondinha{font-family:'MT Redondinha',sans-serif!important;font-weight:700!important;letter-spacing:-.3px}
html body .ft-palito{font-family:'MT Palito',cursive!important;font-weight:700!important;font-size:1.36em;letter-spacing:.8px;line-height:1.05}
html body .ft-rabisco{font-family:'MT Rabisco',cursive!important;font-weight:400!important;font-size:1.04em;letter-spacing:.2px}
html body .ft-giz{font-family:'MT Giz',cursive!important;font-weight:700!important;font-size:1.06em;letter-spacing:.3px}
html body .ft-setenta{font-family:'MT Setenta',cursive!important;font-weight:400!important;font-size:1.04em;letter-spacing:.3px}
html body .ft-lanchonete{font-family:'MT Lanchonete',cursive!important;font-weight:400!important;font-size:.92em;letter-spacing:.2px}
html body .ft-heroi{font-family:'MT Heroi',cursive!important;font-weight:400!important;font-size:1.12em;letter-spacing:1px}
html body .ft-fadas{font-family:'MT Fadas',serif!important;font-weight:400!important;font-size:.98em;letter-spacing:.2px}
html body .ft-turbo{font-family:'MT Turbo',sans-serif!important;font-weight:400!important;font-size:1.06em;letter-spacing:.2px}
html body .ft-cassino{font-family:'MT Cassino',cursive!important;font-weight:400!important;font-size:1em;letter-spacing:.3px}`;

  return css2 + css3; })();
  const chat = !!document.getElementById('msgs'); let soma = ESTILO; if (chat) soma = soma.replace(/\.bb-/g, '#msgs .msg.msg.bb-') + '\n#msgs .msg[class*="bb-"]{position:relative}';
  const st = document.createElement('style'); st.textContent = `
.av.pc{position:relative;border-radius:50%;flex:none;isolation:isolate}.av.pc .ph{position:absolute;inset:11%;border-radius:50%;background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center;font-weight:900;color:#fff;z-index:1;box-shadow:none}.av.pc0 .ph{inset:0;border:3px solid #fff;box-shadow:0 2px 8px rgba(60,20,50,.22)}
.pcm{position:absolute;left:-30%;top:-30%;width:160%;height:160%;z-index:2;pointer-events:none}.pcm img,.pcm video{position:absolute;inset:0;width:100%;height:100%;max-width:none;display:block;border-radius:0;object-fit:contain}.pcm.on img{visibility:hidden}
.pcb{position:relative;overflow:hidden;background:#cbb9cb}.pcb img,.pcb video{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;display:block;border-radius:0}
.pci{display:inline-block;flex:none;background:url(gx/icones.webp) 0 0/1200% 1100% no-repeat;vertical-align:middle}
.gfr .av.pc{transform:none!important;left:auto;top:auto;display:block!important}` + soma; document.head.appendChild(st);
  window.PECAS = { borda, banner, icone, anima, gt: /^nm-(morango|mentachoc|napolitano|mar|disco|galaxia|limonada|algodao|uva|lava|vagalume|diamante)$/ };
  window.GFR = { frame: (id, z, l, f) => borda(id, z, l, f), decorate: anima };
})();
