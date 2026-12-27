/* Nosso Sítio: mapa, chão e enfeites. Tudo em blocos de 16 px. */
'use strict';
const TS = 16, W = 62, H = 82; /* em pé, com a casa no meio: vila em cima (y 6 a 22) e mina do outro lado do rio, roça à esquerda, quintal na frente de casa, bichos à direita, pomar, lago e bosque embaixo, praia e ilha no fim */
const IMG = {}, NOMES = Object.keys(ARTE);
const carrega = f => Promise.all(NOMES.map((n, i, a) => new Promise(ok => { const im = new Image(); im.onload = im.onerror = () => { IMG[n] = im; f && f(Object.keys(IMG).length / a.length); ok(); }; im.src = ARTE[n]; })));
const rnd = (x, y, s) => { let h = x * 374761393 + y * 668265263 + (s || 0) * 982451653; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* ---------- terrenos ---------- */
const chao = new Uint8Array(W * H); /* 0 grama · 1 terra · 2 água · 3 areia · 4 mar · 5 pedra (praça) */
const em = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : chao[y * W + x], poe = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < W && y < H) chao[y * W + x] = t; };
const bl = new Uint8Array(W * H), bloq = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < W && y < H) bl[y * W + x] = v === undefined ? 1 : v; };
/* ruas */
poe(2, 23, 59, 24, 1); poe(2, 46, 59, 47, 1); poe(15, 25, 16, 64, 1); poe(39, 25, 40, 45, 1); poe(25, 34, 26, 34, 1); poe(41, 34, 59, 35, 1); poe(46, 20, 47, 22, 1); poe(18, 22, 19, 22, 1); poe(17, 61, 42, 62, 1);
/* praça da vila e chão da mina */
poe(13, 14, 25, 21, 5); poe(44, 8, 57, 19, 1); poe(43, 10, 58, 17, 1);
/* rio e lago */
poe(36, 6, 38, 51, 2); poe(28, 52, 41, 58, 2); poe(30, 51, 39, 59, 2); poe(27, 53, 42, 57, 2);
/* cercados: um por tipo de bicho. x0..y1 é a cerca, g os dois blocos da porteira, f o desenho da cerca, placa onde fica a plaquinha */
const CERC = {
  gal: { n: 'Galinheiro', x0: 44, y0: 49, x1: 51, y1: 54, g: [47, 49], f: 'fence', placa: [50, 48] },
  vaca: { n: 'Pasto das vacas', x0: 41, y0: 36, x1: 50, y1: 44, g: [44, 36], f: 'bfence', placa: [47, 35] },
  cavalo: { n: 'Haras', x0: 51, y0: 27, x1: 60, y1: 33, g: [54, 33], f: 'wfence', placa: [57, 34] },
  ovelha: { n: 'Pasto das ovelhas', x0: 52, y0: 36, x1: 60, y1: 44, g: [55, 36], f: 'fence', placa: [58, 35] },
  porco: { n: 'Chiqueiro', x0: 53, y0: 49, x1: 60, y1: 56, g: [56, 49], f: 'sfence', placa: [59, 48] },
  ganso: { n: 'Cantinho dos gansos', x0: 17, y0: 50, x1: 25, y1: 57, g: [20, 50], f: 'bfence', placa: [18, 49] } };
Object.values(CERC).forEach(c => { const [x, y] = c.g, cima = y === c.y0; poe(x, cima ? (y > 45 ? 48 : y - 1) : y, x + 1, cima ? y : y + 1, 1); }); poe(22, 53, 24, 55, 2);
/* onde os bichos andam: grandes têm 2 blocos de largura; a primeira fileira fica pro cocho e pro ninho */
const areaDe = (k, peq) => { const c = CERC[k], b = peq ? .7 : 1.5; return [c.x0 + b, c.y0 + (k === 'gal' || k === 'ganso' ? 1.4 : 2.5), k === 'ganso' ? 20.6 : c.x1 - b - .1, c.y1 - .85]; };
/* praia, mar e ilha */
poe(0, 65, W - 1, 67, 3); poe(0, 68, W - 1, H - 1, 4); poe(8, 68, 18, 68, 3); poe(30, 68, 38, 68, 3); poe(44, 73, 59, 78, 3); poe(46, 72, 57, 79, 3);
const agua = t => t === 2 || t === 4;
for (let i = 0; i < W * H; i++) if (agua(chao[i])) bl[i] = 1;
bloq(0, 0, W - 1, 5); bloq(25, 68, 26, 69, 0);

