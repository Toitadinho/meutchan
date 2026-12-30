/* ===== A Lontrinha viva na sala: anda, pula, tropeça, dança, corre atrás da borboleta e ganha carinho (web 105) =====
   Tudo em pontos da sala (192 x 160). `V` = o que ela tá fazendo agora; `loVida.passo` devolve a pose que o drawRoom usa. */
'use strict';
(function () {
  const MX = 96, MY = 153, PI = Math.PI;
  let V = { k: 'parado', t0: 0, ate: 0, x0: MX, y0: MY, x1: MX, y1: MY }, P = { x: MX, y: MY, dir: 1 }, ult = '', forca = '', pisca = 0, FX = [], fala = null;
  let mao = null, afagoT = -1e9, toq = 0, toqT = 0, dedo = false, pend = false, salto = -1e9;
  const seno = (t, v) => Math.sin(t / v), T0 = () => performance.now(), sorteia = L => { let r = Math.random() * L.reduce((q, e) => q + e[1], 0); for (const [k, p] of L) { r -= p; if (r <= 0) return k; } return L[0][0]; };
  const limite = (x, y) => { x = clamp(x, 28, 164); y = clamp(y, 132, 153); if (x < 66 || x > 128) y = Math.min(y, 145); return [Math.round(x), Math.round(y)]; }; /* nas pontas ela passa por trás da mesa e do cantinho */
  const comeca = (k, ms, o) => { const n = T0(); V = Object.assign({ k, t0: n, ate: n + ms, x0: P.x, y0: P.y, x1: P.x, y1: P.y }, o); };
  const andaPra = (x, y, rapido) => { [x, y] = limite(x, y); const d = Math.hypot(x - P.x, (y - P.y) * 1.6); if (d < 3) return comeca('parado', 900); if (Math.abs(x - P.x) > 2) P.dir = x > P.x ? 1 : -1; comeca('andar', d * (rapido ? 26 : 42), { x1: x, y1: y }); };
  function escolhe(m) { let k = forca; forca = ''; const fraca = m === 'sad';
    if (!k) { k = sorteia(fraca ? [['parado', 6], ['andar', 2], ['suspiro', 2]] : [['parado', 4], ['andar', 5], ['pulo', 1.1], ['olha', 1.3], ['tropeca', .8], ['danca', 1], ['gira', .6], ['borboleta', .8], ['boceja', sleepy() ? 4 : .5], ['espirra', .4]]); if (k === ult && k !== 'andar') k = 'parado'; }
    ult = k; const lado = P.x > MX ? -1 : 1;
    if (k === 'andar') return Math.abs(P.x - MX) > 34 && Math.random() < .6 ? andaPra(MX - 14 + Math.random() * 28, 150) : andaPra(28 + Math.random() * 136, 134 + Math.random() * 19);
    if (k === 'tropeca') { const L = vagas(); if (!L.length) return comeca('pulo', 1700); const perto = L.filter(v => (v[0] - P.x) * v[2] >= 10).sort((a, b) => Math.abs(a[0] - P.x) - Math.abs(b[0] - P.x))[0];
      if (perto) { P.dir = perto[2]; const an = Math.hypot(perto[0] - P.x, perto[1] - P.y) * 28; return comeca('tropeca', an + 3440, { x1: perto[0], y1: perto[1], an }); }
      if (++volta > 2) { volta = 0; return comeca('pulo', 1700); } const v = pick(L); forca = 'tropeca'; return andaPra(v[0] - v[2] * 26, v[1]); } volta = 0;
    comeca(k, { parado: 1300 + Math.random() * 2600, pulo: 1700, olha: 2000, danca: 4200, gira: 3300, borboleta: 8200, boceja: 2300, espirra: 2400, suspiro: 2600 }[k] || 1500); }
  /* onde ela cabe deitada (uns 56 de comprido) sem encostar em nenhum móvel: [x do pé, y, lado pra onde cai] */
  let vagaK = '', vagaL = [], volta = 0; /* medido em todos os quadros e roupas: sem roupa vai de 10 a 55, com chapéu ou orelha até 64 */
  function moveis(room) { const O = [], tem = k => k != null && k !== ''; if (tem(room.mesa)) O.push(cx_(room.mesa, 'chao', ...SL.mesa, 1)); if (tem(room.canto)) O.push(cx_(room.canto, 'chao', ...SL.canto, 1)); if (tem(room.brinq)) O.push(cx_(room.brinq, 'chao', ...SL.brinq, .5)); if (tem(room.sofa)) O.push(cx_(room.sofa, 'chao', ...SL.sofa, 1)); if (tem(room.deco) && !WALLDECO.includes(+room.deco)) O.push(cx_(room.deco, 'chao', ...SL.deco, 1)); return O; }
  const deitada = (x, y, d, w) => [Math.min(x + 9 * d, x + (w ? 65 : 56) * d), y - (w ? 34 : 29), Math.max(x + 9 * d, x + (w ? 65 : 56) * d), y + 5];
  function vagas() { const s = cur(), r = s && s.room; if (!r) return []; const k = JSON.stringify(r) + (s.wear || ''); if (k === vagaK) return vagaL; vagaK = k; vagaL = []; const O = moveis(r); for (const y of [153, 151, 149, 146, 143, 140, 137]) for (let x = 30; x <= 162; x += 2) for (const d of [1, -1]) { const b = deitada(x, y, d, s.wear); if (b[0] < 3 || b[2] > 189 || O.some(o => b[0] < o[2] + 1 && b[2] > o[0] - 1 && b[1] < o[3] + 1 && b[3] > o[1] - 1)) continue; vagaL.push([x, y, d]); } return vagaL; }
  /* desenhos miúdos: 1 letra = 1 ponto da sala */
  const COR = { '#': '#3B2433', r: '#F2708C', R: '#FFB3C4', y: '#FFD75A', w: '#FFF6E4', b: '#7CC4F2', o: '#F59B4C', p: '#C79BF0', s: '#E9C9A6', S: '#D3A67E' };
  const D = { cor: '.rr.rr.|rRrrrrr|rRrrrrr|.rrrrr.|..rrr..|...r...', estr: '..y..|.yyy.|yyyyy|.yyy.|.y.y.', nota: '..###|..#.#|..#..|###..|##...', gota: '.b.|bbb|bbb|.b.', borb1: 'oo#oo|opo#o|.o#o.|oo.oo', borb2: '.o#o.|.o##.|.o#o.|..o..', pingo: 'b|b', mao: '...ssss...|..swwwws..|.swwwwwws.|swwwwwwwwS|swwwwwwwwS|swswswswwS|swswswswS.|.S.S.S.S..' };
  D.mao2 = D.mao.replace(/s/g, 'k').replace(/S/g, 'K'); COR.k = '#F7B6C8'; COR.K = '#E58BA6'; /* a mão do par, rosinha */
  Object.keys(D).forEach(k => D[k] = D[k].split('|'));
  const pinta = (g, k, x, y) => D[k].forEach((l, j) => [...l].forEach((c, i) => { if (c !== '.') { g.fillStyle = COR[c]; g.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); } }));
  /* carinhas: o olho de cada quadro (canto do brilho). Óculos de praia e abóbora tapam o olho, então ficam de fora */
  const OLHO = { idle: [28, 28, 27, 27, 26, 27, 27, 28].map(y => [28, 38, y]), sad: [35, 35, 34, 33, 33, 33, 34, 35].map(y => [34, 44, y]) }, TAPA = ['beach', 'halloween'];
  function rosto(g, modo, x, y, q, cara, wear) { if (!cara || TAPA.includes(wear)) return; const [e, d, a] = (OLHO[modo] || OLHO.idle)[q], X = x, Y = y; const F = (c, i, j, w, h) => { g.fillStyle = c; g.fillRect(X + i, Y + j, w || 1, h || 1); };
    [e, d].forEach((o, n) => { F('#a06c57', o - 1, a - 1, 4, 3); F('#9a6752', o - 1, a + 2, 4, 1); const c = '#190a09';
      if (cara === 'feliz') { F(c, o - 1, a + 1); F(c, o, a, 2); F(c, o + 2, a + 1); }
      else if (cara === 'dor') { if (n) { F(c, o + 2, a - 1); F(c, o, a, 2); F(c, o + 2, a + 1); } else { F(c, o - 1, a - 1); F(c, o, a, 2); F(c, o - 1, a + 1); } }
      else { F(c, o - 1, a + 1, 4); } });
    if (cara === 'boca') { const m = Math.round((e + d) / 2); F('#190a09', m - 1, a + 5, 4, 4); F('#D9606C', m, a + 6, 2, 2); } }
  /* a cada quadro: quanto anda, sobe, gira e que cara faz */
  function passo(t, m) { FX = []; if (!V.t0 || t >= V.ate) { P.x = V.x1; P.y = V.y1; escolhe(m); }
    const q = clamp((t - V.t0) / Math.max(1, V.ate - V.t0), 0, 1), s = (t - V.t0) / 1000, vai = z => { z = clamp(z, 0, 1); P.x = V.x0 + (V.x1 - V.x0) * z; P.y = V.y0 + (V.y1 - V.y0) * z; }, topo = () => P.y - 47;
    const o = { up: 0, rot: 0, cara: '', dir: P.dir }, anda = v => { o.up = Math.abs(seno(t, v || 95)) * 2.4; o.rot = seno(t, v || 95) * .07; };
    if (t > pisca) { if (t > pisca + 150) pisca = t + 1800 + Math.random() * 3200; else if (m !== 'sad') o.cara = 'fecha'; }
    switch (V.k) {
      case 'andar': vai(q); anda(m === 'sad' ? 170 : 95); break;
      case 'pulo': o.up = Math.abs(Math.sin(s * 5.5)) * 13; o.cara = 'feliz'; break;
      case 'olha': o.dir = P.dir = Math.floor(s / .65) % 2 ? 1 : -1; break;
      case 'tropeca': { const d = P.dir, e = (t - V.t0 - V.an) / 3440; if (e < 0) { vai((t - V.t0) / V.an); anda(70); break; } P.x = V.x1; P.y = V.y1; if (!V.som) { V.som = 1; if (visivel()) sfx('hit'); }
        const cai = e < .08 ? e / .08 : e < .55 ? 1 : e < .65 ? (.65 - e) / .1 : 0; o.rot = d * cai * 1.45; o.up = cai * 11; o.cara = cai ? 'dor' : e < .82 ? 'fecha' : 'feliz';
        if (e > .09 && e < .55) for (let i = 0; i < 3; i++) FX.push(['estr', P.x + d * 34 + Math.cos(s * 5 + i * 2.1) * 12 - 2, P.y - 26 + Math.sin(s * 5 + i * 2.1) * 3]); break; }
      case 'danca': { const b = Math.floor(s / .34); o.dir = P.dir = b % 2 ? 1 : -1; o.up = b % 2 * 3; o.rot = (b % 2 ? 1 : -1) * .13; o.cara = 'feliz'; [0, 1].forEach(i => { const z = (s * .55 + i * .5) % 1; FX.push(['nota', P.x + (i ? 19 : -26) + z * 4, topo() + 16 - z * 20]); }); break; }
      case 'gira': if (q < .55) { o.dir = P.dir = Math.floor(s / .11) % 2 ? 1 : -1; o.cara = 'feliz'; } else { o.rot = Math.sin(s * 6) * .16; o.cara = 'dor'; for (let i = 0; i < 3; i++) FX.push(['estr', P.x + Math.cos(s * 5 + i * 2.1) * 16 - 2, topo() + 2 + Math.sin(s * 5 + i * 2.1) * 3]); } break;
      case 'borboleta': { const bx = MX + Math.sin(s * .8 - 1.3) * 52, by = topo() + 4 + Math.sin(s * 3) * 6 - (q > .85 ? (q - .85) * 420 : 0); FX.push([Math.floor(t / 130) % 2 ? 'borb1' : 'borb2', bx - 2, by]); const dt = Math.min(.05, (t - (V.u || t)) / 1000), dx = bx - P.x; V.u = t; if (Math.abs(dx) > 5) { P.dir = o.dir = dx > 0 ? 1 : -1; P.x = clamp(P.x + P.dir * 34 * dt, 50, 142); anda(75); } if (P.x < 66 || P.x > 128) P.y = Math.max(145, P.y - 26 * dt); V.x1 = P.x; V.y1 = P.y; const j = s % 2.2; if (j > 1.6) o.up = Math.sin((j - 1.6) / .6 * PI) * 12; o.cara = 'feliz'; break; }
      case 'boceja': o.cara = q < .2 || q > .8 ? 'fecha' : 'boca'; break;
      case 'espirra': if (q < .5) { o.rot = -P.dir * q * .3; o.cara = 'dor'; } else if (q < .64) { o.rot = P.dir * .26; o.up = 2; o.cara = 'boca'; for (let i = 0; i < 6; i++) FX.push(['pingo', P.x + P.dir * (14 + (q - .5) * 150 + i % 3 * 3), P.y - 30 + i * 2]); } else o.cara = 'fecha'; break;
      case 'suspiro': o.rot = Math.sin(s * 1.4) * .03; if (q > .3) FX.push(['gota', P.x + 15, topo() + 12 + (q - .3) * 9]); break;
      case 'carinho': o.cara = 'feliz'; o.rot = Math.sin(t / 130) * .05; break;
    }
    if (t - salto < 420) { o.up = Math.max(o.up, Math.sin((t - salto) / 420 * PI) * 9); o.cara = 'feliz'; }
    if (t < afagoT) { o.cara = 'feliz'; [[-27, 14], [-4, -8], [19, 14]].forEach(([a, b], i) => FX.push(['cor', P.x + a + Math.sin(t / 300 + i) * 2, topo() + b - (t / 40 + i * 9) % (i === 1 ? 14 : 26)])); if (mao) FX.push(['mao', mao[0] - 5 + Math.sin(t / 90) * 2, mao[1] - 6]); }
    if (t - maoDela < 3000) { o.cara = 'feliz'; FX.push(['mao2', P.x - 5 + Math.sin(t / 110) * 7, topo() - 9 + Math.abs(Math.sin(t / 220)) * 3], ['cor', P.x + 22, topo() + 8 - t / 45 % 18]); }
    if (t - duplaT < 3600) { const z = (t - duplaT) / 1000; o.cara = 'feliz'; o.up = Math.abs(Math.sin(z * 5)) * 7; for (let i = 0; i < 10; i++) { const w = (z * .55 + i * .1) % 1, a = i * 2.4; FX.push(['cor', P.x - 3 + Math.cos(a) * (14 + w * 44), P.y - 26 + Math.sin(a) * (8 + w * 26) - w * 14]); } }
    o.x = P.x; o.y = P.y; balao(t); return o; }
  function desenha(g, modo, t, wear, o) { const p = SPR[modo] || SPR.idle, h = p.h, base = modo === 'sad' ? 6 : 0; let im = img(p.s); if (wear) { const r = img(roupa(wear, modo === 'sad' ? 's' : 'i')); if (ok(r)) im = r; } if (!ok(im)) return;
    const q = Math.floor(t / p.ms) % p.n, z = o.up / 16; g.fillStyle = 'rgba(60,30,20,.18)'; g.beginPath(); g.ellipse(Math.round(o.x) + Math.sin(o.rot) * 14, Math.round(o.y) - 3, (18 + Math.abs(o.rot) * 6) * (1 - z * .3), 4 * (1 - z * .3), 0, 0, 7); g.fill();
    g.save(); g.translate(Math.round(o.x), Math.round(o.y - o.up)); if (o.rot) g.rotate(o.rot); if (o.dir < 0) g.scale(-1, 1); const cx = modo === 'sad' ? 40 : 34; g.drawImage(im, q * p.w, 0, p.w, h, -cx, base - h, p.w, h); rosto(g, modo, -cx, base - h, q, o.cara, wear); g.restore(); }
  const frente = g => FX.forEach(f => pinta(g, ...f));
  /* balão: acompanha ela sem sair da tela, e troca de fala no carinho */
  const DIZ = ['Ai, que gostoso!', 'Mais um pouquinho…', 'Atrás da orelha, isso!', 'Você faz o melhor carinho', 'Hihi, faz cosquinha!', 'Eu te amo, sabia?'];
  function diz(x, ms) { fala = { x, ate: T0() + (ms || 2600) }; }
  /* ela puxa assunto de vez em quando: fala uns 5 segundos e o balão some, igual ao Tchamagotchi */
  let prox = 0, falouT = -1e9, ultF = '';
  function assunto(t) { if (!visivel()) { if (t - falouT > 12000) prox = t + 1300; return; } if (fala || t < prox || dedo) return; const c = cur(); let x = c && !c.sleep && !c.trip ? bubble(tick(c)) : null; prox = t + 24000 + Math.random() * 18000; if (!x) return;
    if (FOFAS.includes(x) || (x === ultF && /💗$/.test(x))) x = pick(FOFAS.filter(f => !(/peixinho/i.test(f) && gostoC('peixe') < 0)).concat(falasG(c), falasG(c)).filter(f => f !== ultF)); ultF = x; falouT = t; diz(x, 4200 + Math.min(1800, x.length * 35)); }
  function balao(t) { assunto(t); let b = document.querySelector('.room .bub'); if (!fala) { if (b && !b.classList.contains('sai')) b.remove(); return; }
    if (t > fala.ate) { fala = null; if (b) { b.className = 'bub sai'; setTimeout(() => b.remove(), 180); } return; }
    if (b && b.classList.contains('sai')) { b.remove(); b = null; } if (!b) { const r = document.querySelector('.room'); if (!r) return; b = document.createElement('div'); b.className = 'bub'; r.appendChild(b); } if (b.textContent !== fala.x) { b.textContent = fala.x; b._x = null; }
    if (!b || !b.parentNode) return; const W = b.parentNode.clientWidth || 1, l = b.offsetWidth / 2 + 6, x = P.x / 192 * W, c = Math.max(l, Math.min(W - l, x)), k = Math.round(c); const alto = Math.round((160 - (P.y - 47 - (V.k === 'pulo' ? 26 : 17))) / 1.6); if (b._y !== alto) { b._y = alto; b.style.bottom = alto + '%'; } if (b._x !== k) { b._x = k; b.style.left = k + 'px'; b.style.setProperty('--r', Math.round(clamp(x - c + b.offsetWidth / 2, 14, b.offsetWidth - 14)) + 'px'); } }
  const visivel = () => { try { return !document.querySelector('.full.on') && document.visibilityState === 'visible' && !escondido(T0()); } catch (e) { return false; } };
  /* carinho: passa o dedo nela. A cada 5 passadas a felicidade sobe 2, até 5 vezes por meia hora */
  function afaga(x, y, arrasta) { const n = T0(); if (arrasta && n - toqT < 240) return; const novo = n > afagoT + 3500; toqT = n; afagoT = n + 1000; mao = [x, y]; toq++; if (V.k !== 'carinho') { V.x1 = P.x; V.y1 = P.y; comeca('carinho', 1300); } else V.ate = n + 1100;
    if (EMBED && n - avisT > 1500) { avisT = n; parent.postMessage({ t: 'loToque' }, '*'); }
    if (!arrasta) salto = n; if (novo) { sfx('carinho'); if (n - duplaT > 4000) diz(pick(DIZ)); }
    if (toq % 5 === 0 && n - duplaT > 9000) { const h = Math.floor(NOW() / 18e5), c = cur(); if (c && !((c.car || {}).h === h && c.car.n >= 5)) { const pri = (c.car || {}).h !== h; commit(s => { s.car = { h, n: pri ? 1 : s.car.n + 1 }; s.st.feliz = clamp(s.st.feliz + 2, 0, 100); }, Object.assign({ quieto: 1 }, pri ? { log: 'afago', xp: 1 } : {})); } } }
  /* carinho em dupla: os dois passam a mão ao mesmo tempo, cada um no seu celular (js/pet/lontra.js conta o tempo) */
  let avisT = -1e9, maoDela = -1e9, duplaT = -1e9, bonusT = -1e9; const VINTE = 20 * 6e4;
  const bonus = () => commit(s => { s.dup = NOW(); s.st.feliz = clamp(s.st.feliz + 20, 0, 100); }, { quieto: 1, log: 'dupla', xp: 5 });
  function dupla(dono) { const n = T0(), c = cur(); if (!c || solta() || n - duplaT < 5000) return; duplaT = n; const d0 = c.dup || 0, dt = NOW() - d0, vale = dt > VINTE || (dt < 15000 && n - bonusT > 20000); if (vale) bonusT = n; sfx('level'); V.x1 = P.x; V.y1 = P.y; comeca('carinho', 3600); diz(vale ? 'Carinho em dupla! Felicidade +20 💞' : 'Carinho em dupla! Amo vocês dois 💞', 3600);
    if (dt > VINTE) setTimeout(() => { const k = cur(); if (k && (k.dup || 0) === d0 && !k.trip) bonus(); }, dono ? 3000 : 8000); } /* espera o +2 do carinho comum dos dois chegar, senão um passa por cima do outro. O dono não salvou? o outro salva */
  addEventListener('message', e => { if (!EMBED || e.source !== parent) return; const d = e.data || {};
    if (d.t === 'loVivo') { window.LOVIVO = !!d.on; const b = $('loJunto'); if (b) b.hidden = !d.on || solta(); }
    else if (d.t === 'loMao' && !solta()) { const n = T0(), novo = n - maoDela > 9000; maoDela = n; if (novo && n > afagoT && n - duplaT > 5000) diz(THEM + ' tá me fazendo carinho. Vem junto!', 3600); }
    else if (d.t === 'loDupla') dupla(!!d.dono); });
  const ponto = e => { const c = $('mainC'); if (!c) return null; const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 192, (e.clientY - r.top) / r.height * 160]; }, nela = p => Math.abs(p[0] - P.x) < 21 && p[1] > P.y - 54 && p[1] < P.y + 5;
  const solta = ate => { const s = cur(); return !s || s.sleep || s.trip; };
  addEventListener('pointerdown', e => { if (!e.target || e.target.id !== 'mainC' || solta()) return; const p = ponto(e); if (!p) return; if (nela(p)) { dedo = true; afaga(p[0], p[1], false); } else if (p[1] > 98) { sfx('pop'); andaPra(p[0], p[1] + 2, true); } });
  addEventListener('pointermove', e => { if (!dedo) return; const p = ponto(e); if (p && nela(p)) afaga(p[0], p[1], true); });
  const fim = () => { if (!dedo) return; dedo = false; if (pend) { pend = false; render(); } }; addEventListener('pointerup', fim); addEventListener('pointercancel', fim);
  document.addEventListener('touchmove', e => { if (dedo && e.cancelable) e.preventDefault(); }, { passive: false }); /* com o dedo nela, a tela não rola */
  window.loVida = { vagas, moveis, deitada, passo, desenha, frente, segura: () => dedo ? (pend = true) : false, faz: k => { forca = k; V.ate = 0; }, diz, pose: () => Object.assign({ k: V.k }, P) };
})();
