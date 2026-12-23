/* ===== Mini-golfe da Lontrinha: 10 campos com 3 buracos cada =====
   Puxa de QUALQUER lugar da tela (vale a distância do arrasto, não onde o dedo tá).
   Medidas em fração da tela. b: bola, h: buraco, par: tacadas pra 3 estrelas
   o: móvel [x,y,l,a,desenho] · s: areia · w: água · c: mola [x,y,raio] · m: móvel que anda [x,y,l,a,vaiX,vaiY,segundos,desenho]
   v: vento [x,y,l,a,forçaX,forçaY] · p: portal [x1,y1,x2,y2]
   Os buracos são conferidos por um robô (t7/golfe.js): todos têm solução dentro do par em tela pequena e grande. */
(function () {
  const CAMPOS = [
    { n: 'Sala de estar', e: '🛋️', g: '#8CC85C', L: [
      { b: [.5, .85], h: [.5, .15], o: [[.1, .45, .5, .1, 129], [.55, .3, .35, .1, 11]] },
      { b: [.15, .85], h: [.85, .15], o: [[.0, .55, .65, .1, 140], [.35, .3, .65, .1, 133]] },
      { b: [.5, .88], h: [.5, .12], o: [[.15, .62, .3, .1, 7], [.55, .62, .3, .1, 9], [.32, .38, .36, .1, 135]] }] },
    { n: 'Cozinha', e: '🍳', g: '#E9B872', L: [
      { b: [.2, .85], h: [.2, .15], o: [[0, .5, .55, .09, 5]] },
      { b: [.85, .85], h: [.15, .15], o: [[.45, .62, .55, .09, 8], [0, .38, .5, .09, 10], [.62, .2, .16, .09, 12]] },
      { b: [.5, .5], h: [.5, .12], o: [[.3, .32, .4, .08, 6], [.18, .32, .12, .24, 14], [.7, .32, .12, .24, 14]] }] },
    { n: 'Quarto de brinquedos', e: '🧸', g: '#C9A6F0', L: [
      { b: [.12, .88], h: [.88, .12], o: [[.3, .7, .16, .08, 70], [.55, .52, .16, .08, 72], [.3, .34, .16, .08, 74], [.68, .22, .14, .08, 76]] },
      { b: [.5, .88], h: [.12, .12], o: [[.2, .66, .6, .08, 131], [0, .42, .3, .08, 71], [.45, .42, .55, .08, 137], [.28, .1, .08, .2, 78]] },
      { b: [.88, .5], h: [.12, .5], o: [[.42, .22, .16, .24, 73], [.42, .54, .16, .3, 75]] }] },
    { n: 'Praia', e: '🏖️', g: '#8CC85C', L: [
      { b: [.5, .88], h: [.5, .12], s: [[.1, .38, .8, .16]] },
      { b: [.15, .88], h: [.85, .15], s: [[.5, .55, .5, .2], [.3, .1, .3, .2]], o: [[.2, .45, .4, .08, 130]] },
      { b: [.5, .88], h: [.88, .5], s: [[.55, .3, .2, .45]], o: [[.3, .62, .3, .08, 134], [.66, .22, .34, .07, 13]] }] },
    { n: 'Lago', e: '🦆', g: '#7CC06A', L: [
      { b: [.5, .88], h: [.5, .12], w: [[.25, .38, .5, .22]] },
      { b: [.15, .88], h: [.85, .12], w: [[0, .45, .4, .16], [.62, .45, .38, .16]] },
      { b: [.88, .88], h: [.12, .15], w: [[.3, .55, .3, .35], [.42, .14, .2, .28]], s: [[.0, .32, .26, .12]] }] },
    { n: 'Fliperama', e: '🕹️', g: '#5E63B8', L: [
      { b: [.5, .88], h: [.5, .12], c: [[.5, .45, .11]] },
      { b: [.15, .88], h: [.85, .12], c: [[.3, .55, .09], [.7, .55, .09], [.5, .33, .09]] },
      { b: [.5, .9], h: [.5, .1], c: [[.25, .66, .08], [.75, .66, .08], [.5, .5, .1], [.22, .32, .08], [.78, .32, .08]] }] },
    { n: 'Corredor maluco', e: '🚪', g: '#D98E73', L: [
      { b: [.5, .88], h: [.5, .12], m: [[.35, .48, .3, .08, .3, 0, 3.4, 136]] },
      { b: [.2, .88], h: [.8, .12], m: [[.3, .62, .3, .08, .28, 0, 3, 132], [.4, .34, .3, .08, -.28, 0, 3.8, 139]] },
      { b: [.5, .9], h: [.5, .1], o: [[0, .5, .32, .08, 142], [.68, .5, .32, .08, 142]], m: [[.42, .32, .16, .08, .3, 0, 2.6, 77], [.42, .66, .16, .08, -.3, 0, 3.2, 79]] }] },
    { n: 'Dia de vento', e: '🌬️', g: '#79C7B8', L: [
      { b: [.15, .88], h: [.85, .15], v: [[0, .35, 1, .28, 620, 0]] },
      { b: [.5, .88], h: [.5, .12], v: [[.0, .3, .5, .35, 700, 0], [.5, .3, .5, .35, -700, 0]], o: [[.36, .22, .28, .07, 15]] },
      { b: [.85, .88], h: [.15, .12], v: [[.55, .3, .45, .4, 0, -800], [0, .2, .5, .2, -600, 0]], o: [[0, .55, .5, .08, 138]] }] },
    { n: 'Portais', e: '🌀', g: '#4E4A8C', L: [
      { b: [.5, .88], h: [.5, .12], o: [[0, .48, 1, .07, 141]], p: [.2, .68, .8, .3] },
      { b: [.15, .88], h: [.15, .12], o: [[0, .5, .72, .07, 143], [.36, .1, .07, .4, 80]], p: [.86, .16, .15, .36] },
      { b: [.5, .9], h: [.85, .1], w: [[0, .42, 1, .12]], p: [.15, .62, .3, .25], c: [[.58, .26, .08]] }] },
    { n: 'Copa Lontrinha', e: '🏆', g: '#6FB04A', L: [
      { b: [.12, .9], h: [.88, .1], s: [[.0, .55, .35, .14]], w: [[.6, .5, .4, .14]], m: [[.36, .3, .28, .07, .26, 0, 3.2, 129]] },
      { b: [.5, .9], h: [.12, .12], o: [[.22, .28, .07, .3, 81]], c: [[.62, .5, .09], [.85, .3, .08]], v: [[.3, .06, .5, .16, -500, 0]], s: [[.72, .6, .28, .14]] },
      { b: [.88, .9], h: [.5, .12], o: [[.0, .42, .38, .07, 128], [.62, .42, .38, .07, 128]], w: [[.12, .56, .3, .14]], p: [.86, .6, .14, .28], m: [[.42, .26, .16, .07, .26, 0, 2.8, 82]] }] }];
  const PAR = [2, 3, 2, 2, 2, 2, 2, 2, 1, 1, 2, 1, 2, 2, 2, 1, 1, 2, 1, 2, 2, 1, 2, 1, 2, 2, 2, 2, 1, 2];
  CAMPOS.forEach((c, i) => c.L.forEach((l, j) => { l.par = PAR[i * 3 + j] || 1; }));

  const R = 9, HR = 14, MAX = 160, FORCA = 6.2, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const caixa = (q, W, H) => ({ x: q[0] * W, y: q[1] * H, w: q[2] * W, h: q[3] * H });
  const moveis = (L, W, H, T) => (L.o || []).map(q => ({ ...caixa(q, W, H), h: Math.max(26, q[3] * H), w: Math.max(26, q[2] * W), d: q[4] })).concat((L.m || []).map(q => { const s = Math.sin(T / q[6] * 2 * Math.PI), a = caixa(q, W, H); return { x: a.x + q[4] * W * s, y: a.y + q[5] * H * s, w: a.w, h: Math.max(26, a.h), d: q[7], anda: 1 }; }));
  const dentro = (b, r) => b.x > r.x && b.x < r.x + r.w && b.y > r.y && b.y < r.y + r.h;
  /* uma fatia de tempo da bolinha. Vai em passinhos de até 4 px pra nunca atravessar móvel. Devolve 'buraco', 'agua' ou '' e chama som() */
  function passo(L, b, W, H, T, dt, som) { const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 4)), d = dt / n, hx = L.h[0] * W, hy = L.h[1] * H;
    for (let i = 0; i < n; i++) { const mo = moveis(L, W, H, T + i * d), sp0 = Math.hypot(b.vx, b.vy);
      if (sp0 > 8) (L.v || []).forEach(q => { if (dentro(b, caixa(q, W, H))) { b.vx += q[4] * d; b.vy += q[5] * d; } });
      b.x += b.vx * d; b.y += b.vy * d; const fr = Math.pow((L.s || []).some(q => dentro(b, caixa(q, W, H))) ? .02 : .32, d); b.vx *= fr; b.vy *= fr; if (Math.hypot(b.vx, b.vy) < 8) b.vx = b.vy = 0;
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .8; } if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * .8; } if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy) * .8; } if (b.y > H - R) { b.y = H - R; b.vy = -Math.abs(b.vy) * .8; }
      mo.forEach(r => { const cx = lim(b.x, r.x, r.x + r.w), cy = lim(b.y, r.y, r.y + r.h); let dx = b.x - cx, dy = b.y - cy, k = Math.hypot(dx, dy); if (k >= R) return;
        if (!k) { const l = [b.x - r.x, r.x + r.w - b.x, b.y - r.y, r.y + r.h - b.y], m = l.indexOf(Math.min(...l)); dx = m === 0 ? -1 : m === 1 ? 1 : 0; dy = m === 2 ? -1 : m === 3 ? 1 : 0; b.x += dx * l[m]; b.y += dy * l[m]; b.x += dx * R; b.y += dy * R; k = 1; } else { dx /= k; dy /= k; b.x = cx + dx * R; b.y = cy + dy * R; }
        const v = b.vx * dx + b.vy * dy; if (v < 0) { b.vx -= 1.8 * v * dx; b.vy -= 1.8 * v * dy; som && som('pop'); } if (r.anda) { const u = b.vx * dx + b.vy * dy; if (u < 90) { b.vx += (90 - u) * dx; b.vy += (90 - u) * dy; } } });
      (L.c || []).forEach((q, j) => { const x = q[0] * W, y = q[1] * H, rr = q[2] * W, dx = b.x - x, dy = b.y - y, k = Math.hypot(dx, dy) || 1; if (k >= rr + R) return; const nx = dx / k, ny = dy / k, v = b.vx * nx + b.vy * ny; b.x = x + nx * (rr + R); b.y = y + ny * (rr + R); if (v < 0) { b.vx -= 2 * v * nx; b.vy -= 2 * v * ny; const s = Math.hypot(b.vx, b.vy), a = Math.min(900, Math.max(s * 1.12, 260)); b.vx *= a / s; b.vy *= a / s; b.mola = [j, T]; som && som('flip'); } });
      if (L.p && T - (b.pt || -9) > .4) { const P = [[L.p[0] * W, L.p[1] * H], [L.p[2] * W, L.p[3] * H]]; for (let j = 0; j < 2; j++) if (Math.hypot(b.x - P[j][0], b.y - P[j][1]) < 15) { b.x = P[1 - j][0]; b.y = P[1 - j][1]; b.pt = T; const s = Math.hypot(b.vx, b.vy); if (s && s < 140) { b.vx *= 140 / s; b.vy *= 140 / s; } som && som('claim'); break; } }
      if ((L.w || []).some(q => dentro(b, caixa(q, W, H)))) return 'agua';
      if (Math.hypot(b.x - hx, b.y - hy) < HR && Math.hypot(b.vx, b.vy) < 420) return 'buraco'; }
    return ''; }
  /* tela mais alta, tacada mais forte: a bolinha alcança o mesmo tanto do campo em qualquer celular */
  const tacada = (dx, dy, H) => { const c = Math.hypot(dx, dy), d = Math.min(MAX, c), k = FORCA * Math.max(1, Math.min(1.6, H / 480)); return d > 8 ? [dx / c * d * k, dy / c * d * k] : null; };
  const estrelas = (n, par) => n <= par ? 3 : n <= par + 2 ? 2 : 1;
  if (typeof window === 'undefined') { module.exports = { CAMPOS, passo, tacada, estrelas, moveis, dentro, caixa }; return; }

  const rr = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };
  /* ---------- a partida ---------- */
  window.LOGOLF = function (api) { const W = api.W, H = api.H, A = $('gArea'), O = $('gOver'); let campo = null, lv = 0, tac = 0, stars = 0, uns = 0, ball = null, de = null, ate = null, msg = '', wait = 0, T = 0, volta = null, vez = [], usou = false;
    const salvo = () => { const g = ((cur() || {}).games || {}).golf || {}, c = Object.assign({}, g.cp || {}); if (g.best && !c.c0) c.c0 = Math.max(3, Math.min(9, Math.round(g.best / 10))); return c; };
    const still = () => Math.hypot(ball.vx, ball.vy) < 8, L = () => CAMPOS[campo].L[Math.min(lv, 2)];
    function menu() { const c = salvo(), tot = Object.values(c).reduce((a, b) => a + b, 0);
      O.innerHTML = `<div class="gf"><div class="gf-t"><b>Escolhe o campo</b><span>⭐ ${tot}/90</span></div><div class="gf-g">${CAMPOS.map((K, i) => { const s = c['c' + i] || 0, ab = i === 0 || c['c' + (i - 1)]; return `<button ${ab ? '' : 'disabled'} onclick="LOGAMES.golfe(${i})" style="--gc:${K.g}"><span>${ab ? K.e : '🔒'}</span><b>${K.n}</b><small>${ab ? (s ? '⭐ ' + s + '/9' : 'Novo!') : 'Termina o anterior'}</small></button>`; }).join('')}</div></div>`; }
    function load() { const l = L(); ball = { x: l.b[0] * W, y: l.b[1] * H, vx: 0, vy: 0 }; tac = 0; volta = null; de = null; api.info('Buraco ' + (lv + 1) + '/3 · par ' + l.par); }
    menu();
    return { time: false,
      escolhe: i => { campo = i; lv = 0; stars = 0; O.innerHTML = ''; const lo = $('gR'); if (lo) lo.style.display = 'none'; /* a lontrinha do canto cobria a bolinha */ A.style.background = CAMPOS[i].g; load(); },
      fim: () => { const c = salvo(), k = 'c' + campo, g = ((cur() || {}).games || {}).golf || {}; c[k] = Math.max(c[k] || 0, stars); return { cp: c, um: (g.um || 0) + uns }; },
      down: (x, y) => { if (campo == null || wait || !still()) return; de = [x, y]; ate = [x, y]; },
      move: (x, y) => { if (de) ate = [x, y]; },
      cancel: () => { de = null; },
      up: () => { if (!de) return; const t = tacada(de[0] - ate[0], de[1] - ate[1], H); de = null; if (!t || !still()) return; volta = [ball.x, ball.y]; ball.vx = t[0]; ball.vy = t[1]; tac++; usou = true; sfx('flip'); },
      step: dt => { if (campo == null) return; T += dt; if (wait) { wait -= dt; if (wait <= 0) { wait = 0; msg = ''; if (ball.fim) { lv++; if (lv > 2) { lv = 2; api.end(); return; } load(); } } return; }
        const r = passo(L(), ball, W, H, T, dt, sfx);
        if (r === 'agua') { sfx('hit'); vez.push([ball.x, ball.y, T]); const v = volta || [L().b[0] * W, L().b[1] * H]; ball = { x: v[0], y: v[1], vx: 0, vy: 0 }; tac++; msg = 'Splash! +1'; wait = .9; }
        else if (r === 'buraco') { const s = estrelas(tac, L().par); if (tac <= 1) uns++; stars += s; api.set(stars * 10); api.add(0); msg = tac <= 1 ? 'Buraco em um!' : '⭐'.repeat(s); wait = 1.3; ball = { x: L().h[0] * W, y: L().h[1] * H, vx: 0, vy: 0, fim: 1 }; sfx('claim'); } },
      draw: (g, W, H, t) => { if (campo == null) { g.fillStyle = '#8CC85C'; g.fillRect(0, 0, W, H); return; } const K = CAMPOS[campo], l = L(), s = t / 1000;
        g.fillStyle = K.g; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < H; y += 24) g.fillRect(0, y, W, 12);
        (l.s || []).forEach(q => { const r = caixa(q, W, H); rr(g, r.x, r.y, r.w, r.h, 16, '#EBD49A'); g.fillStyle = 'rgba(150,110,50,.35)'; for (let i = 0; i < r.w * r.h / 420; i++) g.fillRect(r.x + 8 + (i * 47) % (r.w - 16), r.y + 8 + (i * 29) % (r.h - 16), 2, 2); });
        (l.w || []).forEach(q => { const r = caixa(q, W, H); rr(g, r.x, r.y, r.w, r.h, 16, '#2E8FC9'); rr(g, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 13, '#4DB4E8'); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const x = r.x + 14 + (i * 61 + Math.sin(s + i) * 6) % Math.max(1, r.w - 40), y = r.y + 14 + (i * 37) % Math.max(1, r.h - 24); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 4, x + 12, y); g.stroke(); } });
        (l.v || []).forEach(q => { const r = caixa(q, W, H), a = Math.atan2(q[5], q[4]); rr(g, r.x, r.y, r.w, r.h, 12, 'rgba(255,255,255,.2)'); g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.lineCap = 'round'; const o = (s * 60) % 48, cx = Math.cos(a), sy = Math.sin(a); for (let x = r.x - 48; x < r.x + r.w + 48; x += 48) for (let y = r.y - 48; y < r.y + r.h + 48; y += 48) { g.save(); g.translate(x + 24 + cx * o, y + 24 + sy * o); g.rotate(a); g.beginPath(); g.moveTo(-6, -7); g.lineTo(2, 0); g.lineTo(-6, 7); g.stroke(); g.restore(); } g.restore(); });
        if (l.p) [[l.p[0], l.p[1], '#FF8FD0'], [l.p[2], l.p[3], '#8FE3FF']].forEach(([x, y, c], j) => { g.save(); g.translate(x * W, y * H); g.fillStyle = 'rgba(20,10,50,.75)'; g.beginPath(); g.arc(0, 0, 19, 0, 7); g.fill(); g.rotate(s * (j ? -2.4 : 2.4)); g.strokeStyle = c; g.lineWidth = 4; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(0, 0, 17 - k * 5, k * 2, k * 2 + 4); g.stroke(); } g.restore(); });
        const hx = l.h[0] * W, hy = l.h[1] * H; g.fillStyle = '#2B1B2E'; g.beginPath(); g.arc(hx, hy, HR, 0, 7); g.fill();
        g.imageSmoothingEnabled = false; moveis(l, W, H, T).forEach(r => { rr(g, r.x, r.y, r.w, r.h, 8, r.anda ? 'rgba(200,60,60,.45)' : 'rgba(90,60,40,.4)'); const v = r.h > r.w * 1.2, n = Math.max(1, Math.round((v ? r.h : r.w) / 56)); for (let i = 0; i < n; i++) v ? drawDecor(g, r.d, r.x + r.w / 2 - 24, r.y + i * (r.h / n) + (r.h / n - 48) / 2 - 4, 1) : drawDecor(g, r.d, r.x + i * (r.w / n) + (r.w / n - 48) / 2, r.y + r.h / 2 - 30, 1); });
        (l.c || []).forEach((q, j) => { const x = q[0] * W, y = q[1] * H, h = ball.mola && ball.mola[0] === j ? Math.max(0, 1 - (T - ball.mola[1]) * 5) : 0, r = q[2] * W * (1 + h * .15); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(x + 2, y + 4, r, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = h ? '#FFD54A' : '#FF4F87'; g.beginPath(); g.arc(x, y, r * .8, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.arc(x, y, r * .38, 0, 7); g.fill(); });
        g.fillStyle = '#fff'; g.fillRect(hx - 1, hy - 40, 2, 40); g.fillStyle = '#E6336E'; g.beginPath(); g.moveTo(hx + 1, hy - 40); g.lineTo(hx + 20, hy - 33); g.lineTo(hx + 1, hy - 26); g.fill();
        if (de) { const dx = de[0] - ate[0], dy = de[1] - ate[1], c = Math.hypot(dx, dy), d = Math.min(MAX, c), p = d / MAX; g.lineCap = 'round';
          g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.setLineDash([2, 8]); g.beginPath(); g.moveTo(...de); g.lineTo(...ate); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(de[0], de[1], 13, 0, 7); g.stroke();
          if (d > 8) { const ux = dx / c, uy = dy / c, k = 22 + d * .85, ex = ball.x + ux * k, ey = ball.y + uy * k, cor = p < .5 ? '#FFFFFF' : p < .85 ? '#FFE27A' : '#FF7A5C'; g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 9; g.beginPath(); g.moveTo(ball.x + ux * 14, ball.y + uy * 14); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = cor; g.lineWidth = 5; g.beginPath(); g.moveTo(ball.x + ux * 14, ball.y + uy * 14); g.lineTo(ex, ey); g.stroke(); g.fillStyle = cor; g.beginPath(); g.moveTo(ex + ux * 13, ey + uy * 13); g.lineTo(ex - uy * 10, ey + ux * 10); g.lineTo(ex + uy * 10, ey - ux * 10); g.fill(); } }
        vez = vez.filter(v => T - v[2] < .8); vez.forEach(v => { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(v[0], v[1], 8 + (T - v[2]) * 40, 0, 7); g.stroke(); });
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(ball.x + 2, ball.y + 3, R, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ball.x, ball.y, R, 0, 7); g.fill(); if (!de && !wait && still()) { g.strokeStyle = 'rgba(255,255,255,' + (.35 + .3 * Math.sin(s * 5)) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(ball.x, ball.y, R + 6, 0, 7); g.stroke(); }
        if (msg) { g.font = '34px Px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = 'rgba(43,27,46,.85)'; g.lineJoin = 'round'; if (!msg.startsWith('⭐')) g.strokeText(msg, W / 2, H / 2); g.fillStyle = '#fff'; g.fillText(msg, W / 2, H / 2); }
        g.textBaseline = 'alphabetic'; g.font = '17px Px'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(43,27,46,.6)'; const tx = usou ? 'Tacadas: ' + tac : 'Puxa de qualquer lugar da tela e solta'; g.strokeText(tx, W / 2, H - 10); g.fillStyle = '#fff'; g.fillText(tx, W / 2, H - 10); },
      label: () => '⭐ ' + stars }; };
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `.gf{position:absolute;inset:0;overflow-y:auto;padding:12px;touch-action:pan-y;z-index:4}.gf-t{display:flex;justify-content:space-between;font-size:19px;color:#2B1B2E;margin:0 2px 10px}
  .gf-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gf-g button{border:0;background:#FFFDF6;border-radius:14px;padding:10px 8px;min-height:92px;font-family:inherit;color:#2B1B2E;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:0 4px 0 rgba(43,27,46,.3);border-bottom:7px solid var(--gc)}.gf-g button:disabled{opacity:.6}.gf-g span{font-size:26px}.gf-g b{font-size:16px;line-height:1.1}.gf-g small{font-size:14px;color:#6b4a66}` }));
})();
