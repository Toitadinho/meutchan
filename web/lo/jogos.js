/* ===== Minigames da Lontrinha (aumentam a felicidade) =====
   Moedas pela pontuação (até 40) + bônus de primeira vez que bate a meta. Partidas de 30 a 60 s, com "jogar de novo" na hora.
   O pet reage no canto: pulinho quando pontua, tristinho quando perde vida. */
(function () {
  const EMO = (g, e, x, y, s) => { g.font = Math.round(s) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, x, y); };
  const GOOD = ['🐟', '🦐', '🍣', '🍓', '🧁', '🍪', '🍩', '🍉'], BADF = ['💣', '🌵', '🦠'];
  const rr = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };

  const GAMES = [
    { id: 'hop', n: 'Pulo nas nuvens', e: '☁️', d: 'Pula de plataforma em plataforma e bate o recorde de altura', goal: 60, unit: 'm', coins: s => s / 3, bg: '#BFE3F5', make: skyHop },
    { id: 'pairs', n: 'Memória', e: '🃏', d: 'Vira as cartas e acha os pares. Menos jogadas, mais pontos', goal: 60, unit: 'pts', coins: s => s / 3, bg: '#FFE3EC', make: pairs },
    { id: 'tower', n: 'Torre de almofadas', e: '🛏️', d: 'Toca na hora certa pra empilhar. Encaixe perfeito não encolhe', goal: 12, unit: 'almofadas', coins: s => s * 2, bg: '#EDE4FF', make: tower },
    { id: 'dig', n: 'Caça ao tesouro', e: '💎', d: 'Cava o quintal achando baús. Os números avisam onde tem buraco', goal: 80, unit: 'pts', coins: s => s / 3, bg: '#CDE8B0', make: dig },
    { id: 'golf', n: 'Mini-golfe da sala', e: '⛳', d: 'Puxa e solta a bolinha entre os móveis. Até 3 estrelas por buraco', goal: 60, unit: 'pts', coins: s => s / 2, bg: '#9FD37A', make: golf },
    { id: 'catch', n: 'Pegar petiscos', e: '🐟', d: 'Arrasta a lontrinha, pega comida e foge das bombas', goal: 30, unit: 'petiscos', coins: s => s, bg: '#FFF1C9', make: treatCatch },
    { id: 'slice', n: 'Fatiar lanches', e: '🔪', d: 'Passa o dedo pra cortar as comidas no ar. Cuidado com as estragadas', goal: 30, unit: 'cortes', coins: s => s, bg: '#FFE0CC', make: slice }];

  /* ---------- lista ---------- */
  function open() { const s = cur(); if (!s) return; const v = tick(s); if (v.st.energia < 10) { toast('Tô sem energia pra brincar 🥱'); return; }
    $('fGames').innerHTML = `<div class="fhead">${backBtn()}<h2>Brincar</h2>${coinPill()}</div><div class="fbody"><div class="mut" style="font-weight:800">Cada partida deixa ${esc(v.name)} mais feliz. Bater a meta pela primeira vez dá bônus de 🪙20.</div>
      <div class="gl">${GAMES.map(G => { const r = (v.games || {})[G.id] || {}; return `<button onclick="LOGAMES.play('${G.id}')"><span class="e">${G.e}</span><b>${G.n}</b><small>${G.d}</small><em>${r.best ? 'Recorde: ' + r.best + ' ' + G.unit : 'Meta: ' + G.goal + ' ' + G.unit}${r.clr ? ' · ✓' : ''}</em></button>`; }).join('')}</div></div>`; openF('fGames'); }

  /* ---------- motor ---------- */
  let G = null, game = null, state = null, last = 0, rafG = 0, react = { k: 'idle', until: 0, hop: 0 };
  function play(id) { G = GAMES.find(x => x.id === id); if (!G) return;
    $('fGame').innerHTML = `<div class="fhead">${backBtn('LOGAMES.quit()')}<h2 style="font-size:17px">${G.e} ${G.n}</h2><span class="pill" id="gScore">0</span><span class="pill" id="gInfo"></span></div>
      <div class="garea" id="gArea" style="background:${G.bg}"><canvas id="gC"></canvas><canvas class="react" id="gR" width="64" height="64"></canvas><div id="gOver"></div></div>`; openF('fGame'); anim.extra = null;
    requestAnimationFrame(start); }
  function start() { const a = $('gArea'), c = $('gC'); const W = a.clientWidth, H = a.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); c.width = W * dpr; c.height = H * dpr; const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    state = { score: 0, lives: 3, t0: performance.now(), over: false, W, H, info: '' }; $('gOver').innerHTML = '';
    const api = { W, H, add: n => { state.score += n; if (n > 0) { react.hop = performance.now(); sfx('score'); } }, set: n => { state.score = n; }, lose: () => { state.lives--; react.k = 'sad'; react.until = performance.now() + 1300; sfx('hit'); if (state.lives <= 0) end(); }, end, info: t => { state.info = t; }, get lives() { return state.lives; }, get el() { return (performance.now() - state.t0) / 1000; } };
    game = G.make(api); const pt = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.onpointerdown = e => { e.preventDefault(); c.setPointerCapture(e.pointerId); if (!state.over && game.down) game.down(...pt(e)); };
    c.onpointermove = e => { if (!state.over && game.move) game.move(...pt(e), e.buttons > 0 || e.pointerType === 'touch'); };
    c.onpointerup = e => { if (!state.over && game.up) game.up(...pt(e)); };
    last = performance.now(); cancelAnimationFrame(rafG); const fr = t => { rafG = requestAnimationFrame(fr); const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (!state.over) { if (game.step) game.step(dt, t); if (G.time !== false && game.time && api.el >= game.time) end(); }
      g.clearRect(0, 0, W, H); game.draw(g, W, H, t); hud(api); drawReact(t); }; rafG = requestAnimationFrame(fr); }
  function hud(api) { const sc = $('gScore'), inf = $('gInfo'); if (!sc) return; sc.textContent = (game.label ? game.label() : state.score) + ''; const parts = []; if (game.lives) parts.push('❤️'.repeat(Math.max(0, state.lives)) || '💔'); if (game.time) parts.push('⏱ ' + Math.max(0, Math.ceil(game.time - api.el)) + 's'); if (state.info) parts.push(state.info); inf.textContent = parts.join('  '); inf.style.display = parts.length ? '' : 'none'; }
  function drawReact(t) { const c = $('gR'); if (!c) return; const g = c.getContext('2d'); g.clearRect(0, 0, 64, 64); g.imageSmoothingEnabled = false; const s = cur(); const sad = t < react.until, hop = t - react.hop < 350 ? Math.sin((t - react.hop) / 350 * Math.PI) * 8 : 0;
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(32, 34, 30, 0, 7); g.fill(); drawPet(g, sad ? 'sad' : 'idle', 32, 62 - hop + (sad ? 6 : 0), sad ? .72 : .8, t, s && s.wear);
    if (sad) { g.fillStyle = '#5BB5F0'; g.beginPath(); g.ellipse(48, 18 + (t / 40 % 10), 2.5, 4, 0, 0, 7); g.fill(); } }
  function end() { if (!state || state.over) return; state.over = true; const sc = Math.round(state.score), s = cur(); if (!s) return; const r = ((s.games || {})[G.id]) || {};
    const first = sc >= G.goal && !r.clr, coins = Math.min(40, Math.floor(G.coins(sc))) + (first ? 20 : 0), joy = clamp(Math.round(8 + Math.min(1, sc / G.goal) * 17), 5, 25), xp = 6 + Math.round(Math.min(1, sc / G.goal) * 14), best = Math.max(r.best || 0, sc);
    commit(st => { st.games = st.games || {}; st.games[G.id] = { best, clr: r.clr || (sc >= G.goal ? 1 : 0), n: (r.n || 0) + 1 }; st.st.feliz = clamp(st.st.feliz + joy, 0, 100); st.st.energia = clamp(st.st.energia - 4, 0, 100); }, { dc: coins, xp, log: 'play', x: G.n });
    if (sc >= G.goal) { react.hop = performance.now(); sfx('claim'); } else sfx('coin');
    $('gOver').innerHTML = `<div class="gover"><div class="card"><div style="font-size:40px">${sc >= G.goal ? '🏆' : sc > 0 ? '🎉' : '🫶'}</div><b style="font-size:20px">${sc} ${G.unit}</b><div class="mut" style="font-weight:800">${sc > (r.best || 0) && r.best ? 'Novo recorde! ' : ''}Recorde: ${best} · Meta: ${G.goal}</div>
      <div style="font-weight:900">+🪙${coins}${first ? ' (com bônus de 1ª vez!)' : ''} · +${joy} 💗 · +${xp} XP</div><button class="btn w" onclick="LOGAMES.play('${G.id}')">🔁 Jogar de novo</button><button class="btn sec w" onclick="LOGAMES.quit()">Sair</button></div></div>`; }
  function quit() { cancelAnimationFrame(rafG); state = null; game = null; open(); }

  /* ---------- 1. Pulo nas nuvens ---------- */
  function skyHop(api) { const W = api.W, H = api.H, P = []; let cam = 0, best = 0, dir = 0; const pl = { x: W / 2, y: H - 80, vy: -560, vx: 0 };
    for (let i = 0; i < 12; i++) P.push(mk(H - 30 - i * 72, i === 0));
    function mk(y, base) { return { x: base ? W / 2 - 45 : 20 + Math.random() * (W - 110), y, w: base ? 90 : 64 + Math.random() * 26, mv: !base && Math.random() < .25 ? (Math.random() < .5 ? -1 : 1) * (40 + Math.random() * 50) : 0 }; }
    return { time: 60, lives: true,
      down: x => { dir = x < W / 2 ? -1 : 1; }, move: (x, y, d) => { if (d) dir = x < pl.x - 10 ? -1 : x > pl.x + 10 ? 1 : 0; }, up: () => { dir = 0; },
      step: dt => { pl.vx = dir * 260; pl.x += pl.vx * dt; if (pl.x < -10) pl.x = W + 10; if (pl.x > W + 10) pl.x = -10; pl.vy += 1500 * dt; const oy = pl.y; pl.y += pl.vy * dt;
        P.forEach(p => { if (p.mv) { p.x += p.mv * dt; if (p.x < 6 || p.x + p.w > W - 6) p.mv *= -1; } if (pl.vy > 0 && oy <= p.y && pl.y >= p.y && pl.x > p.x - 8 && pl.x < p.x + p.w + 8) { pl.y = p.y; pl.vy = -640; sfx('flip'); } });
        const top = H * .4; if (pl.y < top) { const d = top - pl.y; pl.y = top; cam += d; P.forEach(p => p.y += d); }
        const h = Math.floor(cam / 10); if (h > best) { const gain = h - best; best = h; api.set(best); if (best % 10 === 0) api.add(0); }
        for (let i = P.length - 1; i >= 0; i--) if (P[i].y > H + 20) { P.splice(i, 1); P.push(mk(Math.min(...P.map(q => q.y)) - 64 - Math.random() * 22)); }
        if (pl.y > H + 60) { api.lose(); if (api.lives > 0) { const p = P.filter(q => q.y < H - 40 && q.y > H * .4).sort((a, b) => b.y - a.y)[0] || P[0]; pl.x = p.x + p.w / 2; pl.y = p.y - 2; pl.vy = -640; } } },
      draw: (g, W, H, t) => { const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#8EC9F0'); sky.addColorStop(1, '#D9F0FB'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 6; i++) { const y = ((i * 140 + cam * .3) % (H + 80)) - 40; g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse((i * 97) % W, y, 40, 14, 0, 0, 7); g.fill(); }
        P.forEach(p => { rr(g, p.x, p.y, p.w, 12, 7, p.mv ? '#FFD36B' : '#FFFFFF'); rr(g, p.x + 3, p.y + 9, p.w - 6, 5, 3, p.mv ? '#E8B44A' : '#CFE3EE'); });
        g.imageSmoothingEnabled = false; drawPet(g, 'idle', pl.x, pl.y + 6, 1.3, t, (cur() || {}).wear);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.font = '14px Px'; g.textAlign = 'center'; g.fillText('Toca nos lados ou arrasta pra mover', W / 2, H - 10); },
      label: () => best + ' m' }; }

  /* ---------- 2. Memória ---------- */
  function pairs(api) { const W = api.W, H = api.H, I = ['🐟', '🍣', '🎂', '🧃', '🦐', '🍓', '👑', '🎀'], C = I.concat(I).sort(() => Math.random() - .5).map(e => ({ e, up: false, done: false, f: 0 })); let open = [], moves = 0, lock = 0, found = 0;
    const cols = 4, gap = 8, cw = Math.min((W - gap * 5) / 4, (H - 40 - gap * 5) / 4 * .8), ch = cw * 1.25, ox = (W - (cw * 4 + gap * 3)) / 2, oy = (H - (ch * 4 + gap * 3)) / 2;
    const at = (x, y) => C.findIndex((c, i) => { const cx = ox + (i % cols) * (cw + gap), cy = oy + Math.floor(i / cols) * (ch + gap); return x >= cx && x <= cx + cw && y >= cy && y <= cy + ch; });
    function sc() { return Math.max(0, 100 - Math.max(0, moves - 8) * 5); }
    return { time: 60,
      down: (x, y) => { if (lock) return; const i = at(x, y); if (i < 0) return; const c = C[i]; if (c.up || c.done) return; c.up = true; sfx('flip'); open.push(i);
        if (open.length === 2) { moves++; const [a, b] = open; if (C[a].e === C[b].e) { C[a].done = C[b].done = true; open = []; found++; api.add(0); api.set(found === 8 ? sc() : found * 5); if (found === 8) setTimeout(api.end, 500); } else { lock = 1; setTimeout(() => { C[a].up = C[b].up = false; open = []; lock = 0; }, 650); } } api.info('🔁 ' + moves); },
      draw: (g, W, H) => { C.forEach((c, i) => { const x = ox + (i % cols) * (cw + gap), y = oy + Math.floor(i / cols) * (ch + gap); c.f += ((c.up || c.done ? 1 : 0) - c.f) * .25; const s = Math.abs(c.f * 2 - 1), w = cw * s;
        rr(g, x + (cw - w) / 2, y, w, ch, 12, c.f > .5 ? (c.done ? '#C8F0D2' : '#FFFFFF') : '#E6336E'); if (c.f > .5) EMO(g, c.e, x + cw / 2, y + ch / 2, cw * .5 * s); else { g.fillStyle = 'rgba(255,255,255,.5)'; EMO(g, '🦦', x + cw / 2, y + ch / 2, cw * .35 * s); } }); },
      label: () => found === 8 ? sc() + ' pts' : found + '/8 pares' }; }

  /* ---------- 3. Torre de almofadas ---------- */
  function tower(api) { const W = api.W, H = api.H, BH = 26, CL = ['#F7A6C1', '#A8D8F0', '#B8E0A0', '#FFD36B', '#C9B3F5', '#FFB38A']; let st = [{ x: W / 2 - 80, w: 160 }], mv = { x: 0, w: 160, d: 1 }, sp = 140, cam = 0, fall = null;
    const yOf = i => H - 40 - (i + 1) * BH + cam;
    return { time: 60,
      down: () => { if (fall) return; const top = st[st.length - 1], l = Math.max(mv.x, top.x), r = Math.min(mv.x + mv.w, top.x + top.w), ov = r - l;
        if (ov <= 4) { fall = { x: mv.x, w: mv.w, y: yOf(st.length), vy: 0 }; api.lose(); if (api.lives > 0) setTimeout(() => { fall = null; mv = { x: 0, w: top.w, d: 1 }; }, 700); return; }
        let nb; if (Math.abs(mv.x - top.x) < 6) { nb = { x: top.x, w: top.w }; api.info('✨ Perfeito!'); sfx('claim'); } else { nb = { x: l, w: ov }; api.info(''); sfx('flip'); }
        st.push(nb); api.add(1); sp = Math.min(380, sp + 12); mv = { x: Math.random() < .5 ? -nb.w : W, w: nb.w, d: 1 }; mv.d = mv.x < 0 ? 1 : -1; if (yOf(st.length) < H * .35) cam += BH; },
      step: dt => { if (fall) { fall.vy += 1200 * dt; fall.y += fall.vy * dt; return; } mv.x += mv.d * sp * dt; if (mv.x < -mv.w * .2) mv.d = 1; if (mv.x + mv.w > W + mv.w * .2) mv.d = -1; },
      draw: (g, W, H, t) => { g.fillStyle = '#E6DBF7'; g.fillRect(0, H - 40 + cam, W, 40); for (let i = 0; i < st.length; i++) pillow(g, st[i].x, yOf(i), st[i].w, CL[i % CL.length]);
        if (fall) pillow(g, fall.x, fall.y, fall.w, '#ccc'); else pillow(g, mv.x, yOf(st.length), mv.w, CL[st.length % CL.length]);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.font = '14px Px'; g.textAlign = 'center'; g.fillText('Toca pra soltar a almofada', W / 2, 18); },
      lives: true, label: () => (st.length - 1) + ' 🛏️' };
    function pillow(g, x, y, w, c) { rr(g, x, y, w, BH - 2, 10, c); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 6, y + 4, Math.max(0, w - 12), 4); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x + 4, y + BH - 7, Math.max(0, w - 8), 3); } }

  /* ---------- 4. Caça ao tesouro ---------- */
  function dig(api) { const N = 7, HOLES = 8, CH = 5, W = api.W, H = api.H, cs = Math.min((W - 20) / N, (H - 80) / N), ox = (W - cs * N) / 2, oy = 52 + (H - 52 - cs * N) / 2; let flag = false, opened = 0, first = true;
    const B = Array.from({ length: N * N }, () => ({ h: false, c: false, o: false, f: false, n: 0 }));
    function place(skip) { const free = B.map((_, i) => i).filter(i => !skip.includes(i)).sort(() => Math.random() - .5); free.slice(0, HOLES).forEach(i => B[i].h = true); free.slice(HOLES, HOLES + CH).forEach(i => B[i].c = true);
      B.forEach((b, i) => { b.n = nb(i).filter(j => B[j].h).length; }); }
    function nb(i) { const x = i % N, y = Math.floor(i / N), r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N) r.push(Y * N + X); } return r; }
    function reveal(i) { const b = B[i]; if (b.o || b.f) return; b.o = true; if (b.h) return; opened++; api.add(b.c ? 10 : 1); if (b.c) sfx('coin'); if (b.n === 0) nb(i).forEach(reveal); }
    return { time: 60, lives: true,
      down: (x, y) => { if (y < 46) { if (x > W - 120) { flag = !flag; sfx('pop'); } return; } const cx = Math.floor((x - ox) / cs), cy = Math.floor((y - oy) / cs); if (cx < 0 || cy < 0 || cx >= N || cy >= N) return; const i = cy * N + cx, b = B[i];
        if (first) { place([i].concat(nb(i))); first = false; } if (b.o) return; if (flag) { b.f = !b.f; sfx('flip'); return; } if (b.f) return;
        if (b.h) { b.o = true; api.lose(); return; } reveal(i); if (opened >= N * N - HOLES) { api.add(20); api.info('🎉 Limpou o quintal!'); setTimeout(api.end, 600); } },
      draw: (g, W, H) => { rr(g, W - 116, 8, 108, 32, 0, flag ? '#E6336E' : '#FFFFFF'); g.fillStyle = flag ? '#fff' : '#2B1B2E'; g.font = '15px Px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(flag ? '🚩 Bandeira' : '⛏️ Cavar', W - 62, 24); g.textAlign = 'left'; g.fillStyle = 'rgba(0,0,0,.45)'; g.font = '13px Px'; g.fillText('Números = buracos em volta', 10, 24);
        B.forEach((b, i) => { const x = ox + (i % N) * cs, y = oy + Math.floor(i / N) * cs; if (!b.o) { rr(g, x + 1, y + 1, cs - 2, cs - 2, 6, (i + Math.floor(i / N)) % 2 ? '#7DBA4F' : '#8CC85C'); if (b.f) EMO(g, '🚩', x + cs / 2, y + cs / 2, cs * .55); }
          else { rr(g, x + 1, y + 1, cs - 2, cs - 2, 6, b.h ? '#5B3A24' : '#D8B98A'); if (b.h) EMO(g, '🕳️', x + cs / 2, y + cs / 2, cs * .6); else if (b.c) EMO(g, '💎', x + cs / 2, y + cs / 2, cs * .55); else if (b.n) { g.fillStyle = ['', '#2F80D8', '#2E9E5B', '#E6336E', '#7B4FE0', '#C0392B'][b.n] || '#000'; g.font = '700 ' + Math.round(cs * .55) + 'px Px'; g.textAlign = 'center'; g.fillText(b.n, x + cs / 2, y + cs / 2 + 1); } } }); }
    };
  }

  /* ---------- 5. Mini-golfe ---------- */
  function golf(api) { const W = api.W, H = api.H; const LV = [
      { b: [.5, .85], h: [.5, .15], o: [[.1, .45, .5, .1, 129], [.55, .3, .35, .1, 11]] },
      { b: [.15, .85], h: [.85, .15], o: [[.0, .55, .65, .1, 140], [.35, .3, .65, .1, 133]] },
      { b: [.5, .88], h: [.5, .12], o: [[.15, .62, .3, .1, 7], [.55, .62, .3, .1, 9], [.32, .38, .36, .1, 135]] }];
    let lv = 0, strokes = 0, stars = 0, ball, aim = null, msg = '', wait = 0; const R = 9, HR = 14;
    function load() { const L = LV[lv]; ball = { x: L.b[0] * W, y: L.b[1] * H, vx: 0, vy: 0 }; strokes = 0; api.info('Buraco ' + (lv + 1) + '/3'); }
    load(); const rects = () => LV[lv].o.map(([x, y, w, h, d]) => ({ x: x * W, y: y * H, w: w * W, h: Math.max(26, h * H), d }));
    const still = () => Math.hypot(ball.vx, ball.vy) < 8;
    return { time: false,
      down: (x, y) => { if (wait || !still()) return; if (Math.hypot(x - ball.x, y - ball.y) < 60) aim = { x, y }; }, move: (x, y) => { if (aim) { aim.x = x; aim.y = y; } },
      up: () => { if (!aim) return; const dx = ball.x - aim.x, dy = ball.y - aim.y, d = Math.min(160, Math.hypot(dx, dy)); if (d > 8) { const k = d * 6.2 / Math.hypot(dx, dy); ball.vx = dx * k; ball.vy = dy * k; strokes++; sfx('flip'); } aim = null; },
      step: dt => { if (wait) { wait -= dt; if (wait <= 0) { wait = 0; lv++; if (lv >= LV.length) { api.end(); return; } load(); } return; }
        ball.x += ball.vx * dt; ball.y += ball.vy * dt; const fr = Math.pow(.32, dt); ball.vx *= fr; ball.vy *= fr; if (still()) { ball.vx = ball.vy = 0; }
        if (ball.x < R) { ball.x = R; ball.vx *= -.8; } if (ball.x > W - R) { ball.x = W - R; ball.vx *= -.8; } if (ball.y < R) { ball.y = R; ball.vy *= -.8; } if (ball.y > H - R) { ball.y = H - R; ball.vy *= -.8; }
        rects().forEach(r => { const cx = clamp(ball.x, r.x, r.x + r.w), cy = clamp(ball.y, r.y, r.y + r.h), dx = ball.x - cx, dy = ball.y - cy; if (dx * dx + dy * dy < R * R) { if (Math.abs(dx) > Math.abs(dy)) { ball.vx *= -.8; ball.x = cx + Math.sign(dx || 1) * R; } else { ball.vy *= -.8; ball.y = cy + Math.sign(dy || 1) * R; } sfx('pop'); } });
        const L = LV[lv], hx = L.h[0] * W, hy = L.h[1] * H; if (Math.hypot(ball.x - hx, ball.y - hy) < HR && Math.hypot(ball.vx, ball.vy) < 420) { const s = strokes <= 1 ? 3 : strokes <= 3 ? 2 : 1; stars += s; api.set(stars * 10); api.add(0); msg = '⭐'.repeat(s); wait = 1.3; ball.vx = ball.vy = 0; ball.x = hx; ball.y = hy; sfx('claim'); } },
      draw: (g, W, H, t) => { g.fillStyle = '#8CC85C'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < H; y += 24) g.fillRect(0, y, W, 12);
        const L = LV[lv] || LV[2]; g.imageSmoothingEnabled = false; rects().forEach(r => { rr(g, r.x, r.y, r.w, r.h, 8, 'rgba(90,60,40,.35)'); const n = Math.max(1, Math.round(r.w / 56)); for (let i = 0; i < n; i++) drawDecor(g, r.d, r.x + i * (r.w / n) + (r.w / n - 48) / 2, r.y + r.h / 2 - 30, 1); });
        g.fillStyle = '#2B1B2E'; g.beginPath(); g.arc(L.h[0] * W, L.h[1] * H, HR, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(L.h[0] * W - 1, L.h[1] * H - 40, 2, 40); g.fillStyle = '#E6336E'; g.beginPath(); g.moveTo(L.h[0] * W + 1, L.h[1] * H - 40); g.lineTo(L.h[0] * W + 20, L.h[1] * H - 33); g.lineTo(L.h[0] * W + 1, L.h[1] * H - 26); g.fill();
        if (aim) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.setLineDash([6, 6]); g.lineWidth = 3; g.beginPath(); g.moveTo(ball.x, ball.y); g.lineTo(ball.x + (ball.x - aim.x), ball.y + (ball.y - aim.y)); g.stroke(); g.setLineDash([]); }
        g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(ball.x + 2, ball.y + 3, R, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ball.x, ball.y, R, 0, 7); g.fill();
        if (wait) { g.font = '700 36px Px'; g.textAlign = 'center'; EMO(g, msg, W / 2, H / 2, 40); }
        g.fillStyle = 'rgba(0,0,0,.4)'; g.font = '14px Px'; g.textAlign = 'center'; g.fillText('Puxa a bolinha pra trás e solta · tacadas: ' + strokes, W / 2, H - 12); },
      label: () => '⭐ ' + stars };
  }

  /* ---------- 6. Pegar petiscos ---------- */
  function treatCatch(api) { const W = api.W, H = api.H, F = []; let px = W / 2, sp = 140, tAcc = 0, n = 0;
    return { time: 60, lives: true,
      down: x => { px = x; }, move: (x, y, d) => { if (d) px = clamp(x, 24, W - 24); },
      step: (dt) => { tAcc += dt; sp = 140 + api.el * 5; if (tAcc > Math.max(.35, .9 - api.el / 90)) { tAcc = 0; const bad = Math.random() < .22 + api.el / 300; F.push({ x: 20 + Math.random() * (W - 40), y: -20, e: bad ? BADF[Math.floor(Math.random() * BADF.length)] : GOOD[Math.floor(Math.random() * GOOD.length)], bad, r: 0 }); }
        for (let i = F.length - 1; i >= 0; i--) { const f = F[i]; f.y += sp * dt; f.r += dt * 2; if (f.y > H - 100 && f.y < H - 40 && Math.abs(f.x - px) < 38) { F.splice(i, 1); if (f.bad) api.lose(); else { n++; api.add(1); } continue; } if (f.y > H + 20) F.splice(i, 1); } },
      draw: (g, W, H, t) => { g.fillStyle = '#FFE7A8'; g.fillRect(0, H - 26, W, 26); F.forEach(f => { g.save(); g.translate(f.x, f.y); g.rotate(Math.sin(f.r) * .3); EMO(g, f.e, 0, 0, 30); g.restore(); });
        g.imageSmoothingEnabled = false; drawPet(g, 'idle', px, H - 14, 1.7, t, (cur() || {}).wear); } }; }

  /* ---------- 7. Fatiar lanches ---------- */
  function slice(api) { const W = api.W, H = api.H, F = [], P = [], trail = []; let tAcc = 0, down = false;
    return { time: 60, lives: true,
      down: (x, y) => { down = true; trail.length = 0; trail.push([x, y, performance.now()]); }, up: () => { down = false; },
      move: (x, y, d) => { if (!d || !down) return; const l = trail[trail.length - 1]; trail.push([x, y, performance.now()]); if (trail.length > 12) trail.shift(); if (!l) return;
        F.forEach(f => { if (f.cut) return; if (segDist(l[0], l[1], x, y, f.x, f.y) < 26) { f.cut = true; if (f.bad) { api.lose(); } else { api.add(1); sfx('slice'); P.push({ x: f.x, y: f.y, vx: -80, vy: -60, e: f.e, r: 0 }, { x: f.x, y: f.y, vx: 80, vy: -60, e: f.e, r: 0 }); } } }); },
      step: dt => { tAcc += dt; if (tAcc > Math.max(.45, 1.1 - api.el / 70)) { tAcc = 0; const k = 1 + (Math.random() < .3 ? 1 : 0); for (let i = 0; i < k; i++) { const bad = Math.random() < .18 + api.el / 400; F.push({ x: 40 + Math.random() * (W - 80), y: H + 30, vx: (Math.random() - .5) * 120, vy: -(H * .9 + Math.random() * H * .35), e: bad ? (Math.random() < .5 ? '🦠' : '💣') : GOOD[Math.floor(Math.random() * GOOD.length)], bad, cut: false, r: 0 }); } }
        F.forEach(f => { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 900 * dt; f.r += dt * 3; }); for (let i = F.length - 1; i >= 0; i--) if (F[i].cut || (F[i].y > H + 40 && F[i].vy > 0)) F.splice(i, 1);
        P.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.r += dt * 6; }); for (let i = P.length - 1; i >= 0; i--) if (P[i].y > H + 40) P.splice(i, 1); },
      draw: (g, W, H) => { F.forEach(f => { g.save(); g.translate(f.x, f.y); g.rotate(f.r); EMO(g, f.e, 0, 0, 40); g.restore(); }); P.forEach(p => { g.save(); g.globalAlpha = .7; g.translate(p.x, p.y); g.rotate(p.r); EMO(g, p.e, 0, 0, 28); g.restore(); });
        const now = performance.now(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { if (now - trail[i][2] > 180) continue; g.lineWidth = 2 + i; g.beginPath(); g.moveTo(trail[i - 1][0], trail[i - 1][1]); g.lineTo(trail[i][0], trail[i][1]); g.stroke(); } } }; }
  function segDist(x1, y1, x2, y2, px, py) { const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy; let t = l ? ((px - x1) * dx + (py - y1) * dy) / l : 0; t = clamp(t, 0, 1); return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)); }

  window.LOGAMES = { open, play, quit, GAMES };
})();
