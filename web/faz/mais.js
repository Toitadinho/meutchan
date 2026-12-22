/* ===== Nosso Sítio: extras =====
   Clima de verdade (chuva rega a horta, sapinhos), noite (vagalumes, bichos dormindo), apiário (flores → sabor do mel, rótulo, feirinha de domingo),
   visitantes do álbum, plantas raras, viajantes do trem/bicicleta com minijogos (amassar pão, decorar bolo, mexer chá),
   receitas escondidas (laboratório) e comidinhas pros pets. Usa as globais do fazenda.html. */
(function () {
  const Qx = new URLSearchParams(location.search);
  const XI = n => ({ s: 'xtra', x: (n % 8) * 32, y: Math.floor(n / 8) * 32, w: 32 });
  const NPCS = [
    { id: 'chef_chloe', n: 'Chloe', t: 'trem', L: ['Tô indo pra um concurso de confeitaria na serra! 🎂', 'Passei a noite treinando e esqueci de comer…'] },
    { id: 'farmer_bob', n: 'Seu Bob', t: 'bicicleta', L: ['Pedalei desde a outra vila só pra ver essa plantação de vocês.', 'Minha esposa ama coisa feita em casa.'] },
    { id: 'fisherman_fin', n: 'Fin', t: 'bicicleta', L: ['Hoje o rio tava calmo, não peguei nada 🎣', 'Pelo menos o caminho até aqui é lindo.'] },
    { id: 'lumberjack_jack', n: 'Jack', t: 'trem', L: ['Vim cortar lenha na mata do norte.', 'Trabalho pesado dá uma fome danada!'] },
    { id: 'bartender_katy', n: 'Katy', t: 'trem', L: ['Abri um cafezinho perto da estação ☕', 'Tô procurando sabores novos pro cardápio.'] },
    { id: 'miner_mike', n: 'Mike', t: 'bicicleta', L: ['Achei uma pedra brilhante na mina hoje ✨', 'Quero comemorar com algo gostoso.'] },
    { id: 'farmer_buba', n: 'Dona Buba', t: 'bicicleta', L: ['Meus netos chegam amanhã e eu tô sem nada pronto!', 'Vocês salvam essa vovó? 🥺'] },
    { id: 'bartender_bruno', n: 'Bruno', t: 'trem', L: ['Tô indo pedir minha namorada em casamento 💍', 'Quero levar um presentinho feito com carinho.'] }];
  const IMGS = ['xtra', 'frog', 'mouse', 'butterfly', 'bees', 'hive', 'fire', 'capi_land', 'coz_bg', 'coz', 'tops', 'crops2', 'rain', 'rainhit', ...NPCS.map(n => 'npc_' + n.id)];
  IMGS.forEach(n => { if (!IMG[n]) { const i = new Image(); i.src = 'faz/' + n + '.png'; IMG[n] = i; } });
  const okI = n => IMG[n] && IMG[n].complete && IMG[n].naturalWidth > 0;

  /* ---------- itens novos ---------- */
  const FLW = { girassol: { n: 'Girassol', ic: XI(0), seed: 12, min: 240, honey: 'girassol' }, lavanda: { n: 'Lavanda', ic: XI(1), seed: 10, min: 180, honey: 'lavanda', fc: [8, 3] },
    rosa: { n: 'Rosa', ic: XI(2), seed: 14, min: 300, honey: 'rosa', fc: [4, 0] }, laranjeira: { n: 'Flor de laranjeira', ic: XI(3), seed: 15, min: 360, honey: 'laranjeira', fc: [4, 2] },
    camomila: { n: 'Camomila', ic: XI(4), seed: 8, min: 120, honey: 'camomila', fc: [5, 2] } };
  const HONEY = { lavanda: { n: 'Mel de lavanda', c: '#9B6BD6', ic: XI(6), p: 90 }, girassol: { n: 'Mel de girassol', c: '#F2B705', ic: XI(7), p: 80 }, laranjeira: { n: 'Mel de flor de laranjeira', c: '#F2E2B0', ic: XI(8), p: 110 },
    rosa: { n: 'Mel de rosas', c: '#F08AA8', ic: XI(9), p: 100 }, camomila: { n: 'Mel de camomila', c: '#F6D86B', ic: XI(10), p: 85 }, silvestre: { n: 'Mel silvestre', c: '#C98A2B', ic: XI(11), p: 60 } };
  const RARE = { trigo: ['Trigo dourado', 12], cenoura: ['Cenoura arco-íris', 13], batata: ['Batata coração', 14], tomate: ['Tomate gigante', 15], repolho: ['Repolho de cristal', 16], morango: ['Morango dourado', 17], milho: ['Milho colorido', 18], abobora: ['Abóbora gigante', 19] };
  Object.entries(FLW).forEach(([k, f]) => { ITEMS['fl_' + k] = { n: f.n, ic: f.ic, sell: Math.round(f.seed * 1.5) }; });
  Object.entries(HONEY).forEach(([k, h]) => { ITEMS['favo_' + k] = { n: 'Favo · ' + h.n.replace('Mel de ', '').replace('Mel ', ''), ic: XI(5), sell: Math.round(h.p / 3) }; });
  Object.entries(RARE).forEach(([k, [n, i]]) => { ITEMS['rr_' + k] = { n, ic: XI(i), sell: CROPS[k].sell * 6, rare: 1 }; });
  ITEMS.gororoba = { n: 'Gororoba misteriosa', ic: XI(21), sell: 2 };
  const F32x = n => ({ s: 'food32', x: (n % 10) * 32, y: Math.floor(n / 10) * 32, w: 32 });
  const NEW = [
    { k: 'cha_camomila', n: 'Chá de camomila', ic: F32x(209), need: { fl_camomila: 2 }, sell: 40, hid: 1 },
    { k: 'cha_lavanda', n: 'Chá de lavanda', ic: F32x(210), need: { fl_lavanda: 2 }, sell: 45, hid: 1 },
    { k: 'cha_rosas', n: 'Chá de rosas', ic: F32x(211), need: { fl_rosa: 2 }, sell: 50, hid: 1 },
    { k: 'cha_laranjeira', n: 'Chá de flor de laranjeira', ic: F32x(212), need: { fl_laranjeira: 1, leite: 1 }, sell: 60, hid: 1 },
    { k: 'cha_morango', n: 'Chá de morango com rosas', ic: F32x(213), need: { morango: 1, fl_rosa: 1 }, sell: 65, hid: 1 },
    { k: 'leite_dourado', n: 'Leitinho dourado de girassol', ic: F32x(214), need: { fl_girassol: 1, leite: 1 }, sell: 55, hid: 1 },
    { k: 'pao_mel', n: 'Pão de mel', ic: F32x(215), need: { trigo: 1, favo_any: 1 }, sell: 70, hid: 1 },
    { k: 'lo_petisco', n: 'Petisco de peixe', ic: F32x(216), need: { fish: 1, trigo: 1 }, sell: 30, pet: 'lo', fx: { fome: 45, feliz: 10 } },
    { k: 'lo_sushi', n: 'Sushi da fazenda', ic: F32x(217), need: { fish: 2, repolho: 1 }, sell: 60, pet: 'lo', fx: { fome: 70, feliz: 15 } },
    { k: 'lo_bolinho', n: 'Bolinho de peixe e mel', ic: F32x(218), need: { fish: 1, ovo: 1, favo_any: 1 }, sell: 70, pet: 'lo', fx: { fome: 55, feliz: 25 } },
    { k: 'tc_papinha', n: 'Papinha de abóbora', ic: F32x(219), need: { abobora: 1, leite: 1 }, sell: 60, pet: 'tc', fx: { fome: 50, feliz: 10 } },
    { k: 'tc_bolinho', n: 'Bolinho de cenoura', ic: F32x(220), need: { cenoura: 2, ovo: 1, trigo: 1 }, sell: 55, pet: 'tc', fx: { fome: 40, feliz: 20 } },
    { k: 'tc_salada', n: 'Saladinha de frutas', ic: F32x(221), need: { morango: 2, tomate: 1 }, sell: 50, pet: 'tc', fx: { fome: 35, feliz: 25 } }];
  NEW.forEach(r => { RECIPES.push(r); ITEMS[r.k] = { n: r.n, ic: r.ic, sell: r.sell, dish: 1, pet: r.pet }; });
  ITEMS.favo_any = { n: 'Favo (qualquer)', ic: XI(5), sell: 0 };

  /* favo_any: qualquer favo serve */
  const favoN = s => Object.keys(s.inv).filter(k => k.startsWith('favo_') && k !== 'favo_any').reduce((a, k) => a + s.inv[k], 0);
  const oCan = canPay, oPay = pay;
  window.canPayX = (s, need) => Object.entries(need).every(([k, n]) => k === 'favo_any' ? favoN(s) >= n : oCan(s, { [k]: n }));
  window.payX = (s, need) => Object.entries(need).forEach(([k, n]) => { if (k === 'favo_any') { let l = n; Object.keys(s.inv).filter(x => x.startsWith('favo_') && x !== 'favo_any').forEach(x => { while (l && s.inv[x]) { add(s, x, -1); l--; } }); } else oPay(s, { [k]: n }); });
  const needTxt = (s, need) => Object.entries(need).map(([k, n]) => { const have = k === 'favo_any' ? favoN(s) : k === 'fish' ? (typeof fishCount === 'function' ? fishCount(s) : 0) : s.inv[k] || 0; const it = k === 'fish' ? { n: 'Peixe (qualquer)', ic: ITEMS.lambari.ic } : ITEMS[k];
    return `<span class="nd ${have >= n ? 'ok' : ''}">${icoHtml(it.ic, 18)}${n}× ${esc(it.n)}</span>`; }).join('');

  /* ---------- clima e hora ---------- */
  let WX = Qx.get('chuva') === '1' ? { rain: true, code: 61, at: Date.now() } : null;
  window.addEventListener('message', e => { const d = e.data || {}; if (d.t === 'fzState' && 'wx' in d) WX = d.wx || null; });
  const hr = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const isNight = () => Qx.get('noite') === '1' || hr() >= 19.5 || hr() < 5.5;
  let dryTill = 0; try { dryTill = +localStorage.getItem('fz_seco') || 0; } catch (e) {} /* 'aqui não tá chovendo': vale 2h */
  const isRain = () => !!(WX && WX.rain && Date.now() > dryTill && Date.now() - (WX.at || 0) < 90 * 6e4);
  const sleepT = () => Qx.get('noite') === '1' || hr() >= 20 || hr() < 6;
  const isSunday = () => Qx.get('domingo') === '1' || new Date().getDay() === 0;

  /* ---------- mapa: apiário, fogueira e estação ---------- */
  [[12, 3], [13, 6]].forEach(([x, y]) => { const i = TREES.findIndex(t => t.x === x && t.y === y); if (i >= 0) { TREES.splice(i, 1); block[y * W + x] = 0; } });
  [[14, 2], [2, 10], [3, 10]].forEach(([x, y]) => { const i = DECOR.findIndex(d => d.t === 'flower' && d.x === x && d.y === y); if (i >= 0) DECOR.splice(i, 1); });
  TREES.push({ x: 15, y: 20, f: 1 }); block[20 * W + 15] = 1;
  const HIVE = { x: 13, y: 2 }, FIRE = { x: 12, y: 18 }, SIGN = { x: 3, y: 10 }, STOP = { x: 4, y: 11 };
  [HIVE, FIRE, SIGN].forEach(p => block[p.y * W + p.x] = 1); block[HIVE.y * W + HIVE.x + 1] = 1;
  const FP = []; for (let y = 4; y <= 5; y++) for (let x = 12; x <= 15; x++) FP.push({ x, y });
  FP.forEach(p => block[p.y * W + p.x] = 0);
  const fpAt = (x, y) => FP.findIndex(p => p.x === x && p.y === y);
  const FLS = s => s.fl || {};
  function flState(f, now) { if (!f || !FLW[f.c]) return null; const c = FLW[f.c], tot = c.min * T, prog = Math.min(1, (now - f.t) / tot); return { c, prog, bloom: prog >= 1, left: tot - (now - f.t), pick: now - (f.h || 0) >= 12 * 60 * T }; }
  function bloomed(s) { const now = NOW(), r = {}; Object.values(FLS(s)).forEach(f => { const st = flState(f, now); if (st && st.bloom) r[f.c] = (r[f.c] || 0) + 1; }); return r; }
  function flavor(s) { const b = bloomed(s), e = Object.entries(b).sort((a, b) => b[1] - a[1]); if (!e.length) return null; if (e.length > 1 && e[0][1] === e[1][1]) return 'silvestre'; return e[0][1] >= 2 ? FLW[e[0][0]].honey : 'silvestre'; }
  const HIVE_MS = () => 6 * 60 * T;
  const hiveN = s => { const h = s.hive || { p: NOW() }; return Math.min(3, Math.floor((NOW() - (h.p || NOW())) / HIVE_MS())); };

  /* ---------- viajantes: um a cada 3 horas, das 7h às 22h ---------- */
  const REQS = [{ k: 'pao', g: 'amassar' }, { k: 'queijo', g: 'amassar' }, { k: 'bolo', g: 'decorar' }, { k: 'torta', g: 'decorar' }, { k: 'cha_camomila', g: 'mexer' }, { k: 'cha_lavanda', g: 'mexer' }, { k: 'cha_rosas', g: 'mexer' }, { k: 'pao_mel', g: 'amassar' }];
  function hsh(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function traveler() { const H = Math.floor(hr()); if (Qx.get('viajante') !== '1' && (H < 7 || H >= 22)) return null; const b = Math.floor((H - 7) / 3), key = dayKey() + '_' + b, h = hsh(key);
    const done = (S.trav || {})[key]; if (done) return null; const npc = NPCS[h % NPCS.length], rq = REQS[(h >>> 4) % REQS.length]; const r = RECIPES.find(x => x.k === rq.k);
    return { key, npc, rq, r, reward: Math.round(r.sell * 1.6 + 15), tr: (h >>> 9) % 2 ? 'trem' : 'bicicleta' }; }

  /* ---------- visitantes (álbum) ---------- */
  const VIS = { sapo: { n: 'Sapinho da chuva', e: '🐸', d: 'Aparece na horta quando chove de verdade aí onde vocês estão.' }, borboleta: { n: 'Borboleta', e: '🦋', d: 'Vem de dia quando tem flor aberta no apiário.' },
    abelha: { n: 'Abelhinha', e: '🐝', d: 'Mora na colmeia e voa pelas flores durante o dia.' }, ratinho: { n: 'Ratinho guloso', e: '🐭', d: 'Aparece no caixote quando a mochila tem 5 trigos ou mais.' },
    capivara: { n: 'Capivara dorminhoca', e: '🦫', d: 'Vem dormir pertinho da fogueira à noite.' }, vagalume: { n: 'Vagalume', e: '✨', d: 'Ilumina a plantação depois que escurece.' } };
  const frogs = [0, 1, 2].map(i => ({ x: (4 + i * 1.7) * TS, y: (14.5 + i % 2) * TS, tx: 0, ty: 0, hop: 0, t0: 0, flip: i % 2 }));
  const flies = Array.from({ length: 22 }, (_, i) => ({ x: (2 + Math.random() * 20) * TS, y: (12 + Math.random() * 8) * TS, a: Math.random() * 7, s: .5 + Math.random() }));
  const MOUSE = { x: 12.6 * TS, y: 10.7 * TS };
  const CAPI = { x: (FIRE.x - .8) * TS, y: (FIRE.y + .75) * TS };
  function visHere(k) { const now = NOW(); if (k === 'sapo') return isRain(); if (k === 'borboleta') return !isNight() && Object.keys(bloomed(S)).length > 0; if (k === 'abelha') return !isNight();
    if (k === 'ratinho') return !isNight() && (S.inv.trigo || 0) >= 5; if (k === 'capivara') return isNight(); if (k === 'vagalume') return isNight(); return false; }
  function meet(k, x, y) { const first = !((S.alb || {}).v || {})[k]; act(s => { s.alb = s.alb || {}; s.alb.v = s.alb.v || {}; if (s.alb.v[k]) return false; s.alb.v[k] = NOW(); s.coins += 10; }, first ? 'conheceu ' + VIS[k].n.toLowerCase() : null);
    float('💗', x, y - 12); sfx('pop'); if (first) toast(VIS[k].e + ' ' + VIS[k].n + ' entrou no álbum! +10'); else hint(VIS[k].e + ' ' + VIS[k].n); }

  /* ---------- desenho no mundo (entra na ordem de profundidade) ---------- */
  function ents2(t, now) {
    /* canteiro de flores */
    ents.push({ y: 3.5 * TS, d: () => { cx.fillStyle = '#8B5A33'; cx.fillRect(12 * TS - 2, 4 * TS - 1, 4 * TS + 4, 2 * TS + 3); cx.fillStyle = '#A86E42'; cx.fillRect(12 * TS - 1, 4 * TS, 4 * TS + 2, 2 * TS + 1); cx.fillStyle = '#7A4A2A'; for (let i = 0; i < 8; i++) cx.fillRect(12 * TS + 3 + (i % 4) * 16, 4 * TS + 5 + Math.floor(i / 4) * 16, 9, 1); } });
    FP.forEach((p, i) => { const st = flState(FLS(S)[i], now); if (!st) return; ents.push({ y: p.y * TS + 12, d: () => { const X = p.x * TS, Y = p.y * TS;
      if (st.c === FLW.girassol) { const col = st.bloom ? 5 : 2 + Math.min(2, Math.floor(st.prog * 3)); if (okI('crops2')) cx.drawImage(IMG.crops2, col * 16, 0, 16, 32, X, Y - 18, 16, 32); }
      else if (st.bloom) { const [r, c] = st.c.fc; cx.drawImage(IMG.flowers, c * 16, r * 16, 16, 16, X, Y - 4 + Math.sin(t / 700 + i) * .4, 16, 16); }
      else if (okI('crops2')) cx.drawImage(IMG.crops2, (2 + Math.min(1, Math.floor(st.prog * 2))) * 16, 32, 16, 32, X, Y - 18, 16, 32);
      if (st.bloom && st.pick) { cx.fillStyle = '#FFE36B'; cx.beginPath(); cx.arc(X + 13, Y - 2 + Math.sin(t / 300 + i), 1.6, 0, 7); cx.fill(); } } }); });
    /* colmeia */
    ents.push({ y: HIVE.y * TS + 15, d: () => { if (okI('hive')) cx.drawImage(IMG.hive, 0, 16, 16, 32, HIVE.x * TS + 8, HIVE.y * TS - 14, 16, 32); const n = hiveN(S); for (let i = 0; i < n; i++) drawIc(XI(5), HIVE.x * TS + 6 + i * 6, HIVE.y * TS - 20 + Math.sin(t / 300 + i), 7); } });
    /* fogueira */
    ents.push({ y: FIRE.y * TS + 14, d: () => { if (!okI('fire')) return; const lit = isNight() || hr() >= 17; cx.drawImage(IMG.fire, lit ? (Math.floor(t / 110) % 7 + 1) * 16 : 0, 0, 16, 32, FIRE.x * TS, FIRE.y * TS - 16, 16, 32); } });
    /* placa da estação */
    ents.push({ y: SIGN.y * TS + 14, d: () => { cx.fillStyle = '#6B4226'; cx.fillRect(SIGN.x * TS + 7, SIGN.y * TS - 6, 2, 20); cx.fillStyle = '#E8D3A8'; cx.fillRect(SIGN.x * TS + 1, SIGN.y * TS - 10, 14, 9); cx.strokeStyle = '#6B4226'; cx.lineWidth = 1; cx.strokeRect(SIGN.x * TS + 1.5, SIGN.y * TS - 9.5, 13, 8); cx.font = '6px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('🚉', SIGN.x * TS + 8, SIGN.y * TS - 5); } });
    /* viajante */
    const tv = traveler(); if (tv && okI('npc_' + tv.npc.id)) ents.push({ y: STOP.y * TS + 12, d: () => { const fr = Math.floor(t / 180) % 6; cx.drawImage(IMG['npc_' + tv.npc.id], fr * 64, 0, 64, 64, STOP.x * TS + 8 - 32, STOP.y * TS + 12 - 42, 64, 64);
      cx.font = '9px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(tv.tr === 'trem' ? '🚂' : '🚲', STOP.x * TS - 6, STOP.y * TS + 8);
      const b = Math.sin(t / 260) * 1.2; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(STOP.x * TS + 8, STOP.y * TS - 26 + b, 5, 0, 7); cx.fill(); cx.fillStyle = '#E6336E'; cx.font = '900 7px Nunito'; cx.fillText('!', STOP.x * TS + 8, STOP.y * TS - 25.5 + b); } });
    /* ratinho */
    if (visHere('ratinho') && okI('mouse')) ents.push({ y: MOUSE.y, d: () => { const fr = Math.floor(t / 160) % 10; cx.drawImage(IMG.mouse, fr * 32, 2 * 32, 32, 32, MOUSE.x - 16, MOUSE.y - 24, 32, 32); } });
    /* capivara dormindo na fogueira */
    if (visHere('capivara') && okI('capi_land')) ents.push({ y: CAPI.y, d: () => { cx.drawImage(IMG.capi_land, 0, 0, 32, 32, CAPI.x - 16, CAPI.y - 24, 32, 32); zz(CAPI.x + 4, CAPI.y - 22, t); } });
    /* sapinhos */
    if (visHere('sapo') && okI('frog')) frogs.forEach((f, i) => ents.push({ y: f.y, d: () => { const hop = f.hop > performance.now(); const row = hop ? 1 : 0, n = hop ? 8 : 2, fr = Math.floor(t / (hop ? 70 : 400) + i) % n; cx.save(); cx.translate(Math.round(f.x), Math.round(f.y)); if (f.flip) cx.scale(-1, 1); cx.drawImage(IMG.frog, fr * 32, row * 32, 32, 32, -16, -22, 32, 32); cx.restore(); } }));
  }
  function zz(x, y, t) { const p = (t / 1400) % 1; cx.globalAlpha = 1 - p; cx.fillStyle = '#fff'; cx.strokeStyle = '#3B2A5A'; cx.lineWidth = 1.5; cx.font = '900 6px Nunito'; cx.textAlign = 'center'; cx.strokeText('z', x + p * 4, y - p * 8); cx.fillText('z', x + p * 4, y - p * 8); cx.globalAlpha = 1; }
  /* por cima (mundo): abelhas e borboletas */
  function over2(t, now) {
    if (visHere('abelha') && okI('bees')) for (let i = 0; i < 3; i++) { const a = t / (900 + i * 170) + i * 2.1, x = (13.6 + Math.cos(a) * 1.6 + Math.sin(a * 2.3) * .4) * TS, y = (3.4 + Math.sin(a) * 1.1) * TS, fr = Math.floor(t / 60 + i) % 4; cx.drawImage(IMG.bees, fr * 16, 0, 16, 16, x - 8, y - 8, 16, 16); }
    if (visHere('borboleta') && okI('butterfly')) for (let i = 0; i < 2; i++) { const a = t / (1500 + i * 400) + i * 3, x = (13.8 + Math.cos(a * 1.3) * 2.2) * TS, y = (4.6 + Math.sin(a * 1.7) * 1.2) * TS - 6, fr = Math.floor(t / 120) % 2; cx.drawImage(IMG.butterfly, fr * 8, ((i * 3) % 8) * 8, 8, 8, x - 4, y - 4, 8, 8); }
  }
  /* tela inteira: chuva e vagalumes (depois da noite) */
  const drops = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), v: .7 + Math.random() * .5 }));
  function screen2(t, now, k, dark) {
    if (isNight()) { cx.globalCompositeOperation = 'lighter'; flies.forEach((f, i) => { const x = f.x + Math.sin(t / 1300 * f.s + f.a) * 14, y = f.y + Math.cos(t / 1700 * f.s + f.a * 2) * 9, al = .45 + .55 * Math.max(0, Math.sin(t / 500 * f.s + f.a * 3));
        const g = cx.createRadialGradient(x, y, 0, x, y, 7); g.addColorStop(0, `rgba(240,255,150,${al})`); g.addColorStop(1, 'rgba(240,255,150,0)'); cx.fillStyle = g; cx.fillRect(x - 7, y - 7, 14, 14); cx.fillStyle = `rgba(255,255,210,${al})`; cx.fillRect(x - .5, y - .5, 1.2, 1.2); });
      const fx = FIRE.x * TS + 8, fy = FIRE.y * TS - 2, gg = cx.createRadialGradient(fx, fy, 2, fx, fy, 44); gg.addColorStop(0, 'rgba(255,170,80,.45)'); gg.addColorStop(1, 'rgba(255,170,80,0)'); cx.fillStyle = gg; cx.fillRect(fx - 44, fy - 44, 88, 88);
      cx.globalCompositeOperation = 'source-over'; }
    if (isRain()) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = 'rgba(60,80,120,.16)'; cx.fillRect(0, 0, cv.width, cv.height); const sc = k; cx.strokeStyle = 'rgba(200,220,255,.55)'; cx.lineWidth = Math.max(1, sc * .5);
      drops.forEach(d => { const y = ((d.y + t / 900 * d.v) % 1.1) * cv.height, x = ((d.x - t / 9000) % 1 + 1) % 1 * cv.width; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - sc * 1.2, y + sc * 5); cx.stroke(); });
      if (okI('rainhit')) for (let i = 0; i < 14; i++) { const ph = (t / 420 + i * .37) % 1, fr = Math.floor(ph * 7), x = (hsh('x' + i + Math.floor(t / 420 + i * .37)) % 1000) / 1000 * cv.width, y = (hsh('y' + i + Math.floor(t / 420 + i * .37)) % 1000) / 1000 * cv.height; cx.drawImage(IMG.rainhit, fr * 16, 0, 16, 16, x, y, 16 * sc * .7, 16 * sc * .7); }
      cx.setTransform(k, 0, 0, k, -Math.round(cam.x * k), -Math.round(cam.y * k)); }
  }
  /* sapinhos pulam */
  setInterval(() => { if (!isRain()) return; frogs.forEach(f => { if (Math.random() < .45 && f.hop < performance.now()) { const tx = (3.2 + Math.random() * 6) * TS, ty = (13.6 + Math.random() * 4.2) * TS; f.flip = tx < f.x; /* o sapo olha pra direita */ f.hop = performance.now() + 560; const sx = f.x, sy = f.y, t0 = performance.now(); const mv = () => { const p = Math.min(1, (performance.now() - t0) / 560); f.x = sx + (tx - sx) * p; f.y = sy + (ty - sy) * p; if (p < 1) requestAnimationFrame(mv); }; mv(); } }); }, 1500);

  /* ---------- chuva rega a horta ---------- */
  let rainMsg = 0;
  function rainWater() { if (!GOT || !isRain()) return; let n = 0; const now = NOW(); act(s => { PLOTS.forEach((_, i) => { const q = s.plots[i]; if (q && !cropState(q, now).ready && (q.wu || 0) < now + 6 * 36e5) { s.plots[i] = { ...freeze(q, now), wu: now + WET, wby: 'chuva' }; n++; } }); if (!n) return false; });
    if (n && Date.now() - rainMsg > 30 * 6e4) { rainMsg = Date.now(); hint('🌧️ Tá chovendo aí de verdade! A chuva regou a horta'); } }
  const hiveInit = () => { if (GOT && !S.hive) act(s => { if (s.hive) return false; s.hive = { p: NOW() }; }); }; setInterval(hiveInit, 5000);
  setInterval(rainWater, 20000); setTimeout(rainWater, 4000);

  /* ---------- plantas raras ---------- */
  let rareMsg = null;
  window.FZX = window.FZX || {};
  FZX.rare = (s, c) => { if (!RARE[c]) return; const ch = isRain() ? .1 : .05; if (Math.random() < ch) { add(s, 'rr_' + c, 1); s.alb = s.alb || {}; s.alb.r = s.alb.r || {}; s.alb.r[c] = (s.alb.r[c] || 0) + 1; rareMsg = RARE[c][0]; } };
  setInterval(() => { if (rareMsg) { const m = rareMsg; rareMsg = null; toast('✨ Raridade! ' + m + ' entrou no álbum'); sfx('coin'); } }, 400);

  /* ---------- toques ---------- */
  /* colmeia, favos flutuando em cima e a bordinha em volta do canteiro abrem o apiário */
  const hiveArea = (x, y) => fpAt(x, y) < 0 && x >= 11 && x <= 16 && y >= 0 && y <= 6 && (y <= 3 ? x >= 12 && x <= 15 : true);
  window.flOpen = i => { flPlot = i; openSheet('flores'); };
  FZX.tap = (wx, wy, x, y) => { if (scene !== 'out') return false;
    const tv = traveler(); if (tv && Math.hypot(wx - (STOP.x * TS + 8), wy - (STOP.y * TS - 4)) < 14) { walkTo((a, b) => Math.abs(a - STOP.x) + Math.abs(b - STOP.y) === 1 && !isBlocked(a, b), () => { face(STOP.x, STOP.y); TV = tv; storyI = 0; openSheet('viajante'); }); return true; }
    if (x === SIGN.x && y === SIGN.y) { walkTo((a, b) => Math.abs(a - x) + Math.abs(b - y) === 1 && !isBlocked(a, b), () => { const t2 = traveler(); hint(t2 ? t2.npc.n + ' tá esperando na estação 🚉' : 'Estação: passa um viajante a cada 3 horas, das 7h às 22h 🚉'); }); return true; }
    if (hiveArea(x, y)) { walkTo((a, b) => a >= 12 && a <= 15 && b === 3 && !isBlocked(a, b), () => { face(HIVE.x, HIVE.y); if (visHere('abelha') && !((S.alb || {}).v || {}).abelha) meet('abelha', HIVE.x * TS + 12, HIVE.y * TS); openSheet('apiario'); }); return true; }
    const fi = fpAt(x, y); if (fi >= 0) { walkTo((a, b) => (a === x && b === y) || (Math.abs(a - x) + Math.abs(b - y) === 1 && !isBlocked(a, b)), () => { face(x, y); flowerAction(fi); }); return true; }
    if (x === FIRE.x && y === FIRE.y) { walkTo((a, b) => Math.abs(a - x) + Math.abs(b - y) === 1 && !isBlocked(a, b), () => hint(isNight() ? 'Fogueirinha quentinha 🔥' : 'A fogueira acende quando escurece 🔥')); return true; }
    const vs = [['ratinho', MOUSE.x, MOUSE.y], ['capivara', CAPI.x, CAPI.y], ...frogs.map(f => ['sapo', f.x, f.y])].find(([k, vx, vy]) => visHere(k) && Math.hypot(wx - vx, wy - (vy - 8)) < 12);
    if (vs) { walkTo((a, b) => Math.hypot(a * TS + 8 - vs[1], b * TS + 8 - vs[2]) < 26 && !isBlocked(a, b), () => meet(vs[0], vs[1], vs[2])); return true; }
    if (visHere('borboleta') && x >= 11 && x <= 16 && y >= 3 && y <= 6 && !((S.alb || {}).v || {}).borboleta) { meet('borboleta', wx, wy); }
    if (visHere('vagalume') && y >= 11 && !((S.alb || {}).v || {}).vagalume) { meet('vagalume', wx, wy); }
    return false; };
  function flowerAction(i) { const now = NOW(), f = FLS(S)[i], st = flState(f, now);
    if (!st) { flPlot = i; openSheet('flores'); return; }
    if (!st.bloom || !st.pick) { openSheet('apiario'); hint(st.bloom ? st.c.n + ' abriu 🌸 As abelhas tão adorando' : `${st.c.n}: ${Math.round(st.prog * 100)}% · abre em ${tLeft(st.left)}`); return; }
    doAnim('grab', 520, () => { const ok = act(s => { const q = (s.fl || {})[i]; if (!q) return false; q.h = NOW(); add(s, 'fl_' + q.c, 1); }, 'colheu ' + st.c.n.toLowerCase()); if (ok) { float(st.c.ic, FP[i].x * TS + 8, FP[i].y * TS); sfx('pop'); } }); }
  let flPlot = -1, TV = null, storyI = 0;
  window.flPlant = k => { const i = flPlot, c = FLW[k]; closeSheet(); if (i < 0) return; const ok = act(s => { if (s.coins < c.seed) return false; s.fl = s.fl || {}; if (s.fl[i]) return false; s.coins -= c.seed; s.fl[i] = { c: k, t: NOW(), by: ME, h: 0 }; s.xp += 1; }, 'plantou ' + c.n.toLowerCase());
    if (ok === false) { toast('Moedas insuficientes'); return; } doAnim('hoe', 450); float(c.ic, FP[i].x * TS + 8, FP[i].y * TS); sfx('pop'); hint('Não precisa regar: flor do apiário cresce sozinha 🌱'); };
  window.flRemove = i => { act(s => { if (!s.fl || !s.fl[i]) return false; delete s.fl[i]; }, null); sfx('tap'); renderSheet(); };
  window.hiveCollect = () => { const n = hiveN(S), fv = flavor(S); if (!n) { hint('A colmeia ainda tá produzindo 🐝'); return; } if (!fv) { hint('As abelhas precisam de flores abertas no canteiro 🌸'); return; }
    act(s => { s.hive = { p: NOW() }; add(s, 'favo_' + fv, n); s.alb = s.alb || {}; s.alb.m = s.alb.m || {}; s.alb.m[fv] = (s.alb.m[fv] || 0) + n; s.xp += 2 * n; }, 'coletou ' + n + ' favo' + (n > 1 ? 's' : '') + ' de ' + HONEY[fv].n.toLowerCase()); sfx('coin'); toast('🍯 +' + n + ' favo de ' + HONEY[fv].n.toLowerCase()); renderSheet(); };

  /* ---------- rótulo e feirinha ---------- */
  const LCOL = ['#FFFFFF', '#FFE3EC', '#FFF1B8', '#D9F0FB', '#E2F5D8', '#3B2433'], LEMO = ['🐝', '🌸', '🌻', '💜', '🍯', '💞', '⭐', '🦦'];
  let LB = null;
  window.lbStart = t => { LB = { t, cor: 0, emo: 0, sh: 0, txt: (S.alb && S.alb.lastTxt) || 'Mel do ' + ME + ' & ' + THEM }; openSheet('rotulo'); };
  window.lbSet = (k, v) => { LB[k] = v; renderSheet(); };
  window.lbTxt = v => { LB.txt = String(v).slice(0, 22); const p = document.getElementById('lbPrev'); if (p) p.innerHTML = jarHtml({ t: LB.t, lab: LB }, 96); };
  window.lbSave = () => { const L = LB; if (!L) return; const ok = act(s => { if (!has(s, 'favo_' + L.t, 1)) return false; add(s, 'favo_' + L.t, -1); s.jars = s.jars || {}; const id = NOW().toString(36) + Math.random().toString(36).slice(2, 5); s.jars[id] = { t: L.t, lab: { cor: L.cor, emo: L.emo, sh: L.sh, txt: L.txt }, by: ME, at: NOW() }; s.alb = s.alb || {}; s.alb.lastTxt = L.txt; s.xp += 3; }, 'engarrafou ' + HONEY[L.t].n.toLowerCase() + ' 🍯');
    if (ok === false) { toast('Acabou esse favo'); return; } sfx('coin'); toast('Pote pronto! Vende na feirinha de domingo 🧺'); LB = null; openSheet('apiario'); };
  function jarHtml(j, px) { const h = HONEY[j.t] || HONEY.silvestre, L = j.lab || {}, r = [`border-radius:${px * .18}px ${px * .18}px ${px * .26}px ${px * .26}px`, `border-radius:${px * .5}px ${px * .5}px ${px * .22}px ${px * .22}px`, `border-radius:${px * .1}px`][L.sh || 0];
    return `<div class="jar" style="width:${px * .78}px;height:${px}px"><i class="lid" style="background:${L.sh === 2 ? '#C98A2B' : '#7A4A2A'}"></i><div class="jb" style="background:linear-gradient(180deg,${h.c}cc,${h.c});${r}"><div class="jl" style="background:${LCOL[L.cor || 0]};color:${L.cor === 5 ? '#fff' : '#3B2433'}"><span>${LEMO[L.emo || 0]}</span><b>${esc(L.txt || '')}</b></div></div></div>`; }
  const jarPrice = j => (HONEY[j.t] || HONEY.silvestre).p + (j.lab && j.lab.txt ? 15 : 0);
  window.jarSell = id => { if (!isSunday()) { toast('A feirinha só abre no domingo 🧺'); return; } const j = (S.jars || {})[id]; if (!j) return; const p = jarPrice(j);
    act(s => { if (!s.jars || !s.jars[id]) return false; delete s.jars[id]; s.coins += p; s.xp += 4; }, 'vendeu ' + HONEY[j.t].n.toLowerCase() + ' na feirinha'); sfx('coin'); toast(pick(['Uma senhora levou e elogiou o rótulo! ', 'Um menino comprou pra mãe dele! ', 'Esgotou rapidinho! ', 'O padeiro levou pro café! ']) + '+' + p); renderSheet(); };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- minijogos de cozinha (amassar, decorar, mexer) ---------- */
  const mg = document.createElement('div'); mg.id = 'mg'; mg.innerHTML = '<div class="mgc"><div class="mgh"><b id="mgT"></b><button class="x" onclick="mgClose()" aria-label="Fechar">×</button></div><p id="mgP" class="mut"></p><div class="mgw"><canvas id="mgC" width="300" height="240"></canvas></div><div class="mgbar"><i id="mgB"></i></div><div id="mgX"></div></div>'; document.body.appendChild(mg);
  let MG = null;
  window.mgClose = () => { mg.classList.remove('on'); MG = null; };
  /* Sprites da cozinha em faz/coz.png (células de 32): créditos em MAPA.md */
  const CZ = { cake: [0, 32], pie: [1, 16], lump: [2, 16], dough: [3, 16], cup: [4, 16], spoon: [5, 16], pot: [6, 32], flour: [7, 16], milk: [8, 16], t_camomila: [9, 16], t_lavanda: [10, 16], t_rosas: [11, 16] };
  const TOPS = ['Chantilly', 'Morango', 'Frutas vermelhas', 'Amora', 'Chocolate', 'Laranja'].map((n, i) => [{ s: 'tops', x: i * 16, y: 0, w: 16 }, n]);
  const drawTop = (g, x, y, i) => { if (!okI('tops')) return; x = Math.round(x); y = Math.round(y); g.fillStyle = 'rgba(150,60,80,.22)'; g.fillRect(x - 18, y + 9, 36, 6); g.fillRect(x - 12, y + 15, 24, 3); g.drawImage(IMG.tops, i * 16, 0, 16, 16, x - 24, y - 34, 48, 48); };
  /* bolo ou torta decorados (usado no jogo e na foto do prato feito a dois) */
  function cakeArt(g, pie, tops, t) { const sp = (i, z, x, y, s) => { if (okI('coz')) g.drawImage(IMG.coz, i * 32, 0, z, z, x, y, z * s, z * s); }; if (pie) sp(1, 16, 70, 82, 10); else sp(0, 32, 35, 46, 7);
    (tops || []).forEach(([x, y, i, at]) => { const q = t && at ? Math.min(1, (t - at) / 180) : 1; drawTop(g, x, y - (1 - q) * 26, i); }); }
  function mgStart(game, title, done, k) { mg.classList.add('on'); $('mgT').textContent = title; const c = $('mgC'), g = c.getContext('2d'); MG = { game, p: 0, done, tops: [], sel: 0, last: null, ang: null, t0: performance.now(), fin: false, puffs: [] };
    const rec = RECIPES.find(x => x.k === k), pie = k === 'torta' || k === 'duo_torta', tea = 't_' + String(k).replace('cha_', ''), CUP = [150, 98];
    $('mgP').textContent = { amassar: 'Arrasta o dedo pra lá e pra cá em cima da massa até ela ficar lisinha.', decorar: 'Escolhe uma cobertura e toca ' + (pie ? 'na torta' : 'no bolo') + ' pra decorar. Coloca 6!', mexer: 'Faz círculos com o dedo em volta da xícara até o chá pegar cor.' }[game];
    $('mgX').innerHTML = game === 'decorar' ? `<div class="tops">${TOPS.map(([ic, n], i) => `<button class="${i ? '' : 'on'}" onclick="mgSel(${i},this)" aria-label="${n}">${icoHtml(ic, 32)}</button>`).join('')}</div>` : '';
    const pt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 240 / r.height]; };
    const onTop = (x, y) => pie ? Math.hypot((x - 150) / 78, (y - 148) / 58) < 1 : Math.hypot((x - 150) / 66, (y - 110) / 48) < 1;
    c.onpointerdown = e => { if (!MG || MG.fin) return; c.setPointerCapture(e.pointerId); const [x, y] = pt(e); MG.last = [x, y]; if (game === 'decorar' && onTop(x, y) && MG.tops.length < 6) { MG.tops.push([Math.round(x), Math.round(y), MG.sel, performance.now()]); MG.tops.sort((a, b) => a[1] - b[1]); sfx('pop'); MG.p = MG.tops.length / 6; if (MG.p >= 1) fin(); } };
    c.onpointermove = e => { if (!MG || !MG.last || MG.fin || !(e.buttons || e.pointerType === 'touch')) return; const [x, y] = pt(e), [lx, ly] = MG.last; MG.last = [x, y];
      if (game === 'amassar' && Math.hypot(x - 150, y - 150) < 115) { MG.p = Math.min(1, MG.p + (Math.abs(x - lx) + Math.abs(y - ly) * .5) / 2600); MG.sq = Math.max(-1, Math.min(1, (x - 150) / 100)); if (Math.random() < .12) { sfx('tap'); MG.puffs.push([x + (Math.random() - .5) * 60, 185, performance.now()]); } }
      if (game === 'mexer') { const a = Math.atan2(y - CUP[1], x - CUP[0]), d = Math.hypot(x - CUP[0], y - CUP[1]); if (d > 12 && d < 130 && MG.ang != null) { let da = a - MG.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; MG.p = Math.min(1, MG.p + Math.abs(da) / (Math.PI * 2 * 5)); } MG.ang = a; }
      if (MG.p >= 1) fin(); };
    c.onpointerup = c.onpointercancel = () => { if (MG) { MG.last = null; MG.ang = null; MG.sq = 0; } };
    function fin() { if (MG.fin) return; const me = MG; MG.fin = performance.now(); sfx('coin'); setTimeout(() => { if (MG !== me) return; const d = MG.done, tp = MG.tops.map(q => q.slice(0, 3)); mgClose(); d && d(tp); }, 1500); }
    const spr = (n, x, y, s, w, h) => { const [i, z] = CZ[n]; if (okI('coz')) g.drawImage(IMG.coz, i % 8 * 32, Math.floor(i / 8) * 32, z, z, Math.round(x), Math.round(y), Math.round(w || z * s), Math.round(h || z * s)); };
    const icd = (ic, x, y, px) => { if (okI(ic.s)) g.drawImage(IMG[ic.s], ic.x, ic.y, ic.w, ic.w, Math.round(x - px / 2), Math.round(y - px / 2), px, px); };
    const shad = (x, y, rx, ry) => { g.fillStyle = 'rgba(120,60,30,.28)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    const steam = (x, y, t, a) => { for (let i = 0; i < 5; i++) { const q = ((t / 1400 + i / 5) % 1); g.fillStyle = `rgba(255,255,255,${(1 - q) * a})`; const z = 6 + Math.round(q * 2) * 3; g.fillRect(Math.round((x + (i % 3 - 1) * 22 + Math.sin(q * 6 + i) * 6) / 3) * 3, Math.round((y - q * 56) / 3) * 3, z, z); } };
    const loop = () => { if (!MG) return; requestAnimationFrame(loop); const t = performance.now(); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 300, 240); if (okI('coz_bg')) g.drawImage(IMG.coz_bg, 0, 0); $('mgB').style.width = Math.round(MG.p * 100) + '%';
      const f = MG.fin ? Math.min(1, (t - MG.fin) / 260) : 0;
      if (game === 'amassar') { spr('flour', 14, 100, 3); spr('milk', 246, 92, 3); const sq = MG.fin ? 0 : (MG.sq || 0), w = 150 + Math.abs(sq) * 36, h = 150 - Math.abs(sq) * 34 + (MG.last ? 0 : Math.sin(t / 400) * 2);
        shad(150 + sq * 16, 220, w * .46, 12); if (!MG.fin) { spr(MG.p < .5 ? 'lump' : 'dough', 150 + sq * 20 - w / 2, 226 - h, 0, w, h); }
        MG.puffs = MG.puffs.filter(p => t - p[2] < 500); MG.puffs.forEach(p => { const q = (t - p[2]) / 500; g.fillStyle = `rgba(255,250,240,${1 - q})`; for (let i = 0; i < 4; i++) g.fillRect(Math.round(p[0] + (i - 1.5) * 14 * (1 + q)), Math.round(p[1] - q * 26 - i % 2 * 8), 6, 6); }); }
      if (game === 'decorar') { if (pie) shad(150, 212, 84, 14); else shad(150, 218, 74, 14); cakeArt(g, pie, MG.tops, t); }
      if (game === 'mexer') { spr('pot', 4, 118, 3); shad(150, 226, 92, 12);
        const flo = FLW[tea.slice(2)]; if (flo) for (let i = 0; i < 2; i++) icd(flo.ic, 244 + i * 26, 190 + i * 14, 64);
        spr('cup', 54, 44, 12); g.globalAlpha = MG.p; if (CZ[tea]) spr(tea, 54, 44, 12); g.globalAlpha = 1;
        const la = MG.last ? Math.atan2(MG.last[1] - CUP[1], MG.last[0] - CUP[0]) : t / 900; if (!MG.fin) { const sx = 150 + Math.cos(la) * 24, sy = 78 + Math.sin(la) * 7; g.save(); g.beginPath(); g.rect(0, 0, 300, sy); g.clip(); spr('spoon', sx - 60, sy - 92, 8); g.restore(); }
        steam(150, 52, t, .5 + MG.p * .3); }
      if (MG.fin) { g.fillStyle = `rgba(60,30,40,${f * .45})`; g.fillRect(0, 0, 300, 240); const e = 1 + Math.sin(f * Math.PI) * .18; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + t / 900, d = 92 + Math.sin(t / 150 + i) * 6; g.fillStyle = i % 2 ? '#FFE08A' : '#FFFFFF'; g.fillRect(Math.round(150 + Math.cos(a) * d * f), Math.round(132 + Math.sin(a) * d * .85 * f), 6, 6); }
        if (game === 'decorar') { cakeArt(g, pie, MG.tops); } else if (game === 'mexer') { spr('cup', 54, 44, 12); if (CZ[tea]) spr(tea, 54, 44, 12); steam(150, 52, t, .8); } else if (rec) icd(rec.ic, 150, 132, Math.round(128 * f * e));
        g.font = '900 28px Nunito'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = '#7A2F4A'; g.strokeText('Prontinho!', 150, 36); g.fillStyle = '#FFF8EC'; g.fillText('Prontinho!', 150, 36); } };
    loop(); }
  window.mgSel = (i, b) => { if (!MG) return; MG.sel = i; document.querySelectorAll('#mg .tops button').forEach(x => x.classList.toggle('on', x === b)); sfx('tap'); };
  window.tvServe = () => { const tv = TV; if (!tv) return; if (!canPayX(S, tv.r.need)) { toast('Falta ingrediente'); return; } closeSheet();
    mgStart(tv.rq.g, tv.r.n + ' pro ' + tv.npc.n, () => { const ok = act(s => { if (!canPayX(s, tv.r.need)) return false; payX(s, tv.r.need); s.trav = s.trav || {}; Object.keys(s.trav).forEach(k => { if (!k.startsWith(dayKey() + '_')) delete s.trav[k]; }); s.trav[tv.key] = ME; s.coins += tv.reward; s.xp += 12; s.alb = s.alb || {}; s.alb.tr = s.alb.tr || {}; s.alb.tr[tv.npc.id] = (s.alb.tr[tv.npc.id] || 0) + 1; s.disc = s.disc || {}; s.disc[tv.r.k] = 1; }, 'atendeu ' + tv.npc.n + ' na estação 🚉');
      if (ok !== false) { sfx('coin'); toast(`${tv.npc.n} amou! +${tv.reward} 💛`); TV = null; } }, tv.r.k); };
  window.tvNext = () => { storyI++; renderSheet(); sfx('tap'); };

  /* ---------- laboratório: misturar ingredientes ---------- */
  let MIX = {};
  window.mixAdd = k => { const tot = Object.values(MIX).reduce((a, b) => a + b, 0); const have = k === 'fish' ? fishCount(S) : k === 'favo_any' ? favoN(S) : (S.inv[k] || 0); if ((MIX[k] || 0) >= have) { MIX[k] = 0; delete MIX[k]; } else if (tot >= 4) { toast('No máximo 4 ingredientes'); return; } else MIX[k] = (MIX[k] || 0) + 1; sfx('tap'); renderSheet(); };
  window.mixGo = () => { const sel = { ...MIX }; if (!Object.keys(sel).length) return; const same = (a, b) => { const ka = Object.keys(a).sort(), kb = Object.keys(b).sort(); return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k]); };
    const r = RECIPES.find(x => !x.duo && same(x.need, sel)); MIX = {};
    if (!r) { act(s => { const ks = Object.keys(sel); if (!ks.every(k => k === 'fish' ? fishCount(s) >= sel[k] : k === 'favo_any' ? favoN(s) >= sel[k] : has(s, k, sel[k]))) return false; payX(s, sel); add(s, 'gororoba', 1); }, null); sfx('err'); toast('Não deu liga… virou gororoba 😅'); renderSheet(); return; }
    const first = !((S.disc || {})[r.k]); act(s => { if (!canPayX(s, r.need)) return false; payX(s, r.need); add(s, r.k, 1); s.disc = s.disc || {}; s.disc[r.k] = 1; s.xp += first ? 15 : 5; }, (first ? 'descobriu a receita de ' : 'fez ') + r.n.toLowerCase() + (first ? ' 🧪' : ''));
    sfx('coin'); toast(first ? '🧪 Receita nova! ' + r.n : r.n + ' pronto!'); renderSheet(); };
  const oCook = window.cook; window.cook = k => { const r = RECIPES.find(x => x.k === k); if (!r) return; if (Object.keys(r.need).some(x => x === 'favo_any')) { act(s => { if (!canPayX(s, r.need)) return false; payX(s, r.need); add(s, k, 1); s.disc = s.disc || {}; s.disc[k] = 1; s.xp += 5; }, 'cozinhou ' + r.n.toLowerCase()); sfx('pop'); renderSheet(); return; }
    oCook(k); act(s => { s.disc = s.disc || {}; if (s.disc[k]) return false; s.disc[k] = 1; }, null); };

  /* ---------- telas (sheets) ---------- */
  const npcBg = (id, k) => { const im = IMG['npc_' + id], w = im && im.naturalWidth ? im.naturalWidth : 384; return `background-image:url(faz/npc_${id}.png);background-size:${w * k}px auto;background-position:${-20 * k}px ${-12 * k}px`; };
  let albTab = 'raras';
  window.albSet = k => { albTab = k; renderSheet(); sfx('tap'); };
  const oRender = renderSheet;
  renderSheet = function () { const s = S, el = $('sheet'); let h = null;
    if (sheetK === 'cook') { const vis = RECIPES.filter(r => !r.pet && !r.duo && (!r.hid || (s.disc || {})[r.k])), pets = RECIPES.filter(r => r.pet), hidden = RECIPES.filter(r => r.hid && !(s.disc || {})[r.k]).length;
      const card = r => { const ok = canPayX(s, r.need); return `<div class="card"><div class="row">${icoHtml(r.ic, 44)}<div style="flex:1"><b>${esc(r.n)}</b><div class="mut" style="font-size:12.5px">${s.inv[r.k] ? 'Vocês têm ' + s.inv[r.k] + ' · ' : ''}${r.pet ? (r.pet === 'lo' ? 'pra Lontrinha' : 'pro Tchamagotchi') + ' · +' + r.fx.fome + ' barriga' : 'vale ' + r.sell}</div></div><button class="btn sm" ${ok ? '' : 'disabled'} onclick="cook('${r.k}')">Cozinhar</button></div><div class="need">${needTxt(s, r.need)}</div>${s.inv[r.k] && !r.pet ? `<button class="btn sec sm" style="margin-top:8px" onclick="gift('${r.k}')">🎁 Dar pra ${esc(THEM)}</button>` : ''}</div>`; };
      h = hd('Cozinha da casinha', 'Cozinhem com o que os dois colheram, pescaram e pegaram dos bichos.') + `<button class="btn full" style="margin:0 0 12px" onclick="openSheet('mix')">🧪 Experimentar combinações${hidden ? ' · ' + hidden + ' escondidas' : ''}</button>` + (window.FZT ? FZT.duoCard(s) : '')
        + vis.map(card).join('') + `<h4 class="sec">🦦🐣 Comidinha pros pets</h4><p class="mut" style="font-size:12.5px;margin:-4px 0 8px">Aparecem no "Comer" da Lontrinha e do Tchamagotchi, e enchem mais que a comida da loja.</p>` + pets.map(card).join(''); }
    else if (sheetK === 'mix') { const L = Object.entries(s.inv).filter(([k, n]) => n > 0 && ITEMS[k] && !ITEMS[k].seed && !ITEMS[k].dish && !ITEMS[k].fish && k !== 'gororoba' && !k.startsWith('favo_')); const fc = fishCount(s), fv = favoN(s);
      const chip = (k, n, it) => `<button class="mx ${MIX[k] ? 'on' : ''}" onclick="mixAdd('${k}')">${icoHtml(it.ic, 30)}<small>${esc(it.n)}</small><em>${MIX[k] ? MIX[k] + '/' : ''}${n}</em></button>`;
      h = hd('🧪 Experimentar', 'Escolhe até 4 ingredientes e mistura. Se der certo, a receita fica descoberta pra sempre!') + `<div class="mixg">${L.map(([k, n]) => chip(k, n, ITEMS[k])).join('')}${fc ? chip('fish', fc, { n: 'Peixe', ic: ITEMS.lambari.ic }) : ''}${fv ? chip('favo_any', fv, { n: 'Favo de mel', ic: XI(5) }) : ''}</div>`
        + (L.length || fc || fv ? '' : '<p class="mut">A mochila tá sem ingrediente.</p>') + `<button class="btn full" style="margin-top:12px" ${Object.keys(MIX).length ? '' : 'disabled'} onclick="mixGo()">Misturar</button><p class="mut" style="font-size:12px;text-align:center;margin-top:8px">Dica: chás usam flores do apiário 🌸 Se não der certo, vira gororoba.</p>`; }
    else if (sheetK === 'flores') { h = hd('Plantar flor', 'Flores ficam abertas pra sempre e decidem o sabor do mel. Não precisa regar.') + Object.entries(FLW).map(([k, c]) => `<div class="card row">${icoHtml(c.ic, 40)}<div style="flex:1"><b>${c.n}</b><div class="mut" style="font-size:12.5px">abre em ${tLeft(c.min * T)} · dá ${HONEY[c.honey].n.toLowerCase()}</div></div><button class="btn sm" ${s.coins < c.seed ? 'disabled' : ''} onclick="flPlant('${k}')">${coinSvg(14)} ${c.seed}</button></div>`).join(''); }
    else if (sheetK === 'apiario') { const n = hiveN(s), fv = flavor(s), b = bloomed(s), nx = HIVE_MS() - ((NOW() - ((s.hive || {}).p || NOW())) % HIVE_MS()), favs = Object.keys(HONEY).filter(k => s.inv['favo_' + k]), jars = Object.entries(s.jars || {});
      h = hd('🐝 Apiário', 'As flores abertas no canteiro mudam o sabor e a cor do mel.') + `<div class="card"><div class="row">${icoHtml(fv ? HONEY[fv].ic : XI(11), 46)}<div style="flex:1"><b>${fv ? HONEY[fv].n : 'Sem flor aberta'}</b><div class="mut" style="font-size:12.5px">${Object.keys(b).length ? Object.entries(b).map(([k, v]) => v + ' ' + FLW[k].n.toLowerCase()).join(' · ') : 'Planta flores no canteiro em volta da colmeia'}</div></div></div>
        <div class="row" style="margin-top:10px"><span class="mut" style="flex:1;font-size:13px">${n ? n + ' favo' + (n > 1 ? 's' : '') + ' pronto' + (n > 1 ? 's' : '') : 'Próximo favo em ' + tLeft(nx)} (até 3)</span><button class="btn sm" ${n && fv ? '' : 'disabled'} onclick="hiveCollect()">Coletar</button></div></div>`
        + (favs.length ? `<h4 class="sec">Engarrafar e fazer o rótulo</h4>` + favs.map(k => `<div class="card row">${icoHtml(XI(5), 36)}<div style="flex:1"><b>${HONEY[k].n}</b><div class="mut" style="font-size:12.5px">${s.inv['favo_' + k]} favo${s.inv['favo_' + k] > 1 ? 's' : ''}</div></div><button class="btn sm" onclick="lbStart('${k}')">🏷️ Engarrafar</button></div>`).join('') : '')
        + `<h4 class="sec">Potes prontos (${jars.length})</h4>` + (jars.length ? `<div class="jars">${jars.map(([id, j]) => `<div class="jw">${jarHtml(j, 64)}<small>${HONEY[j.t].n.replace('Mel de ', '')}</small></div>`).join('')}</div>` : '<p class="mut" style="font-size:13px">Nenhum pote ainda.</p>')
        + `<button class="btn full" style="margin-top:12px" onclick="openSheet('feira')">🧺 Feirinha de domingo${isSunday() ? ' · aberta hoje!' : ''}</button>`
        + `<h4 class="sec">Canteiro</h4><div class="fpl">${FP.map((p, i) => { const st = flState(FLS(s)[i], NOW()); return `<div class="fp">${st ? icoHtml(st.c.ic, 26) + `<small>${st.bloom ? 'aberta' : Math.round(st.prog * 100) + '%'}</small><button onclick="flRemove(${i})" aria-label="Arrancar">×</button>` : `<button class="fpv" onclick="flOpen(${i})">+ plantar</button>`}</div>`; }).join('')}</div><p class="mut" style="font-size:12px">As flores abertas decidem o sabor do mel.</p>`; }
    else if (sheetK === 'rotulo' && LB) { h = hd('🏷️ Rótulo do pote', HONEY[LB.t].n) + `<div class="lbw"><div id="lbPrev">${jarHtml({ t: LB.t, lab: LB }, 96)}</div><div style="flex:1;display:flex;flex-direction:column;gap:8px">
        <label class="mut" style="font-size:12px">Nome no rótulo<input class="lbi" maxlength="22" value="${esc(LB.txt)}" oninput="lbTxt(this.value)"></label>
        <div class="lbr">${['Pote', 'Garrafinha', 'Quadrado'].map((n, i) => `<button class="${LB.sh === i ? 'on' : ''}" onclick="lbSet('sh',${i})">${n}</button>`).join('')}</div>
        <div class="lbr">${LCOL.map((c, i) => `<button class="cc ${LB.cor === i ? 'on' : ''}" style="background:${c}" onclick="lbSet('cor',${i})" aria-label="Cor ${i + 1}"></button>`).join('')}</div>
        <div class="lbr">${LEMO.map((e, i) => `<button class="${LB.emo === i ? 'on' : ''}" onclick="lbSet('emo',${i})">${e}</button>`).join('')}</div></div></div><button class="btn full" style="margin-top:12px" onclick="lbSave()">Engarrafar (gasta 1 favo)</button>`; }
    else if (sheetK === 'feira') { const jars = Object.entries(s.jars || {}), sun = isSunday(), dd = (7 - new Date().getDay()) % 7;
      h = hd('🧺 Feirinha de domingo', sun ? 'Aberta hoje! Rótulo com nome vende por +15.' : 'Abre só no domingo de verdade · ' + (dd === 1 ? 'amanhã' : 'faltam ' + dd + ' dias')) + (jars.length ? `<div class="jars">${jars.map(([id, j]) => `<div class="jw">${jarHtml(j, 64)}<small>${coinSvg(11)} ${jarPrice(j)}</small><button class="btn sm" ${sun ? '' : 'disabled'} onclick="jarSell('${id}')">Vender</button></div>`).join('')}</div>` : '<p class="mut">Sem potes. Engarrafa o mel no apiário 🐝</p>'); }
    else if (sheetK === 'viajante') { const tv = TV && traveler() && traveler().key === TV.key ? TV : traveler(); if (!tv) { h = hd('Estação', '') + '<p class="mut">O viajante já seguiu viagem. Passa outro daqui a pouco 🚉</p>'; }
      else { TV = tv; const L = tv.npc.L.concat(['Vocês fazem ' + tv.r.n.toLowerCase() + ' pra mim? Pago ' + tv.reward + ' moedas! 🥺']), shown = L.slice(0, Math.min(L.length, storyI + 1)), all = shown.length === L.length;
        h = hd(`${tv.tr === 'trem' ? '🚂' : '🚲'} ${esc(tv.npc.n)}`, 'Chegou de ' + tv.tr + ' na estação') + `<div class="tvw"><div class="npc" style="${npcBg(tv.npc.id, 4)}"></div><div class="bubs">${shown.map(t => `<div class="bb">${esc(t)}</div>`).join('')}${all ? '' : '<button class="bb more" onclick="tvNext()">…</button>'}</div></div>`
          + (all ? `<div class="card"><div class="row">${icoHtml(tv.r.ic, 44)}<div style="flex:1"><b>${esc(tv.r.n)}</b><div class="mut" style="font-size:12.5px">${{ amassar: '👐 Vocês vão amassar a massa', decorar: '🎂 Vocês vão decorar', mexer: '🍵 Vocês vão preparar o chá' }[tv.rq.g]} · ${coinSvg(12)} ${tv.reward}</div></div></div><div class="need">${needTxt(s, tv.r.need)}</div>
            <button class="btn full" style="margin-top:10px" ${canPayX(s, tv.r.need) ? '' : 'disabled'} onclick="tvServe()">Preparar</button></div>` : ''); } }
    else if (sheetK === 'album') { const A = s.alb || {}, tabs = [['raras', '✨ Raras'], ['visitantes', '🐸 Visitantes'], ['receitas', '🧪 Receitas'], ['meis', '🍯 Méis'], ['viajantes', '🚉 Viajantes']];
      let body = '', got = 0, tot = 0;
      if (albTab === 'raras') { const L = Object.entries(RARE); tot = L.length; body = `<div class="grid">${L.map(([k, [n, i]]) => { const c = (A.r || {})[k] || 0; if (c) got++; return `<div class="slot ${c ? '' : 'lock'}">${icoHtml(XI(i), 36)}<b>${c ? esc(n) : '???'}</b><small>${c ? c + 'x' : 'colhe ' + CROPS[k].n.toLowerCase()}</small></div>`; }).join('')}</div><p class="mut" style="font-size:12px">Toda colheita tem uma chancezinha de sair rara. Com chuva de verdade a chance dobra 🌧️</p>`; }
      if (albTab === 'visitantes') { const L = Object.entries(VIS); tot = L.length; body = L.map(([k, v]) => { const c = (A.v || {})[k]; if (c) got++; return `<div class="card row ${c ? '' : 'lock'}"><span style="font-size:30px">${c ? v.e : '❔'}</span><div style="flex:1"><b>${c ? v.n : '???'}</b><div class="mut" style="font-size:12.5px">${v.d}</div></div></div>`; }).join(''); }
      if (albTab === 'receitas') { tot = RECIPES.length; body = `<div class="grid">${RECIPES.map(r => { const c = (s.disc || {})[r.k]; if (c) got++; return `<div class="slot ${c ? '' : 'lock'}">${icoHtml(r.ic, 36)}<b>${c ? esc(r.n) : '???'}</b><small>${c ? (r.pet ? 'pros pets' : r.duo ? 'feita a dois' : 'descoberta') : r.duo ? 'só a dois' : Object.values(r.need).reduce((a, b) => a + b, 0) + ' ingredientes'}</small></div>`; }).join('')}</div>`; }
      if (albTab === 'meis') { const L = Object.entries(HONEY); tot = L.length; body = `<div class="grid">${L.map(([k, hn]) => { const c = (A.m || {})[k] || 0; if (c) got++; return `<div class="slot ${c ? '' : 'lock'}">${icoHtml(hn.ic, 36)}<b>${c ? hn.n : '???'}</b><small>${c ? c + ' favos' : 'planta ' + (k === 'silvestre' ? 'flores misturadas' : FLW[k] ? FLW[k].n.toLowerCase() : '')}</small></div>`; }).join('')}</div>`; }
      if (albTab === 'viajantes') { tot = NPCS.length; body = NPCS.map(n => { const c = (A.tr || {})[n.id] || 0; if (c) got++; return `<div class="card row ${c ? '' : 'lock'}"><div class="npc sm" style="${npcBg(n.id, 2)}"></div><div style="flex:1"><b>${c ? n.n : '???'}</b><div class="mut" style="font-size:12.5px">${c ? 'Atendido ' + c + 'x · vem de ' + n.t : 'Ainda não passou por aqui'}</div></div></div>`; }).join(''); }
      if (albTab === 'receitas') body += '<p class="mut" style="font-size:11px">Artes: Kenmi (Cute Fantasy), ghostpixxells, M484 Games, cwendeku, FSV, WhitePaperChan e “Breakfast Pixel Art” de peony (OpenGameArt, CC-BY 3.0, cores alteradas).</p>';
      h = hd('📖 Álbum do sítio', 'A coleção dos dois.') + `<div class="atabs">${tabs.map(([k, n]) => `<button class="${albTab === k ? 'on' : ''}" onclick="albSet('${k}')">${n}</button>`).join('')}</div><div class="aprog"><i style="width:${tot ? got / tot * 100 : 0}%"></i><span>${got}/${tot}</span></div>` + body; }
    if (h == null) return oRender();
    if (el._h !== h) { el._h = h; el.innerHTML = h; } };

  /* ---------- navegação e botões ---------- */
  const oGo = window.goTo; window.goTo = w => { if (w === 'api') { if (scene === 'in') exitHouse(); return walkTo((a, b) => a === 14 && b === 3, () => { face(HIVE.x, HIVE.y); openSheet('apiario'); }); }
    if (w === 'estacao') { if (scene === 'in') exitHouse(); return walkTo((a, b) => a === 5 && b === 11, () => { face(STOP.x, STOP.y); const tv = traveler(); if (tv) { TV = tv; storyI = 0; openSheet('viajante'); } else hint('Ninguém na estação agora. Passa viajante a cada 3 horas, das 7h às 22h 🚉'); }); } return oGo(w); };
  const side = document.querySelector('.side.right'); if (side) side.insertAdjacentHTML('beforeend', `<button class="rb or" onclick="openSheet('album')" aria-label="Álbum"><span class="emo">📖</span></button><button class="rb or" onclick="goTo('api')" aria-label="Apiário"><span class="emo">🐝</span></button><button class="rb or" onclick="goTo('estacao')" aria-label="Estação"><span class="emo">🚉</span><em id="tvN" style="display:none">!</em></button>`);
  const hudEl = document.querySelector('.hud'); if (hudEl) hudEl.insertAdjacentHTML('beforeend', '<div class="gp wx" id="wxP" style="display:none"></div>');
  if ($('wxP')) $('wxP').addEventListener('click', () => { if (!isRain()) return; dryTill = Date.now() + 2 * 36e5; try { localStorage.setItem('fz_seco', dryTill); } catch (e) {} $('wxP').innerHTML = '☀️ <small>sem chuva</small>'; hint('☀️ Beleza, parei a chuva por 2 horas'); });
  setInterval(() => { const w = $('wxP'); if (w) { const r = isRain(), n = isNight(); w.style.display = r || n || window.FZT ? '' : 'none'; w.innerHTML = r ? '🌧️ <small>chovendo aí</small>' : n ? '🌙 <small>bichos dormindo</small>' : (window.FZT ? FZT.chip() : ''); } const tn = $('tvN'); if (tn) tn.style.display = traveler() ? '' : 'none'; }, 2000);

  FZX.api = { mgStart, cakeArt, isNight, isRain, okI, hr, needTxt, canPayX: (a, b) => canPayX(a, b), payX: (a, b) => payX(a, b), sheet: () => sheetK };
  FZX.dbg = { start: (g, k, d) => mgStart(g, k, d, k), get TV() { return TV; }, traveler, get MG() { return MG; } };
  FZX.ents = ents2; FZX.over = over2; FZX.screen = screen2; FZX.sleep = sleepT; FZX.zz = zz;
  const css = document.createElement('style'); css.textContent = `
  .fpv{all:unset;font-size:11.5px;font-weight:800;color:#2F8F46;padding:12px 4px;text-align:center;width:100%;box-sizing:border-box}
  .wx{font-size:14px;gap:4px;padding:4px 10px}.wx small{font-size:10px}
  h4.sec{margin:16px 0 8px;font-size:15px}
  .nd{display:inline-flex;align-items:center;gap:3px;margin:2px 6px 2px 0;font-size:12px;opacity:.55}.nd.ok{opacity:1}
  .slot.lock,.card.lock{opacity:.5;filter:grayscale(.8)}
  .atabs{display:flex;gap:6px;overflow-x:auto;margin:-2px 0 10px;scrollbar-width:none}.atabs button{flex:none;border:0;border-radius:999px;padding:7px 11px;background:#F7E6C6;color:#7A4A2A;font:inherit;font-weight:700;font-size:13px}.atabs button.on{background:#E6336E;color:#fff}
  .aprog{position:relative;height:16px;border-radius:9px;background:#F1E2C6;overflow:hidden;margin-bottom:12px}.aprog i{display:block;height:100%;background:linear-gradient(90deg,#F2B705,#E6336E)}.aprog span{position:absolute;inset:0;text-align:center;font-size:11px;font-weight:800;color:#5A3A20;line-height:16px}
  .mixg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.mx{border:2px solid #F1E2C6;background:#fff;border-radius:14px;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:2px;font:inherit;position:relative}.mx small{font-size:10.5px;line-height:1.1;text-align:center;color:#7A4A2A;font-weight:700}.mx em{position:absolute;top:2px;right:5px;font-style:normal;font-size:10.5px;font-weight:800;color:#9B6A3C}.mx.on{border-color:#E6336E;background:#FFE3EC}
  .jar{position:relative;display:flex;flex-direction:column;align-items:center}.jar .lid{display:block;width:66%;height:14%;border-radius:4px 4px 2px 2px}.jar .jb{flex:1;width:100%;display:flex;align-items:center;justify-content:center;box-shadow:inset -4px -4px 0 rgba(0,0,0,.12),inset 4px 4px 0 rgba(255,255,255,.3)}
  .jar .jl{width:84%;border-radius:6px;padding:3px 2px;display:flex;flex-direction:column;align-items:center;box-shadow:0 1px 0 rgba(0,0,0,.15)}.jar .jl span{font-size:1.1em;line-height:1}.jar .jl b{font-size:.62em;line-height:1.05;text-align:center;word-break:break-word;font-weight:800}
  .jars{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.jw{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px}.jw small{font-weight:700;color:#7A4A2A;display:flex;align-items:center;gap:3px}
  .lbw{display:flex;gap:14px;align-items:center}.lbi{width:100%;margin-top:3px;border:2px solid #F1E2C6;border-radius:10px;padding:7px 9px;font:inherit;font-size:14px}
  .lbr{display:flex;gap:5px;flex-wrap:wrap}.lbr button{border:2px solid #F1E2C6;background:#fff;border-radius:10px;padding:5px 8px;font:inherit;font-size:13px}.lbr button.on{border-color:#E6336E;background:#FFE3EC}.lbr .cc{width:26px;height:26px;padding:0;border-radius:50%}
  .fpl{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:6px}.fp{position:relative;background:#F7E6C6;border-radius:10px;padding:6px 2px;display:flex;flex-direction:column;align-items:center;min-height:52px;justify-content:center}.fp small{font-size:10.5px;font-weight:700;color:#7A4A2A}.fp button{position:absolute;top:1px;right:3px;border:0;background:none;font-size:15px;color:#9B6A3C}
  .tvw{display:flex;gap:10px;align-items:flex-start;margin-bottom:10px}.npc{width:96px;height:120px;flex:none;image-rendering:pixelated;background-repeat:no-repeat}.npc.sm{width:48px;height:60px}
  .bubs{flex:1;display:flex;flex-direction:column;gap:6px;padding-top:6px}.bb{background:#fff;border:2px solid #F1E2C6;border-radius:14px 14px 14px 4px;padding:7px 10px;font-size:13.5px;line-height:1.3;text-align:left;font:inherit;animation:fd .2s}.bb.more{align-self:flex-start;font-weight:900;color:#E6336E}
  #mg{position:fixed;inset:0;z-index:40;background:rgba(30,10,30,.5);display:none;align-items:center;justify-content:center;padding:14px}#mg.on{display:flex}
  .mgc{background:#FFF8EC;border-radius:22px;padding:14px;width:100%;max-width:380px;box-shadow:0 10px 30px rgba(0,0,0,.3)}.mgh{display:flex;align-items:center}.mgh b{flex:1;font-size:17px}.mgh .x{flex:none}
  .mgw{background:linear-gradient(#FFE9D6,#FFD9C9);border-radius:16px;overflow:hidden;margin:8px 0;touch-action:none}.mgw canvas{image-rendering:pixelated;width:100%;display:block;touch-action:none}
  .mgbar{height:12px;border-radius:8px;background:#F1E2C6;overflow:hidden}.mgbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#F2B705,#E6336E);transition:width .15s}
  .tops{display:flex;gap:6px;justify-content:center;margin-top:10px}.tops button{width:44px;height:44px;border-radius:12px;border:2px solid #F1E2C6;background:#fff;font-size:22px}.tops button.on{border-color:#E6336E;background:#FFE3EC}`;
  document.head.appendChild(css);
})();
