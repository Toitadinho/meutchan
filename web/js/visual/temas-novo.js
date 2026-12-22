/* ===== Temas de datas — efeitos novos (canvas) =====
   Cada data tem uma cena própria, com o nome/inicial dos dois, a contagem de dias juntos e as fotos:
   Natal (neve + varal de luzinhas + bolinhas com as fotos), Réveillon (fogos com as iniciais),
   Carnaval (confete + serpentina), Páscoa (ovinhos + coelho espiando), Dia do Beijo (beijinhos),
   Namorados (corações com as iniciais), Junina (bandeirinhas + fagulhas), Primavera (pétalas + borboletas),
   Halloween (morcegos + aranha + névoa), Aniversário de namoro (fotos subindo em corações) e
   Aniversário de cada um (balões com o nome).
   Toque na tela solta uma explosãozinha do tema. Uma vez por dia aparece um recadinho da data.
   window.MTFX.start(tema, info) / stop() / burst(x, y) / intro(force) */
(function () {
  const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  let cv, cx, W = 0, H = 0, DPR = 1, theme = '', info = {}, parts = [], deco = null, raf = 0, last = 0, t0 = 0, imgs = {}, fogEl = null;

  /* ---------- formas ---------- */
  function heartPath(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * .35); c.bezierCurveTo(x, y - s * .05, x - s * .5, y - s * .05, x - s * .5, y + s * .3); c.bezierCurveTo(x - s * .5, y + s * .62, x - s * .1, y + s * .78, x, y + s); c.bezierCurveTo(x + s * .1, y + s * .78, x + s * .5, y + s * .62, x + s * .5, y + s * .3); c.bezierCurveTo(x + s * .5, y - s * .05, x, y - s * .05, x, y + s * .35); c.closePath(); }
  const sprites = {};
  function sprite(key, w, h, draw) { if (sprites[key]) return sprites[key]; const o = document.createElement('canvas'); o.width = Math.ceil(w * DPR); o.height = Math.ceil(h * DPR); const c = o.getContext('2d'); c.scale(DPR, DPR); draw(c, w, h); sprites[key] = { c: o, w, h }; return sprites[key]; }
  const glow = (col, r) => sprite('g' + col + r, r * 2, r * 2, (c) => { const g = c.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, col); g.addColorStop(.35, col.replace(/[\d.]+\)$/, '.45)')); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2); });
  function blit(s, x, y, rot, sc, a) { cx.save(); cx.globalAlpha = a == null ? 1 : a; cx.translate(x, y); if (rot) cx.rotate(rot); if (sc && sc !== 1) cx.scale(sc, sc); cx.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); cx.restore(); }

  const flake = (r) => sprite('fl' + r, r * 2 + 6, r * 2 + 6, (c, w) => { const m = w / 2; c.shadowColor = 'rgba(90,110,160,.55)'; c.shadowBlur = 3; if (r < 4) { const g = c.createRadialGradient(m, m, 0, m, m, r); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.6, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(m, m, r, 0, TAU); c.fill(); return; }
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.4; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, ex = m + Math.cos(a) * r, ey = m + Math.sin(a) * r; c.beginPath(); c.moveTo(m, m); c.lineTo(ex, ey); c.stroke();
      const bx = m + Math.cos(a) * r * .55, by = m + Math.sin(a) * r * .55; [-1, 1].forEach(sg => { c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + sg * .7) * r * .32, by + Math.sin(a + sg * .7) * r * .32); c.stroke(); }); } });
  const heartS = (col, s, txt) => sprite('h' + col + s + (txt || ''), s + 4, s + 4, (c) => { c.save(); c.shadowColor = 'rgba(120,0,40,.25)'; c.shadowBlur = 4; c.shadowOffsetY = 1; c.fillStyle = col; heartPath(c, s / 2 + 2, 2, s); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(s * .3 + 2, s * .3 + 2, s * .09, s * .14, -.6, 0, TAU); c.fill();
    if (txt) { c.fillStyle = '#fff'; c.font = '900 ' + Math.round(s * .36) + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, s / 2 + 2, s * .5 + 2); } });
  const petal = (col) => sprite('p' + col, 16, 20, (c) => { const g = c.createLinearGradient(0, 0, 16, 20); g.addColorStop(0, '#fff'); g.addColorStop(.35, col); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.moveTo(8, 1); c.bezierCurveTo(16, 6, 14, 16, 8, 19); c.bezierCurveTo(2, 16, 0, 6, 8, 1); c.fill(); });
  const egg = (a, b, k) => sprite('e' + a + b + k, 22, 28, (c) => { c.save(); c.beginPath(); c.ellipse(11, 15, 10, 13, 0, 0, TAU); c.clip(); c.fillStyle = a; c.fillRect(0, 0, 22, 28);
    c.fillStyle = b; c.strokeStyle = b; c.lineWidth = 2.4; if (k === 0) { c.beginPath(); for (let x = 0; x <= 22; x += 4) c.lineTo(x, 13 + (x / 4 % 2 ? -3 : 3)); c.stroke(); } else if (k === 1) { [[6, 8], [15, 10], [8, 19], [16, 21], [11, 14]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); }); } else { c.fillRect(0, 10, 22, 3); c.fillRect(0, 18, 22, 3); }
    c.restore(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(7, 9, 2.2, 4, -.4, 0, TAU); c.fill(); });
  const kiss = (col) => sprite('k' + col, 34, 22, (c) => { c.fillStyle = col; c.beginPath(); c.moveTo(2, 9); c.bezierCurveTo(7, 1, 13, 2, 17, 6); c.bezierCurveTo(21, 2, 27, 1, 32, 9); c.bezierCurveTo(27, 10, 22, 11, 17, 10); c.bezierCurveTo(12, 11, 7, 10, 2, 9); c.fill();
    c.beginPath(); c.moveTo(3, 11); c.bezierCurveTo(10, 11, 24, 11, 31, 11); c.bezierCurveTo(26, 20, 8, 20, 3, 11); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(11, 14, 4, 1.4, 0, 0, TAU); c.fill(); });
  const photoS = (src, nm, col, s) => { const im = imgs[src]; const key = 'ph' + (im && im.complete && im.naturalWidth ? src.length + src.slice(-20) : 'x' + nm + col) + s;
    return sprite(key, s + 6, s + 6, (c) => { const m = s / 2 + 3; c.fillStyle = '#fff'; c.beginPath(); c.arc(m, m, s / 2 + 3, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(m, m, s / 2, 0, TAU); c.clip();
      if (im && im.complete && im.naturalWidth) { const r = Math.max(s / im.naturalWidth, s / im.naturalHeight); c.drawImage(im, m - im.naturalWidth * r / 2, m - im.naturalHeight * r / 2, im.naturalWidth * r, im.naturalHeight * r); }
      else { c.fillStyle = col; c.fillRect(0, 0, s + 6, s + 6); c.fillStyle = '#fff'; c.font = '900 ' + Math.round(s * .45) + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((nm || '?').charAt(0).toUpperCase(), m, m + 1); }
      c.restore(); }); };
  const loadImg = src => { if (!src || imgs[src]) return; const im = new Image(); im.onload = () => { Object.keys(sprites).forEach(k => { if (k.startsWith('ph') || k.startsWith('orn')) delete sprites[k]; }); }; im.src = src; imgs[src] = im; };

  /* ---------- cenas ---------- */
  const ini = () => [(info.me || 'V').charAt(0).toUpperCase(), (info.them || 'A').charAt(0).toUpperCase()];
  const S2 = {
    natal: { n: () => Math.round(W * H / 9000), make(top) { const z = Math.random(); return { k: 'snow', x: R(0, W), y: top ? R(-H, 0) : -10, r: z < .7 ? R(1.5, 3.5) : R(5, 8), z, vy: 18 + z * 40, ph: R(0, TAU), rot: R(0, TAU) }; },
      deco: () => ({ bulbs: true, orns: true }) },
    reveillon: { n: () => Math.round(W * H / 16000), make(top) { return { k: 'spark', x: R(0, W), y: top ? R(-H, H) : -10, vy: R(10, 26), r: R(1, 2.6), ph: R(0, TAU), col: pick(['255,214,90', '255,243,176', '255,255,255']) }; }, deco: () => ({ fireworks: true }) },
    carnaval: { n: () => Math.round(W * H / 6500), make(top) { return { k: 'conf', x: R(0, W), y: top ? R(-H, 0) : -14, vy: R(40, 80), vx: R(-10, 10), w: R(6, 10), h: R(10, 16), ph: R(0, TAU), sp: R(2, 6), rot: R(0, TAU), col: pick(['#E91E63', '#FFC107', '#7B1FA2', '#1E88E5', '#43A047', '#FF5722', '#00BCD4']) }; }, deco: () => ({ streamers: true }) },
    pascoa: { n: () => Math.round(W * H / 26000), make(top) { return { k: 'egg', x: R(0, W), y: top ? R(-H, 0) : -20, vy: R(22, 38), ph: R(0, TAU), rot: R(-.4, .4), s: R(.8, 1.15), sp: pick([egg('#F8C8DC', '#E87BAA', 0), egg('#C9E4FF', '#5B9BE0', 1), egg('#FFE8A3', '#F2A100', 2), egg('#CFF0D6', '#43A047', 1), egg('#E3D4FF', '#8E63E8', 0)]) }; }, deco: () => ({ bunny: true }) },
    beijo: { n: () => Math.round(W * H / 22000), up: true, make(top) { return { k: 'kiss', x: R(0, W), y: top ? R(0, H + 20) : H + 20, vy: -R(22, 40), ph: R(0, TAU), rot: R(-.4, .4), s: R(.7, 1.25), sp: kiss(pick(['#E8124F', '#FF3D7F', '#C2185B'])) }; }, deco: () => ({}) },
    namorados: { n: () => Math.round(W * H / 18000), up: true, make(top) { const [a, b] = ini(), s = R(16, 30), t = Math.random() < .3 ? (Math.random() < .5 ? a : b) : ''; return { k: 'heart', x: R(0, W), y: top ? R(0, H + 20) : H + 20, vy: -R(26, 46), ph: R(0, TAU), s, sp: heartS(pick(['#E0284F', '#FF5C7A', '#FF8FA3', '#C2185B']), Math.round(s), t && s > 22 ? t : '') }; }, deco: () => ({ glowHeart: true }) },
    junina: { n: () => Math.round(W * H / 22000), up: true, make(top) { return { k: 'ember', x: R(W * .1, W * .9), y: top ? R(H * .4, H + 10) : H + 10, vy: -R(30, 60), r: R(1.2, 2.6), ph: R(0, TAU), life: R(.5, 1) }; }, deco: () => ({ flags: true }) },
    primavera: { n: () => Math.round(W * H / 14000), make(top) { return { k: 'petal', x: R(-20, W), y: top ? R(-H, 0) : -16, vy: R(22, 40), vx: R(8, 24), ph: R(0, TAU), rot: R(0, TAU), sp: petal(pick(['#F48FB1', '#F8BBD0', '#EC5F9A', '#FFD1DC', '#FFB74D'])), s: R(.7, 1.2) }; }, deco: () => ({ butterflies: true }) },
    halloween: { n: () => 0, make() { return null; }, deco: () => ({ bats: true, spider: true, fog: true }) },
    aniver: { n: () => Math.round(W * H / 20000), up: true, make(top) { const s = R(14, 26); return { k: 'heart', x: R(0, W), y: top ? R(0, H + 20) : H + 20, vy: -R(24, 40), ph: R(0, TAU), s, sp: heartS(pick(['#FF6B9A', '#FFB3CB', '#E6336E']), Math.round(s)) }; }, deco: () => ({ photos: true }) },
    niver: { n: () => Math.round(W * H / 14000), make(top) { return { k: 'conf', x: R(0, W), y: top ? R(-H, 0) : -14, vy: R(30, 60), vx: R(-8, 8), w: R(5, 8), h: R(8, 12), ph: R(0, TAU), sp: R(2, 6), rot: R(0, TAU), col: pick(['#FFB300', '#2BB5E8', '#FF7A9A', '#7CD992', '#B388FF']) }; }, deco: () => ({ balloons: true }) }
  };

  /* ---------- decorações fixas/animadas ---------- */
  function setupDeco() {
    const d = (S2[theme] && S2[theme].deco()) || {}; deco = d;
    if (d.bulbs) { d.bl = []; const sw = Math.max(3, Math.round(W / 140)); for (let x = 6; x < W; x += 26) d.bl.push({ x, c: ['255,70,70', '70,210,110', '255,205,70', '90,170,255'][d.bl.length % 4], ph: R(0, TAU) }); d.sw = sw; }
    if (d.orns) { d.or = [['me', info.photoMe, info.me, '#D23A3A'], ['them', info.photoThem, info.them, '#2E8B57']].map((o, i) => ({ x: W * (i ? .75 : .6), len: 18 + i * 16, ph: i * 1.7, src: o[1], nm: o[2], col: o[3] })); }
    if (d.fireworks) { d.fw = []; d.fwAt = 0; }
    if (d.streamers) { d.st = [0, 1].map(i => ({ side: i, ph: R(0, TAU), col: i ? '#FFC107' : '#E91E63' })); }
    if (d.bunny) { d.bn = { at: 4, side: 1 }; }
    if (d.glowHeart) {}
    if (d.flags) { d.fl = []; [0].forEach(r => { for (let x = 6; x < W + 20; x += 18) d.fl.push({ x, r, col: pick(['#E53935', '#FFC107', '#1E88E5', '#43A047', '#FF8F00', '#8E24AA']), ph: R(0, TAU) }); }); }
    if (d.butterflies) { d.bf = [0, 1, 2].map(i => ({ x: R(0, W), y: R(H * .2, H * .7), vx: R(18, 30) * (Math.random() < .5 ? -1 : 1), ph: R(0, TAU), col: pick(['#FF9EC7', '#FFD54F', '#B39DDB', '#80DEEA']) })); }
    if (d.bats) { d.bt = [0, 1, 2, 3].map(i => ({ x: R(-W, 0), y: R(H * .08, H * .45), v: R(40, 70), ph: R(0, TAU), s: R(.7, 1.2) })); d.sp = { x: W * .82, ph: 0 }; }
    if (d.fog) { fogEl = document.createElement('div'); fogEl.style.cssText = 'position:absolute;left:-10%;right:-10%;bottom:0;height:28%;background:radial-gradient(ellipse at 30% 100%,rgba(120,70,160,.28),transparent 60%),radial-gradient(ellipse at 75% 100%,rgba(240,122,26,.18),transparent 55%);animation:mtfog 9s ease-in-out infinite alternate;pointer-events:none'; cv.parentNode.appendChild(fogEl); }
    if (d.photos) { d.ph = [['me', info.photoMe, info.me, '#E6336E'], ['them', info.photoThem, info.them, '#8E63E8']].map((o, i) => ({ x: W * (i ? .72 : .28), y: H + 60 + i * H * .5, src: o[1], nm: o[2], col: o[3], ph: i * 2 })); }
    if (d.balloons) { const nm = info.bday || ''; d.bl2 = [0, 1, 2, 3, 4].map(i => ({ x: W * (.12 + i * .19) + R(-10, 10), y: H + R(40, H), v: R(28, 44), ph: R(0, TAU), col: ['#FFB300', '#2BB5E8', '#FF7A9A', '#7CD992', '#B388FF'][i], txt: i === 2 ? nm : '' })); }
  }

  function drawDeco(t, dt) {
    const d = deco || {};
    /* Natal: varal de luzinhas em ondas no topo */
    if (d.bl) { const sag = 16, seg = W / d.sw, y0 = 3; const yy = x => y0 + sag * Math.abs(Math.sin(Math.PI * x / seg));
      cx.strokeStyle = 'rgba(40,60,40,.75)'; cx.lineWidth = 1.4; cx.beginPath(); for (let x = 0; x <= W; x += 6) cx.lineTo(x, yy(x)); cx.stroke();
      d.bl.forEach(b => { const y = yy(b.x) + 6, a = .55 + .45 * Math.sin(t * 2.2 + b.ph); blit(glow('rgba(' + b.c + ',.9)', 14), b.x, y, 0, 1, a * .8); cx.fillStyle = 'rgb(' + b.c + ')'; cx.beginPath(); cx.ellipse(b.x, y, 3.2, 4.6, 0, 0, TAU); cx.fill(); cx.fillStyle = 'rgba(30,40,30,.8)'; cx.fillRect(b.x - 2, y - 7, 4, 3); }); }
    /* Natal: bolinhas de árvore penduradas com a foto de cada um (só nas abas, pra não tampar título nem botão) */
    if (d.or && ['home', 'nos', 'jogos', 'perfil'].includes(cur)) d.or.forEach(o => { const sw = Math.sin(t * 1.3 + o.ph) * .12, ex = o.x + Math.sin(sw) * o.len, ey = 14 + Math.cos(sw) * o.len; cx.strokeStyle = 'rgba(200,170,90,.9)'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(o.x, 12); cx.lineTo(ex, ey); cx.stroke();
      cx.fillStyle = '#E0B84A'; cx.fillRect(ex - 4, ey - 2, 8, 6); const s = photoS(o.src || '', o.nm, o.col, 34); blit(s, ex, ey + 21, sw * .6, 1, 1);
      cx.fillStyle = 'rgba(255,255,255,.55)'; cx.beginPath(); cx.ellipse(ex - 8, ey + 12, 3, 5, -.5, 0, TAU); cx.fill(); });
    /* Réveillon: fogos (de vez em quando um com as iniciais) */
    if (d.fw) { d.fwAt -= dt; if (d.fwAt <= 0) { d.fwAt = R(1.6, 3.2); firework(R(W * .15, W * .85), R(H * .1, H * .32), Math.random() < .25); }
      cx.globalCompositeOperation = 'lighter'; d.fw = d.fw.filter(p => { p.life -= dt; if (p.life <= 0) return false; p.vy += 40 * dt; p.vx *= .985; p.vy *= .985; const px = p.x, py = p.y; p.x += p.vx * dt; p.y += p.vy * dt; const a = Math.min(1, p.life / p.max * 1.6);
        cx.strokeStyle = 'rgba(' + p.col + ',' + a + ')'; cx.lineWidth = p.w; cx.beginPath(); cx.moveTo(px - p.vx * .05, py - p.vy * .05); cx.lineTo(p.x, p.y); cx.stroke(); return true; }); cx.globalCompositeOperation = 'source-over';
      d.txt && d.txt.life > 0 && (d.txt.life -= dt, cx.save(), cx.globalAlpha = Math.min(1, d.txt.life), cx.fillStyle = '#FFE27A', cx.shadowColor = 'rgba(255,200,60,.9)', cx.shadowBlur = 16, cx.font = '900 34px Nunito, system-ui, sans-serif', cx.textAlign = 'center', cx.fillText(d.txt.s, d.txt.x, d.txt.y), cx.restore()); }
    /* Carnaval: serpentinas nos cantos de cima */
    if (d.st) d.st.forEach(s => { cx.strokeStyle = s.col; cx.lineWidth = 3; cx.lineCap = 'round'; cx.beginPath(); const x0 = s.side ? W - 4 : 4; for (let i = 0; i <= 40; i++) { const k = i / 40, x = x0 + (s.side ? -1 : 1) * (k * W * .22 + Math.sin(k * 14 + t * 2 + s.ph) * 9), y = k * H * .3; i ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.stroke(); });
    /* Páscoa: coelho espiando pela lateral */
    if (d.bn) { d.bn.at -= dt; let k = 0; if (d.bn.at < 0) { const p = -d.bn.at; k = p < .6 ? p / .6 : p < 3 ? 1 : p < 3.6 ? 1 - (p - 3) / .6 : 0; if (p > 3.6) { d.bn.at = R(8, 14); d.bn.side = Math.random() < .5 ? 0 : 1; } }
      if (k > 0) bunny(d.bn.side ? W + 34 - 52 * ease(k) : -34 + 52 * ease(k), H * .58, d.bn.side, t); }
    /* Namorados: coração grande pulsando no canto, com as iniciais */
    if (d.glowHeart) { const [a, b] = ini(), sc = 1 + Math.sin(t * 3.2) * .06; blit(glow('rgba(255,60,110,.6)', 46), W - 44, H * .2, 0, sc, .55); const hs = heartS('#E0284F', 44, a + '♥' + b); blit(hs, W - 44, H * .2, 0, sc * .9, .9); }
    /* Junina: duas fileiras de bandeirinhas balançando */
    if (d.fl) { [0].forEach(r => { const yb = 2 + r * 30, sag = 9; cx.strokeStyle = 'rgba(90,60,30,.7)'; cx.lineWidth = 1; cx.beginPath(); for (let x = -10; x <= W + 10; x += 8) cx.lineTo(x, yb + sag * Math.abs(Math.sin(Math.PI * (x + r * 40) / (W / 2)))); cx.stroke(); });
      d.fl.forEach(f => { const yb = 2 + f.r * 30 + 9 * Math.abs(Math.sin(Math.PI * (f.x + f.r * 40) / (W / 2))), sw = Math.sin(t * 1.8 + f.ph) * .14; cx.save(); cx.translate(f.x, yb); cx.rotate(sw); cx.fillStyle = f.col; cx.beginPath(); cx.moveTo(-6, 0); cx.lineTo(6, 0); cx.lineTo(6, 13); cx.lineTo(0, 9.5); cx.lineTo(-6, 13); cx.closePath(); cx.fill(); cx.restore(); }); }
    /* Primavera: borboletas */
    if (d.bf) d.bf.forEach(b => { b.x += b.vx * dt; b.y += Math.sin(t * 1.3 + b.ph) * 18 * dt; if (b.x > W + 30) b.x = -30; if (b.x < -30) b.x = W + 30; const fl = Math.abs(Math.sin(t * 10 + b.ph)) * .85 + .15;
      cx.save(); cx.translate(b.x, b.y); cx.scale(b.vx < 0 ? -1.5 : 1.5, 1.5); cx.fillStyle = b.col; [[-1, -6, 9, 7], [-1, 5, 6, 5]].forEach(([sx, y, rx, ry]) => { cx.beginPath(); cx.ellipse(-rx * fl * .7, y * .8, rx * fl, ry, -.3, 0, TAU); cx.fill(); cx.beginPath(); cx.ellipse(rx * fl * .7, y * .8, rx * fl, ry, .3, 0, TAU); cx.fill(); }); cx.fillStyle = '#4A3A2A'; cx.fillRect(-1, -7, 2, 13); cx.restore(); });
    /* Halloween: morcegos + aranha descendo do topo */
    if (d.bt) { d.bt.forEach(b => { b.x += b.v * dt; const y = b.y + Math.sin(t * 2 + b.ph) * 14; if (b.x > W + 40) { b.x = R(-W * .6, -40); b.y = R(H * .08, H * .45); } bat(b.x, y, b.s, Math.sin(t * 12 + b.ph)); });
      const s = d.sp, len = 60 + (Math.sin(t * .6) * .5 + .5) * H * .22; cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(s.x, 0); cx.lineTo(s.x, len); cx.stroke(); spider(s.x, len + 8, t); }
    /* Aniversário de namoro: as fotos dos dois subindo dentro de corações */
    if (d.ph) d.ph.forEach(p => { p.y -= 26 * dt; if (p.y < -70) p.y = H + 70; const x = p.x + Math.sin(t * .9 + p.ph) * 16; blit(glow('rgba(255,110,160,.7)', 40), x, p.y, 0, 1, .55); blit(heartS('#FF6B9A', 64), x, p.y + 2, Math.sin(t + p.ph) * .08, 1, .95); blit(photoS(p.src || '', p.nm, p.col, 34), x, p.y + 4, 0, 1, 1); });
    /* Aniversário: balões subindo, um com o nome */
    if (d.bl2) d.bl2.forEach(b => { b.y -= b.v * dt; if (b.y < -90) { b.y = H + R(40, 140); } const x = b.x + Math.sin(t * .8 + b.ph) * 10; balloon(x, b.y, b.col, b.txt, Math.sin(t * 1.4 + b.ph)); });
  }
  const ease = k => 1 - Math.pow(1 - k, 3);
  function firework(x, y, initials, small) { const cols = pick([['255,214,90', '255,243,176'], ['255,120,170', '255,210,230'], ['140,200,255', '255,255,255'], ['190,140,255', '255,214,90']]), n = small ? 22 : 46;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + R(-.05, .05), v = small ? R(35, 60) : R(70, 120); deco.fw.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: R(1.1, 1.6), max: 1.6, col: pick(cols), w: R(1.2, 2.2) }); }
    if (initials) { const [a, b] = ini(); deco.txt = { s: a + ' ♥ ' + b, x, y: y + 12, life: 2.2 }; } }
  function bunny(x, y, side, t) { cx.save(); cx.translate(x, y); if (side) cx.scale(-1, 1); cx.rotate(.25); const ear = Math.sin(t * 3) * .08;
    cx.fillStyle = '#F4EEF0'; [[-9, -1], [9, 1]].forEach(([ex, s]) => { cx.save(); cx.translate(ex * .6, -22); cx.rotate(s * .15 + ear * s); cx.beginPath(); cx.ellipse(0, -16, 7, 20, 0, 0, TAU); cx.fill(); cx.fillStyle = '#F8B7CB'; cx.beginPath(); cx.ellipse(0, -14, 3.2, 14, 0, 0, TAU); cx.fill(); cx.restore(); cx.fillStyle = '#F4EEF0'; });
    cx.beginPath(); cx.ellipse(0, 0, 26, 23, 0, 0, TAU); cx.fill(); cx.fillStyle = '#2B1B2E'; cx.beginPath(); cx.arc(-8, -4, 3, 0, TAU); cx.arc(8, -4, 3, 0, TAU); cx.fill(); cx.fillStyle = '#F48FB1'; cx.beginPath(); cx.ellipse(0, 4, 3.4, 2.4, 0, 0, TAU); cx.fill();
    cx.fillStyle = 'rgba(255,140,170,.45)'; cx.beginPath(); cx.arc(-15, 6, 4, 0, TAU); cx.arc(15, 6, 4, 0, TAU); cx.fill(); cx.restore(); }
  function bat(x, y, s, f) { cx.save(); cx.translate(x, y); cx.scale(s, s); cx.fillStyle = '#2A1838'; const w = 6 + f * 6; cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(-8, -w, -18, -w * .4); cx.quadraticCurveTo(-14, 0, -18, 4); cx.quadraticCurveTo(-10, 2, -6, 6); cx.quadraticCurveTo(-3, 3, 0, 6); cx.quadraticCurveTo(3, 3, 6, 6); cx.quadraticCurveTo(10, 2, 18, 4); cx.quadraticCurveTo(14, 0, 18, -w * .4); cx.quadraticCurveTo(8, -w, 0, 0); cx.fill(); cx.beginPath(); cx.ellipse(0, 1, 4, 5, 0, 0, TAU); cx.fill(); cx.fillStyle = '#FFB13D'; cx.fillRect(-2.4, -.5, 1.6, 1.6); cx.fillRect(.8, -.5, 1.6, 1.6); cx.restore(); }
  function spider(x, y, t) { cx.save(); cx.translate(x, y); cx.strokeStyle = '#1E1228'; cx.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const a = .4 + i * .32 + Math.sin(t * 4 + i) * .06; [-1, 1].forEach(sg => { cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(sg * 9, -6 + i * 3, sg * (12 + i), 4 + i * 4 * Math.sin(a)); cx.stroke(); }); }
    cx.fillStyle = '#1E1228'; cx.beginPath(); cx.arc(0, 0, 6.5, 0, TAU); cx.fill(); cx.beginPath(); cx.arc(0, -7, 4, 0, TAU); cx.fill(); cx.fillStyle = '#fff'; cx.fillRect(-2.5, -8, 1.8, 1.8); cx.fillRect(.7, -8, 1.8, 1.8); cx.restore(); }
  function balloon(x, y, col, txt, sw) { cx.strokeStyle = 'rgba(120,120,120,.6)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x, y + 26); cx.bezierCurveTo(x + sw * 8, y + 44, x - sw * 8, y + 58, x + sw * 4, y + 76); cx.stroke();
    const g = cx.createRadialGradient(x - 7, y - 9, 2, x, y, 26); g.addColorStop(0, '#fff'); g.addColorStop(.25, col); g.addColorStop(1, col); cx.fillStyle = g; cx.beginPath(); cx.ellipse(x, y, 20, 25, 0, 0, TAU); cx.fill(); cx.fillStyle = col; cx.beginPath(); cx.moveTo(x - 4, y + 27); cx.lineTo(x + 4, y + 27); cx.lineTo(x, y + 22); cx.fill();
    if (txt) { cx.fillStyle = '#fff'; cx.font = '900 ' + (txt.length > 6 ? 9 : 11) + 'px Nunito, system-ui, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(txt.slice(0, 9), x, y); } }

  /* ---------- partículas ---------- */
  function step(dt, t) {
    const sc = S2[theme]; if (!sc) return; const want = sc.n();
    while (parts.length < want) { const p = sc.make(parts.length < want * .9 && t < .2); if (!p) break; parts.push(p); }
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i];
      if (p.burst) { p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + (p.vr || 0) * dt; }
      else { p.y += p.vy * dt; p.x += (p.vx || 0) * dt + Math.sin(t * .9 + p.ph) * (p.k === 'snow' ? 10 + p.z * 14 : p.k === 'heart' || p.k === 'kiss' ? 16 : 22) * dt; if (p.rot != null) p.rot += (p.k === 'petal' ? 1.2 : .6) * dt * (p.ph > Math.PI ? 1 : -1);
        if (p.y > H + 30 || p.y < -40 || p.x < -40 || p.x > W + 40) { if (parts.length > want) { parts.splice(i, 1); continue; } Object.assign(p, sc.make(false)); continue; } }
      draw(p, t); }
  }
  function draw(p, t) { const a = p.burst ? Math.min(1, p.life * 2) : 1;
    switch (p.k) {
      case 'snow': blit(flake(Math.round(p.r)), p.x, p.y, p.rot, 1, (.55 + p.z * .45) * a); break;
      case 'spark': { const tw = .4 + .6 * Math.abs(Math.sin(t * 3 + p.ph)); blit(glow('rgba(' + p.col + ',.95)', 6), p.x, p.y, 0, p.r / 2, tw * a); break; }
      case 'conf': { const sy = Math.cos(t * p.sp + p.ph); cx.save(); cx.globalAlpha = a; cx.translate(p.x, p.y); cx.rotate(p.rot + t * .8); cx.scale(1, sy); cx.fillStyle = p.col; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore(); break; }
      case 'egg': blit(p.sp, p.x, p.y, p.rot + Math.sin(t * 1.5 + p.ph) * .25, p.s, .95 * a); break;
      case 'kiss': blit(p.sp, p.x, p.y, p.rot + Math.sin(t * 2 + p.ph) * .15, p.s * (p.pop ? 1 + (1 - p.life / p.max) * .4 : 1), .85 * a); break;
      case 'heart': blit(p.sp, p.x, p.y, Math.sin(t * 2 + p.ph) * .18, 1, .9 * a); break;
      case 'ember': { const fl = .5 + .5 * Math.sin(t * 9 + p.ph); blit(glow('rgba(255,' + Math.round(120 + fl * 80) + ',40,.95)', 7), p.x, p.y, 0, p.r / 2, (p.burst ? a : Math.max(0, Math.min(1, (p.y - H * .25) / (H * .5)))) * (.6 + fl * .4)); break; }
      case 'petal': blit(p.sp, p.x, p.y, p.rot, p.s, .9 * a); break;
      case 'bat': bat(p.x, p.y, .7, Math.sin(t * 14 + p.ph)); break;
    } }
  function burst(x, y) { if (!theme || !S2[theme]) return; const n = 7;
    if (theme === 'reveillon' && deco && deco.fw) { firework(x, y, false, true); return; }
    if (theme === 'beijo') { parts.push({ k: 'kiss', burst: 1, x, y, vx: 0, vy: -10, life: 1, max: 1, pop: 1, ph: 0, rot: R(-.3, .3), s: .9, sp: kiss('#E8124F') }); return; }
    const sc = S2[theme]; for (let i = 0; i < n; i++) { const a = R(0, TAU), v = R(35, 95); let p = theme === 'halloween' ? { k: 'bat', ph: R(0, TAU) } : sc.make(false); if (!p) continue;
      p = Object.assign(p, { burst: 1, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: (sc.up || theme === 'halloween') ? -20 : 160, life: R(.8, 1.3), vr: R(-4, 4) }); if (p.k === 'snow') { p.r = R(2, 4); p.z = 1; } if (p.s) p.s *= .7; if (p.w) { p.w *= .75; p.h *= .75; } if (p.k === 'heart') p.sp = heartS(theme === 'aniver' ? '#FF6B9A' : '#E0284F', 14); p.life = R(.6, 1); parts.push(p); } }

  /* ---------- recadinho do dia ---------- */
  function introText() { const me = info.me || 'Você', th = info.them || 'Amor', d = info.days || 0, both = me + ' & ' + th;
    const yrs = Math.floor(d / 365.25), mo = Math.round(d / 30.44);
    return { natal: ['Feliz Natal, ' + both, d + ' dias juntos — o melhor presente'], reveillon: ['Feliz ' + (new Date().getMonth() === 0 ? new Date().getFullYear() : new Date().getFullYear() + 1) + '!', 'Mais um ano de ' + both], carnaval: ['Bora pular, ' + both + '!', 'Carnaval a dois'],
      pascoa: ['Feliz Páscoa, ' + both, 'Tem ovinho escondido por aí'], beijo: ['Dia do Beijo 💋', 'Manda um pra ' + th + ' agora'], namorados: ['Feliz Dia dos Namorados', both + ' · ' + d + ' dias'], junina: ['Arraiá de ' + both, 'Olha a cobra! É mentira'],
      primavera: ['Chegou a primavera', 'Floresce junto, ' + both], halloween: ['Gostosuras ou travessuras?', both + ' 🎃'], aniver: [(yrs >= 1 ? yrs + (yrs === 1 ? ' ano' : ' anos') : mo + (mo === 1 ? ' mês' : ' meses')) + ' juntos!', 'Feliz aniversário de namoro, ' + both], niver: ['Feliz aniversário, ' + (info.bday || th) + '!', 'Hoje o dia é seu 🎈'] }[theme]; }
  function intro(force) { const k = 'mtfx_' + theme + '_' + new Date().toDateString(); if (!force) { try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) {} }
    const tx = introText(); if (!tx) return; const el = document.createElement('div'); el.className = 'mtfx-in'; el.innerHTML = '<b></b><span></span>'; el.querySelector('b').textContent = tx[0]; el.querySelector('span').textContent = tx[1];
    cv.parentNode.appendChild(el); setTimeout(() => el.remove(), 4200); for (let i = 0; i < 3; i++) setTimeout(() => burst(W * (.3 + i * .2), H * .42), 300 + i * 350); }

  /* ---------- laço ---------- */
  function loop(ts) { raf = requestAnimationFrame(loop); if (document.hidden) return; if (ts - last < 32) return; const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts; const t = (ts - t0) / 1000;
    cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.clearRect(0, 0, W, H); drawDeco(t, dt); step(dt, t); }
  function size() { const fx = document.getElementById('fx'); W = fx.clientWidth || innerWidth; H = fx.clientHeight || innerHeight; DPR = Math.min(2, devicePixelRatio || 1); cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; Object.keys(sprites).forEach(k => delete sprites[k]); if (theme) setupDeco(); }
  function stop() { cancelAnimationFrame(raf); raf = 0; parts = []; deco = null; theme = ''; if (cx) cx.clearRect(0, 0, cv.width, cv.height); if (fogEl) { fogEl.remove(); fogEl = null; } }
  function start(th, inf) { const fx = document.getElementById('fx'); if (!fx) return; info = inf || {}; [info.photoMe, info.photoThem].forEach(loadImg);
    if (!cv) { const st = document.createElement('style'); st.textContent = `#fx canvas{position:absolute;inset:0}@keyframes mtfog{from{transform:translateX(-3%)}to{transform:translateX(3%)}}
      .mtfx-in{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);text-align:center;background:rgba(255,255,255,.92);color:#2B1B2E;border-radius:24px;padding:16px 22px;box-shadow:0 14px 40px rgba(60,20,60,.25);animation:mtfxin 4.2s ease forwards;max-width:84%}
      .mtfx-in b{display:block;font-size:22px;font-weight:900;line-height:1.2}.mtfx-in span{display:block;font-size:14px;font-weight:700;opacity:.75;margin-top:4px}
      body.dark .mtfx-in{background:rgba(40,30,70,.92);color:#fff}
      @keyframes mtfxin{0%{opacity:0;transform:translate(-50%,-40%) scale(.9)}12%{opacity:1;transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-58%)}}`; document.head.appendChild(st);
      cv = document.createElement('canvas'); cx = cv.getContext('2d'); addEventListener('resize', () => cv && cv.isConnected && size());
      document.addEventListener('pointerdown', e => { if (!theme || e.target.closest('input,textarea,#map,canvas.gt,canvas.dw,#drawCv')) return; const rc = cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top; if (x < 0 || y < 0 || x > rc.width || y > rc.height) return; const n = Date.now(); if (n - (burst.at || 0) < 250) return; burst.at = n; burst(x, y); }, { passive: true, capture: true }); }
    if (th === theme && cv.isConnected) return; stop(); fx.innerHTML = ''; fx.appendChild(cv); theme = th; size(); t0 = performance.now(); last = 0; raf = requestAnimationFrame(loop); setTimeout(() => theme === th && intro(false), 1400); }
  window.MTFX = { start, stop, burst, intro: () => intro(true), get theme() { return theme; } };

  /* ---------- liga no app: troca o efeito antigo pelo novo ---------- */
  if (typeof window.applyTheme === 'function' && !window.__mtfxDemo) {
    const oA = window.applyTheme;
    window.applyTheme = function () { const r = oA.apply(this, arguments); try { const t = S.theme === 'auto' ? autoTheme() : S.theme, prev = window.__mtfxPrev; const tt = prev && Date.now() < prev.until ? prev.t : t;
        if (tt && tt !== 'none') { const bd = (typeof bdays === 'function' ? bdays() : []).find(([, b]) => { const x = new Date(b + 'T12:00'), n = new Date(); return x.getMonth() === n.getMonth() && x.getDate() === n.getDate(); });
          const fx = document.getElementById('fx'); if (fx && !fx.contains(cv)) { theme = ''; }
          start(tt, { me: S.me, them: S.them, photoMe: S.photoMe, photoThem: S.photoThem, days: typeof days === 'function' ? days() : 0, bday: bd ? bd[0] : '' }); if (prev && tt === prev.t) document.body.className = document.body.className.replace(/\bt-\S+/g, '').trim() + ' t-' + tt; }
        else stop(); } catch (e) { window.logErr && logErr('temas', e); } return r; };
    /* "Testar" na tela de datas: mostra o tema por 15 s */
    window.mtfxTry = t => { window.__mtfxPrev = { t, until: Date.now() + 15000 }; theme = ''; window.applyTheme(); setTimeout(() => { if (cv) MTFX.intro(); }, 300); setTimeout(() => { window.__mtfxPrev = null; theme = ''; window.applyTheme(); }, 15200); };
    try { window.applyTheme(); } catch (e) {}
  }
})();