/* ---------- roça ---------- a ordem dos lotes é o que fica salvo: canteiro novo vai sempre no fim. 2 abre na obra cant, 3 (horta de baixo, 7 × 4) na cant4 e 4 na cant5 */
const CANT = [{ x: 3, y: 27 }, { x: 8, y: 27 }, { x: 8, y: 33, preco: 350 }, { x: 3, y: 40 }, { x: 3, y: 33 }], LOTES = [];
CANT.forEach((c, k) => { for (let j = 0; j < (k > 1 ? 4 : 5); j++) for (let i = 0; i < (k === 3 ? 7 : 4); i++) LOTES.push({ x: c.x + i, y: c.y + j, k }); });
const loteEm = (x, y) => LOTES.findIndex(l => l.x === x && l.y === y);
/* o quintal: a área que vocês arrumam (quintal.js). As colunas 25 e 26 são a passagem */
const QA = { x0: 18, y0: 35, x1: 34, y1: 45, pa: 25, pb: 26 }, noQuintal = (x, y) => x >= QA.x0 && x <= QA.x1 && y >= QA.y0 && y <= QA.y1;

/* ---------- coisas em pé (ordenadas pelo pé) ---------- */
const COISAS = [], bota = (o) => { COISAS.push(o); return o; };
/* s: folha, r: recorte [x,y,w,h], x,y: canto em blocos, pe: linha do chão em px; an: [quadros, largura, ms] */
const obj = (s, r, x, y, pe, o) => bota(Object.assign({ s, r, px: x * TS, py: y * TS, pe: pe * TS }, o));
/* casinhas. pl: [nome na plaquinha, meio da porta, altura], em blocos */
obj('house', [0, 0, 192, 128], 20, 26, 33.6, { id: 'casa', pl: ['Nosso lar', 25.5, 30.2] }); bloq(21, 30, 30, 33);
obj('barn', [0, 0, 128, 144], 41, 25, 33.6, { id: 'celeiro', pl: ['Celeiro', 45, 31.2] }); bloq(42, 29, 47, 33);
obj('barn2', [0, 0, 128, 144], 3, 6, 14.6, { id: 'loja', pl: ['Lojinha', 7, 12.2] }); bloq(4, 10, 9, 14);
obj('fishh', [0, 0, 96, 112], 13, 6.4, 13, { id: 'pesca', pl: ['Peixaria', 16, 10.5] }); bloq(14, 9, 17, 12);
obj('mill', [0, 0, 64, 112], 30, 6, 12.7, { id: 'moinho', pl: ['Moinho', 32, 10.8] }); bloq(30, 9, 33, 12);
obj('museu', [0, 0, 112, 144], 21, 4.7, 13, { id: 'museu', sv: 'museu_v', pl: ['Museu', 24.5, 9.2] }); bloq(22, 8, 26, 12);
obj('estufa', [0, 0, 96, 128], 2.5, 55.3, 62.8, { id: 'estufa', sv: 'estufa_v', pl: ['Estufa', 5.5, 59.2] }); bloq(3, 58, 7, 62);
obj('oficina', [0, 0, 144, 128], 2.9, 15, 22.8, { id: 'oficina', pl: ['Oficina', 5.5, 19.6] }); bloq(3, 20, 11, 22);
obj('house2', [0, 0, 144, 128], 26.8, 15.2, 22.8, { id: 'vizinha', pl: ['Vizinhança', 29.4, 19.4] }); bloq(27, 19, 35, 22);
[0, 1, 2].forEach((i) => { obj('stall', [i * 48, 0, 48, 48], 13.6 + i * 3.4, 14.4, 17, { id: 'banca' + i, pl: i === 1 ? ['Feirinha', 18.5, 14.1] : 0 }); bloq(Math.round(13.8 + i * 3.4), 16, Math.round(13.8 + i * 3.4) + 2, 16); });
obj('stall', [144, 0, 48, 48], 22.2, 17.8, 20.4, { id: 'concurso', pl: ['Concurso', 23.7, 19.55] }); bloq(22, 19, 24, 19);
obj('fount', [0, 0, 32, 48], 18, 18, 20.4, { an: [8, 32, 120], id: 'fonte' }); bloq(18, 19, 19, 20);
obj('silo', [0, 0, 48, 80], 10.4, 39.4, 44.2); bloq(11, 42, 12, 44);
obj('well', [0, 0, 32, 48], 12.6, 26.8, 29.6, { id: 'poco' }); bloq(13, 28, 14, 29);
obj('scare', [64, 0, 32, 32], 6.6, 31.4, 33.2); bl[32 * W + 7] = 1;
obj('bench', [32, 0, 32, 32], 14, 18.2, 19.9); bloq(14, 19, 15, 19);
obj('hay', [0, 0, 16, 16], 49, 33, 33.9); obj('hay', [16, 0, 32, 16], 48.4, 32, 32.9); bloq(48, 32, 49, 33);
obj('hive', [0, 16, 16, 32], 18.1, 31.6, 33.6, { id: 'colmeia' }); obj('hive', [16, 16, 16, 32], 19.1, 31.6, 33.6, { id: 'colmeia', ab: 1 }); bloq(18, 32, 19, 33);
obj('sign', [0, 16, 32, 32], 17, 24.7, 26.7); bl[26 * W + 17] = 1;
[[17, 34, 1], [12, 13, 3], [19, 12, 5], [34, 13, 2], [12, 22, 5], [26, 22, 3]].forEach(([x, y, c]) => { obj('barrel', [c * 16, 32, 16, 32], x, y - 1, y + .95); bl[Math.floor(y) * W + Math.floor(x)] = 1; });
[[14, 25], [17, 45], [14, 45], [35, 45], [12, 20], [26, 16], [41, 22], [48, 22], [41, 26], [50, 34], [43, 45], [51, 45], [41, 48], [32, 49], [17, 63], [43, 63], [14, 58], [35, 25]].forEach(([x, y]) => { obj('lamp', [0, 144, 16, 48], x, y - 2, y + .9, { luz: 1, an: [6, 16, 160] }); bl[y * W + x] = 1; });
obj('bunting', [0, 0, 32, 32], 13.2, 19.6, 21.6, { an: [8, 32, 150] }); obj('bunting', [0, 0, 32, 32], 15.4, 19.6, 21.6, { an: [8, 32, 150] });
/* árvores: que dão madeira (corta) e as de enfeite. A ordem das de madeira é o que fica salvo em S.tr */
const ARV = [];
const TIPOS = { oak: [32, 48], bigoak: [64, 80], spruce: [32, 48], bspruce: [64, 80], birch: [32, 48], bbirch: [32, 80] };
const arv = (s, x, y, corta) => { const [w, h] = TIPOS[s], g = h === 80; const a = obj(s, [w, 0, w, h], x + .5 - w / 32, y + 1 - h / 16 + (g ? .9 : .5), y + .8, { arv: 1, x, y, corta, h }); bl[y * W + x] = 1; ARV.push(a); return a; };
/* mata de cima do paredão e das bordas */
for (let x = 0; x < W; x += 2) if (x < 34 || x > 39) { arv(rnd(x, 1) > .55 ? 'bspruce' : 'bigoak', x, 0); if (rnd(x, 2) > .5) arv('spruce', x + 1, 1); }
[[0, 9], [0, 15], [1, 20], [0, 28], [0, 34], [0, 40], [0, 51], [0, 57], [0, 62], [61, 9], [61, 15], [60, 20], [61, 27], [61, 38], [61, 43], [61, 52], [61, 58], [60, 63]].forEach((p, i) => arv(['bigoak', 'bspruce', 'bbirch'][i % 3], ...p));
/* canteiro de flores, atrás da colmeia: 2 × 4 */
const FP = []; for (let y = 27; y <= 30; y++) for (let x = 18; x <= 19; x++) FP.push({ x, y }); const fpEm = (x, y) => FP.findIndex(p => p.x === x && p.y === y);
[[32, 27], [34, 29], [32, 31], [34, 33], [20, 64], [33, 64], [40, 64], [10, 64], [41, 20], [41, 9], [41, 14], [60, 11], [60, 15], [55, 21]].forEach(([x, y], i) => arv(['oak', 'birch', 'spruce'][i % 3], x, y, 1));
/* pomar (abre depois) */
const FRUT = [];
[[3, 50, 'apple'], [7, 50, 'cherry'], [11, 50, 'peach'], [3, 54, 'apple'], [7, 54, 'cherry'], [11, 54, 'peach'], [12, 58, 'apple']].forEach(([x, y, s]) => { const a = obj(s, [0, 0, 32, 64], x - .5, y - 2.6, y + .8, { frut: s, x, y, arv: 1, h: 64 }); FRUT.push(a); bl[y * W + x] = 1; });
/* palmeiras e barco */
[[3, 66], [13, 67], [24, 66], [43, 66], [56, 67]].forEach(([x, y]) => { obj('palm', [48, 0, 48, 64], x - 1, y - 2.6, y + .8, { arv: 1, x, y, h: 64 }); bl[y * W + x] = 1; });
obj('boat', [0, 0, 48, 48], 38.6, 53, 55.4, { an: [4, 48, 260] }); obj('deco', [64, 208, 32, 32], 50, 76.2, 78); bloq(50, 77, 51, 77);
/* cerca em volta de um retângulo, com vão nos blocos da porteira */
const cerca = (s, x0, y0, x1, y1, portao) => { const p = (x, y) => portao.some(g => g[0] === x && g[1] === y);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!(x === x0 || x === x1 || y === y0 || y === y1) || p(x, y)) continue; const t = y === y0, b = y === y1, l = x === x0, r = x === x1; let q;
    if (t && l) q = [1, 1]; else if (t && r) q = [3, 1]; else if (b && l) q = [1, 3]; else if (b && r) q = [3, 3]; else if (t || b) { const L = !p(x - 1, y), R = !p(x + 1, y); q = L && R ? [2, 0] : L ? [3, 0] : [1, 0]; } else { const U = !p(x, y - 1), D = !p(x, y + 1), c = r && s === 'wfence' ? 4 : 0; /* a branca tem desenho próprio pro lado direito */ q = U && D ? [c, 1] : U ? [c, 2] : [c, 0]; }
    obj(s, [q[0] * 16, q[1] * 16, 16, 16], x, y, y + .8); bl[y * W + x] = 1; } };
