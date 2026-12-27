/* Nosso Sítio: mapa, chão e enfeites. Tudo em blocos de 16 px. */
'use strict';
const TS = 16, W = 94, H = 46; /* da esquerda pra direita: casa e roça (0 a 16), bichos (17 a 47), riacho e lago (40 a 57), vila (52 a 67), loja, oficina, pedreira e bosque (68 a 93) */
const IMG = {}, NOMES = Object.keys(ARTE);
const carrega = f => Promise.all(NOMES.map((n, i, a) => new Promise(ok => { const im = new Image(); im.onload = im.onerror = () => { IMG[n] = im; f && f(Object.keys(IMG).length / a.length); ok(); }; im.src = ARTE[n]; })));
const rnd = (x, y, s) => { let h = x * 374761393 + y * 668265263 + (s || 0) * 982451653; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* ---------- terrenos ---------- */
const chao = new Uint8Array(W * H); /* 0 grama · 1 terra · 2 água · 3 areia · 4 mar · 5 pedra (praça) */
const em = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : chao[y * W + x], poe = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < W && y < H) chao[y * W + x] = t; };
const bl = new Uint8Array(W * H), bloq = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < W && y < H) bl[y * W + x] = v === undefined ? 1 : v; };
/* estradas */
poe(2, 17, 48, 18, 1); poe(9, 15, 10, 16, 1); poe(19, 16, 20, 16, 1); poe(52, 17, 91, 18, 1); poe(15, 19, 16, 36, 1); poe(7, 19, 8, 19, 1); poe(20, 19, 21, 20, 1);
poe(59, 13, 60, 16, 1); poe(57, 27, 58, 33, 1); poe(59, 33, 63, 33, 1); poe(2, 35, 48, 36, 1); poe(8, 34, 9, 34, 1); poe(59, 11, 59, 12, 1); poe(49, 35, 62, 36, 0);
poe(55, 19, 65, 26, 5);
/* rio e lago */
poe(49, 6, 51, 24, 2); poe(43, 28, 55, 33, 2); poe(45, 27, 53, 27, 2); poe(45, 34, 53, 34, 2); poe(42, 29, 42, 32, 2); poe(56, 29, 56, 32, 2); poe(49, 24, 51, 27, 2);
/* cercados: um por tipo de bicho. x0..y1 é a cerca, g os dois blocos da porteira, f o desenho da cerca, placa onde fica a plaquinha */
const CERC = {
  gal: { n: 'Galinheiro', x0: 17, y0: 21, x1: 25, y1: 25, g: [20, 21], f: 'fence', placa: [22, 20] },
  vaca: { n: 'Pasto das vacas', x0: 28, y0: 9, x1: 36, y1: 15, g: [32, 15], f: 'bfence', placa: [34, 16] },
  cavalo: { n: 'Haras', x0: 38, y0: 9, x1: 46, y1: 15, g: [42, 15], f: 'wfence', placa: [44, 16] },
  ovelha: { n: 'Pasto das ovelhas', x0: 28, y0: 20, x1: 36, y1: 27, g: [32, 20], f: 'fence', placa: [34, 19] },
  porco: { n: 'Chiqueiro', x0: 38, y0: 20, x1: 46, y1: 27, g: [42, 20], f: 'sfence', placa: [44, 19] },
  ganso: { n: 'Cantinho dos gansos', x0: 18, y0: 27, x1: 27, y1: 33, g: [21, 33], f: 'bfence', placa: [23, 34] } };