/* botão "Testar" em cada data da tela Datas dos temas (mostra o efeito por 15 s) */
(function () {
  const KEY = [['Natal', 'natal'], ['Halloween', 'halloween'], ['Páscoa', 'pascoa'], ['Aniversário de namoro', 'aniver'], ['Réveillon', 'reveillon'], ['Carnaval', 'carnaval'], ['Dia do Beijo', 'beijo'], ['Dia dos Namorados', 'namorados'], ['Festa Junina', 'junina'], ['Primavera', 'primavera'], ['Aniversário de', 'niver']];
  function addTry() { const L = document.getElementById('tdList'); if (!L || !window.mtfxTry) return;
    L.querySelectorAll('.card.row').forEach(c => { if (c.querySelector('.mtfx-try')) return; const tt = (c.querySelector('[style*="font-size:16px"]') || c).textContent.trim(); const k = KEY.find(([n]) => tt.startsWith(n)); if (!k) return;
      c.insertAdjacentHTML('beforeend', `<button class="mtfx-try" onclick="mtfxTry('${k[1]}')" style="border:0;border-radius:14px;height:34px;padding:0 12px;background:var(--soft);color:var(--pri2);font:inherit;font-weight:900;font-size:12px;flex:0 0 auto">Testar</button>`); }); }
  const oR = window.render; if (typeof oR === 'function') window.render = function () { const r = oR.apply(this, arguments); try { if (typeof cur !== 'undefined' && cur === 'temasDatas') addTry(); } catch (e) {} return r; };
  const oS = window.show; if (typeof oS === 'function') window.show = function (id) { const r = oS.apply(this, arguments); if (id === 'temasDatas') setTimeout(addTry, 50); return r; };
})();
