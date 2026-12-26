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

  const disco = (g, x, y, r, c) => { g.fillStyle = c; r = Math.max(.5, r); for (let j = -Math.floor(r); j <= r; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j)) + .2); g.fillRect(x - w, y + j, w * 2 + 1, 1); } };
  /* ---------- a partida ---------- */
  window.LOGOLF = function (api) { const W = api.W, H = api.H, A = $('gArea'), O = $('gOver'); let campo = null, lv = 0, tac = 0, stars = 0, uns = 0, ball = null, de = null, ate = null, msg = '', wait = 0, T = 0, volta = null, vez = [], usou = false; const fundo = { k: '', c: document.createElement('canvas') };
    const tom = (c, k) => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return `rgb(${v.map((x, i) => Math.round(k < 0 ? x * (1 + k) - k * [0, 0, 14][i] : x + ([255, 248, 220][i] - x) * k)).join()})`; };
    /* canto arredondado em degrau */
    const mancha = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x + 4, y, w - 8, h); g.fillRect(x + 2, y + 1, w - 4, h - 2); g.fillRect(x + 1, y + 2, w - 2, h - 4); g.fillRect(x, y + 4, w, h - 8); };
    function pinta(l, h, W, H) { const U = W / 192, X = v => Math.round(v / U), c = CAMPOS[campo].g, r = mulberry(campo * 7 + lv + 1); fundo.k = campo + '.' + lv + '.' + h; fundo.c.width = 192; fundo.c.height = h; const g = fundo.c.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 192, h); g.fillStyle = tom(c, .09); for (let y = 0; y < h; y += 28) g.fillRect(0, y, 192, 14);
      for (let i = 0; i < 260; i++) { const x = r() * 192 | 0, y = r() * h | 0; g.fillStyle = tom(c, r() < .5 ? -.13 : .22); g.fillRect(x, y, 1, 3); g.fillRect(x + 1, y + 1, 1, 2); } if (campo < 5) for (let i = 0; i < 9; i++) { const x = 8 + r() * 176 | 0, y = 8 + r() * (h - 16) | 0; g.fillStyle = FLO[i % 3]; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.fillStyle = '#EEC64E'; g.fillRect(x, y, 1, 1); }
      (l.s || []).forEach(q => { const b = caixa(q, W, H), x = X(b.x), y = X(b.y), w = X(b.w), a = X(b.h); mancha(g, x - 1, y - 1, w + 2, a + 2, tom(c, -.35)); mancha(g, x, y, w, a, '#C9A866'); mancha(g, x + 1, y + 2, w - 2, a - 3, '#EBD49A'); for (let i = 0; i < w * a / 26; i++) { g.fillStyle = i % 3 ? '#D4B878' : '#F8EAC0'; g.fillRect(x + 3 + r() * (w - 6) | 0, y + 4 + r() * (a - 7) | 0, i % 3 ? 2 : 1, 1); } });
      (l.w || []).forEach(q => { const b = caixa(q, W, H), x = X(b.x), y = X(b.y), w = X(b.w), a = X(b.h); mancha(g, x - 2, y - 2, w + 4, a + 4, '#C9A866'); mancha(g, x - 1, y - 1, w + 2, a + 2, '#6D4720'); mancha(g, x, y, w, a, '#2A6E9E'); mancha(g, x + 1, y + 3, w - 2, a - 4, '#4FA7D4'); g.fillStyle = '#7FC4E4'; for (let i = 0; i < w * a / 90; i++) g.fillRect(x + 4 + r() * (w - 10) | 0, y + 6 + r() * (a - 10) | 0, 3, 1); });
      const hx = X(l.h[0] * W), hy = X(l.h[1] * H); disco(g, hx, hy, HR / U + 2, tom(c, .25)); disco(g, hx, hy, HR / U, '#4A2A1C'); disco(g, hx, hy + 1, HR / U - 1, '#140C0E');
      g.fillStyle = '#4A2A1C'; g.fillRect(0, 0, 192, 3); g.fillRect(0, h - 3, 192, 3); g.fillRect(0, 0, 3, h); g.fillRect(189, 0, 3, h); g.fillStyle = '#8D5832'; g.fillRect(0, 0, 192, 2); g.fillRect(0, 0, 2, h); g.fillRect(190, 0, 1, h); g.fillRect(0, h - 2, 192, 1); }
    const FLO = ['#F2ECDC', '#E3A9B2', '#BFD9F2'];
    const dIc = (k, z) => `<i class="fic" style="width:${z}px;height:${z}px;background:url(lo/decor.png) -${k % 16 * z}px -${(k >> 4) * z}px/${16 * z}px auto"></i>`, icone = i => [() => dIc(1, 40), () => fIc(200, 36), () => dIc(108, 36), () => LOGAMES.jIc(21, 34), () => fIc(223, 36), () => LOGAMES.jIc(5, 34), () => dIc(38, 38), () => LOGAMES.jIc(18, 38), () => LOGAMES.jIc(9, 34), () => LOGAMES.jIc(29, 36)][i]();
    const salvo = () => { const g = ((cur() || {}).games || {}).golf || {}, c = Object.assign({}, g.cp || {}); if (g.best && !c.c0) c.c0 = Math.max(3, Math.min(9, Math.round(g.best / 10))); return c; };
    const still = () => Math.hypot(ball.vx, ball.vy) < 8, L = () => CAMPOS[campo].L[Math.min(lv, 2)];
    function menu() { const c = salvo(), tot = Object.values(c).reduce((a, b) => a + b, 0);
      O.innerHTML = `<div class="gf"><div class="gf-t"><b>Escolhe o campo</b><span>${LOGAMES.jIc(3, 20)} ${tot}/90</span></div><div class="gf-g">${CAMPOS.map((K, i) => { const s = c['c' + i] || 0, ab = i === 0 || c['c' + (i - 1)]; return `<button ${ab ? '' : 'disabled'} onclick="LOGAMES.golfe(${i})" style="--gc:${K.g}"><span class="${ab ? '' : 'tr'}">${icone(i)}</span><b>${K.n}</b><small>${ab ? (s ? LOGAMES.jIc(3, 16) + ' ' + s + '/9' : 'Novo!') : 'Termina o anterior'}</small></button>`; }).join('')}</div></div>`; }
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
        else if (r === 'buraco') { const s = estrelas(tac, L().par); if (tac <= 1) uns++; stars += s; api.set(stars * 10); api.add(0); msg = tac <= 1 ? 'Buraco em um!' : '' + s; wait = 1.3; ball = { x: L().h[0] * W, y: L().h[1] * H, vx: 0, vy: 0, fim: 1 }; sfx('claim'); } },
      /* desenho em pixel art: medidas de 192 de largura (u converte), cenário parado fica guardado em 'fundo' */
      draw: (g, W, H, t) => { const U = W / 192, u = v => v / U, h = Math.ceil(H / U); g.save(); g.scale(U, U); if (campo == null) { g.fillStyle = '#7DB855'; g.fillRect(0, 0, 192, h); g.restore(); return; } const l = L(), s = t / 1000, X = v => Math.round(u(v));
        if (fundo.k !== campo + '.' + lv + '.' + h) pinta(l, h, W, H); g.drawImage(fundo.c, 0, 0);
        (l.w || []).forEach(q => { const r = caixa(q, W, H), x = X(r.x), y = X(r.y), w = X(r.w), a = X(r.h); g.fillStyle = '#BFEBFF'; for (let i = 0; i < w * a / 260; i++) { const m = Math.floor(s * 2 + i) % 3; g.fillRect(x + 5 + (i * 31 + m) % Math.max(1, w - 16), y + 6 + (i * 17) % Math.max(1, a - 12), 5 - m, 1); } });
        (l.v || []).forEach(q => { const r = caixa(q, W, H), x = X(r.x), y = X(r.y), w = X(r.w), a = X(r.h), dx = Math.sign(q[4]), dy = Math.sign(q[5]); g.save(); g.beginPath(); g.rect(x, y, w, a); g.clip(); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x, y, w, a); g.fillStyle = 'rgba(255,255,255,.8)'; const o = Math.floor(s * 26) % 26; for (let i = -1; i < w / 26 + 1; i++) for (let j = -1; j < a / 26 + 1; j++) { const cx = x + 13 + i * 26 + dx * o, cy = y + 13 + j * 26 + dy * o + (i % 2) * 6; for (let k = 0; k < 4; k++) dx ? (g.fillRect(cx + dx * k, cy - 4 + k, 2, 1), g.fillRect(cx + dx * k, cy + 3 - k, 2, 1)) : (g.fillRect(cx - 4 + k, cy + dy * k, 1, 2), g.fillRect(cx + 3 - k, cy + dy * k, 1, 2)); } g.restore(); });
        if (l.p) [[l.p[0], l.p[1], '#FF8FD0', '#8B3F7A'], [l.p[2], l.p[3], '#8FE3FF', '#2F6F96']].forEach(([a, b, c, d], j) => { const x = X(a * W), y = X(b * H); disco(g, x, y, 11, '#140C1E'); disco(g, x, y, 10, d); disco(g, x, y, 7, '#1B1030'); for (let k = 0; k < 9; k++) { const an = s * (j ? -3 : 3) + k * .7, q = 9 - k * .9; g.fillStyle = k % 2 ? c : '#fff'; g.fillRect(Math.round(x + Math.cos(an) * q), Math.round(y + Math.sin(an) * q), 2, 2); } });
        moveis(l, W, H, T).forEach(r => { const x = X(r.x), y = X(r.y), w = X(r.w), a = X(r.h); g.fillStyle = 'rgba(20,10,10,.3)'; g.fillRect(x + 2, y + 3, w, a); g.fillStyle = '#2B1712'; g.fillRect(x, y + 1, w, a - 2); g.fillRect(x + 1, y, w - 2, a); g.fillStyle = r.anda ? '#A83A3C' : '#8D5832'; g.fillRect(x + 1, y + 1, w - 2, a - 2); g.fillStyle = r.anda ? '#D9675A' : '#B07A45'; g.fillRect(x + 1, y + 1, w - 2, 1); g.fillRect(x + 1, y + 1, 1, a - 2); g.fillStyle = r.anda ? '#6B1A24' : '#5A3420'; g.fillRect(x + 1, y + a - 2, w - 2, 1); g.fillRect(x + w - 2, y + 1, 1, a - 2);
          const v = r.h > r.w * 1.2, L0 = v ? a : w, z = Math.max(.42, Math.min(.72, (v ? w : a) / 34)), n = Math.max(1, Math.round(L0 / (40 * z))); for (let i = 0; i < n; i++) v ? drawDecor(g, r.d, x + w / 2 - 24 * z, y + (i + .5) * a / n - 26 * z, z) : drawDecor(g, r.d, x + (i + .5) * w / n - 24 * z, y + a / 2 - 28 * z, z); });
        (l.c || []).forEach((q, j) => { const x = X(q[0] * W), y = X(q[1] * H), f = ball.mola && ball.mola[0] === j ? Math.max(0, 1 - (T - ball.mola[1]) * 5) : 0, r = u(q[2] * W) * (1 + f * .16); disco(g, x + 1, y + 2, r, 'rgba(20,10,10,.3)'); disco(g, x, y, r, '#140C0E'); disco(g, x, y, r - 1, '#EBECEE'); disco(g, x, y, r * .78, f ? '#F4A23C' : '#AD2A2E'); disco(g, x - 1, y - 1, r * .62, f ? '#FEE071' : '#CF4A40'); disco(g, x, y, r * .34, '#FBF4E2'); });
        const hx = X(l.h[0] * W), hy = X(l.h[1] * H); LOGAMES.spr(g, 16, hx + 6, hy - 14, .66);
        if (de) { const dx = de[0] - ate[0], dy = de[1] - ate[1], c = Math.hypot(dx, dy), d = Math.min(MAX, c), p = d / MAX; g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < c / 9; i++) { const q = i / (c / 9); g.fillRect(X(de[0] - dx * q), X(de[1] - dy * q), 2, 2); }
          if (d > 8) { const a = dx / c, b = dy / c, n = 3 + Math.round(p * 8), cor = p < .5 ? '#FFFFFF' : p < .85 ? '#FFE27A' : '#FF7A5C', bx = u(ball.x), by = u(ball.y); for (let i = 0; i < n; i++) { const q = 10 + i * 6, r = 2 + (i === n - 1 ? 2 : 0); disco(g, Math.round(bx + a * q), Math.round(by + b * q), r + 1, 'rgba(20,10,10,.55)'); disco(g, Math.round(bx + a * q), Math.round(by + b * q), r, cor); } } }
        vez = vez.filter(v => T - v[2] < .8); vez.forEach(v => { const r = 4 + (T - v[2]) * 22; g.fillStyle = '#fff'; for (let i = 0; i < 14; i++) g.fillRect(Math.round(u(v[0]) + Math.cos(i * .45) * r), Math.round(u(v[1]) + Math.sin(i * .45) * r), 2, 1); });
        const bx = X(ball.x), by = X(ball.y); disco(g, bx + 1, by + 2, 5, 'rgba(20,10,10,.35)'); disco(g, bx, by, 5, '#140C0E'); disco(g, bx, by, 4, '#D3D6DD'); disco(g, bx - 1, by - 1, 3, '#fff'); if (!de && !wait && still() && Math.sin(s * 5) > -.2) { g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 8; i++) g.fillRect(Math.round(bx + Math.cos(i * .785 + s) * 9), Math.round(by + Math.sin(i * .785 + s) * 9), 1, 1); }
        if (msg) { if (/^\d$/.test(msg)) for (let i = 0; i < 3; i++) { g.globalAlpha = i < +msg ? 1 : .3; LOGAMES.spr(g, 3, 60 + i * 36, h / 2 - (i === 1 ? 8 : 0), .8); g.globalAlpha = 1; } else LOGAMES.txt(g, msg, 96, h / 2, 20, '#FFE27A'); }
        LOGAMES.txt(g, usou ? 'Tacadas: ' + tac : 'Puxa de qualquer lugar da tela e solta', 96, h - 8, 9); g.restore(); },
      label: () => stars * 10 + ' pts' }; };
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `.gf{position:absolute;inset:0;overflow-y:auto;padding:12px;touch-action:pan-y;z-index:4}.gf-t{display:flex;justify-content:space-between;font-size:19px;color:#2B1B2E;margin:0 2px 10px}
  .gf-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gf-g button{border:0;background:#FFFDF6;border-radius:14px;padding:10px 8px;min-height:92px;font-family:inherit;color:#2B1B2E;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:0 4px 0 rgba(43,27,46,.3);border-bottom:7px solid var(--gc)}.gf-g button:disabled{opacity:.6}.gf-g span{font-size:26px}.gf-g b{font-size:16px;line-height:1.1}.gf-g small{font-size:14px;color:#6b4a66}` }));
})();