['vaca', 'cavalo', 'ovelha', 'porco'].forEach(k => { const c = CERC[k], y = c.y0 < 17 ? 15 : 19; poe(c.g[0], y, c.g[0] + 1, y + 1, 1); }); poe(21, 33, 22, 34, 1); poe(24, 28, 26, 30, 2);
/* vila pra direita: loja, caminho pra oficina e chão da pedreira */
poe(73, 16, 74, 16, 1); poe(80, 19, 81, 37, 1); poe(71, 36, 83, 37, 1); poe(82, 30, 92, 37, 1);
/* onde os bichos andam: grandes têm 2 blocos de largura; a primeira fileira fica pro cocho e pro ninho */
const areaDe = (k, peq) => { const c = CERC[k], b = peq ? .7 : 1.5; return [c.x0 + b, c.y0 + (k === 'gal' || k === 'ganso' ? 1.4 : 2.5), k === 'ganso' ? 22.6 : c.x1 - b - .1, c.y1 - .85]; };
/* praia */
poe(0, 39, W - 1, 41, 3); poe(0, 42, W - 1, H - 1, 4); poe(12, 42, 20, 42, 3); poe(33, 42, 39, 42, 3); poe(15, 37, 16, 38, 1);
const agua = t => t === 2 || t === 4;
for (let i = 0; i < W * H; i++) if (agua(chao[i])) bl[i] = 1;
bloq(0, 0, W - 1, 5);

/* ---------- roça: 3 canteiros de 4 × 5 ---------- */
const CANT = [{ x: 3, y: 21 }, { x: 8, y: 21 }, { x: 3, y: 28, preco: 350 }], LOTES = [];
CANT[2] = { x: 8, y: 27, preco: 350 }; CANT[3] = { x: 30, y: 30 }; /* horta de baixo: 7 × 4, abre na obra cant4 */ CANT[4] = { x: 3, y: 27 }; /* quarto canteiro do começo, obra cant5. Canteiro novo vai sempre no fim: a ordem dos lotes é o que fica salvo */
CANT.forEach((c, k) => { for (let j = 0; j < (k > 1 ? 4 : 5); j++) for (let i = 0; i < (k === 3 ? 7 : 4); i++) LOTES.push({ x: c.x + i, y: c.y + j, k }); });
const loteEm = (x, y) => LOTES.findIndex(l => l.x === x && l.y === y);