const cercaTudo = () => { Object.values(CERC).forEach(c => cerca(c.f, c.x0, c.y0, c.x1, c.y1, [c.g, [c.g[0] + 1, c.g[1]]])); };
/* plaquinhas dos cercados, do quintal e da mina, cochos, ninhos e feno */
Object.entries(CERC).forEach(([k, c]) => { const [x, y] = c.placa; obj('sign', [0, 16, 16, 32], x, y - 1.1, y + .8, { id: 'placa_' + k }); bl[y * W + x] = 1; });
obj('sign', [0, 16, 16, 32], 23.4, 32.9, 34.8, { id: 'quintal', pl: ['Quintal', 23.9, 33] }); bl[34 * W + 23] = 1;
obj('sign', [0, 16, 16, 32], 25, 17.9, 19.8, { id: 'evento', pl: ['Eventos', 25.5, 18] }); bl[19 * W + 25] = 1;
obj('sign', [0, 16, 16, 32], 45, 19.9, 21.8, { pl: ['Mina', 45.5, 20] }); bl[21 * W + 45] = 1;
const cocho = (x, y, cheio) => { obj('cocho', [cheio ? 16 : 64, 0, 32, 16], x, y, y + .9); bloq(x, y, x + 1, y); }, feno = (x, y, g) => { obj('hay', g ? [16, 0, 32, 16] : [0, 0, 16, 16], x, y, y + .9); bloq(x, y, g ? x + 1 : x, y); }, ninho = (x, y, c, r) => { obj('ninho', [c * 16, r * 16, 16, 16], x, y, y + .2); bl[y * W + x] = 1; };
cocho(47, 37, 1); feno(42, 37, 1); cocho(53, 28, 1); feno(56, 28, 1); feno(58, 28); feno(53, 37, 1); cocho(58, 37, 1); cocho(54, 50); cocho(58, 50, 1); ninho(45, 50, 2, 3); ninho(50, 50, 2, 1); ninho(18, 51, 0, 2);
/* bosque embaixo dos bichos */
[[44, 59], [47, 58], [50, 60], [52, 58], [55, 60], [58, 59], [45, 63], [49, 63], [54, 63], [57, 62]].forEach(([x, y], i) => arv(['birch', 'oak', 'spruce'][i % 3], x, y, 1));
/* árvores floridas e moitas (folha 'arvn', gerada por t7/novos/arte98.py). Não dão madeira. [desenho, x, y do tronco] */
const ANR = {ipe_amarelo: [0, 8, 78, 90], cerejeira: [79, 24, 72, 74], ipe_rosa: [152, 30, 76, 68], jacaranda: [229, 1, 80, 97], flamboyant: [310, 13, 73, 85], figueira: [384, 12, 66, 86], amendoeira: [451, 0, 98, 98], chorao: [550, 0, 67, 98], quaresmeira: [618, 39, 64, 59], hortensia: [683, 60, 37, 38], macico: [721, 62, 47, 36], buque: [769, 63, 45, 35], azaleia: [815, 57, 30, 41]}, FLORIDA = { ipe_amarelo: ['Ipê-amarelo', '#ffd24a'], cerejeira: ['Cerejeira', '#ff9ac0'], ipe_rosa: ['Ipê-rosa', '#ff7fb0'], jacaranda: ['Jacarandá', '#c79be0'], flamboyant: ['Flamboyant', '#e0502a'], figueira: ['Figueira', '#7fb04a'], amendoeira: ['Amendoeira', '#4caf50'], chorao: ['Chorão', '#9cc04a'], quaresmeira: ['Quaresmeira', '#d9a8ee'], hortensia: ['Hortênsia', '#8ac4ff'], macico: ['Canteiro florido', '#ffb347'], buque: ['Moita de flores', '#f0a0c0'], azaleia: ['Azaleia', '#ff7fb0'] };
[['ipe_rosa', 47, 7], ['ipe_amarelo', 54, 7], ['flamboyant', 52, 22], ['quaresmeira', 58, 22], ['chorao', 26, 60], ['ipe_amarelo', 36, 64], ['cerejeira', 30, 64], ['jacaranda', 23, 64], ['ipe_rosa', 51, 64], ['jacaranda', 47, 61], ['figueira', 12, 63], ['azaleia', 12, 14], ['hortensia', 42, 50], ['macico', 29, 50], ['buque', 6, 64], ['azaleia', 35, 34], ['buque', 28, 13]].forEach(([k, x, y]) => { const r = ANR[k]; obj('arvn', r, x + .5 - r[2] / 32, y + 1 - r[3] / 16, y + .8, { arv: 1, x, y, h: r[3], flo: k }); bl[y * W + x] = 1; });
/* mina (a ordem das pedras é o que fica salvo em S.pe) */
const MINA = [[45, 10, 0], [49, 9, 1], [54, 11, 2], [47, 13, 1], [51, 15, 0], [45, 17, 1], [54, 17, 2]].map(([x, y, q], i) => { const o = obj('deco', [[64, 176, 32, 32], [96, 176, 32, 32], [64, 208, 32, 32]][q], x, y - 1, y + .85, { mina: i, x, y }); bloq(x, y, x + 1, y); return o; });
/* espaço da fogueira (oficina), do lado do lago */
const FOGO = [27, 49]; bloq(26, 49, 27, 49); obj('deco', [0, 176, 32, 16], 23, 49, 49.9); bloq(23, 49, 24, 49);
/* enfeites de chão (não bloqueiam) */
const ENF = [], enf = (s, r, x, y) => ENF.push([s, r, x * TS, y * TS]);
const flor = (x, y, i) => enf('flowers', [(i % 5) * 16, (Math.floor(i / 5) % 10) * 16, 16, 16], x, y);
[[20, 22], [21, 22], [23, 22], [9, 15], [5, 15], [41, 45], [46, 45], [54, 45], [57, 45], [28, 48], [30, 48], [35, 48]].forEach(([x, y], i) => flor(x, y, i * 7 + 2));
for (let y = 6; y < 65; y++) for (let x = 1; x < W - 1; x++) { const r = rnd(x, y, 5); if (em(x, y) || em(x, y - 1) || bl[y * W + x] || loteEm(x, y) >= 0 || fpEm(x, y) >= 0 || noQuintal(x, y) || (x > 2 && x < 13 && y > 25 && y < 38)) continue;
  if (r > .955) enf('deco', [Math.floor(rnd(x, y, 6) * 6) * 16, Math.floor(rnd(x, y, 7) * 3) * 16, 16, 16], x, y); else if (r > .945) enf('deco', [Math.floor(rnd(x, y, 6) * 3) * 16, 48, 16, 16], x, y); else if (r > .93) enf('deco', [Math.floor(rnd(x, y, 6) * 2) * 16, 80, 16, 16], x, y); else if (r > .9) enf('deco', [96, 32, 16, 16], x, y); else if (r > .885) flor(x, y, Math.floor(rnd(x, y, 8) * 30)); }
