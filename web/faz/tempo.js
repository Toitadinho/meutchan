/* ===== Fazendinha, parte 3: cozinhar a dois, estações e festas, bilhetinho na horta e visita da Lontrinha =====
   Estado (junta sozinho na nuvem, por id): s.duo, s.duoH, s.bil, s.bilH, s.fg (presente da festa), s.loP (carinho na lontra).
   Teste no navegador: ?estacao=outono&festa=natal&lontra=1&dupla=1 */
(function () {
  const A = FZX.api, Q = new URLSearchParams(location.search), okI = A.okI;
  ['fe_natal', 'fe_neve', 'fe_rena', 'fe_abobora', 'fe_espant', 'fe_caldeirao', 'bunting', 'lontra'].forEach(n => { if (!IMG[n]) { const i = new Image(); i.src = 'faz/' + n + '.png'; IMG[n] = i; } });
  const pickR = a => a[Math.floor(Math.random() * a.length)];
  const uid = () => NOW().toString(36) + Math.random().toString(36).slice(2, 6);
  const count = (k, n) => { if (EMBED) parent.postMessage({ t: 'fzCnt', k, n: n || 1 }, '*'); };
  const trim = (o, max) => { const ks = Object.keys(o).sort((a, b) => (o[a].at || 0) - (o[b].at || 0)); while (ks.length > max) delete o[ks.shift()]; };

  /* ================= estações e festas ================= */
  const EST = { verao: ['☀️', 'verão', 'melancia'], outono: ['🍂', 'outono', 'uva'], inverno: ['❄️', 'inverno', 'beterraba'], primavera: ['🌸', 'primavera', 'nabo'] };
  const C = { x: 12, y: 15 }; /* centro da festa: gramado entre a horta e o lago */
  const FEST = {
    natal: { n: 'Natal na fazenda', e: '🎄', tap: 'Um presente debaixo da árvore', sprites: [['fe_natal', 0, 32, 48, 1, 12, 15], ['fe_natal', 32, 32, 48, 1, 13, 15], ['fe_natal', 64, 32, 48, 1, 10, 9], ['fe_natal', 64, 32, 48, 1, 7, 10], ['fe_neve', 0, 32, 32, 8, 13, 9, 140], ['fe_rena', 0, 64, 64, 2, 16, 13, 500]] },
    junina: { n: 'Festa junina', e: '🎉', tap: 'Uma prenda da barraquinha', sprites: [['bunting', 0, 32, 32, 8, 12, 15, 150], ['bunting', 0, 32, 32, 8, 14, 15, 150], ['bunting', 0, 32, 32, 8, 5, 10, 150], ['bunting', 0, 32, 32, 8, 14, 10, 150], ['bunting', 0, 32, 32, 8, 23, 12, 150]] },
    halloween: { n: 'Halloween', e: '🎃', tap: 'Um doce do caldeirão', sprites: [['fe_caldeirao', 0, 32, 32, 6, 12, 15, 160], ['fe_abobora', 0, 16, 16, 8, 11, 15, 130], ['fe_abobora', 0, 16, 16, 8, 13, 15, 130], ['fe_abobora', 0, 16, 16, 8, 7, 10, 130], ['fe_abobora', 0, 16, 16, 8, 10, 10, 130], ['fe_espant', 0, 32, 48, 8, 10, 13, 170]] }
  };
  const festa = () => { const q = Q.get('festa'); if (q) return FEST[q] ? q : null; const d = new Date(), n = (d.getMonth() + 1) * 100 + d.getDate(); return n >= 1201 || n <= 106 ? 'natal' : n >= 601 && n <= 710 ? 'junina' : n >= 1020 && n <= 1102 ? 'halloween' : null; };
  const namorados = () => { const d = new Date(); return Q.get('festa') === 'namorados' || (d.getMonth() === 5 && d.getDate() >= 8 && d.getDate() <= 13); };
  const anoNovo = () => { const d = new Date(), n = (d.getMonth() + 1) * 100 + d.getDate(), h = d.getHours(); return Q.get('festa') === 'anonovo' || (n === 1231 && h >= 20) || (n === 101 && h < 3); };
  const FE = festa(); if (FE) block[C.y * W + C.x] = 1;
  const giftOk = () => (S.fg || {})[ME] !== dayKey();
  function festGift() { const f = FEST[FE]; if (!giftOk()) { hint(f.e + ' ' + f.n + '! Amanhã tem outro presente'); return; }
    const c = 40 + Math.floor(Math.random() * 51), se = EST[SEASON()][2]; const ok = act(s => { s.fg = s.fg || {}; if (s.fg[ME] === dayKey()) return false; s.fg[ME] = dayKey(); s.coins += c; add(s, 's_' + se, 1); s.xp += 5; }, 'pegou ' + f.tap.toLowerCase() + ' ' + f.e);
    if (ok) { sfx('coin'); float(CROPS[se].sic, C.x * TS + 8, C.y * TS - 10); toast(`${f.e} ${f.tap}! +${c} moedas e 1 semente de ${CROPS[se].n.toLowerCase()}`); } }

  /* partículas da estação, em pixel */
  const PT = Array.from({ length: 16 }, (_, i) => ({ a: (i * 97) % 100 / 100, b: (i * 53) % 100 / 100, v: .6 + (i * 31) % 50 / 100, c: i }));
  const PCOL = { outono: ['#D9772B', '#B8502A', '#E8B23A'], primavera: ['#FFB7D2', '#FF8FB8', '#FFE1EC'] };
  function season(t) { const se = SEASON(), vw = VWx(), vh = VHx();
    const tint = { outono: 'rgba(255,140,40,.10)', inverno: 'rgba(150,190,255,.13)', primavera: 'rgba(255,170,205,.06)' }[se]; if (tint) { cx.fillStyle = tint; cx.fillRect(cam.x, cam.y, vw, vh); }
    if (PCOL[se]) PT.forEach(p => { const q = (t / 9000 * p.v + p.b) % 1, x = cam.x + ((p.a + q * .35) % 1) * vw + Math.sin(t / 700 + p.c) * 5, y = cam.y + q * vh; cx.fillStyle = PCOL[se][p.c % 3]; cx.fillRect(Math.round(x), Math.round(y), 2, 2); if (Math.sin(t / 260 + p.c) > 0) cx.fillRect(Math.round(x) + 1, Math.round(y) - 1, 2, 1); });
    if (se === 'inverno') PT.forEach(p => { const x = cam.x + ((p.a + t / 40000 * p.v) % 1.3 - .15) * vw, y = cam.y + p.b * vh; cx.fillStyle = 'rgba(255,255,255,.07)'; cx.fillRect(Math.round(x), Math.round(y), 40, 5); cx.fillRect(Math.round(x) + 8, Math.round(y) - 3, 22, 11); });
    if (namorados()) PT.slice(0, 9).forEach(p => { const q = (t / 7000 * p.v + p.b) % 1, x = Math.round(cam.x + p.a * vw + Math.sin(t / 600 + p.c) * 6), y = Math.round(cam.y + (1 - q) * vh); cx.fillStyle = p.c % 2 ? '#FF5A8A' : '#FF9CBB'; cx.fillRect(x, y, 2, 2); cx.fillRect(x + 3, y, 2, 2); cx.fillRect(x, y + 1, 5, 2); cx.fillRect(x + 1, y + 3, 3, 1); cx.fillRect(x + 2, y + 4, 1, 1); });
    if (anoNovo()) for (let i = 0; i < 4; i++) { const T0 = t / 1800 + i * .27, n = Math.floor(T0), q = T0 - n, r = k => { const v = Math.sin((n * 13 + i * 7 + k) * 12.9898) * 43758.5; return v - Math.floor(v); }; const x0 = cam.x + (.12 + r(1) * .76) * vw, y0 = cam.y + (.12 + r(2) * .35) * vh, col = ['#FFD54A', '#FF6B8B', '#7FD4FF', '#B48CFF', '#8CF0A8'][Math.floor(r(3) * 5)]; cx.globalAlpha = 1 - q; cx.fillStyle = col; for (let j = 0; j < 14; j++) { const a = j / 14 * 6.283, d = q * 34 * (j % 2 ? 1 : .65); cx.fillRect(Math.round(x0 + Math.cos(a) * d), Math.round(y0 + Math.sin(a) * d + q * q * 12), 2, 2); } cx.globalAlpha = 1; } }
  const VWx = () => cv.width / (SC * DPR), VHx = () => cv.height / (SC * DPR);

  /* ================= visita da Lontrinha ================= */
  let LO = EMBED ? null : { n: 'Lontrinha', ok: true, w: Q.get('roupa') || '' };
  window.addEventListener('message', e => { const d = e.data || {}; if (d.t === 'fzState' && 'lo' in d) LO = d.lo || null; });
  const loHere = () => { if (!LO || !LO.ok) return false; if (Q.get('lontra') === '1') return true; const h = new Date().getHours(); return (h >= 10 && h < 12) || (h >= 15 && h < 18); };
  const loPos = t => { const cX = (POND.x0 + POND.x1 + 1) / 2 * TS, cY = (POND.y0 + POND.y1 + 1) / 2 * TS + 4, a = t / 5200; return { x: cX + 11 + Math.cos(a) * 20, y: cY + Math.sin(a) * 12, l: Math.sin(a) > 0 }; };
  const LOF = ['Que água boa! 💦', 'Vim nadar no lago de vocês!', 'Aqui tem muito peixe, viu? 🐟', 'Amo visitar a fazendinha 💗', 'Olha eu boiando!'];
  /* desenho original da lontra e a mesma roupa que ela tá usando no app (os arquivos da sala dela, em tamanho cheio pra ficar nítido) */
  const RP = {}; const loImg = n => { if (!/^[a-z0-9/-]+$/.test(n)) return null; if (!RP[n]) { RP[n] = new Image(); RP[n].src = 'lo/' + n + '.png'; } return RP[n].complete && RP[n].naturalWidth ? RP[n] : null; };
  let loSay = null; FZX.lo = () => loHere() ? loPos(performance.now()) : null;
  function loTap() { const first = (S.loP || {})[ME] !== dayKey(), p = loPos(performance.now()); loSay = { x: pickR(LOF), t: performance.now() }; float('💗', p.x, p.y - 26); sfx('pop');
    if (!first) return;
    const f = rollFish(false); act(s => { s.loP = s.loP || {}; s.loP[ME] = dayKey(); add(s, f[0], 1); s.xp += 4; }, 'brincou com a ' + LO.n + ' no lago 🦦'); if (EMBED) parent.postMessage({ t: 'fzLo' }, '*'); toast(`🦦 ${LO.n} pescou ${f[1].endsWith('a') ? 'uma' : 'um'} ${f[1].toLowerCase()} pra vocês!`); }

  /* ================= desenho ================= */
  const oE = FZX.ents; FZX.ents = (t, now) => { oE && oE(t, now);
    if (FE) FEST[FE].sprites.forEach(([im, sx, w, h, n, x, y, ms]) => ents.push({ y: y * TS + 14, d: () => { if (!okI(im)) return; const fr = n > 1 ? Math.floor(t / (ms || 150)) % n : 0; cx.drawImage(IMG[im], sx + fr * w, 0, w, h, Math.round(x * TS + 8 - w / 2), y * TS + 15 - h + (im === 'fe_rena' ? 16 : 0), w, h); } }));
    if (FE && giftOk()) ents.push({ y: 9999, d: () => { const b = Math.sin(t / 260) * 1.5; cx.font = '10px serif'; cx.textAlign = 'center'; cx.fillText('🎁', C.x * TS + 8, C.y * TS - 26 + b); } });
    if (loHere() && okI('lontra')) { const p = loPos(t); ents.push({ y: p.y, d: () => { const fr = Math.floor(t / 130) % 8, bob = Math.sin(t / 300); const X = Math.round(p.x), Y = Math.round(p.y + bob);
      cx.save(); cx.beginPath(); cx.rect(X - 20, Y - 40, 40, 40); cx.clip(); cx.translate(X, 0); if (p.l) cx.scale(-1, 1); const hd = loImg('idle'), rp = LO.w && loImg('roupa/' + LO.w + (LO.w === 'pixeltamagotch' ? '-i2' : '-i')); cx.imageSmoothingEnabled = false; if (hd) cx.drawImage(hd, fr * 72, 0, 72, 72, -18, Y - 24, 36, 36); else cx.drawImage(IMG.lontra, fr * 36, 0, 36, 36, -18, Y - 24, 36, 36); if (rp) cx.drawImage(rp, fr * 72, 0, 72, 72, -18, Y - 24, 36, 36); cx.restore();
      cx.fillStyle = 'rgba(210,240,255,.85)'; const w = 11 + Math.round(Math.sin(t / 240) * 2); cx.fillRect(X - w, Y, w * 2, 1); cx.fillStyle = 'rgba(210,240,255,.45)'; cx.fillRect(X - w - 3, Y + 2, w * 2 + 6, 1);
      cx.font = '900 5px Nunito'; cx.textAlign = 'center'; cx.lineWidth = 2; cx.strokeStyle = '#2B4A6B'; cx.strokeText(LO.n, X, Y - 27); cx.fillStyle = '#fff'; cx.fillText(LO.n, X, Y - 27);
      if (loSay && t - loSay.t < 3200) { cx.font = '800 6px Nunito'; const tw = cx.measureText(loSay.x).width + 10; cx.fillStyle = '#FFF8EC'; cx.beginPath(); cx.roundRect ? cx.roundRect(X - tw / 2, Y - 46, tw, 12, 4) : cx.rect(X - tw / 2, Y - 46, tw, 12); cx.fill(); cx.fillStyle = '#5A3A20'; cx.fillText(loSay.x, X, Y - 38); } } }); }
    /* só quem escondeu enxerga o bilhetinho */
    Object.values(S.bil || {}).forEach(b => { if (b.by !== ME || !PLOTS[b.p]) return; const p = PLOTS[b.p]; ents.push({ y: p.y * TS + 20, d: () => { cx.font = '7px serif'; cx.textAlign = 'center'; cx.fillText('💌', p.x * TS + 13, p.y * TS + 15); } }); }); };
  const oS = FZX.screen; FZX.screen = (t, now, k, dark) => { season(t); oS && oS(t, now, k, dark); };
  const oT = FZX.tap; FZX.tap = (wx, wy, x, y) => {
    if (loHere()) { const p = loPos(performance.now()); if (Math.hypot(wx - p.x, wy - (p.y - 10)) < 17) { walkTo((a, b) => !isBlocked(a, b) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inPond(a + dx, b + dy) || inPond(a, b)) && Math.abs(a - Math.floor(p.x / TS)) + Math.abs(b - Math.floor(p.y / TS)) <= 5, () => { face(Math.floor(p.x / TS), Math.floor(p.y / TS)); loTap(); }); return true; } }
    if (FE && Math.abs(x - C.x) <= 1 && y >= C.y - 2 && y <= C.y && plotAt(x, y) < 0) { walkTo((a, b) => Math.abs(a - C.x) + Math.abs(b - C.y) === 1 && !isBlocked(a, b), () => { face(C.x, C.y); festGift(); }); return true; }
    return oT ? oT(wx, wy, x, y) : false; };

  /* ================= bilhetinho escondido na horta ================= */
  let found = null, cntT = 0, cntN = 0;
  const oR = FZX.rare; FZX.rare = (s, c, i) => { oR && oR(s, c, i); cntN++; clearTimeout(cntT); cntT = setTimeout(() => { count('farm', cntN); cntN = 0; }, 250);
    if (i == null) return; Object.entries(s.bil || {}).forEach(([id, b]) => { if (b.p !== i || b.by === ME) return; delete s.bil[id]; s.bilH = s.bilH || {}; s.bilH[id] = { ...b, f: NOW() }; trim(s.bilH, 40); s.xp += 5; found = { ...b, id }; setTimeout(() => { if (!found) return; sfx('coin'); openSheet('bilhete'); act(() => {}, 'achou teu bilhetinho na horta 💌'); }, 700); }); };
  window.bilHide = () => { const inp = $('bilTxt'), txt = (inp ? inp.value : '').trim().slice(0, 160); if (!txt) { toast('Escreve o bilhetinho primeiro'); return; }
    const mine = Object.values(S.bil || {}).filter(b => b.by === ME); if (mine.length >= 3) { toast('Já tem 3 bilhetes teus enterrados'); return; }
    const used = new Set(Object.values(S.bil || {}).map(b => b.p)); const L = PLOTS.map((_, i) => i).filter(i => S.plots[i] && !used.has(i)); if (!L.length) { toast('Planta alguma coisa primeiro, aí dá pra esconder embaixo'); return; }
    const p = pickR(L); const ok = act(s => { s.bil = s.bil || {}; s.bil[uid()] = { by: ME, txt, at: NOW(), p }; }, 'escondeu um bilhetinho na horta 💌 Quem colher acha!'); if (ok) { if (inp) { inp.value = ''; inp.blur(); } sfx('pop'); toast('Escondido debaixo do ' + CROPS[S.plots[p].c].n.toLowerCase() + ' 💌'); closeSheet(); } };
  const bilBox = () => { const mine = Object.values(S.bil || {}).filter(b => b.by === ME).length, H = Object.values(S.bilH || {}).sort((a, b) => b.f - a.f);
    return `<h4 class="sec">💌 Bilhetinho na horta</h4><p class="mut" style="font-size:12.5px;margin:-4px 0 8px">Fica enterrado num canteiro. ${esc(THEM)} só acha quando colher ali.</p><textarea id="bilTxt" class="bilt" maxlength="160" rows="3" placeholder="Escreve algo pra ${esc(THEM)}…"></textarea><button class="btn full" style="margin-top:8px" onclick="bilHide()">Esconder na horta${mine ? ' · ' + mine + ' enterrado' + (mine > 1 ? 's' : '') : ''}</button>`
      + (H.length ? `<h4 class="sec">Já encontrados</h4>` + H.slice(0, 12).map(b => `<div class="card bilc"><b>${esc(b.txt)}</b><small class="mut">de ${esc(b.by)} · ${new Date(b.f).toLocaleDateString('pt-BR')}</small></div>`).join('') : ''); };

  /* ================= cozinhar a dois ================= */
  const DUO = [{ k: 'duo_bolo', b: 'bolo', n: 'Bolo de morango a dois', ic: F32(205), need: { morango: 2, ovo: 1, trigo: 1, leite: 1 }, sell: 300 }, { k: 'duo_torta', b: 'torta', n: 'Torta de abóbora a dois', ic: F32(206), need: { abobora: 1, ovo: 1, trigo: 1 }, sell: 340 },
    { k: 'duo_festa', b: 'bolo', n: 'Bolo de festa', ic: F32(226), need: { morango: 3, ovo: 2, trigo: 2, leite: 2 }, sell: 520 }];
  DUO.forEach(r => { r.duo = 1; RECIPES.push(r); ITEMS[r.k] = { n: r.n, ic: r.ic, sell: r.sell, dish: 1 }; });
  const LATE = 24 * 36e5;
  const dR = k => DUO.find(r => r.k === k);
  window.duoStart = k => { const r = dR(k); if (S.duo) { toast('Já tem um prato no meio do caminho'); return; } if (!canPay(S, r.need)) { toast('Falta ingrediente'); return; } closeSheet();
    A.mgStart('amassar', 'Massa: ' + r.n, () => { const ok = act(s => { if (s.duo || !canPay(s, r.need)) return false; pay(s, r.need); s.duo = { k, by: ME, at: NOW() }; s.xp += 6; }, 'fez a massa de ' + r.n.toLowerCase() + '. Agora falta tu decorar! 🎂'); if (ok) { toast('Massa no forno! Agora é a vez de ' + THEM + ' decorar 🎂'); openSheet('cook'); } }, k); };
  window.duoEnd = () => { const d = S.duo; if (!d) return; if (d.by === ME && NOW() - d.at < LATE && Q.get('dupla') !== '1') { toast('Agora é a vez de ' + THEM + ' 💕'); return; } const r = dR(d.k), solo = d.by === ME; closeSheet();
    A.mgStart('decorar', r.n, tops => { const ok = act(s => { if (!s.duo || s.duo.at !== d.at) return false; s.duo = null; if (solo && Q.get('dupla') !== '1') { add(s, r.b, 1); s.xp += 6; return; } add(s, r.k, 1); s.disc = s.disc || {}; s.disc[r.k] = 1; s.duoH = s.duoH || {}; s.duoH[uid()] = { k: r.k, a: d.by, b: ME, at: NOW(), tops: Object.fromEntries(tops.map((p, i) => [i, p.join(',')])) }; trim(s.duoH, 12); s.xp += 20; }, 'decorou ' + r.n.toLowerCase() + '. Vem ver como ficou! 💕');
      if (ok === false) { toast('Esse prato já foi terminado'); return; } count('duo'); sfx('coin'); toast(solo ? r.n + ' virou um prato normal' : r.n + ' pronto! Vale ' + r.sell + ' 💕'); openSheet('cook'); }, r.k === 'duo_torta' ? 'duo_torta' : 'bolo'); };
  function duoCard(s) { const d = s.duo, H = Object.entries(s.duoH || {}).sort((a, b) => b[1].at - a[1].at); let h = `<h4 class="sec">👫 Cozinhar a dois</h4>`;
    if (d && dR(d.k)) { const r = dR(d.k), mineT = d.by !== ME || NOW() - d.at >= LATE || Q.get('dupla') === '1'; h += `<div class="card cduo"><div class="row">${icoHtml(r.ic, 44)}<div style="flex:1"><b>${esc(r.n)}</b><div class="mut" style="font-size:12.5px">✅ Massa: ${esc(d.by)} · ⏳ Decoração: ${esc(d.by === ME ? THEM : ME)}</div></div></div>${mineT ? `<button class="btn full" style="margin-top:10px" onclick="duoEnd()">🎂 ${d.by === ME ? 'Terminar eu mesmo (vale normal)' : 'Decorar agora'}</button>` : `<p class="mut" style="font-size:12.5px;margin:8px 0 0">Esperando ${esc(THEM)} decorar. Se passar 1 dia, dá pra terminar sem dupla.</p>`}</div>`; }
    else h += `<p class="mut" style="font-size:12.5px;margin:-4px 0 8px">Um amassa, o outro decora. O prato vale o dobro.</p>` + DUO.map(r => { const ok = canPay(s, r.need); return `<div class="card cduo"><div class="row">${icoHtml(r.ic, 44)}<div style="flex:1"><b>${esc(r.n)}</b><div class="mut" style="font-size:12.5px">${s.inv[r.k] ? 'Vocês têm ' + s.inv[r.k] + ' · ' : ''}vale ${r.sell}</div></div><button class="btn sm" ${ok ? '' : 'disabled'} onclick="duoStart('${r.k}')">Começar</button></div><div class="need">${A.needTxt(s, r.need)}</div></div>`; }).join('');
    if (H.length) h += `<div class="duoh">${H.slice(0, 6).map(([id, x]) => `<div><canvas width="300" height="240" data-duo="${id}"></canvas><small>${esc(x.a)} + ${esc(x.b)}<br>${new Date(x.at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</small></div>`).join('')}</div>`;
    return h + `<h4 class="sec">🍳 Receitas</h4>`; }
  const paint = () => document.querySelectorAll('#sheet canvas[data-duo]').forEach(c => { if (c._ok) return; const x = (S.duoH || {})[c.dataset.duo]; if (!x || !okI('coz') || !okI('tops') || !okI('coz_bg')) return; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(IMG.coz_bg, 0, 0); A.cakeArt(g, x.k === 'duo_torta', Object.values(x.tops || {}).map(p => p.split(',').map(Number))); c._ok = 1; });

  /* ================= telas ================= */
  const oRender = renderSheet; renderSheet = function () { const el = $('sheet');
    if (sheetK === 'bilhete') { const b = found || Object.values(S.bilH || {}).sort((a, z) => z.f - a.f)[0]; const h = hd('💌 Achou um bilhetinho!', 'Tava enterrado na horta.') + (b ? `<div class="bilp"><p>${esc(b.txt)}</p><small>com amor, ${esc(b.by)}</small></div>` : '') + `<button class="btn full" onclick="closeSheet()">Guardar no coração 💗</button>`; if (el._h !== h) { el._h = h; el.innerHTML = h; } return; }
    if (sheetK === 'bil') { let b = $('bilBox'); const h0 = hd('💌 Bilhetinho', 'Um recado escondido pra ' + esc(THEM) + ' achar na colheita.'); if (!b || el._h !== h0) { el._h = h0; el.innerHTML = h0 + '<div id="bilBox"></div>'; b = $('bilBox'); } const h = bilBox(); if (b._h !== h) { b._h = h; b.innerHTML = h; } return; }
    const keep = $('bilTxt') && document.activeElement === $('bilTxt'); if (sheetK === 'orders' && keep) return; /* não apaga o que a pessoa tá escrevendo */
    const txt = $('bilTxt') ? $('bilTxt').value : ''; oRender();
    if (sheetK === 'orders') { let b = $('bilBox'); if (!b) { el.insertAdjacentHTML('beforeend', '<div id="bilBox"></div>'); b = $('bilBox'); } const h = bilBox(); if (b._h !== h) { b._h = h; b.innerHTML = h; if (txt) $('bilTxt').value = txt; } }
    if (['seeds', 'bag'].includes(sheetK) && !$('bilGo')) el.insertAdjacentHTML('beforeend', '<button class="btn sec full" id="bilGo" style="margin-top:12px" onclick="openSheet(\'bil\')">💌 Esconder um bilhetinho na horta</button>');
    if (sheetK === 'cook') paint(); };
  setInterval(() => { if (sheetK === 'cook') paint(); }, 600);
  const oClose = window.closeSheet; window.closeSheet = () => { if (sheetK === 'bilhete') found = null; oClose(); };

  window.FZT = { duoCard, chip: () => { const f = FE && FEST[FE], e = EST[SEASON()]; return f ? `${f.e} <small>${f.n}</small>` : `${e[0]} <small>${e[1]}</small>`; } };
  const css = document.createElement('style'); css.textContent = `.card.cduo{background:linear-gradient(135deg,#FFF0F5,#FFFDF6)}.duoh{display:flex;gap:10px;overflow-x:auto;margin:4px 0 8px;scrollbar-width:none}.duoh>div{flex:none;width:112px;text-align:center}.duoh canvas{width:112px;border-radius:14px;border:2.5px solid #F1E2C6;display:block;image-rendering:pixelated}.duoh small{font-size:11px;font-weight:700;color:#7A4A2A;line-height:1.25;display:block;margin-top:4px}
  .bilt{width:100%;box-sizing:border-box;border:2.5px solid #F1E2C6;border-radius:14px;background:#fff;padding:10px 12px;font:inherit;font-size:16px;color:#5A3A20;resize:none}.bilc b{display:block;font-weight:700;line-height:1.35}.bilc small{font-size:12px}.bilp{background:#FFFBEA;border:2px dashed #F2B8CB;border-radius:18px;padding:22px 18px;margin:4px 0 14px;text-align:center}.bilp p{margin:0 0 10px;font-size:19px;line-height:1.45;font-weight:700;color:#5A3A20;word-break:break-word}.bilp small{color:#C2185B;font-weight:800}`; document.head.appendChild(css);
})();