/* ---------- coisas em pé (ordenadas pelo pé) ---------- */
const COISAS = [], bota = (o) => { COISAS.push(o); return o; };
/* s: folha, r: recorte [x,y,w,h], x,y: canto em blocos, pe: linha do chão em px; an: [quadros, largura, ms] */
const obj = (s, r, x, y, pe, o) => bota(Object.assign({ s, r, px: x * TS, py: y * TS, pe: pe * TS }, o));
obj('house', [0, 0, 192, 128], 4, 7, 14.6, { id: 'casa' }); bloq(5, 11, 14, 14); bl[14 * W + 9] = 1;
obj('barn', [0, 0, 128, 144], 16, 7, 15.6, { id: 'celeiro' }); bloq(17, 11, 22, 15);
obj('silo', [0, 0, 48, 80], 23, 10.4, 15.2); bloq(24, 13, 25, 15);
obj('mill', [0, 0, 64, 112], 57, 6, 12.7, { id: 'moinho' }); bloq(57, 9, 60, 12);
obj('house2', [0, 0, 144, 128], 58.8, 25.2, 32.8, { id: 'vizinha' }); bloq(59, 29, 67, 32);
obj('fishh', [0, 0, 96, 112], 62, 8.4, 15, { id: 'pesca' }); bloq(63, 11, 66, 14);
[0, 1, 2].forEach((i) => { obj('stall', [i * 48, 0, 48, 48], 55.5 + i * 3.4, 18.6, 21.2, { id: 'banca' + i }); bloq(Math.round(55.7 + i * 3.4), 20, Math.round(55.7 + i * 3.4) + 2, 20); });
obj('fount', [0, 0, 32, 48], 60, 22, 24.4, { an: [8, 32, 120], id: 'fonte' }); bloq(60, 23, 61, 24);
obj('well', [0, 0, 32, 48], 12.6, 20.8, 23.6, { id: 'poco' }); bloq(13, 22, 14, 23);
obj('scare', [64, 0, 32, 32], 6.6, 25.4, 27.2); bl[26 * W + 7] = 1;
obj('bench', [32, 0, 32, 32], 24, 19.4, 21); bloq(24, 20, 25, 20);
obj('bench', [32, 0, 32, 32], 63, 23.2, 24.9); bloq(63, 24, 64, 24);
obj('sign', [0, 16, 32, 32], 17, 18.6, 20.6); bl[20 * W + 17] = 1;
obj('hay', [0, 0, 16, 16], 24, 16, 16.9); obj('hay', [16, 0, 32, 16], 22, 16.1, 17); bloq(22, 16, 24, 16);
obj('hive', [0, 16, 16, 32], 2.1, 12.6, 14.6, { id: 'colmeia' }); obj('hive', [16, 16, 16, 32], 3.1, 12.6, 14.6, { id: 'colmeia' }); bloq(2, 13, 3, 14);
[[3.1, 15, 1], [13, 15, 3], [12, 15, 4], [16, 16, 5], [55, 15, 2], [65, 16, 1], [64, 26, 3]].forEach(([x, y, c]) => { obj('barrel', [c * 16, 32, 16, 32], x, y - 1, y + .95); bl[Math.floor(y) * W + Math.floor(x)] = 1; });
[[2, 16], [26, 16], [53, 16], [14, 20], [17, 26], [54, 19], [56, 27], [17, 34], [6, 38], [48, 38], [37, 16], [47, 19], [37, 28]].forEach(([x, y]) => { obj('lamp', [0, 144, 16, 48], x, y - 2, y + .9, { luz: 1, an: [6, 16, 160] }); bl[y * W + x] = 1; });
obj('bunting', [0, 0, 32, 32], 55, 22, 24, { an: [8, 32, 150] }); obj('bunting', [0, 0, 32, 32], 57, 22, 24, { an: [8, 32, 150] });
/* árvores: que dão madeira (corta) e as de enfeite */
const ARV = [];
const TIPOS = { oak: [32, 48], bigoak: [64, 80], spruce: [32, 48], bspruce: [64, 80], birch: [32, 48], bbirch: [32, 80] };
const arv = (s, x, y, corta) => { const [w, h] = TIPOS[s], g = h === 80; const a = obj(s, [w, 0, w, h], x + .5 - w / 32, y + 1 - h / 16 + (g ? .9 : .5), y + .8, { arv: 1, x, y, corta, h }); bl[y * W + x] = 1; ARV.push(a); return a; };
/* mata de cima do paredão e das bordas */
for (let x = 0; x < W; x += 2) if (x < 47 || x > 52) { arv(rnd(x, 1) > .55 ? 'bspruce' : 'bigoak', x, 0); if (rnd(x, 2) > .5) arv('spruce', x + 1, 1); }
[0, 0, [0, 14], [1, 20], [0, 23], [1, 26], [0, 29], [1, 32], [26, 8], [55, 8], [53, 12], [67, 8], 0, [67, 35], 0, [58, 33], [57, 37]].forEach((p, i) => p && arv(['bigoak', 'bspruce', 'bbirch'][i % 3], ...p));
/* canteiro de flores, atrás da colmeia: 2 × 4 */
const FP = []; for (let y = 8; y <= 11; y++) for (let x = 2; x <= 3; x++) FP.push({ x, y }); const fpEm = (x, y) => FP.findIndex(p => p.x === x && p.y === y);
[[54, 10], [55, 13], [53, 14], [52, 21], [53, 23], [58, 38], [39, 31], [40, 34], [38, 34], [59, 35], [62, 35], [64, 35], [60, 37], [62, 38]].forEach(([x, y], i) => arv(['oak', 'birch', 'spruce'][i % 3], Math.floor(x), y, 1));
/* pomar (abre depois) */
const POMAR = { x0: 2, y0: 32, x1: 14, y1: 38 }, FRUT = [];
[[3, 33, 'apple'], [6, 33, 'cherry'], [11, 33, 'peach'], [13, 33, 'apple'], [3, 38, 'cherry'], [10, 38, 'peach'], [13, 38, 'apple']].forEach(([x, y, s]) => { const a = obj(s, [0, 0, 32, 64], x - .5, y - 2.6, y + .8, { frut: s, x, y, arv: 1, h: 64 }); FRUT.push(a); bl[y * W + x] = 1; });
/* palmeiras e barco */
[[2, 40], [8, 41], [23, 40], [30, 41], [43, 40]].forEach(([x, y]) => { obj('palm', [48, 0, 48, 64], x - 1, y - 2.6, y + .8, { arv: 1, x, y, h: 64 }); bl[y * W + x] = 1; });
obj('boat', [0, 0, 48, 48], 25, 42, 44.4, { an: [4, 48, 220] }); obj('boat', [0, 0, 48, 48], 54, 29.5, 32, { an: [4, 48, 260] });
/* cerca em volta de um retângulo, com vão nos blocos da porteira */
const cerca = (s, x0, y0, x1, y1, portao) => { const p = (x, y) => portao.some(g => g[0] === x && g[1] === y);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!(x === x0 || x === x1 || y === y0 || y === y1) || p(x, y)) continue; const t = y === y0, b = y === y1, l = x === x0, r = x === x1; let q;
    if (t && l) q = [1, 1]; else if (t && r) q = [3, 1]; else if (b && l) q = [1, 3]; else if (b && r) q = [3, 3]; else if (t || b) { const L = !p(x - 1, y), R = !p(x + 1, y); q = L && R ? [2, 0] : L ? [3, 0] : [1, 0]; } else { const U = !p(x, y - 1), D = !p(x, y + 1), c = r && s === 'wfence' ? 4 : 0; /* a branca tem desenho próprio pro lado direito */ q = U && D ? [c, 1] : U ? [c, 2] : [c, 0]; }
    obj(s, [q[0] * 16, q[1] * 16, 16, 16], x, y, y + .8); bl[y * W + x] = 1; } };