/* vitórias-régias, juncos e pedras na água */
const LAGO = [[28, 54, 3, 3], [41, 56, 5, 3], [31, 58, 5, 3], [38, 58, 3, 3], [36, 10, 5, 4], [38, 14, 8, 4], [36, 30, 6, 5], [38, 41, 4, 4], [40, 53, 6, 4], [35, 5.7, 3, 6], [38, 5.7, 5, 6]];

/* ---------- desenhar o chão uma vez só ---------- */
/* monta cada bloco em 4 pedaços de 8 px conforme os vizinhos */
const auto = (g, im, ox, oy, ix, iy, x, y, dentro, k) => [[0, 0, -1, -1], [8, 0, 1, -1], [0, 8, -1, 1], [8, 8, 1, 1]].forEach(([qx, qy, dx, dy]) => {
  const h = dentro(x + dx, y), v = dentro(x, y + dy), d = dentro(x + dx, y + dy); let sx, sy;
  if (h && v && !d) { sx = (dx < 0 ? 16 + (k || 5) : 8 - (k || 5)) + ix * 16; sy = (dy < 0 ? 16 + (k || 5) : 8 - (k || 5)) + iy * 16; }
  else { const c = h ? 1 : dx < 0 ? 0 : 2, r = v ? 1 : dy < 0 ? 0 : 2; sx = (ox + c) * 16 + (c === 1 ? qx : dx < 0 ? 8 : 0); sy = (oy + r) * 16 + (r === 1 ? qy : dy < 0 ? 8 : 0); }
  g.drawImage(im, sx, sy, 8, 8, x * TS + qx, y * TS + qy, 8, 8); });
