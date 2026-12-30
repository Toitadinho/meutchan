/* ===== Desenhos da telinha do Tchamagotchi: fundos, brinquedos, caminhas, bichinhos do cenário e cartas =====
   Tudo em quadradinhos do LCD (44 x 36, com céu pra cima em linhas negativas). Tons:
   # tinta   o meio-tom   b traço apagado   a sombra bem leve   c traço médio   w luz                                  */
(function () {
  const B = s => s.trim().split('|');
  const W = 44, H = 36, CH = 34; /* CH = linha do chão */
  const hs = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; };

  /* ---------- peças soltas ---------- */
  const P = {
    sol: B('.....w.....|..w..w..w..|...wwwww...|..wwwwwww..|..wwwwwww..|wwwwwwwwwww|..wwwwwww..|..wwwwwww..|...wwwww...|..w..w..w..|.....w.....'),
    lua: B('...www..|.www....|.ww.....|www.....|www.....|wwww...w|.wwwwww.|..wwww..'),
    nuvem: B('....wwww.......|..wwwwwwwww....|.wwwwwwwwwwww..|wwwwwwwwwwwwwww|.bbbbbbbbbbbbb.'),
    nuvemc: B('....bbbb.......|..bbbbbbbbb....|.bbbbbbbbbbbb..|bbbbbbbbbbbbbbb|.ccccccccccccc.'),
    borb1: B('##.#.##|#o#.#o#|#oo#oo#|.#o#o#.|.##.##.'), borb2: B('..#.#..|..###..|..#o#..|..###..|...#...'),
    flor: B('.w.|wcw|.w.|.c.|cc.|.c.'), flor2: B('w.w|.c.|w.w|.c.|.cc|.c.'), tufo: B('b..b.|.b.b.|.bbb.'),
    nota: B('..###|..#.#|..#..|###..|###..'), estr: B('..#..|.###.|#####|.###.|.#.#.'), gota: B('.#.|###|###|.#.'), cor: B('.##.##.|#ww#ww#|#wwwww#|.#www#.|..#w#..|...#...'), exc: B('##|##|##|..|##'),
    mao: B('...####...|..#wwww##.|.#wwwwwww#|#wwwwwwww#|#wwwwwwww#|#w#w#w#ww#|#w#w#w#w#.|.#.#.#.#..'),
    pingo: B('#.#.#|.#.#.')
  };

  /* ---------- cartas da memória ---------- */
  const CARTAS = {
    maca: B('....#...|...##...|.##.###.|########|#o######|#o######|.######.|..#..#..'), coracao: B('.##..##.|########|#o######|#o######|########|.######.|..####..|...##...'),
    lua: B('..####..|.###....|###.....|###.....|###....#|####..##|.######.|..####..'), estrela: B('...##...|...##...|########|.######.|..####..|.######.|.##..##.|#......#'),
    nota: B('..######|..######|..#....#|..#....#|..#....#|###..###|###..###|.#....#.'), peixe: B('........|..###..#|.#####.#|#o######|########|.#####.#|..###..#|........'),
    osso: B('.#....#.|###..###|.######.|..####..|..####..|.######.|###..###|.#....#.'), guarda: B('...##...|.######.|########|########|#.#..#.#|....#...|.#..#...|..##....')
  };

  /* ---------- brinquedos (dois tons) ---------- */
  const TOYS = [
    ['bola', 'Bola', 1200, B('..#####..|.#ooo#.#.|#oo##..##|#o#..#..#|##....#.#|#..#..###|#...##oo#|.#.#ooo#.|..#####..')],
    ['patinho', 'Patinho de borracha', 1800, B('...###...|..#...#..|..#.#.###|..#...oo#|#..#####.|##.....#.|#.oo...#.|#..oo..#.|.#######.')],
    ['pelucia', 'Ursinho de pelúcia', 2700, B('##...##|#o###o#|.#...#.|.#.#.#.|#..o..#|.#####.|#o...o#|#.ooo.#|#..o..#|##.#.##')],
    ['piao', 'Pião', 1500, B('....#....|....#....|..#####..|.#ooooo#.|#.......#|#ooooooo#|.#.....#.|..#ooo#..|...#.#...|....#....')],
    ['ioio', 'Ioiô', 1500, B('.....##|.....#.|....#..|....#..|..###..|.#ooo#.|#o#.#o#|#oo#oo#|#o#.#o#|.#ooo#.|..###..')],
    ['pipa', 'Pipa', 2100, B('....#....|...#o#...|..#.oo#..|.#..ooo#.|#...oooo#|.#oo...#.|..#o..#..|...#.#...|....#....|...#.....|..##.....|...##....')],
    ['violao', 'Violãozinho', 3000, B('......##.|......##.|.....#...|....#....|....#....|..###.##.|.#..o...#|.#.o#o..#|#...o...#|#.......#|.#.###.#.|..#####..')],
    ['tv', 'TV de tubo', 3300, B('..#...#..|...#.#...|#########|#ooooo#.#|#o...o###|#o.#.o#.#|#o...o###|#ooooo#.#|#########|.#.....#.')],
    ['aquario', 'Aquário', 3300, B('.#######.|#.......#|#oooo.oo#|#o.....o#|#..##.#.#|#.####..#|#..##.#.#|#.....o.#|#ooooooo#|.#######.')],
    ['robo', 'Robozinho', 3600, B('....#....|....#....|.#######.|.#.....#.|.#.#.#.#.|.#.....#.|.#######.|#.#ooo#.#|#.#o#o#.#|..#ooo#..|..##.##..')]
  ];

  /* ---------- cores do bicho, em tom de tela antiga ---------- */
  const COLORS = [['classico', 'Clássico', 0, '#1E2A1C', '#7E8C70'], ['rosa', 'Rosa chiclete', 1800, '#B24A6C', '#D8A0B0'], ['lilas', 'Lilás', 1800, '#6A5296', '#ABA0C4'], ['azul', 'Azul céu', 1800, '#3C6890', '#96B2C6'], ['menta', 'Menta', 1800, '#2F7D62', '#8FBBA0'], ['dourado', 'Dourado', 4500, '#94701A', '#D2B768'],
    ['terracota', 'Terracota', 2100, '#A05230', '#D29E7C'], ['vinho', 'Vinho', 2100, '#7C2C40', '#B67E88'], ['petroleo', 'Petróleo', 2100, '#22606A', '#80AAAC'], ['cafe', 'Café', 2100, '#64482E', '#AC9474'], ['laranja', 'Tangerina', 2400, '#BC6A22', '#DDB07A'], ['filme', 'Filme antigo', 3600, '#4A4A44', '#96968C']];

  /* ---------- fundos ---------- */
  const BGS = [['nenhum', 'Quintal', 0, 'Segue a hora e o clima daí'], ['liso', 'Tela lisa', 0, 'Só o quadriculado'], ['quarto', 'Quartinho', 2400, 'A janela mostra o céu de agora'], ['praia', 'Praia', 2400, 'Maré, barquinho e coqueiro'], ['jardim', 'Jardim', 2400, 'Cerquinha e flores'], ['noite', 'Noite estrelada', 3600, 'Sempre noite, com estrela cadente'], ['coracoes', 'Chuva de corações', 3600, 'Corações caindo'],
    ['neve', 'Neve', 3000, 'Pinheiros e boneco de neve'], ['mar', 'Fundo do mar', 3300, 'Peixes, bolhas e algas'], ['cidade', 'Cidade', 3300, 'As janelas acendem de noite'], ['cozinha', 'Cozinha', 2700, 'Geladeira, fogão e panelas'], ['espaco', 'Espaço', 3900, 'Planetas e crateras'], ['arcade', 'Fliperama', 3900, 'Máquinas ligadas']];
  /* c = { p(x,y,tom), t (segundos), am (ambiente), y0 (linha de cima), x0, x1, y1 } */
  const spr = (c, k, x, y) => { x = Math.round(x); y = Math.round(y); (typeof k === 'string' ? P[k] : k).forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') c.p(x + i, y + j, r[i]); }); };
  const cx = (c, x, y, w, h, t) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) c.p(i, j, t); };
  const qd = (c, x, y, w, h, t) => { for (let i = x; i < x + w; i++) { c.p(i, y, t); c.p(i, y + h - 1, t); } for (let j = y; j < y + h; j++) { c.p(x, j, t); c.p(x + w - 1, j, t); } };
  const circ = (c, x, y, r, t) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * .6) c.p(x + i, y + j, t); };
  const estrelas = (c, ate, n) => { const hh = ate - c.y0; for (let i = 0; i < n; i++) { const x = c.x0 + Math.floor(hs(i, 3) * (c.x1 - c.x0)), y = c.y0 + Math.floor(hs(i, 7) * hh); if ((Math.floor(c.t * 1.4) + i) % 6) c.p(x, y, i % 3 ? 'b' : 'w'); if (i % 7 === 0) { c.p(x + 1, y, 'w'); c.p(x - 1, y, 'w'); c.p(x, y - 1, 'w'); c.p(x, y + 1, 'w'); c.p(x, y, 'w'); } } };
  const ceu = c => { const alto = -c.y0, a = c.am, y = c.y0 + Math.min(5, Math.round(alto * .2)); if (a.noite) { estrelas(c, 14, 10 + alto); if (!a.chuva) spr(c, 'lua', 33, y); } else if (!a.chuva) { if (a.tarde) spr(c, 'sol', 30, Math.min(12, c.y0 + Math.round(alto * .75))); else spr(c, 'sol', 3, y); }
    const n = alto > 14 ? 3 : 1, vel = a.chuva ? 1.6 : .7; for (let i = 0; i < n + (a.chuva ? 2 : 0); i++) { const L = c.x1 - c.x0 + 18; if (a.sono || (a.noite && !a.chuva && i)) break; spr(c, a.chuva || a.noite ? 'nuvemc' : 'nuvem', ((i * 23 + 9 + c.t * vel * (1 + i * .3)) % L) + c.x0 - 16, c.y0 + 3 + ((i * 7) % Math.max(5, alto * .6))); } };
  const chao = (c, y, t, d) => { for (let i = c.x0; i < c.x1; i++) for (let j = y; j < c.y1; j++) if (!d || (i + j) % 2) c.p(i, j, t); };
  const F = {
    liso() {},
    nenhum(c) { ceu(c); for (let i = c.x0; i < c.x1; i++) { const h = 25 + Math.round(Math.sin(i / 7) * 2.2 + Math.sin(i / 3.1) * .8), g = 29 + Math.round(Math.sin(i / 9 + 2) * 1.4); for (let j = h; j < g; j++) if (j === h || (i + j) % 2) c.p(i, j, 'a'); for (let j = g; j < c.y1; j++) c.p(i, j, j === g ? 'b' : 'a'); }
      [[1, 0], [9, 0], [19, 1], [30, 0], [38, 1]].forEach(([x, y]) => spr(c, 'tufo', x, 28 + y)); [[5, 27, 'flor'], [25, 27, 'flor2'], [40, 27, 'flor']].forEach(([x, y, k]) => spr(c, k, x, y)); },
    quarto(c) { for (let i = c.x0; i < c.x1; i++) if (((i % 6) + 6) % 6 === 0) for (let j = c.y0; j < 28; j++) c.p(i, j, 'a'); for (let i = c.x0; i < c.x1; i++) { c.p(i, 28, 'c'); c.p(i, 29, 'b'); for (let j = 30; j < c.y1; j++) if (j === 32 || (i + (j > 32 ? 5 : 0)) % 11 === 0) c.p(i, j, 'a'); }
      const y = Math.max(c.y0 + 3, -14); cx(c, 26, y, 15, 13, c.am.noite ? 'c' : 'w'); qd(c, 25, y - 1, 17, 15, 'c'); for (let j = y; j < y + 13; j++) c.p(33, j, 'c'); for (let i = 26; i < 41; i++) c.p(i, y + 6, 'c'); if (c.am.noite) { [[28, 2], [31, 4], [38, 9], [29, 9]].forEach(([a, b]) => c.p(a, y + b, 'w')); cx(c, 36, y + 2, 3, 3, 'w'); } else if (c.am.chuva) for (let k = 0; k < 12; k++) c.p(26 + (k * 7) % 15, y + (k * 5 + Math.floor(c.t * 9)) % 13, 'c'); else circ(c, 37, y + 3, 1, 'b'); cx(c, 23, y + 14, 21, 1, 'c');
      const q = y + 1; qd(c, 3, q, 13, 11, 'c'); spr(c, B('.cc.cc.|ccccccc|ccccccc|.ccccc.|..ccc..|...c...'), 6, q + 3); /* tapete */ for (let i = 6; i < 38; i++) { c.p(i, 33, i % 2 ? 'w' : 'b'); if (i > 8 && i < 35) c.p(i, 35, 'b'); c.p(i, 34, 'w'); }
      cx(c, 1, 22, 5, 1, 'c'); cx(c, 3, 23, 1, 5, 'c'); spr(c, B('..b..|.bbb.|.bbb.|bbbbb'), 1, 18); },
    praia(c) { ceu(c); const m = 23; for (let i = c.x0; i < c.x1; i++) { c.p(i, m, 'c'); for (let j = m + 1; j < 30; j++) c.p(i, j, (i + Math.floor(c.t * 2) + j * 3) % 9 < 3 ? 'w' : 'a'); const o = 30 + Math.round(Math.sin(i / 4 + c.t * 1.2)); c.p(i, o, 'w'); for (let j = o + 1; j < c.y1; j++) if (hs(i, j) < .22) c.p(i, j, 'b'); }
      const bx = 44 - ((c.t * .8) % 70); spr(c, B('....c....|....cw...|....cww..|....cwww.|....c....|ccccccccc|.ccccccc.'), bx, m - 6);
      for (let j = 0; j < 17; j++) { c.p(3 + Math.round(Math.sin(j / 9) * 3), 32 - j, 'c'); c.p(4 + Math.round(Math.sin(j / 9) * 3), 32 - j, j % 3 ? 'b' : 'c'); } spr(c, B('..ccc...ccc.|.cc.cc.cc.cc|cc...ccc...c|c..ccccccc..|..cc.cc..cc.|.cc..bb...c.'), 0, 11); spr(c, B('.c.c.|ccccc|.ccc.'), 37, 32); },
    jardim(c) { ceu(c); for (let i = c.x0; i < c.x1; i++) { for (let j = 30; j < c.y1; j++) c.p(i, j, j === 30 ? 'b' : 'a'); const f = ((i % 5) + 5) % 5; if (f < 3) for (let j = 22; j < 30; j++) if (!(j === 22 && f !== 1)) c.p(i, j, 'w'); else c.p(i, 25, 'w'); if (f < 3) { c.p(i, 24, 'b'); c.p(i, 28, 'b'); } }
      spr(c, B('...bbbbb...|.bbbbbbbbb.|bbbbcbbbbbb|bbbbbbbcbbb|bbcbbbbbbbb|.bbbbbbbbb.|...bcccb...|....cc.....|....cc.....|....cc.....|....cc.....|...cccc....'), 32, 18); [[1, 25], [8, 26], [15, 27], [24, 27]].forEach(([x, y], i) => spr(c, i % 2 ? B('.w.w.|wwcww|.www.|..c..|c.c.c|.ccc.|..c..') : B('.www.|wwcww|.www.|..c..|.cc..|..cc.|..c..'), x, y)); },
    noite(c) { estrelas(c, 20, 26 - c.y0); const y = c.y0 + 4; circ(c, 35, y + 3, 4, 'w'); [[33, y + 2], [36, y + 5], [37, y + 1]].forEach(([a, b]) => c.p(a, b, 'b')); const k = c.t % 7; if (k < .9) for (let i = 0; i < 6; i++) c.p(6 + k * 26 - i, c.y0 + 6 + k * 13 - i * .5, i < 2 ? 'w' : 'b');
      for (let i = c.x0; i < c.x1; i++) { const h = 27 + Math.round(Math.sin(i / 8) * 1.5); for (let j = h; j < c.y1; j++) c.p(i, j, 'b'); } [[0, 9], [6, 6], [33, 8], [39, 11]].forEach(([x, h]) => { for (let j = 0; j < h; j++) { const w = Math.floor((j % 4) / 1.3 + j / 4); for (let i = -w; i <= w; i++) c.p(x + 2 + i, 29 - h + j, 'c'); } c.p(x + 2, 29, 'c'); c.p(x + 2, 30, 'c'); }); },
    coracoes(c) { const L = c.y1 - c.y0 + 8; for (let i = 0; i < 11; i++) { const g = i % 3 === 0, y = ((i * 13 + c.t * (3 + (i % 3))) % L) + c.y0 - 7, x = 1 + (i * 17) % 40 + Math.round(Math.sin(c.t + i) * 1); spr(c, g ? B('.bb.bb.|bwbbbbb|bbbbbbb|.bbbbb.|..bbb..|...b...') : B('w.w|www|.w.'), x, y); } for (let i = c.x0; i < c.x1; i++) for (let j = 33; j < c.y1; j++) if ((Math.floor(i / 2) + Math.floor(j / 2)) % 2) c.p(i, j, 'a'); },
    neve(c) { ceu(c); for (let i = c.x0; i < c.x1; i++) { const h = 27 + Math.round(Math.sin(i / 6) * 1.3); for (let j = h; j < c.y1; j++) c.p(i, j, 'w'); } [[2, 14], [38, 17]].forEach(([x, h]) => { for (let j = 0; j < h; j++) { const w = Math.floor((j % 5) / 1.4 + j / 4); for (let i = -w; i <= w; i++) c.p(x + 1 + i, 28 - h + j, (j % 5) === 0 && j ? 'w' : 'c'); } cx(c, x, 28, 3, 2, 'c'); });
      spr(c, B('..ccccc..|...ccc...|..cwwwc..|..w.w.w..|..wwbbw..|c.ccccc.c|.cwwwwwc.|.wwwcwww.|.wwwwwww.|.wwwcwww.|..wwwww..'), 8, 19); for (let k = 0; k < 16 - c.y0 / 2; k++) { const y = ((hs(k, 2) * 90 + c.t * (4 + k % 3)) % (c.y1 - c.y0)) + c.y0; c.p(Math.floor(hs(k, 8) * 46) + Math.round(Math.sin(c.t + k) * 1.5), y, 'w'); } },
    mar(c) { for (let i = c.x0; i < c.x1; i++) for (let j = c.y0; j < 30; j++) { if ((i * 2 + j + Math.floor(c.t) + 230) % 23 < 2 && j < 8) c.p(i, j, 'w'); else if (j > 6 && (i + j) % 2) c.p(i, j, 'a'); } for (let i = c.x0; i < c.x1; i++) for (let j = 31 + Math.round(Math.sin(i / 5)); j < c.y1; j++) c.p(i, j, hs(i, j) < .3 ? 'b' : 'w');
      [[1, 13], [4, 8], [36, 10], [40, 15], [42, 7]].forEach(([x, h], k) => { for (let j = 0; j < h; j++) { const s = Math.round(Math.sin(j / 2.2 + c.t * 1.3 + k)); c.p(x + s, 31 - j, 'c'); if (j % 3 === 0) c.p(x + s + (j % 2 ? 1 : -1), 31 - j, 'c'); } }); const L = c.x1 - c.x0 + 24; [[0, .35, 3], [20, .6, 2.1], [40, .15, 1.5]].forEach(([o, q, v], k) => spr(c, k % 2 ? B('.ccc..c|cwcccc.|ccccccc|.ccc..c') : B('c..ccc.|.ccccwc|ccccccc|c..ccc.'), k % 2 ? 44 - ((o + c.t * v) % L) : ((o + c.t * v) % L) - 10, c.y0 + (22 - c.y0) * q));
      for (let k = 0; k < 7; k++) { const y = 30 - ((k * 9 + c.t * 4) % (30 - c.y0)); qd(c, 6 + k * 5 + Math.round(Math.sin(c.t * 2 + k)), Math.round(y), k % 2 ? 2 : 3, k % 2 ? 2 : 3, 'w'); } },
    cidade(c) { ceu(c); [[-3, 8, 18], [5, 7, 11], [12, 9, 22], [21, 6, 14], [27, 8, 25], [35, 7, 16], [42, 8, 20]].forEach(([x, w, h], k) => { cx(c, x, 30 - h, w, h, k % 2 ? 'a' : 'b'); for (let j = 32 - h; j < 28; j += 3) for (let i = x + 1; i < x + w - 1; i += 2) { const luz = hs(i, j + Math.floor(c.t / 9) * (hs(i, j) < .1 ? 1 : 0)) < .45; c.p(i, j, c.am.noite || c.am.tarde ? (luz ? 'w' : 'c') : (luz ? 'w' : 'b')); } if (k === 4) for (let j = 1; j < 5; j++) c.p(x + 4, 30 - h - j, 'c'); if (k === 4 && Math.floor(c.t * 1.5) % 2) c.p(x + 4, 30 - h - 5, 'w'); });
      for (let i = c.x0; i < c.x1; i++) { c.p(i, 30, 'c'); for (let j = 31; j < c.y1; j++) c.p(i, j, 'a'); if (((i % 7) + 7) % 7 < 4) c.p(i, 33, 'w'); } cx(c, 41, 17, 1, 13, 'c'); cx(c, 38, 17, 3, 1, 'c'); cx(c, 37, 18, 3, 1, c.am.noite ? 'w' : 'c'); },
    cozinha(c) { for (let i = c.x0; i < c.x1; i++) for (let j = c.y0; j < 30; j++) if (((i % 6) + 6) % 6 === 0 || ((j % 6) + 6) % 6 === 0) c.p(i, j, 'a'); for (let i = c.x0; i < c.x1; i++) { c.p(i, 30, 'c'); for (let j = 31; j < c.y1; j++) if ((Math.floor(i / 3) + Math.floor(j / 2)) % 2) c.p(i, j, 'b'); }
      cx(c, 1, 8, 11, 22, 'w'); qd(c, 1, 8, 11, 22, 'c'); cx(c, 2, 15, 9, 1, 'c'); cx(c, 3, 11, 1, 3, 'c'); cx(c, 3, 17, 1, 5, 'c'); spr(c, B('c.c|ccc|.c.'), 7, 10); cx(c, 31, 18, 12, 12, 'w'); qd(c, 31, 18, 12, 12, 'c'); qd(c, 33, 23, 8, 5, 'c'); cx(c, 34, 24, 6, 3, 'b'); [33, 36, 39].forEach(x => c.p(x + 1, 20, 'c')); spr(c, B('.cccccc.|cccccccc|.cbbbbc.|.cccccc.'), 33, 14); const v = Math.floor(c.t * 3) % 3; [[35, 12 - v], [38, 11 - (v + 1) % 3], [36, 9 - v]].forEach(([a, b]) => c.p(a, b, 'w'));
      cx(c, 14, 4, 16, 1, 'c'); [[15, 'b'], [20, 'w'], [25, 'b']].forEach(([x, t]) => { cx(c, x, 0, 4, 4, t); cx(c, x, -1, 4, 1, 'c'); }); },
    espaco(c) { estrelas(c, 26, 30 - c.y0 * 1.3); const y = c.y0 + 5; circ(c, 34, y + 4, 4, 'b'); for (let i = -7; i <= 7; i++) c.p(34 + i, y + 4 - Math.round(i * .3), 'w'); circ(c, 7, y + 13, 2, 'w'); c.p(6, y + 12, 'b'); const k = (c.t * 2.2) % 60; spr(c, B('...cc....|..cwwc...|.cccccccc|c.w.w.w.c|.cccccccc'), k - 10, y + 9 + Math.round(Math.sin(c.t * 1.5)));
      for (let i = c.x0; i < c.x1; i++) { const h = 29 + Math.round(Math.sin(i / 10) * 1.2); for (let j = h; j < c.y1; j++) c.p(i, j, 'b'); c.p(i, h, 'w'); } [[4, 33, 5], [18, 35, 7], [34, 32, 6]].forEach(([x, y, w]) => { cx(c, x, y, w, 1, 'c'); cx(c, x + 1, y + 1, w - 2, 1, 'w'); }); },
    arcade(c) { for (let i = c.x0; i < c.x1; i++) { for (let j = 31; j < c.y1; j++) if ((Math.floor(i / 2) + j) % 2) c.p(i, j, 'b'); c.p(i, 30, 'c'); } const f = Math.floor(c.t * 3); [[0, 0], [11, 1], [22, 2], [33, 0]].forEach(([x, k]) => { cx(c, x, 9, 10, 21, 'b'); qd(c, x, 9, 10, 21, 'c'); cx(c, x + 1, 10, 8, 2, (f + k) % 4 ? 'w' : 'a'); cx(c, x + 2, 13, 6, 6, 'c'); if (k === 0) { c.p(x + 3 + f % 4, 14, 'w'); c.p(x + 4, 17, 'w'); cx(c, x + 3, 18, 3, 1, 'w'); } if (k === 1) { cx(c, x + 3, 15 + f % 3, 2, 1, 'w'); c.p(x + 6, 16, 'w'); } if (k === 2) { for (let j = 0; j < 3; j++) c.p(x + 3 + (f + j) % 4, 14 + j * 2, 'w'); } cx(c, x + 1, 21, 8, 1, 'w'); c.p(x + 3, 20, 'c'); c.p(x + 6, 20, 'w'); c.p(x + 7, 20, 'w'); cx(c, x + 3, 25, 4, 3, 'c'); });
      if (c.y0 < -9) { const y = -4; spr(c, B('cc.cc|ccccc|ccccc|.ccc.|..c..'), 8, y); spr(c, B('..c..|.ccc.|ccccc|.ccc.|.c.c.'), 20, y); spr(c, B('cc.cc|ccccc|ccccc|.ccc.|..c..'), 31, y); for (let i = 2; i < 42; i += 2) { c.p(i, y - 3, (i / 2 + f) % 3 ? 'b' : 'w'); c.p(i, y + 7, (i / 2 + f) % 3 ? 'w' : 'b'); } } }
  };
  const SEMPRE = { noite: { noite: 1 }, espaco: { noite: 1 }, mar: {}, coracoes: {}, liso: {}, cozinha: {}, arcade: {} }; /* fundos que não mudam com a hora */
  const DENTRO = ['quarto', 'cozinha', 'arcade', 'mar', 'espaco', 'liso', 'coracoes']; /* aqui não chove */

  /* ---------- caminhas: a parte da frente cobre o bicho (tons: # tinta, o meio, w luz, x fundo da tela) ---------- */
  const CAMAS = [['cesta', 'Cestinha', 0, 'A que vem com ele'], ['listrada', 'Cama listrada', 1800, 'Com travesseiro e coberta'], ['caixa', 'Caixa de papelão', 1500, 'Melhor que qualquer cama'], ['nuvem', 'Nuvenzinha', 2700, 'Flutua de leve'], ['barco', 'Barquinho', 3000, 'Balança a noite toda'], ['real', 'Cama real', 4200, 'Com coroa na cabeceira']];
  function cama(k, p, tr, t) { const L = 3, R = 40; /* p = frente, tr = atrás */ const f = (x, y, w, h, c, q = p) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) q(i, j, c); };
    if (k === 'cesta') { for (let y = 27; y < 35; y++) { const d = y < 29 ? 0 : Math.floor((y - 28) / 3); for (let x = L + d; x <= R - d; x++) p(x, y, y === 27 || y === 34 || x === L + d || x === R - d ? '#' : y === 28 ? 'w' : (Math.floor((x + (y % 4 < 2 ? 0 : 2)) / 2) % 2 ? 'o' : 'w')); } }
    if (k === 'listrada') { f(L, 17, 2, 18, '#', tr); f(L - 1, 16, 4, 2, '#', tr); f(L + 2, 22, 9, 6, 'w', tr); f(L + 2, 21, 9, 1, '#', tr); f(L, 27, 38, 6, '#'); f(L + 1, 28, 36, 4, 'w'); for (let x = L + 2; x < R; x += 4) f(x, 28, 2, 4, 'o'); f(L, 33, 2, 2, '#'); f(R - 1, 24, 2, 11, '#'); f(R - 2, 23, 4, 1, '#'); }
    if (k === 'caixa') { f(L + 2, 26, 34, 9, '#'); f(L + 3, 27, 32, 7, 'o'); f(20, 27, 4, 7, 'w'); f(L - 1, 24, 6, 2, '#'); f(L, 25, 5, 1, 'o'); f(R - 4, 24, 6, 2, '#'); f(R - 4, 25, 5, 1, 'o'); B('#.#.#|.###.|#####|.###.').forEach((r, j) => [...r].forEach((c, i) => c === '#' && p(9 + i, 29 + j, '#'))); }
    if (k === 'nuvem') { const y = 27 + Math.round(Math.sin(t * 1.2)), A = [2, 1, 1, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 1, 1, 2, 1, 1, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 1, 2]; A.forEach((a, i) => { const b = i < 2 || i > 35 ? 3 : 0; for (let j = y + a + b; j < y + 7 - b; j++) p(L + i, j, j === y + a + b || j === y + 6 - b ? '#' : j > y + 4 ? 'o' : 'w'); }); }
    if (k === 'barco') { const s = Math.sin(t * 1.1); for (let i = 0; i < 38; i++) { const y = 26 + Math.round(((i - 19) / 19) * s) + (i < 3 || i > 34 ? -2 : 0), fim = 34 - (i < 5 ? 5 - i : i > 32 ? i - 32 : 0); for (let j = y; j <= fim; j++) p(L + i, j, j === y || j === fim || i === 0 || i === 37 ? '#' : j === y + 2 ? 'w' : 'o'); } for (let i = 0; i < W; i++) p(i, 35, (i + Math.floor(t * 3)) % 6 < 3 ? 'w' : 'o'); }
    if (k === 'real') { f(L, 14, 38, 14, '#', tr); f(L + 1, 15, 36, 12, 'o', tr); for (let x = L + 3; x < R - 1; x += 5) for (let y = 17; y < 27; y += 4) tr(x + (y % 8 ? 0 : 2), y, '#'); f(17, 9, 10, 5, '#', tr); B('w..ww..w|ww.ww.ww|wwwwwwww|wwwwwwww').forEach((r, j) => [...r].forEach((c, i) => c === 'w' && tr(18 + i, 10 + j, 'w'))); f(L - 1, 27, 40, 8, '#'); f(L, 28, 38, 2, 'w'); f(L, 30, 38, 4, 'o'); for (let x = L + 3; x < R; x += 6) p(x, 32, 'w'); } }

  const amb = (k, a) => k in SEMPRE ? SEMPRE[k] : Object.assign({}, a, DENTRO.includes(k) ? { dentro: 1 } : 0);
  window.PA = { FIXO: SEMPRE, B, P, CARTAS, TOYS, COLORS, BGS, CAMAS, F, DENTRO, amb, spr, cama,
    CORES: { manha: '#C2CFAE', dia: '#B9C6A5', tarde: '#C9BF93', noite: '#7F8F7E', chuva: '#A7B4A0' },
    fundo(k, c) { (F[k] || F.nenhum)(c); if (c.am.chuva && !c.am.dentro && !DENTRO.includes(k)) { const L = c.y1 - c.y0; for (let i = 0; i < 26 + L / 2; i++) { const x = c.x0 + Math.floor(hs(i, 5) * (c.x1 - c.x0)), y = c.y0 + Math.floor((hs(i, 9) * L + c.t * 34) % L); c.p(x, y, 'c'); c.p(x, y + 1, 'b'); } if (k === 'nenhum' || k === 'jardim' || k === 'cidade') { for (let i = 25; i < 40; i++) { c.p(i, 34, 'c'); if (i > 26 && i < 38) c.p(i, 35, 'w'); } } } } };
})();