const cercaTudo = () => { cerca('wfence', 4, 15, 14, 16, [[9, 16], [10, 16], [9, 15], [10, 15]]); Object.values(CERC).forEach(c => cerca(c.f, c.x0, c.y0, c.x1, c.y1, [c.g, [c.g[0] + 1, c.g[1]]])); };
/* loja de bichos, plaquinhas, cochos, ninhos e feno */
obj('barn2', [0, 0, 128, 144], 70, 7, 15.6, { id: 'loja' }); bloq(71, 11, 76, 15);
Object.entries(CERC).forEach(([k, c]) => { const [x, y] = c.placa; obj('sign', y === 16 ? [0, 0, 16, 16] : [0, 16, 16, 32], x, y === 16 ? y : y - 1.1, y + .8, { id: 'placa_' + k }); bl[y * W + x] = 1; });
const cocho = (x, y, cheio) => { obj('cocho', [cheio ? 16 : 64, 0, 32, 16], x, y, y + .9); bloq(x, y, x + 1, y); }, feno = (x, y, g) => { obj('hay', g ? [16, 0, 32, 16] : [0, 0, 16, 16], x, y, y + .9); bloq(x, y, g ? x + 1 : x, y); }, ninho = (x, y, c, r) => { obj('ninho', [c * 16, r * 16, 16, 16], x, y, y + .2); bl[y * W + x] = 1; };
cocho(30, 10, 1); feno(33, 10, 1); cocho(40, 10, 1); feno(43, 10, 1); feno(45, 10); feno(29, 21, 1); cocho(34, 21, 1); cocho(39, 21); cocho(44, 21, 1); ninho(18, 22, 2, 3); ninho(24, 22, 2, 1); ninho(19, 28, 0, 2);
[[69, 16], [78, 16], [79, 20], [82, 28], [79, 35], [90, 19]].forEach(([x, y]) => { obj('lamp', [0, 144, 16, 48], x, y - 2, y + .9, { luz: 1, an: [6, 16, 160] }); bl[y * W + x] = 1; });
/* bosque embaixo dos cercados (as de madeira vão sempre no fim: a ordem delas é o que fica salvo) */
[[93, 8], [93, 14], [93, 21], [93, 27], [68, 30], 0, 0, [86, 10], 0, 0, 0, [91, 25]].forEach((p, i) => p && arv(['bigoak', 'bbirch', 'bspruce'][i % 3], ...p));
[[83, 14], [84, 8], [89, 9], [90, 14], [71, 27], [75, 21], [76, 25], [84, 27], [88, 21], [88, 26]].forEach(([x, y], i) => arv(['birch', 'oak', 'spruce'][i % 3], x, y, 1));
/* árvores floridas e moitas (folha 'arvn', gerada por t7/novos/arte98.py). Não dão madeira. [desenho, x, y do tronco] */
const ANR = {ipe_amarelo: [0, 8, 78, 90], cerejeira: [79, 24, 72, 74], ipe_rosa: [152, 30, 76, 68], jacaranda: [229, 1, 80, 97], flamboyant: [310, 13, 73, 85], figueira: [384, 12, 66, 86], amendoeira: [451, 0, 98, 98], chorao: [550, 0, 67, 98], quaresmeira: [618, 39, 64, 59], hortensia: [683, 60, 37, 38], macico: [721, 62, 47, 36], buque: [769, 63, 45, 35], azaleia: [815, 57, 30, 41]}, FLORIDA = { ipe_amarelo: ['Ipê-amarelo', '#ffd24a'], cerejeira: ['Cerejeira', '#ff9ac0'], ipe_rosa: ['Ipê-rosa', '#ff7fb0'], jacaranda: ['Jacarandá', '#c79be0'], flamboyant: ['Flamboyant', '#e0502a'], figueira: ['Figueira', '#7fb04a'], amendoeira: ['Amendoeira', '#4caf50'], chorao: ['Chorão', '#9cc04a'], quaresmeira: ['Quaresmeira', '#d9a8ee'], hortensia: ['Hortênsia', '#8ac4ff'], macico: ['Canteiro florido', '#ffb347'], buque: ['Moita de flores', '#f0a0c0'], azaleia: ['Azaleia', '#ff7fb0'] };
[['amendoeira', 15, 8], ['jacaranda', 31, 8], ['ipe_amarelo', 37, 8], ['ipe_rosa', 43, 8], ['flamboyant', 79, 8], ['cerejeira', 68, 14], ['cerejeira', 67, 20], ['cerejeira', 72, 24], ['ipe_rosa', 80, 14], ['ipe_amarelo', 86, 23], ['flamboyant', 78, 28], ['quaresmeira', 89, 14], ['chorao', 54, 38], ['jacaranda', 66, 37], ['figueira', 92, 28], ['azaleia', 63, 15], ['hortensia', 57, 15], ['hortensia', 29, 28], ['hortensia', 70, 27], ['macico', 74, 27], ['macico', 50, 37], ['buque', 88, 28], ['buque', 46, 38]].forEach(([k, x, y]) => { const r = ANR[k]; obj('arvn', r, x + .5 - r[2] / 32, y + 1 - r[3] / 16, y + .8, { arv: 1, x, y, h: r[3], flo: k }); bl[y * W + x] = 1; });
/* oficina e pedreira (a ordem das pedras é o que fica salvo em S.pe) */
obj('oficina', [0, 0, 144, 128], 69.9, 28, 35.8, { id: 'oficina' }); bloq(70, 33, 78, 35);
const MINA = [[83, 31, 0], [87, 31, 1], [90, 33, 2], [85, 33, 1], [87, 35, 0], [83, 36, 1], [90, 36, 2]].map(([x, y, q], i) => { const o = obj('deco', [[64, 176, 32, 32], [96, 176, 32, 32], [64, 208, 32, 32]][q], x, y - 1, y + .85, { mina: i, x, y }); bloq(x, y, x + 1, y); return o; });
/* barraca do concurso, na beira da praça */
obj('stall', [144, 0, 48, 48], 66.2, 21.8, 24.4, { id: 'concurso' }); bloq(66, 23, 68, 23);
/* espaço da fogueira (oficina) */
const FOGO = [87, 16]; bloq(86, 16, 87, 16); obj('deco', [0, 176, 32, 16], 84, 16, 16.9); bloq(84, 16, 85, 16);
/* enfeites de chão (não bloqueiam) */
const ENF = [], enf = (s, r, x, y) => ENF.push([s, r, x * TS, y * TS]);
const flor = (x, y, i) => enf('flowers', [(i % 5) * 16, (Math.floor(i / 5) % 10) * 16, 16, 16], x, y);
[[30, 29], [31, 29], [35, 29], [36, 29], [28, 31], [47, 16], [75, 16], [71, 16], [70, 16]].forEach(([x, y], i) => flor(x, y, i * 5 + 1));
[[5, 15], [6, 15], [7, 15], [8, 15], [11, 15], [4, 16], [5, 16], [6, 16], [12, 16], [14, 16], [13, 16]].forEach(([x, y], i) => flor(x, y, i * 7 + 2));
for (let y = 6; y < 39; y++) for (let x = 1; x < W - 1; x++) { const r = rnd(x, y, 5); if (em(x, y) || em(x, y - 1) || bl[y * W + x] || loteEm(x, y) >= 0 || fpEm(x, y) >= 0 || (x > 2 && x < 13 && y > 19 && y < 32)) continue;
  if (r > .955) enf('deco', [Math.floor(rnd(x, y, 6) * 6) * 16, Math.floor(rnd(x, y, 7) * 3) * 16, 16, 16], x, y); else if (r > .945) enf('deco', [Math.floor(rnd(x, y, 6) * 3) * 16, 48, 16, 16], x, y); else if (r > .93) enf('deco', [Math.floor(rnd(x, y, 6) * 2) * 16, 80, 16, 16], x, y); else if (r > .9) enf('deco', [96, 32, 16, 16], x, y); }