const MAR = [];
let BG = null, MARG = null;
function montaChao() { const c = document.createElement('canvas'); c.width = W * TS; c.height = H * TS; const g = c.getContext('2d'), m = document.createElement('canvas'); m.width = c.width; m.height = c.height; const a = m.getContext('2d');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = em(x, y), r = rnd(x, y);
    g.drawImage(IMG.grass, 16, 0, 1, 1, x * TS, y * TS, 16, 16); if (r > .86 && t === 0) g.drawImage(IMG.grass, (5 + Math.floor(r * 100) % 3) * 16, 9 * 16, 16, 16, x * TS, y * TS, 16, 16);
    if (t === 1) auto(g, IMG.grass, 0, 5, 0, 8, x, y, (p, q) => [1, 2, 5].includes(em(p, q)) || (em(p, q) === 3), 5);
    if (t === 5) { const v = (p, q) => em(p, q) === 5 || em(p, q) === 1; auto(g, IMG.grass, 0, 5, 0, 8, x, y, v, 5); if (v(x - 1, y) && v(x + 1, y) && v(x, y - 1) && v(x, y + 1)) g.drawImage(IMG.cob, 16, 16, 16, 16, x * TS, y * TS, 16, 16); }
    if (t === 3) { const mar = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([p, q]) => em(x + p, y + q) === 4);
      if (mar) auto(a, IMG.beach, 0, 0, 3, 0, x, y, (p, q) => em(p, q) !== 4 || p < 0 || p >= W, 5); else { auto(g, IMG.grass, 0, 5, 0, 8, x, y, (p, q) => q >= H || em(p, q) >= 3 || em(p, q) === 1 || p < 0 || p >= W, 5); if (r > .6 && em(x, y - 1) === 3) g.drawImage(IMG.sand, Math.floor(r * 50) % 2 * 16, Math.floor(r * 90) % 2 * 16, 16, 16, x * TS, y * TS, 16, 16); }
      if (mar) MAR.push([x, y]); }
    /* margens vão numa camada por cima da água animada */
    if (t === 2) { auto(a, IMG.wbank, 0, 0, 0, 3, x, y, (p, q) => em(p, q) === 2 || (q < 7 && p >= 36 && p <= 38), 5); } }
  /* tira a água parada das margens: fica só a borda */
  const d = a.getImageData ? null : null;
  /* paredão com a cachoeira */
  for (let x = 0; x < W; x++) { const q = x % 3 === 9 ? 1 : 2; [2, 3, 4, 5].forEach((r) => g.drawImage(IMG.cliff, 2 * 16, r * 16, 16, 16, x * TS, r * TS, 16, 16)); }
  ENF.forEach(([s, r, x, y]) => g.drawImage(IMG[s], ...r, x, y, r[2], r[3]));
  /* ponte e píer */
  BG = c; MARG = m; }
