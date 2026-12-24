/* ===== Deep Talk: 2 papos por dia, de 3 a 6 perguntas cada, com % de match ===== */
(function () {
  const P = (n, a) => window.SFX && SFX.play(n, a);
  const G = window.DT2GEN, ALL = G.ALL;
  const dKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  /* o "dia" do Deep Talk vira às 20h: das 20h em diante já valem as perguntas do dia seguinte */
  const dtNow = () => { const d = new Date(); if (d.getHours() >= 20) d.setDate(d.getDate() + 1); return d; };
  const seed = () => String(S.cid || S.start || 'meutchan');
  const dayTalks = date => G.talks(date, seed());
  const LBL = { ve: 'Você ou eu?', sn: 'Sim ou não', opc: 'Pergunta', quem: 'Quem de nós?', ou: 'Isto ou aquilo', esc: 'Pra escrever', des: 'Hora de desenhar', dup: 'Desenho em dupla' };
  const isDraw = q => q && (q.k === 'des' || q.k === 'dup');
  window.DEEP = { dayTalks, ALL, now: dtNow };

  /* ---------- respostas: {o: índice} | {t: texto} | {skip: 1} ---------- */
  let curK = null;
  const mine = k => { S.dtMine = S.dtMine || {}; return S.dtMine[k] = S.dtMine[k] || {}; };
  const theirs = k => (S.themDt || {})[k] || {};
  const norm = (q, v) => { if (v == null) return null; if (typeof v === 'object') return v; if (q && q.k === 'quem' && typeof v === 'string') return { o: ['me', 'them', 'both', 'none'].indexOf(v) }; if (typeof v === 'number') return { o: v }; return { t: String(v) }; };
  const optsOf = (q, who) => q.k === 've' ? (who === 'me' ? ['Eu', S.them || 'Você'] : [S.them || 'Ele(a)', 'Você']) : q.k === 'quem' ? (who === 'me' ? ['Eu', S.them || 'Você', 'Nós dois', 'Nenhum'] : [S.them || 'Ele(a)', 'Você', 'Nós dois', 'Nenhum']) : q.o;
  const lab = (q, v, who) => { v = norm(q, v); if (!v) return ''; if (q.k === 've' && v.o != null) return 'votou em ' + ((v.o === 0) === (who === 'me') ? S.me || 'você' : S.them || 'teu amor'); if (v.skip) return 'Pulou essa'; if (v.d) return 'Fez o desenho 🎨'; if (v.t != null) return '“' + v.t + '”'; const o = optsOf(q, who); return o[v.o] != null ? o[v.o] : ''; };
  /* % de match de uma pergunta (null = não dá pra comparar). Escala conta a distância; escrita compara palavras-chave */
  const SC = ['Nada a ver comigo', 'Concordo total'], NEAR = { 'De boa, tranquilo(a)|Feliz': 70, 'Inseguro(a)|Chateado(a), mas fico quieto(a)': 50, 'Chateado(a), mas fico quieto(a)|Chateado(a), e falo na hora': 70 };
  /* votos sobre o resultado, guardados junto das minhas respostas (vão pro outro celular com elas). skip: 1 pra não contar como resposta.
     'n:<id>' = o outro adivinhou certo sobre mim? (2 acertou, 1 quase, 0 errou) · 'c:<id>' = resposta escrita que a gente acha que combinou */
  const voto = (o, t, id) => { const v = (o || {})[t + ':' + id]; return v && v.v != null ? v.v : null; };
  const votos = (q, k) => { const m = (S.dtMine || {})[k], h = theirs(k); return { n: [voto(m, 'n', q.id), voto(h, 'n', q.id)], c: [voto(m, 'c', q.id), voto(h, 'c', q.id)] }; };
  const escrita = (q, a, b) => { a = norm(q, a); b = norm(q, b); return !!(q && a && b && !q.g && !isDraw(q) && !a.skip && !b.skip && (a.t != null || b.t != null)); };
  const pct = (q, a, b, k) => { a = norm(q, a); b = norm(q, b); if (!q || !a || !b || a.skip || b.skip || a.d || b.d || isDraw(q)) return null;
    if (q.g) { const V = k ? votos(q, k).n.filter(x => x != null) : []; return V.length ? { p: Math.round(V.reduce((x, y) => x + y, 0) / V.length * 50), c: [] } : null; }
    if (k && escrita(q, a, b) && votos(q, k).c.some(x => x)) return { p: 100, c: [] };
    if (a.t != null || b.t != null) { const o = optsOf(q, 'me') || [], x = a.t != null ? a.t : o[a.o], y = b.t != null ? b.t : (optsOf(q, 'them') || [])[b.o]; return mtMatchTxt(x, y); }
    let p; if (q.k === 've') p = a.o !== b.o ? 100 : 0; else if (q.k === 'quem') p = a.o === [1, 0, 2, 3][b.o] ? 100 : (a.o === 2 || b.o === 2) && a.o !== 3 && b.o !== 3 ? 50 : 0;
    else if (a.o === b.o) p = 100; else if (q.par) p = a.o >> 1 === b.o >> 1 ? 50 : 0; else if (q.sc || (SC.includes(q.o[0]) && q.o.length === 5)) p = 100 - 25 * Math.abs(a.o - b.o); else p = NEAR[q.o[a.o] + '|' + q.o[b.o]] || NEAR[q.o[b.o] + '|' + q.o[a.o]] || 0;
    return { p, c: [] }; };
  const pctTalk = (qs, k) => { const m = mine(k), h = theirs(k), L = qs.map(q => pct(q, m[q.id], h[q.id], k)).filter(Boolean); return L.length ? { p: Math.round(L.reduce((s, x) => s + x.p, 0) / L.length), n: L.length } : null; };
  DEEP.pct = pct; DEEP.pctTalk = pctTalk;
  /* horário do voto mais novo do dia (o match geral recalcula quando muda) */
  DEEP.votoEm = k => [(S.dtMine || {})[k], theirs(k)].reduce((u, o) => Object.entries(o || {}).reduce((x, [i, v]) => /^[nc]:/.test(i) && v && v.at > x ? v.at : x, u), 0);
  const faltaVoto = (qs, k) => { const m = mine(k), h = theirs(k), ok = v => v != null && !v.skip; return qs.filter(q => q.g && ok(m[q.id]) && ok(h[q.id]) && voto(m, 'n', q.id) == null).length; };
  window.dtVoto = (t, id, v, k) => { mine(k)[t + ':' + id] = { skip: 1, v, at: Date.now() }; save(); P(v ? 'pop' : 'tap'); drawFlow(); };
  window.dtAns = (id, v) => { const k = curK || dKey(dtNow()), m = mine(k), q = ALL[id]; if (!q || m[id] != null) return; if (v == null) return;
    m[id] = v; if (!v.skip) { S.pts = S.pts || { me: 0, them: 0 }; S.pts.me += 10; if (window.earn) earn('pergunta', true); }
    save(); P(v.skip ? 'tap' : 'pop');
    if (!window.CLOUD && !v.skip) setTimeout(() => { S.themDt = S.themDt || {}; S.themDt[k] = S.themDt[k] || {}; if (S.themDt[k][id] != null) return; let r; if (q.k === 'esc') r = { t: 'Resposta de teste do outro lado 💬' }; else if (isDraw(q)) r = { d: fakeDraw(q) }; else { const n = optsOf(q, 'them').length; r = { o: Math.floor(Math.random() * n) }; } S.themDt[k][id] = r; save(); render(); }, 3000); };
  /* só no teste sem nuvem: um rabisco pra simular o desenho do outro */
  function fakeDraw(q) { const c = document.createElement('canvas'); c.width = 600; c.height = q.k === 'dup' ? 450 : 600; const x = c.getContext('2d'); x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = '#7B4FE0'; const H = c.height, top = q.k === 'dup' && !myTop(q);
    x.beginPath(); if (q.k === 'dup') { if (top) { x.arc(300, 210, 150, 0, Math.PI * 2); x.moveTo(250, 190); x.arc(240, 190, 10, 0, 7); x.moveTo(370, 190); x.arc(360, 190, 10, 0, 7); x.moveTo(240, 260); x.quadraticCurveTo(300, 310, 360, 260); x.moveTo(200, 340); x.lineTo(200, H * .88); x.moveTo(400, 340); x.lineTo(400, H * .88); } else { x.moveTo(200, H * .12); x.lineTo(170, 330); x.lineTo(430, 330); x.lineTo(400, H * .12); x.moveTo(230, 330); x.lineTo(220, 420); x.moveTo(370, 330); x.lineTo(380, 420); } } else { x.moveTo(300, 470); x.bezierCurveTo(60, 300, 170, 90, 300, 210); x.bezierCurveTo(430, 90, 540, 300, 300, 470); } x.stroke(); return c.toDataURL('image/png'); }

  /* ---------- tela do Deep Talk ---------- */
  const BB = (document.querySelector('#desenho .top') || {}).firstElementChild ? document.querySelector('#desenho .top').firstElementChild.outerHTML : '';
  document.querySelector('#jogos').insertAdjacentHTML('afterend', `<section class="screen" id="deep" style="gap:14px"><div class="top" style="margin:0">${BB}<h1>Deep Talk</h1></div>
    <div class="mut" style="font-size:14px;margin-top:-6px">Dois papos por dia, de 3 a 6 perguntas cada (renovam às 20h). Depois que os dois respondem, aparece o match de vocês. Nas escritas, ele é uma estimativa pelas palavras-chave, e vocês podem corrigir. Nas de adivinhar, cada um diz se o outro acertou.</div>
    <div class="col" id="dtToday" style="gap:12px"></div><h2 style="margin-top:6px">Dias anteriores</h2><div class="col" id="dtHist" style="gap:10px"></div></section>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="dtFlow" role="dialog" aria-modal="true" aria-label="Deep Talk"><div class="dtf-top"><button class="dtf-x" onclick="dtClose()" aria-label="Fechar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="dtf-bars" id="dtfBars"></div><span class="dtf-n" id="dtfN"></span></div><div class="dtf-body" id="dtfBody"></div><div class="dtf-foot" id="dtfFoot"></div></div>`);
  const css = document.createElement('style');
  css.textContent = `#dtFlow{position:fixed;inset:0;z-index:8500;background:var(--card);color:var(--fg);display:none;flex-direction:column}#dtFlow.on{display:flex}
  .dtf-top{display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top) + 14px) 18px 6px}.dtf-x{width:44px;height:44px;border-radius:50%;border:0;background:var(--field);color:var(--fg);display:flex;align-items:center;justify-content:center;flex-shrink:0}
  .dtf-bars{flex:1;display:flex;gap:6px}.dtf-bars i{flex:1;height:7px;border-radius:4px;background:var(--line)}.dtf-bars i.on{background:var(--pri)}.dtf-n{font-weight:900;font-size:15px;color:var(--mut)}
  .dtf-body{flex:1;overflow-y:auto;padding:18px 20px 20px}.dtf-theme{font-weight:900;font-size:14px;color:var(--mut);margin-bottom:8px}.dtf-chip{display:inline-block;background:var(--field);color:var(--mut);font-weight:900;font-size:12px;letter-spacing:1.6px;text-transform:uppercase;padding:7px 12px;border-radius:10px}
  .dtf-q{font-size:24px;line-height:1.32;font-weight:800;margin:14px 0 20px}
  .dtf-op{width:100%;display:flex;align-items:center;gap:14px;text-align:left;background:var(--card);color:var(--fg);border:2px solid var(--line);border-radius:20px;padding:15px 16px;margin-bottom:11px;font:inherit;font-size:16px;font-weight:700;box-shadow:0 4px 0 var(--line);transition:transform .08s}
  .dtf-op:active{transform:translateY(2px);box-shadow:0 2px 0 var(--line)}.dtf-op .rd{width:26px;height:26px;border-radius:50%;border:2px solid var(--line);flex-shrink:0;display:flex;align-items:center;justify-content:center}
  .dtf-op.on{border-color:var(--pri);background:color-mix(in srgb,var(--pri) 16%,var(--card));color:var(--fg);box-shadow:0 4px 0 var(--pri)}.dtf-op.on .rd{background:var(--pri);border-color:var(--pri)}
  .dtf-ou{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}.dtf-ou .dtf-op{justify-content:center;text-align:center;min-height:76px;margin:0;font-weight:900}
  .dtf-other{width:100%;display:flex;align-items:center;gap:12px;background:transparent;color:var(--mut);border:2px dashed var(--line);border-radius:20px;padding:15px 18px;font:inherit;font-size:16px;font-weight:700;text-align:left}
  .dtf-other.on{border-color:var(--pri);color:var(--fg);background:color-mix(in srgb,var(--pri) 16%,var(--card))}.dtf-txt{width:100%;margin-top:10px;min-height:90px;border-radius:16px;border:2px solid var(--pri);background:var(--field);color:var(--fg);padding:12px 14px;font:inherit;font-size:16px;resize:none}
  .dtf-foot{padding:12px 20px calc(env(safe-area-inset-bottom) + 14px);border-top:1px solid var(--line);display:flex;flex-direction:column;align-items:center;gap:6px}
  .dtf-go{width:100%;height:56px;border-radius:28px;border:0;background:var(--pri);color:#fff;font:inherit;font-size:18px;font-weight:900;box-shadow:0 5px 0 var(--pri2)}.dtf-go:disabled{background:var(--field);color:var(--mut2);box-shadow:none}
  .dtf-skip{border:0;background:none;color:var(--mut);font:inherit;font-weight:800;font-size:16px;padding:10px}
  .dtr{display:flex;gap:8px;align-items:flex-start;background:var(--field);border-radius:14px;padding:10px 12px;font-size:14px;color:var(--fg)}.dtr b{white-space:nowrap}
  .dtt{display:flex;align-items:center;gap:12px;background:var(--card);border-radius:20px;padding:14px;box-shadow:var(--shadow);border:0;width:100%;text-align:left;font:inherit;color:var(--fg)}
  .dtt .em{width:48px;height:48px;border-radius:14px;background:var(--field);display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0}.dtt .tx{flex:1;min-width:0}.dtt b{display:block;font-size:16px;font-weight:900}.dtt small{color:var(--mut);font-weight:700;font-size:13px}
  .dtt .go{font-weight:900;font-size:13px;padding:8px 12px;border-radius:12px;background:var(--pri);color:#fff;white-space:nowrap}.dtt .go.ok{background:#25A35A}.dtt .go.see{background:var(--soft);color:var(--pri2)}
  #dtBig{grid-column:1/-1;background:linear-gradient(135deg,#3A1F5C,#7A2A6E 55%,#E6336E);color:#fff;border-radius:24px;padding:16px;display:flex;flex-direction:column;gap:10px;box-shadow:var(--shadow);border:0;text-align:left;font:inherit}
  #dtBig .h{display:flex;align-items:center;gap:10px}#dtBig .h b{font-size:20px;font-weight:900;flex:1}#dtBig .h span{font-size:12px;font-weight:900;background:#ffffff26;border-radius:10px;padding:5px 9px}
  #dtBig .r{display:flex;align-items:center;gap:10px;background:#ffffff1f;border-radius:16px;padding:10px 12px}#dtBig .r .e{font-size:22px}#dtBig .r .t{flex:1;font-weight:800;font-size:15px;line-height:1.2}#dtBig .r .t small{display:block;font-weight:700;font-size:12px;opacity:.85}#dtBig .r .s{font-size:12px;font-weight:900;border-radius:10px;padding:5px 9px;background:#fff;color:#7A2A6E;white-space:nowrap}#dtBig .r .s.ok{background:#25A35A;color:#fff}
  .dtd-wrap{position:relative;background:#fff;border-radius:20px;border:2px solid var(--line);overflow:hidden;touch-action:none}.dtd-wrap canvas{display:block;width:100%;height:100%;touch-action:none;position:relative;z-index:1}
  .dtd-line{position:absolute;left:0;right:0;border-top:3px dashed #E6336E88;z-index:0}.dtd-line span{position:absolute;right:8px;font-size:11px;font-weight:900;color:#E6336E;background:#fff;padding:0 6px;border-radius:6px}
  .dtd-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 4px}.dtd-c{width:32px;height:32px;border-radius:50%;border:3px solid var(--card);box-shadow:0 0 0 2px var(--line)}.dtd-c.on{box-shadow:0 0 0 3px var(--pri);transform:scale(1.08)}
  .dtd-sep{width:1px;height:26px;background:var(--line);margin:0 2px}.dtd-s{width:38px;height:38px;border-radius:12px;border:2px solid var(--line);background:var(--card);display:flex;align-items:center;justify-content:center;font-size:18px}.dtd-s i{display:block;border-radius:50%;background:var(--fg)}.dtd-s.on{border-color:var(--pri);background:color-mix(in srgb,var(--pri) 16%,var(--card))}
  .dtd-act{display:flex;gap:10px;margin-top:6px}.dtd-act button{flex:1;height:42px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--fg);font:inherit;font-weight:800;font-size:14px}.dtd-act button:disabled{opacity:.45}
  .dtd-part{background:var(--field);border-radius:16px;padding:12px 14px;font-size:15px;font-weight:700;line-height:1.35;margin:-6px 0 14px}.dtd-part b{color:var(--pri2)}
  .dtd-img{display:block;width:100%;background:#fff;border-radius:16px;border:2px solid var(--line)}.dtd-duo{background:#fff;border-radius:16px;border:2px solid var(--line);overflow:hidden;padding:4px 0}.dtd-duo img{display:block;width:100%;position:relative;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;margin:0;padding:0}.dtd-duo img+img{margin-top:-18%}.dtd-duo .ph{aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;color:#999;font-weight:800;font-size:14px;text-align:center;padding:10px}
  .dtd-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.dtd-two div{font-size:12px;font-weight:900;color:var(--mut);margin-bottom:4px}
  body.dark[class*="t-"]{--soft:color-mix(in srgb,var(--pri) 28%,#2E2550)}`;
  document.head.appendChild(css);

  /* ---------- desenho: quem faz qual parte no desenho em dupla (igual nos dois celulares) ---------- */
  function myTop(q) { const ns = [S.me || '', S.them || ''].slice().sort(), first = ns[0] === (S.me || ''), flip = (q.id.charCodeAt(q.id.length - 1) % 2) === 1; return first !== flip; }
  const COLS = ['#2B2B2B', '#E6336E', '#F28C28', '#F5C518', '#25A35A', '#2F80D8', '#7B4FE0', '#8B5A2B'];
  let dw = null; /* {strokes:[{c,w,p:[[x,y]...]}], col, size, er} */
  function dwNew() { dw = { strokes: [], col: COLS[1], size: 8, er: false }; }
  function dwPaint() { const c = $('dtfCv'); if (!c || !dw) return; const x = c.getContext('2d'), W = c.width, H = c.height; x.clearRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round';
    dw.strokes.forEach(st => { x.globalCompositeOperation = st.er ? 'destination-out' : 'source-over'; x.strokeStyle = st.c; x.fillStyle = st.c; x.lineWidth = st.w * W / 600; const p = st.p;
      if (p.length === 1) { x.beginPath(); x.arc(p[0][0] * W, p[0][1] * H, x.lineWidth / 2, 0, 7); x.fill(); return; }
      x.beginPath(); x.moveTo(p[0][0] * W, p[0][1] * H); for (let i = 1; i < p.length - 1; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; x.quadraticCurveTo(p[i][0] * W, p[i][1] * H, mx * W, my * H); } const l = p[p.length - 1]; x.lineTo(l[0] * W, l[1] * H); x.stroke(); });
    x.globalCompositeOperation = 'source-over'; const g = $('dtfGo'); if (g) g.disabled = !dw.strokes.length; const u = $('dtfUndo'); if (u) u.disabled = !dw.strokes.length; }
  function dwBind() { const c = $('dtfCv'); if (!c) return; const r0 = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(r0.width * dpr); c.height = Math.round(r0.height * dpr);
    let st = null; const pt = e => { const r = c.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; };
    c.onpointerdown = e => { e.preventDefault(); c.setPointerCapture(e.pointerId); st = { c: dw.col, w: dw.er ? dw.size * 2.5 : dw.size, er: dw.er, p: [pt(e)] }; dw.strokes.push(st); dwPaint(); };
    c.onpointermove = e => { if (!st) return; e.preventDefault(); const p = pt(e), l = st.p[st.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > .003) { st.p.push(p); dwPaint(); } };
    c.onpointerup = c.onpointercancel = () => { st = null; };
    dwPaint(); }
  window.dtCol = i => { dw.col = COLS[i]; dw.er = false; dwTools(); P('tap'); };
  window.dtSize = v => { dw.size = v; dwTools(); P('tap'); };
  window.dtEr = () => { dw.er = !dw.er; dwTools(); P('tap'); };
  window.dtUndo = () => { dw.strokes.pop(); dwPaint(); P('tap'); };
  window.dtClear = () => { if (!dw.strokes.length) return; dw.strokes = []; dwPaint(); P('tap'); };
  function dwTools() { const t = $('dtfTools'); if (!t) return; t.innerHTML = COLS.map((c, i) => `<button class="dtd-c${!dw.er && dw.col === c ? ' on' : ''}" style="background:${c}" onclick="dtCol(${i})" aria-label="Cor ${i + 1}"></button>`).join('') +
    `<span class="dtd-sep"></span>${[4, 8, 16].map(v => `<button class="dtd-s${dw.size === v ? ' on' : ''}" onclick="dtSize(${v})" aria-label="Pincel ${v}"><i style="width:${v + 2}px;height:${v + 2}px"></i></button>`).join('')}<button class="dtd-s${dw.er ? ' on' : ''}" onclick="dtEr()" aria-label="Borracha">🧽</button>`; }
  function dwExport() { const c = $('dtfCv'), o = document.createElement('canvas'); o.width = 600; o.height = Math.round(600 * c.height / c.width); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/png'); }
  let dwBusy = false; window.dtDrawSkip = () => { dw = null; dtSave(1); };
  window.dtDrawSave = async () => { const q = fq[fi]; if (!q || !dw || !dw.strokes.length || dwBusy) return; dwBusy = true; const g = $('dtfGo'); if (g) { g.disabled = true; g.textContent = 'Guardando...'; }
    let ref; try { const d = dwExport(); ref = window.mtStore ? await mtStore(d) : d; } catch (e) { dwBusy = false; if (g) { g.disabled = false; g.textContent = 'Guardar desenho'; } toast('Não deu pra guardar o desenho, tenta de novo'); return; }
    dwBusy = false; dw = null; dtAns(q.id, { d: ref }); const m = mine(curK || dKey(dtNow())); fi = fq.findIndex(x => m[x.id] == null); if (fi < 0) { fi = fq.length; showRes = true; } sel = null; txt = ''; otherOpen = false; drawFlow(); };
  const dImg = (v, cls) => { v = v && typeof v === 'object' ? v : null; return v && v.d ? `<img class="${cls || 'dtd-img'}" src="${esc(v.d)}" alt="Desenho" onclick="window.mtZoom&&mtZoom(this.src,'Desenho')">` : ''; };

  /* ---------- fluxo passo a passo ---------- */
  let talk = null, fq = [], fi = 0, sel = null, txt = '', otherOpen = false, showRes = false;
  window.dtLeftN = () => { const d = dtNow(), k = dKey(d); return dayTalks(d).reduce((a, t) => a + statusOf(t, k).left, 0); };
  const statusOf = (t, k) => { const m = mine(k), done = t.qs.filter(q => m[q.id] != null).length; return { done, left: t.qs.length - done }; };
  window.dtOpen = (i, off) => { dw = null; const dd = dtNow(); dd.setDate(dd.getDate() - (off || 0)); const k = curK = dKey(dd), m = mine(k); talk = dayTalks(dd)[i || 0]; fq = talk.qs; fi = fq.findIndex(q => m[q.id] == null); showRes = fi < 0; if (fi < 0) fi = fq.length; sel = null; txt = ''; otherOpen = false; $('dtFlow').classList.add('on'); drawFlow(); };
  window.dtClose = () => { dw = null; curK = null; $('dtFlow').classList.remove('on'); render(); try { render2(); } catch (e) {} };
  window.dtSel = i => { sel = i; otherOpen = false; drawFlow(); P('tap'); };
  window.dtOther = () => { otherOpen = true; sel = 'txt'; drawFlow(); setTimeout(() => { const t = $('dtfTxt'); if (t) { t.focus(); t.value = txt; } }, 30); };
  window.dtTxt = v => { txt = v; const g = $('dtfGo'); if (g) g.disabled = !txt.trim(); };
  window.dtSave = skip => { const q = fq[fi]; if (!q) return; let v = null; if (skip) v = { skip: 1 }; else if (sel === 'txt') { if (!txt.trim()) return; v = { t: txt.trim().slice(0, 240) }; } else if (sel != null) v = { o: sel }; if (!v) return;
    dtAns(q.id, v); const m = mine(curK || dKey(dtNow())); fi = fq.findIndex(x => m[x.id] == null); if (fi < 0) { fi = fq.length; showRes = true; } sel = null; txt = ''; otherOpen = false; drawFlow(); };
  function drawFlow() { const n = fq.length, k = curK || dKey(dtNow()); $('dtfBars').innerHTML = fq.map((q, i) => `<i class="${i <= Math.min(fi, n - 1) ? 'on' : ''}"></i>`).join(''); $('dtfN').textContent = Math.min(fi + 1, n) + '/' + n;
    if (showRes || fi >= n) { $('dtfBody').innerHTML = `<div class="dtf-theme">${talk.e} ${esc(talk.n)}</div><div class="dtf-chip" style="margin-bottom:12px">Resultado</div>${talkHtml(fq, k)}${fq.map(q => `<div class="card col" style="gap:8px;margin-bottom:10px;box-shadow:none;border:2px solid var(--line)"><div style="font-weight:900;font-size:16px">${esc(q.t)}</div>${resHtml(q, k)}</div>`).join('')}`;
      $('dtfFoot').innerHTML = '<button class="dtf-go" onclick="dtClose()">Fechar</button>'; return; }
    const q = fq[fi], o = optsOf(q, 'me');
    let body = `<div class="dtf-theme">${talk.e} ${esc(talk.n)}</div><div class="dtf-chip">${q.g ? 'Adivinha' : LBL[q.k]}</div><div class="dtf-q">${esc(q.t)}</div>`;
    if (q.k === 'esc') { sel = 'txt'; body += `<textarea class="dtf-txt" id="dtfTxt" maxlength="400" placeholder="Escreve do teu jeito..." oninput="dtTxt(this.value)" style="min-height:150px">${esc(txt)}</textarea><div class="mut" style="font-size:13px;margin-top:6px">${esc(S.them || 'Teu amor')} só vê depois de responder também.</div>`;
      $('dtfBody').innerHTML = body; $('dtfFoot').innerHTML = `<button class="dtf-go" id="dtfGo" onclick="dtSave()" ${txt.trim() ? '' : 'disabled'}>Guardar</button><button class="dtf-skip" onclick="dtSave(1)">Hoje não</button>`; return; }
    if (isDraw(q)) { if (!dw) dwNew(); const duo = q.k === 'dup', top = duo && myTop(q), them = esc(S.them || 'Teu amor');
      if (duo) body += `<div class="dtd-part">Vocês vão desenhar <b>${esc(q.w)}</b> juntos, sem ver o do outro.<br>Você faz <b>${esc(top ? q.a : q.b)}</b>, ${them} faz ${esc(top ? q.b : q.a)}. Liga teu desenho na linha tracejada!</div>`;
      else body += `<div class="dtd-part" style="font-weight:700">Pode ser simples, vale bonequinho de palito 😄</div>`;
      body += `<div class="dtd-wrap" style="aspect-ratio:${duo ? '4/3' : '1/1'}">${duo ? `<div class="dtd-line" style="top:${top ? 88 : 12}%"><span>${top ? 'liga aqui embaixo' : 'liga aqui em cima'}</span></div>` : ''}<canvas id="dtfCv" aria-label="Área de desenho"></canvas></div>
        <div class="dtd-tools" id="dtfTools"></div><div class="dtd-act"><button id="dtfUndo" onclick="dtUndo()">↩️ Desfazer</button><button onclick="dtClear()">🗑️ Limpar</button></div>`;
      $('dtfBody').innerHTML = body; $('dtfFoot').innerHTML = `<button class="dtf-go" id="dtfGo" onclick="dtDrawSave()" disabled>Guardar desenho</button><button class="dtf-skip" onclick="dtDrawSkip()">Hoje não</button>`;
      dwTools(); requestAnimationFrame(dwBind); return; }
    if (q.k === 've' || q.k === 'sn') { const pic = (src, nm, bg) => { const u = src && window.mtSrc ? mtSrc(src) : src; return `<span class="ph" style="background-color:${bg}${u ? `;background-image:url('${u}')` : ''}">${u ? '' : esc((nm || '?').trim()[0].toUpperCase())}</span>`; };
      body += `<div class="dtf-ve">${o.map((x, i) => `<button class="dtf-op${sel === i ? ' on' : ''}${q.k === 'sn' ? ' sn' : ''}" aria-pressed="${sel === i}" onclick="dtSel(${i})">${q.k === 've' ? (i ? pic(S.photoThem, S.them, '#F28AAE') : pic(S.photoMe, S.me, '#B98AE0')) : (i ? '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".18"/><path d="M8.7 8.7l6.6 6.600M15.3 8.7l-6.6 6.600"/></svg>' : mtIco('heart2', 34))}<span>${esc(x)}</span></button>`).join('')}</div><div class="mut" style="font-size:14px;text-align:center">${q.k === 've' ? 'Os dois votam. Bateu o voto, 100% de match!' : 'Responde rapidinho, sem pensar muito.'}</div>`;
      $('dtfBody').innerHTML = body; $('dtfFoot').innerHTML = `<button class="dtf-go" id="dtfGo" onclick="dtSave()" ${sel == null ? 'disabled' : ''}>Guardar</button><button class="dtf-skip" onclick="dtSave(1)">Hoje não</button>`; return; }
    if (q.k === 'ou') body += `<div class="dtf-ou">${o.map((x, i) => `<button class="dtf-op${sel === i ? ' on' : ''}" onclick="dtSel(${i})">${esc(x)}</button>`).join('')}</div>`;
    else body += o.map((x, i) => `<button class="dtf-op${sel === i ? ' on' : ''}" onclick="dtSel(${i})"><span class="rd">${sel === i ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>' : ''}</span><span>${esc(x)}</span></button>`).join('');
    body += `<button class="dtf-other${otherOpen ? ' on' : ''}" onclick="dtOther()"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${q.k === 'ou' ? '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13 7l4 4"/>' : '<path d="M12 5v14M5 12h14"/>'}</svg><span>${q.k === 'ou' ? 'Nenhuma das duas, deixa eu dizer do meu jeito' : 'Outra coisa, nas minhas palavras'}</span></button>${otherOpen ? `<textarea class="dtf-txt" id="dtfTxt" maxlength="240" placeholder="Escreve aqui..." oninput="dtTxt(this.value)"></textarea>` : ''}`;
    $('dtfBody').innerHTML = body;
    $('dtfFoot').innerHTML = `<button class="dtf-go" id="dtfGo" onclick="dtSave()" ${sel == null || (sel === 'txt' && !txt.trim()) ? 'disabled' : ''}>Guardar</button><button class="dtf-skip" onclick="dtSave(1)">Hoje não</button>`; }

  /* anel com o match do papo inteiro */
  const ring = p => `<svg aria-hidden="true" width="76" height="76" viewBox="0 0 76 76"><circle cx="38" cy="38" r="31" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="8"/><circle cx="38" cy="38" r="31" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(p * 1.948).toFixed(1)} 194.8" transform="rotate(-90 38 38)"/><text x="38" y="44" text-anchor="middle" font-size="18" font-weight="900" fill="#fff" font-family="inherit">${p}%</text></svg>`;
  function talkHtml(qs, k) { const t = pctTalk(qs, k), th = theirs(k), them = esc(S.them || 'teu amor'), falta = qs.filter(q => th[q.id] == null).length, fv = faltaVoto(qs, k), fvT = `Diz ali embaixo se ${them} acertou sobre você${fv > 1 ? ' (' + fv + ' perguntas)' : ''}.`;
    if (!t) return falta ? `<div class="mpt w"><div><b>Match do papo</b><small>Aparece quando ${them} responder também.</small></div></div>` : fv ? `<div class="mpt w"><div><b>Match do papo</b><small>${fvT}</small></div></div>` : '<div class="dtf-q">Veja o que cada um respondeu</div>';
    return `<div class="mpt">${ring(t.p)}<div><b>${mtMatchWord(t.p)}</b><small>${falta ? `Parcial: ${falta === 1 ? 'falta 1 resposta' : 'faltam ' + falta + ' respostas'} de ${them}` : `Match de vocês em ${t.n} ${t.n === 1 ? 'pergunta' : 'perguntas'}`}${fv ? '<br>' + fvT : ''}</small></div></div>`; }
  function resHtml(q, k) { const a = mine(k)[q.id], b = theirs(k)[q.id], mt = pct(q, a, b, k), them = esc(S.them || 'Teu amor'), nota = t => `<div class="dtv-n">${t}</div>`, both = a != null && b != null;
    if (isDraw(q) && ((a && a.d) || (b && b.d))) { const wait = b == null ? `<div class="mut" style="font-size:13px">Esperando ${them} desenhar.</div>` : '';
      if (q.k === 'dup') { const top = myTop(q), ia = a && a.d ? a : null, ib = b && b.d ? b : null, up = top ? ia : ib, dn = top ? ib : ia, ph = t => `<div class="ph">${t}</div>`;
        return (ia && ib ? '<div style="font-weight:900;font-size:14px;color:var(--pri2)">Olha o que vocês criaram juntos! 🎨</div>' : '') + `<div class="dtd-duo">${up ? dImg(up, '') : ph((top ? 'Sua parte' : them) + ' ainda vai aparecer aqui')}${dn ? dImg(dn, '') : ph((top ? them : 'Sua parte') + ' ainda vai aparecer aqui')}</div>` + (b && b.skip ? `<div class="mut" style="font-size:13px">${them} pulou essa.</div>` : wait) + nota('Desenho não entra no match, é só pra curtir.'); }
      return `<div class="dtd-two"><span><div>Você</div>${a && a.d ? dImg(a) : '<div class="dtr">' + esc(lab(q, a, 'me')) + '</div>'}</span><span><div>${them}</div>${b && b.d ? dImg(b) : b ? '<div class="dtr">' + esc(lab(q, b, 'them')) + '</div>' : '<div class="dtr">Ainda não desenhou</div>'}</span></div>` + nota('Desenho não entra no match, é só pra curtir.'); }
    const pulou = both && ((a && a.skip) || (b && b.skip));
    if (q.g && both && !pulou) { const V = votos(q, k).n, bt = (v, n) => `<button class="${V[0] === v ? 'on v' + v : ''}" aria-pressed="${V[0] === v}" onclick="dtVoto('n','${q.id}',${v},'${k}')">${n}</button>`, W = ['errou', 'quase acertou', 'acertou'];
      return `<div class="dtr"><b style="color:var(--pri2)">Teu palpite sobre ${them}:</b><span>${esc(lab(q, a, 'me'))}</span></div><div class="dtr"><b style="color:var(--lil2,#6A3FD0)">Palpite de ${them} sobre você:</b><span>${esc(lab(q, b, 'them'))}</span></div>
        <div class="dtv"><b>${them} acertou sobre você?</b><div>${bt(2, 'Acertou')}${bt(1, 'Quase')}${bt(0, 'Errou')}</div></div>` +
        (mt ? mtMatchPill(mt.p, [V[1] != null ? 'você ' + W[V[1]] : '', V[0] != null ? them + ' ' + W[V[0]] : ''].filter(Boolean).join(' · ')) : '') + (V[1] == null ? nota(`Esperando ${them} dizer se você acertou.`) : ''); }
    const C = votos(q, k).c, comb = both && escrita(q, a, b) ? (C[0] ? `<div class="dtv-c">Você marcou que combinaram <button onclick="dtVoto('c','${q.id}',0,'${k}')">Desfazer</button></div>` : C[1] ? nota(`${them} marcou que vocês combinaram 💜`) : mt && mt.p < 70 ? `<button class="dtv-b" onclick="dtVoto('c','${q.id}',1,'${k}')">Combinamos sim! O app não entendeu</button>` : '') : '';
    return `<div class="dtr"><b style="color:var(--pri2)">Você:</b><span>${esc(lab(q, a, 'me'))}</span></div>` +
      (b == null ? `<div class="mut" style="font-size:13px">Esperando ${them} responder.</div>` : `<div class="dtr"><b style="color:var(--lil2,#6A3FD0)">${them}:</b><span>${esc(lab(q, b, 'them'))}</span></div>`) +
      (mt ? mtMatchPill(mt.p, mt.c.length ? 'em comum: ' + esc(mt.c.join(', ')) : '') : pulou ? nota('Pergunta pulada não entra no match.') : '') + comb; }
  const stTxt = st => st.left === 0 ? 'Feito' : st.done ? 'Continuar' : 'Começar';
  function render2() { if (!$('dtToday')) return; const now = dtNow(), k = dKey(now), ts = dayTalks(now);
    $('dtToday').innerHTML = ts.map((t, i) => { const st = statusOf(t, k); return `<button class="dtt" onclick="dtOpen(${i})"><span class="em">${t.e}</span><span class="tx"><b>${esc(t.n)}</b><small>${t.qs.length} perguntas${st.done ? ' · ' + st.done + ' respondida' + (st.done > 1 ? 's' : '') : ''}</small></span><span class="go${st.left ? '' : ' ok'}">${stTxt(st)}</span></button>`; }).join('');
    const pend = []; for (let i = 1; i <= 2; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i), kk = dKey(d), th = theirs(kk); dayTalks(d).forEach((t, j) => { const st = statusOf(t, kk); if (st.left && t.qs.some(q => th[q.id] != null)) pend.push([d, i, j, t, st]); }); }
    let pb = $('dtPend'); if (!pb) { $('dtToday').insertAdjacentHTML('afterend', '<div id="dtPend"></div>'); pb = $('dtPend'); }
    pb.innerHTML = pend.length ? '<div class="mut" style="font-size:13px;font-weight:900;margin:12px 2px 6px">Ficou pendente (' + esc(S.them || 'teu amor') + ' já respondeu)</div>' + pend.map(([d, off, j, t, st]) => `<button class="dtt" onclick="dtOpen(${j},${off})"><span class="em">${t.e}</span><span class="tx"><b>${esc(t.n)}</b><small>${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} · ${t.qs.length} perguntas</small></span><span class="go">${stTxt(st)}</span></button>`).join('') : '';
    /* dias anteriores: um card por tema (igual aos de hoje); toca e vê as respostas. 3 dias + "Ver mais" */
    const days = []; for (let i = 1; i <= 30; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i), kk = dKey(d), mm = (S.dtMine || {})[kk]; if (!mm) continue;
      const it = []; dayTalks(d).forEach((t, j) => { const qs = t.qs.filter(q => mm[q.id] != null); if (!qs.length) return; const th = theirs(kk);
        const both = qs.filter(q => th[q.id] != null);
        it.push({ t, j, off: i, sub: !both.length ? 'Esperando ' + (S.them || 'teu amor') + ' responder' : pctTalk(qs, kk) ? pctTalk(qs, kk).p + '% de match' + (faltaVoto(qs, kk) ? ' · diz se acertou' : '') : faltaVoto(qs, kk) ? 'Diz se ' + (S.them || 'teu amor') + ' acertou' : 'Os dois responderam' }); });
      if (it.length) days.push([d, it]); }
    const dtLbl = (d, off) => off === 1 ? 'Ontem' : ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d.getDay()] + ' · ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
    const shown = dtMore ? days : days.slice(0, 3);
    $('dtHist').innerHTML = days.length ? shown.map(([d, it]) => `<div class="mut" style="font-size:13px;font-weight:900;margin:6px 2px 0">${dtLbl(d, it[0].off)}</div>` + it.map(x => `<button class="dtt" onclick="dtOpen(${x.j},${x.off})"><span class="em">${x.t.e}</span><span class="tx"><b>${esc(x.t.n)}</b><small>${esc(x.sub)}</small></span><span class="go see">Ver</span></button>`).join('')).join('')
      + (days.length > 3 ? `<button class="btn sec" style="justify-content:center;margin-top:4px" onclick="dtMoreT()">${dtMore ? 'Mostrar menos' : 'Ver mais dias (' + (days.length - 3) + ')'}</button>` : '')
      : '<div class="mut" style="font-size:13px">As respostas dos dias anteriores aparecem aqui.</div>'; }
  let dtMore = false; window.dtMoreT = () => { dtMore = !dtMore; render2(); };
  /* ---------- Jogos: card grande na primeira linha, +18 pela metade, sem o card "do dia" ---------- */
  const gJ = document.querySelector('#jogos .grid2');
  document.querySelectorAll('#jogos [onclick="go(\'perguntas\')"], #jogos [onclick="go(\'deep\')"]').forEach(b => { if (b.closest('.grid2')) b.remove(); });
  if (gJ && !$('dtBig')) gJ.insertAdjacentHTML('afterbegin', '<button id="dtBig" onclick="go(\'deep\')" aria-label="Abrir o Deep Talk"></button>');
  const ad = gJ && gJ.querySelector(`[onclick="go('adulto')"]`); if (ad) { ad.style.gridColumn = ''; ad.style.minHeight = ''; }
  { const qd = $('qDay'), card = qd && qd.closest('.card'); if (card) card.style.display = 'none'; }
  function renderBig() { const b = $('dtBig'); if (!b) return; const k = dKey(dtNow()), ts = dayTalks(dtNow()), sts = ts.map(t => statusOf(t, k)), pend = sts.filter(s => s.left).length;
    b.innerHTML = `<div class="h"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/></svg><b>Deep Talk</b><span>${pend ? pend + ' pra hoje' : 'Feito hoje'}</span></div>` +
      ts.map((t, i) => `<div class="r"><span class="e">${t.e}</span><span class="t">${esc(t.n)}<small>${t.qs.length} perguntas</small></span><span class="s${sts[i].left ? '' : ' ok'}">${sts[i].left ? (sts[i].done ? 'Continuar' : 'Começar') : 'Feito'}</span></div>`).join(''); }

  let seenT = null;
  function watch() { const k = dKey(dtNow()), n = Object.keys(theirs(k)).length; if (seenT === null) { seenT = n; return; } if (n > seenT) { toast(S.them + ' respondeu o Deep Talk! Vem ver'); P('notif'); } seenT = n; }
  const prev = window.renderExtra2;
  window.renderExtra2 = function () { try { prev && prev(); } catch (e) { window.logErr && logErr('extra8', e); }
    try { renderBig(); watch(); if (cur === 'deep') render2(); if ($('dtFlow').classList.contains('on') && showRes) drawFlow(); } catch (e) { window.logErr && logErr('deep', e); } };
  const oGo = window.go; window.go = function (id) { const r = oGo.apply(this, arguments); if (id === 'deep') try { render2(); } catch (e) {} if (id === 'jogos') try { renderBig(); } catch (e) {} return r; };
  try { renderBig(); } catch (e) {}
  /* virou 20h com o app aberto: atualiza as telas do Deep Talk */
  let dtK = dKey(dtNow()); setInterval(() => { const k = dKey(dtNow()); if (k === dtK) return; dtK = k; try { render2(); renderBig(); } catch (e) {} }, 30000);
})();
/* votos no resultado do papo */
document.head.insertAdjacentHTML('beforeend', `<style>.dtv{background:var(--field);border-radius:14px;padding:10px 12px}.dtv>b{display:block;font-size:14px;margin-bottom:8px}.dtv>div{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.dtv button{min-height:44px;border:2px solid var(--line);background:var(--card);color:var(--fg);border-radius:13px;font-family:inherit;font-size:14px;font-weight:900;padding:0 4px}.dtv .on{color:#fff}.dtv .v2{background:#1C8A4C;border-color:#1C8A4C}.dtv .v1{background:#B85A00;border-color:#B85A00}.dtv .v0{background:#7650D6;border-color:#7650D6}
.dtv-n{font-size:13px;font-weight:700;color:var(--mut)}.dtv-b{min-height:44px;border:2px dashed var(--line);background:none;color:var(--pri2);border-radius:14px;font-family:inherit;font-size:14px;font-weight:900;padding:8px 12px}.dtv-c{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px;font-weight:700;color:var(--mut)}.dtv-c button{min-height:40px;border:0;background:none;color:var(--pri2);font-family:inherit;font-size:13px;font-weight:900;text-decoration:underline}</style>`);