/* vitórias-régias, juncos e pedras no lago */
const LAGO = [[45, 27, 3, 3], [47, 32, 5, 3], [53, 27, 5, 3], [44, 31, 3, 3], [52, 33, 3, 3], [49, 10, 5, 4], [51, 13, 8, 4], [49, 21, 6, 5], [51, 8, 4, 4], [55, 29, 6, 4], [48, 5.7, 3, 6], [51, 5.7, 5, 6]];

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
    if (t === 2) { auto(a, IMG.wbank, 0, 0, 0, 3, x, y, (p, q) => em(p, q) === 2 || (q < 7 && p >= 49 && p <= 51), 5); } }
  /* tira a água parada das margens: fica só a borda */
  const d = a.getImageData ? null : null;
  /* paredão com a cachoeira */
  for (let x = 0; x < W; x++) { const q = x % 3 === 9 ? 1 : 2; [2, 3, 4, 5].forEach((r) => g.drawImage(IMG.cliff, 2 * 16, r * 16, 16, 16, x * TS, r * TS, 16, 16)); }
  ENF.forEach(([s, r, x, y]) => g.drawImage(IMG[s], ...r, x, y, r[2], r[3]));
  /* ponte e píer */
  BG = c; MARG = m; }
/* ponte (o caminho atravessa o rio) e píer do lago */
function ponte(g) { g.drawImage(IMG.bridge, 0, 8, 40, 48, 48.2 * TS, 16.3 * TS, 40, 48); g.drawImage(IMG.bridge, 8, 8, 40, 48, 48.2 * TS + 24, 16.3 * TS, 40, 48); }
bloq(48, 17, 52, 18, 0);
function pier(g) { g.drawImage(IMG.deck, 40, 0, 32, 32, 48 * TS, 32 * TS, 32, 32); g.drawImage(IMG.deck, 40, 0, 32, 32, 48 * TS, 34 * TS, 32, 16); g.drawImage(IMG.deck, 40, 0, 32, 32, 48 * TS, 31 * TS, 32, 16); }

bloq(48, 31, 49, 35, 0);