/* duas pontes (os caminhos atravessam o rio) e o píer do lago */
function ponte(g) { [22.3, 45.3].forEach(y => { g.drawImage(IMG.bridge, 0, 8, 40, 48, 35.2 * TS, y * TS, 40, 48); g.drawImage(IMG.bridge, 8, 8, 40, 48, 35.2 * TS + 24, y * TS, 40, 48); }); }
bloq(35, 23, 39, 24, 0); bloq(35, 46, 39, 47, 0);
function pier(g) { g.drawImage(IMG.deck, 40, 0, 32, 32, 33 * TS, 50 * TS, 32, 32); g.drawImage(IMG.deck, 40, 0, 32, 32, 33 * TS, 52 * TS, 32, 32); [67, 69].forEach(y => g.drawImage(IMG.deck, 40, 0, 32, y > 68 ? 16 : 32, 25 * TS, y * TS, 32, y > 68 ? 16 : 32)); }
bloq(33, 50, 34, 53, 0); const PIER = [33, 53];
/* plaquinha de madeira com o nome da casinha */
const plaquinha = (g, [t, x, y], z) => { g.font = '400 9px Pixel'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = Math.ceil(g.measureText(t).width) + 8, X = Math.round(x * TS - w / 2), Y = Math.round(y * TS); g.fillStyle = '#2b1420'; g.fillRect(X, Y, w, 11); g.fillStyle = '#b86f50'; g.fillRect(X + 1, Y + 1, w - 2, 9); g.fillStyle = '#e4a672'; g.fillRect(X + 1, Y + 1, w - 2, 1); g.fillStyle = '#743f39'; g.fillRect(X + 1, Y + 9, w - 2, 1); g.fillStyle = '#ffe3bf'; g.fillRect(X + 2, Y + 4, 1, 2); g.fillRect(X + w - 3, Y + 4, 1, 2); g.fillStyle = '#fff'; g.fillText(t, x * TS, Y + 5.6); };
