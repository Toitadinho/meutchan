/* ===== Lontrinha 2: sala decorada, loja, comer, banho, sono, viagem (minigames em lo/jogos.js) =====
   Estado compartilhado do casal em S.lontra (v:2). Moedas do pet = moedas do casal (S.coins). Fichas do gacha via gx. */
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMBED = /embed=1/.test(location.search);
const NOW = () => Date.now();
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- sons (sintetizados) ---------- */
let APPSND = true, LOSND = (() => { try { return localStorage.getItem('mt_lo_snd') !== '0'; } catch (e) { return true; } })();
const sndOn = () => APPSND && LOSND;
let AC = null, MS = null;
function ac() { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); MS = AC.createGain(); MS.gain.value = .5; MS.connect(AC.destination); } if (AC.state === 'suspended') AC.resume(); return AC; }
['pointerdown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { if (sndOn()) ac(); }, { passive: true, capture: true }));
function tn(type, f0, f1, dur, vol, at) { const c = ac(); if (!c) return; const t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .25, t + Math.min(.015, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(MS); o.start(t); o.stop(t + dur + .03); }
function nz(dur, vol, at, f, q, f2) { const c = ac(); if (!c) return; const t = c.currentTime + (at || 0), n = Math.max(1, Math.floor(c.sampleRate * dur)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(f || 1200, t); if (f2) bp.frequency.exponentialRampToValueAtTime(f2, t + dur); bp.Q.value = q || 1; const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .2, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(bp); bp.connect(g); g.connect(MS); s.start(t); s.stop(t + dur + .02); }
const SFX = {
  pop: () => tn('sine', 520, 880, .09, .18),
  eat: () => { for (let i = 0; i < 4; i++) { nz(.07, .28, i * .16, 900, 2.5, 500); tn('square', 180, 120, .05, .05, i * .16); } tn('sine', 660, 990, .14, .16, .7); },
  bath: () => { for (let i = 0; i < 9; i++) { const f = 500 + Math.random() * 900; tn('sine', f, f * 1.9, .09, .14, i * .09 + Math.random() * .04); } nz(.6, .06, 0, 3000, .7); },
  sleep: () => [784, 659, 523, 392].forEach((f, i) => tn('sine', f, f, .45, .13, i * .32)),
  wake: () => [523, 659, 784, 1047].forEach((f, i) => tn('triangle', f, f, .22, .16, i * .1)),
  coin: () => { tn('square', 988, 988, .08, .1); tn('square', 1319, 1319, .3, .1, .08); },
  buy: () => { SFX.coin(); [784, 988, 1175].forEach((f, i) => tn('sine', f, f, .2, .12, .3 + i * .08)); },
  wear: () => { nz(.18, .12, 0, 2500, 1.2, 5000); tn('sine', 880, 1760, .18, .12, .14); },
  car: () => { tn('sawtooth', 70, 140, .9, .09); tn('sawtooth', 72, 150, .9, .06); tn('square', 440, 440, .12, .1, .95); tn('square', 440, 440, .12, .1, 1.12); },
  claim: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tn('triangle', f, f, i === 5 ? .5 : .14, .17, i * .12)); setTimeout(SFX.coin, 820); },
  level: () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tn('square', f, f, .16, .08, i * .09)); tn('triangle', 1568, 1568, .6, .14, .6); },
  hit: () => { tn('triangle', 330, 220, .18, .16); tn('triangle', 262, 175, .22, .14, .16); },
  score: () => tn('sine', 880, 1320, .08, .12),
  flip: () => tn('triangle', 600, 900, .06, .1),
  carinho: () => { tn('sine', 660, 780, .12, .13); tn('sine', 880, 1040, .2, .12, .1); },
  slice: () => nz(.12, .2, 0, 3500, 2, 1500)
};
const sfx = k => { if (!sndOn()) return; try { SFX[k] && SFX[k](); } catch (e) {} };

/* ---------- imagens ---------- */
const IMG = {};
function img(src) { if (!IMG[src]) { const i = new Image(); i.src = src; IMG[src] = i; } return IMG[src]; }
const SPR = { idle: { s: 'lo/idle.png', w: 72, h: 72, n: 8, ms: 120 }, sad: { s: 'lo/sad.png', w: 84, h: 84, n: 8, ms: 150 }, drive: { s: 'lo/drive.png', w: 80, h: 80, n: 9, ms: 110 },
  eat: { s: 'lo/eat.png', w: 30, h: 31, n: 8, ms: 150 }, bath: { s: 'lo/bath.png', w: 84, h: 84, n: 9, ms: 130 }, sleep: { s: 'lo/sleep.png', w: 76, h: 76, n: 9, ms: 260 } };
Object.values(SPR).forEach(p => img(p.s)); img('lo/decor.png'); img('lo/decor2.png'); img('lo/papel.png');
const ok = i => i && i.complete && i.naturalWidth > 0;
/* folhas da roupa, já vestida (t7/lo3/veste2.py): p parada, t triste, c comendo (2 camadas), v no carro */
const roupa = (w, m) => 'lo/roupa/' + w + '-' + ({ i: 'p', s: 't', e: 'c', d: 'v' }[m] || m) + '.png';
/* desenha o pet (cx = centro, by = base) */
function drawPet(g, mode, cx, by, sc, t, wear) {
  const p = SPR[mode] || SPR.idle, M = { idle: 'i', sad: 's', drive: 'd' }[mode]; let im = img(p.s); if (wear && M) { const o = img(roupa(wear, M)); if (ok(o)) im = o; } if (!ok(im)) return;
  const f = Math.floor(t / p.ms) % p.n, w = p.w * sc, h = p.h * sc, z = g.getTransform ? g.getTransform().a || 1 : 1, x = Math.round((cx - w / 2) * z) / z, y = Math.round((by - h) * z) / z;
  g.drawImage(im, f * p.w, 0, p.w, p.h, x, y, w, h); }
/* deixa um canvas nítido: resolução em múltiplo inteiro do desenho, igual ou maior que a da tela, assim todo pixel sai do mesmo tamanho */
function nitido(c, w, h) { if (!c) return null; const g = c.getContext('2d'), cw = c.clientWidth || w * 2, k = Math.max(2, Math.min(6, Math.ceil(cw * Math.min(3, window.devicePixelRatio || 1) / w - .02))); if (c.width !== w * k) { c.width = w * k; c.height = h * k; c.classList.add('nit'); } g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false; return g; }
/* móveis de 200 pra cima ficam em decor2.png (lo/casa-itens.js, gerado por t7/lo2/gera.py) */
/* papel de parede e chão novos: repete o pedaço de papel.png (LOPAR/LOCHAO em casa-itens.js) */
function loPinta(T, g, id, w, h, y0) { const d = (T || {})[id]; if (!d) return false; const a = img('lo/papel.png'); if (!ok(a)) { g.fillStyle = '#E9D9CC'; g.fillRect(0, y0, w, h); return true; }
  for (let y = 0; y < h; y += d[4]) for (let x = 0; x < w; x += 96) { const p = Math.min(96, w - x), q = Math.min(d[4], h - y); g.drawImage(a, d[2], d[3], p, q, x, y0 + y, p, q); } return true; }
function drawDecor(g, k, x, y, sc, sy) { const a = img(k >= 200 ? 'lo/decor2.png' : 'lo/decor.png'); if (!ok(a)) return; if (k >= 200) k -= 200; g.drawImage(a, (k % 16) * 48, Math.floor(k / 16) * 48, 48, 48, Math.round(x), Math.round(y), 48 * (sc || 1), 48 * (sy || sc || 1)); }

/* ---------- catálogo ---------- */
const R = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const CAT = [
  { k: 'roupa', n: 'Roupas', e: '👕' }, { k: 'sofa', n: 'Sofás', e: '🛋️', ids: R(128, 143).concat(R(0, 4)), p: 2400 }, { k: 'mesa', n: 'Mesas', e: '🪑', ids: R(5, 16), p: 1500 },
  { k: 'lustre', n: 'Lustres', e: '💡', ids: R(84, 98).concat(R(170, 177)), p: 1800 }, { k: 'janela', n: 'Janelas', e: '🪟', ids: R(144, 156), p: 2100 }, { k: 'porta', n: 'Portas', e: '🚪', ids: R(29, 59), p: 1200 },
  { k: 'tapete', n: 'Tapetes', e: '🟫', ids: R(112, 127).concat(R(157, 169), [25]), p: 1200 }, { k: 'brinq', n: 'Brinquedos', e: '🧸', ids: R(69, 83).concat(R(99, 111)), p: 1200 },
  { k: 'deco', n: 'Decoração', e: '🪴', ids: R(17, 24).concat(R(26, 28), R(60, 68)), p: 1800 }, { k: 'quadro', n: 'Quadros', e: '🖼️', ids: [], p: 1500, opc: 1 }, { k: 'canto', n: 'Cantinho', e: '🧺', ids: [], p: 1800, opc: 1 }, { k: 'topo', n: 'Em cima da mesa', e: '🕯️', ids: [], p: 1200, opc: 1 }];
CAT.splice(1, 0, { k: 'parede', n: 'Parede', e: '🧱' }, { k: 'chao', n: 'Chão', e: '🟨' });
const C2 = window.CASA2 || {}, N2 = {}; Object.values(C2).forEach(L => L.forEach(([k, n, p]) => { N2[k] = [n, p]; }));
const NOVO = new Set(), nov = (id) => (NOVO.add(id), id);
const WALLDECO = [20, 60, 63];
const PRICE = { 0: 3600, 1: 3600, 2: 3600, 3: 3600, 4: 3600, 26: 3000, 28: 2700, 27: 2700, 25: 1500, 104: 900, 106: 900, 83: 900 };
const ROUPAS = [['astronaut', 'Astronauta', 2700], ['autumn', 'Look de outono', 1500], ['barbarianfullc', 'Bárbara', 2400], ['beach', 'Praiana', 1200], ['blackcutedrago', 'Dragãozinho', 3600], ['brazilfulljers', 'Camisa do Brasil', 1800],
  ['crackledeggcos', 'Ovinho', 2100], ['dinossaursleep', 'Dino pijama', 2700], ['etcostume', 'ET', 2400], ['farmstylefullc', 'Fazendeira', 1500], ['ghostcostume', 'Fantasminha', 1800], ['greenbaypacker', 'Futebol americano', 1800],
  ['halloween', 'Abóbora', 2100], ['heartcostumewi', 'Coração', 2400], ['itguy', 'Pessoa de TI', 1500], ['iceglacialfull', 'Rainha do gelo', 3000], ['idolkpopfullst', 'Idol de K-pop', 2700], ['kingfullcostum', 'Realeza', 4500],
  ['luffy', 'Pirata de chapéu de palha', 3000], ['militaryfullco', 'Militar', 1800], ['ninjacostumefu', 'Ninja', 2400], ['pandastylepaja', 'Pijama de panda', 2400], ['pikachucostume', 'Ratinho elétrico', 3000], ['pinkhairtierib', 'Vestido florido', 2100],
  ['pixeltamagotch', 'Tamagotchi', 2700], ['santafullcostu', 'Mamãe Noel', 2400], ['sheldoncostume', 'Nerd', 1800], ['winterfullcost', 'Inverno', 1800], ['zorofullcostum', 'Espadachim', 3000], ['greenextraterr', 'Alien verde', 2700]];
const FLOORS = [['madeira', 'Madeira clara', 0], ['escura', 'Madeira escura', 2400], ['mrosa', 'Madeira rosada', 2700], ['taco', 'Taco', 2700], ['xadrez', 'Xadrez preto e branco', 2700], ['xadrosa', 'Xadrez rosa', 2700], ['xadverde', 'Xadrez verde', 2700], ['azulejo', 'Azulejo azul', 2400], ['azrosa', 'Azulejo rosa', 2400], ['carpete', 'Carpete rosa', 2100], ['carpazul', 'Carpete azul', 2100], ['carplilas', 'Carpete lilás', 2100], ['grama', 'Gramadinho', 3000], ['marmore', 'Mármore', 3600]];
const WALLS = [['rosa', 'Listrado rosa', 0], ['listazul', 'Listrado azul', 2100], ['listverde', 'Listrado verde', 2100], ['listlilas', 'Listrado lilás', 2100], ['creme', 'Creme com lambri', 2100], ['azul', 'Azul de bolinhas', 2400], ['rosab', 'Rosa de bolinhas', 2400], ['menta', 'Menta xadrez', 2400], ['tijolo', 'Tijolinho', 3000], ['tijbranco', 'Tijolinho branco', 3000], ['tabua', 'Tábuas', 2700], ['tabbranca', 'Tábuas brancas', 2700], ['noite', 'Céu estrelado', 3600], ['flores', 'Florzinhas', 2700]];
Object.entries(window.LOPAR || {}).forEach(([k, d]) => { WALLS.push([k, d[0], d[1]]); nov('w' + k); }); Object.entries(window.LOCHAO || {}).forEach(([k, d]) => { FLOORS.push([k, d[0], d[1]]); nov('f' + k); });
CAT.forEach(c => { if (c.ids && C2[c.k]) c.ids = C2[c.k].map(x => (nov('d' + x[0]), x[0])).concat(c.ids); });
/* na loja os novos vêm primeiro (o de graça continua no começo) */
[WALLS, FLOORS].forEach((A, i) => { const n = A.filter(x => NOVO.has((i ? 'f' : 'w') + x[0])), v = A.filter(x => !n.includes(x)); A.splice(0, A.length, v[0], ...n, ...v.slice(1)); });
const DEF = { sofa: 129, mesa: 11, lustre: 175, janela: 146, porta: 43, tapete: 113, brinq: 106, deco: 21, chao: 'madeira', parede: 'rosa' };
const SLOTNAME = { sofa: 'Sofá', mesa: 'Mesa', lustre: 'Lustre', janela: 'Janela', porta: 'Porta', tapete: 'Tapete', brinq: 'Brinquedo', deco: 'Decoração' };
function itemsOf(k) { if (k === 'roupa') return ROUPAS.map(([id, n, p]) => ({ id: 'r' + id, v: id, n, p })); if (k === 'chao') return FLOORS.map(([id, n, p]) => ({ id: 'f' + id, v: id, n, p }));
  if (k === 'parede') return WALLS.map(([id, n, p]) => ({ id: 'w' + id, v: id, n, p })); const c = CAT.find(x => x.k === k); return c.ids.map((d, i) => ({ id: 'd' + d, v: d, n: N2[d] ? N2[d][0] : SLOTNAME[k] + ' ' + (i + 1 - (C2[k] || []).length), p: N2[d] ? N2[d][1] : PRICE[d] || c.p })); }

/* ---------- estado ---------- */
let FARM = []; /* comidinhas feitas na fazenda */
let REM = null, BASE = null /* último estado que o app mandou, pra juntar em vez de sobrescrever */, COINS = 0, GOT = false, ME = 'Eu', THEM = 'Amor', PM = '', PT = '';
const LS = 'mt_lontra2_teste';
function fresh() { const n = NOW(), own = {}; Object.entries(DEF).forEach(([k, v]) => { own[typeof v === 'number' ? 'd' + v : (k === 'chao' ? 'f' : 'w') + v] = 1; });
  return { v: 2, name: 'Lontrinha', st: { fome: 80, energia: 80, higiene: 80, feliz: 80, saude: 100 }, lt: n, xp: 0, wear: '', own, room: Object.assign({}, DEF), sleep: null, trip: null, games: {}, born: n, al: {}, msgAt: n + 2 * 36e5, log: {} }; }
function cur() { if (REM && REM.v === 2) return REM; return null; }
/* pontos por hora. Mexeu aqui? Mudar igual em js/pet/lontra.js (R8) e no Pet.java */
const RATE = { awake: { fome: 10, energia: 6.5, higiene: 6, feliz: 8 }, sleep: { fome: 2.5, energia: -12.5, higiene: 1.5, feliz: 0 } };
/* aplica o tempo que passou (sem salvar) */
function tick(s0, now) { const s = JSON.parse(JSON.stringify(s0)); now = now || NOW(); if (s.trip) { s.lt = now; return s; }
  let t = s.lt || now;
  if (s.sleep) { const end = Math.min(now, s.sleep.until); if (end > t) { dec(s, RATE.sleep, (end - t) / 36e5); t = end; } if (now >= s.sleep.until) { if (!s.sleep.night) s.st.energia = 100; s.sleep = null; } }
  if (!s.sleep && now > t) dec(s, RATE.awake, (now - t) / 36e5);
  s.lt = now; return s; }
function dec(s, r, h) { const st = s.st, zh = ['fome', 'higiene', 'energia'].reduce((n, k) => n + (r[k] > 0 ? Math.max(0, h - (st[k] == null ? 80 : st[k]) / r[k]) : 0), 0); /* horas passadas já no zero: só elas tiram saúde */ Object.keys(r).forEach(k => { st[k] = clamp((st[k] == null ? 80 : st[k]) - r[k] * h, 0, 100); });
  if (zh > 0) st.saude = clamp((st.saude == null ? 100 : st.saude) - 5 * zh, 0, 100); else if (st.fome >= 40 && st.higiene >= 40 && st.energia >= 30) st.saude = clamp((st.saude == null ? 100 : st.saude) + 3 * h, 0, 100); }
const lvlOf = xp => Math.floor(Math.sqrt((xp || 0) / 40)) + 1, xpAt = l => 40 * (l - 1) * (l - 1);
function mood(s) { const st = s.st; if (st.saude < 40) return 'doente'; const m = Math.min(st.fome, st.higiene, st.feliz, st.energia); return m < 30 ? 'triste' : m < 55 ? 'ok' : 'feliz'; }
const sleepy = () => { const h = new Date().getHours(); return h >= 22 || h < 6; };

/* salvar: muda o estado e manda pro app */
function commit(fn, o) { o = o || {}; let s = cur(); if (!s) { toast('Carregando…'); return false; } s = tick(s); const lv0 = lvlOf(s.xp); const r = fn(s); if (r === false) return false;
  if (o.xp) s.xp = (s.xp || 0) + o.xp; if (o.log) { const id = NOW().toString(36) + Math.random().toString(36).slice(2, 5); s.log[id] = { at: NOW(), w: ME, k: o.log, x: o.x || '' }; if (o.g) s.log[id].g = o.g; const ks = Object.keys(s.log).sort((a, b) => s.log[a].at - s.log[b].at); while (ks.length > 90) delete s.log[ks.shift()]; }
  REM = s; const dc = o.dc || 0; COINS = Math.max(0, COINS + dc);
  if (EMBED) { parent.postMessage({ t: 'loSave', s, b: BASE, dc, gx: o.gx || 0 }, '*'); BASE = JSON.parse(JSON.stringify(s)); } else { try { localStorage.setItem(LS, JSON.stringify({ s, coins: COINS })); } catch (e) {} }
  if (o.log && EMBED) parent.postMessage({ t: 'loEv', k: o.log, x: o.x || '', name: s.name }, '*');
  if (lvlOf(s.xp) > lv0) { setTimeout(() => { sfx('level'); toast('Subiu pro nível ' + lvlOf(s.xp) + '! 🎉'); }, 400); }
  if (o.quieto) { const b = document.querySelector('.bars'); if (b) b.outerHTML = bars(tick(s)); if (window.loVida) loVida.segura(); } else render(); return true; }
function pay(p) { if (COINS < p) { toast('Moedas insuficientes 🪙'); sfx('hit'); return false; } return true; }

/* ---------- ponte com o app ---------- */
window.addEventListener('message', e => { const d = e.data || {}; if (d.t !== 'loState') return;
  COINS = d.coins || 0; FARM = Array.isArray(d.farm) ? d.farm : []; ME = d.me || 'Eu'; THEM = d.them || 'Amor'; if (d.id) window.LOID = d.id; PM = d.pm || ''; PT = d.pt || ''; if (typeof d.snd === 'boolean') APPSND = d.snd; document.documentElement.classList.toggle('dark', !!d.dark);
  const first = !GOT; GOT = true; REM = d.s && d.s.v === 2 ? d.s : null; BASE = REM ? JSON.parse(JSON.stringify(REM)) : null;
  if (!REM && first) { REM = fresh(); parent.postMessage({ t: 'loSave', s: REM, dc: 0 }, '*'); }
  if (window.loVida && loVida.segura()) return; render(); });
if (EMBED) { parent.postMessage({ t: 'loHello' }, '*'); setTimeout(() => { if (!GOT) parent.postMessage({ t: 'loHello' }, '*'); }, 1500); }
else { try { const j = JSON.parse(localStorage.getItem(LS) || 'null'); REM = j && j.s && j.s.v === 2 ? j.s : fresh(); COINS = j ? j.coins : 6000; } catch (e) { REM = fresh(); COINS = 6000; } GOT = true; }

/* ---------- utilidades de tela ---------- */
let toastT = null;
function toast(t) { let el = $('toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => el.style.display = 'none', 2600); }
const hms = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}h${String(m).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`; };
function openF(id) { document.querySelectorAll('.full').forEach(f => f.classList.toggle('on', f.id === id)); }
function closeF() { document.querySelectorAll('.full').forEach(f => f.classList.remove('on')); anim.extra = null; render(); }
const backBtn = (fn) => `<button class="ib" onclick="${fn || 'closeF()'}" aria-label="Voltar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>`;
const fmt = n => Number(n || 0).toLocaleString('pt-BR');
const coinPill = () => `<span class="pill"><i>🪙</i>${fmt(COINS)}</span>`;

/* ---------- pisos e paredes (desenhados) ---------- */
const RW = 192, RH = 160, FLOORY = 96;
function wallPaint(g, id, w, h) { if (loPinta(window.LOPAR, g, id, w, h, 0)) return;
  const F = (c, x, y, ww, hh) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
  const ST = { rosa: ['#F8C9D6', '#F3B5C6'], listazul: ['#CFE6F7', '#B8D8F0'], listverde: ['#D6F0D8', '#BFE5C3'], listlilas: ['#E6DAFA', '#D3C2F3'] }, DOT = { azul: ['#BFDDF2', '#FFFFFF'], rosab: ['#FAD0DD', '#FFFFFF'] }, BR = { tijolo: ['#C9714F', '#E0D2C0', '#B8603F'], tijbranco: ['#EFEAE4', '#C9C1B6', '#E0D8CE'] }, TB = { tabua: ['#C99A6B', '#BE8D5E', '#D2A675', '#9C6E45'], tabbranca: ['#F1ECE6', '#E6DFD6', '#F8F4EF', '#CFC6BA'] };
  if (ST[id]) { F(ST[id][0], 0, 0, w, h); for (let x = 0; x < w; x += 16) F(ST[id][1], x, 0, 8, h); }
  else if (id === 'creme') { F('#F4E6CC', 0, 0, w, h); F('#E2CBA5', 0, h - 30, w, 30); for (let x = 4; x < w; x += 22) F('#D4BB93', x, h - 26, 16, 22); F('#C9AE85', 0, h - 31, w, 2); }
  else if (DOT[id]) { F(DOT[id][0], 0, 0, w, h); g.fillStyle = DOT[id][1]; for (let y = 6; y < h; y += 14) for (let x = (y / 14 % 2) * 7 + 4; x < w; x += 14) g.fillRect(x, y, 3, 3); }
  else if (id === 'menta') { F('#C9EDDD', 0, 0, w, h); g.fillStyle = '#B2E0CB'; for (let y = 0; y < h; y += 12) for (let x = 0; x < w; x += 12) if ((x + y) / 12 % 2 === 0) g.fillRect(x, y, 12, 12); g.fillStyle = '#E5F7EF'; for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 1, h); for (let y = 0; y < h; y += 12) g.fillRect(0, y, w, 1); }
  else if (BR[id]) { const c = BR[id]; F(c[0], 0, 0, w, h); g.fillStyle = c[1]; for (let y = 0; y < h; y += 8) { g.fillRect(0, y, w, 1); for (let x = (y / 8 % 2) * 8; x < w; x += 16) g.fillRect(x, y, 1, 8); } g.fillStyle = c[2]; for (let y = 1; y < h; y += 8) for (let x = (y / 8 % 2) * 8 + 3; x < w; x += 32) g.fillRect(x, y + 3, 6, 2); }
  else if (TB[id]) { const c = TB[id]; F(c[0], 0, 0, w, h); for (let x = 0; x < w; x += 12) { F(x / 12 % 2 ? c[1] : c[2], x, 0, 12, h); F(c[3], x, 0, 1, h); } g.fillStyle = c[3]; for (let x = 5; x < w; x += 24) g.fillRect(x, 20 + x % 30, 2, 2); }
  else if (id === 'noite') { F('#2C3164', 0, 0, w, h); const r = mulberry(7); g.fillStyle = '#FFF4B8'; for (let i = 0; i < 60; i++) { const x = r() * w | 0, y = r() * h | 0; g.fillRect(x, y, 1, 1); if (i % 7 === 0) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } }
  else { F('#FFF1B8', 0, 0, w, h); const c = ['#F7A6C1', '#A8D8F0', '#B8E0A0']; for (let y = 8; y < h; y += 18) for (let x = (y / 18 % 2) * 12 + 6; x < w; x += 24) { g.fillStyle = c[(x + y) % 3]; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); g.fillStyle = '#F5C542'; g.fillRect(x, y, 1, 1); } }
}
function floorPaint(g, id, w, h, y0) { if (loPinta(window.LOCHAO, g, id, w, h, y0)) return;
  const F = (c, x, y, ww, hh) => { g.fillStyle = c; g.fillRect(x, y0 + y, ww, hh); };
  const WD = { madeira: ['#D9A66E', '#CF9A62', '#E2B07A', '#B98450'], escura: ['#7A4E33', '#6F452C', '#865839', '#55331F'], mrosa: ['#E9B3B8', '#E0A3AA', '#F0C2C6', '#C98790'] }, CK = { xadrez: ['#2D2A35', '#F1ECE4'], xadrosa: ['#F49BB8', '#FFF0F5'], xadverde: ['#6DBB7A', '#EAF7EC'] }, AZ = { azulejo: ['#D9EEF8', '#BFE1F2', '#E8F5FB'], azrosa: ['#F9DDE6', '#F3C5D4', '#FDEEF3'] }, CP = { carpete: ['#EFA3BE', '#E68EAD', '#F6B8CE'], carpazul: ['#9CC8EE', '#86B8E6', '#B4D6F3'], carplilas: ['#C7B2F0', '#B59CE8', '#D7C7F5'] };
  if (WD[id]) { const a = WD[id]; for (let y = 0, r = 0; y < h; y += 7, r++) { F(a[r % 3], 0, y, w, 7); F(a[3], 0, y + 6, w, 1); for (let x = (r * 23) % 40; x < w; x += 40) F(a[3], x, y, 1, 7); } }
  else if (id === 'taco') { F('#C98E5A', 0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 16) { const o = (x / 16 + y / 8) % 2; F(o ? '#D69C66' : '#BE8250', x, y, 16, 8); if (o) for (let i = 4; i < 16; i += 4) F('#B07545', x + i, y, 1, 8); else for (let i = 2; i < 8; i += 3) F('#A86F40', x, y + i, 16, 1); } }
  else if (CK[id]) { for (let y = 0; y < h; y += 9) for (let x = 0; x < w; x += 9) F((x / 9 + y / 9) % 2 ? CK[id][0] : CK[id][1], x, y, 9, 9); }
  else if (AZ[id]) { const c = AZ[id]; F(c[0], 0, 0, w, h); for (let y = 0; y < h; y += 10) for (let x = 0; x < w; x += 10) { F((x + y) / 10 % 2 ? c[1] : c[2], x + 1, y + 1, 9, 9); } }
  else if (CP[id]) { const c = CP[id]; F(c[0], 0, 0, w, h); const r = mulberry(3); for (let i = 0; i < 260; i++) F(r() > .5 ? c[1] : c[2], r() * w | 0, r() * h | 0, 1, 1); }
  else if (id === 'grama') { F('#8CCB5E', 0, 0, w, h); const r = mulberry(5); for (let i = 0; i < 200; i++) { const x = r() * w | 0, y = r() * h | 0; F('#6FB348', x, y, 1, 2); if (i % 17 === 0) { F('#FFFFFF', x, y, 1, 1); F('#F7D046', x + 1, y + 1, 1, 1); } } }
  else { F('#EEEAF0', 0, 0, w, h); g.strokeStyle = '#C9C3CF'; g.lineWidth = 1; const r = mulberry(11); for (let i = 0; i < 9; i++) { g.beginPath(); let x = r() * w, y = y0 + r() * h; g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += 8 + r() * 14; y += (r() - .5) * 10; g.lineTo(x, y); } g.stroke(); } for (let y = 0; y < h; y += 18) F('#DCD6DE', 0, y, w, 1); }
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- sala ---------- */
let bgC = null, bgKey = '';
function roomBg(room) { const k = room.parede + '|' + room.chao; if (bgC && bgKey === k) return bgC; bgC = document.createElement('canvas'); bgC.addEventListener('contextrestored', () => { bgC = null; }); bgC.width = RW; bgC.height = RH; const g = bgC.getContext('2d');
  wallPaint(g, room.parede, RW, FLOORY); floorPaint(g, room.chao, RW, RH - FLOORY, FLOORY);
  g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, FLOORY, RW, 3); g.fillStyle = '#FFFFFF'; g.fillRect(0, FLOORY - 4, RW, 4); g.fillStyle = '#D9C9D0'; g.fillRect(0, FLOORY - 1, RW, 1);
  const sh = g.createLinearGradient(0, 0, 0, FLOORY); sh.addColorStop(0, 'rgba(0,0,0,.10)'); sh.addColorStop(.25, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 0, RW, FLOORY); bgKey = ok(img('lo/papel.png')) ? k : ''; return bgC; }
/* encaixe de cada item pelo desenho de verdade (sem a margem transparente do sprite) */
/* caixas pré-calculadas (o Android não deixa ler os pixels das imagens) */
const BB = [[2,11,45,40],[1,7,46,40],[1,9,46,39],[2,9,46,39],[1,9,47,40],[3,10,45,40],[2,10,45,43],[11,10,38,40],[3,10,46,40],[7,8,41,45],[4,11,44,40],[3,10,46,41],[3,10,45,42],[3,10,46,40],[2,11,46,41],[3,9,46,41],[3,10,46,42],[10,3,39,45],[13,3,36,45],[4,12,45,45],[7,5,42,43],[11,3,37,46],[4,6,44,45],[8,3,40,46],[13,3,38,46],[2,9,47,41],[5,2,44,46],[16,3,33,46],[7,3,41,46],[6,4,44,45],[13,4,37,45],[7,5,44,45],[12,4,38,45],[13,5,36,44],[13,3,37,45],[6,4,42,45],[12,4,37,45],[13,3,37,44],[11,4,36,45],[11,4,36,45],[11,2,39,44],[11,3,39,45],[11,3,36,45],[11,3,36,44],[12,3,37,44],[9,3,37,45],[8,3,41,46],[6,7,41,45],[12,3,37,45],[12,4,38,45],[12,4,36,45],[12,4,36,45],[9,2,40,45],[7,4,41,45],[8,3,39,45],[11,3,39,45],[10,3,41,46],[10,3,36,45],[12,4,38,45],[12,4,37,46],[3,4,44,44],[4,5,43,43],[5,9,42,40],[2,7,46,41],[2,7,45,42],[4,5,43,44],[3,3,44,45],[6,2,41,46],[8,3,39,45],[2,3,45,45],[8,3,39,46],[3,5,45,44],[6,7,41,42],[4,5,43,44],[6,13,43,40],[2,8,45,42],[3,10,44,39],[3,7,44,42],[3,7,44,41],[3,3,45,46],[6,7,41,42],[6,7,41,43],[3,5,44,44],[3,15,44,34],[3,2,45,44],[4,2,43,45],[3,2,44,43],[3,2,44,45],[2,2,46,45],[4,2,44,45],[4,2,44,45],[11,2,37,46],[3,2,44,43],[4,2,44,45],[4,2,43,43],[6,2,42,43],[13,2,35,43],[2,2,45,46],[4,2,43,44],[3,9,44,40],[3,3,45,45],[4,5,43,43],[7,8,40,40],[6,6,41,42],[4,4,44,44],[3,4,44,45],[8,8,40,40],[3,7,45,41],[7,4,40,44],[4,4,43,44],[3,4,44,44],[15,2,32,46],[7,4,40,45],[2,3,45,45],[3,3,44,45],[8,3,39,45],[8,13,39,36],[2,13,45,36],[6,3,41,45],[4,4,44,44],[4,4,43,44],[11,2,36,46],[7,2,40,46],[3,4,44,45],[4,4,43,44],[3,3,44,45],[2,5,45,43],[7,2,40,45],[3,11,45,37],[2,10,46,37],[2,9,45,38],[2,7,45,39],[3,10,45,37],[3,11,45,36],[4,11,45,38],[3,12,45,38],[1,6,46,39],[3,10,45,36],[3,11,45,36],[2,11,46,37],[2,10,46,38],[2,9,46,37],[1,11,46,38],[2,10,46,36],[5,4,42,44],[5,5,43,43],[2,6,46,42],[3,3,45,46],[6,3,42,46],[3,4,45,45],[3,4,45,44],[4,4,44,44],[7,3,40,45],[2,5,46,43],[6,3,42,45],[4,6,45,43],[1,3,47,44],[3,0,43,45],[7,2,40,47],[2,5,45,44],[14,4,33,45],[2,5,46,44],[1,10,46,40],[3,2,44,46],[5,6,42,43],[6,4,42,45],[2,3,45,45],[9,5,38,45],[2,11,45,36],[3,5,44,44],[4,2,43,44],[2,2,45,45],[3,2,44,46],[7,4,40,44],[6,2,41,46],[10,2,37,44],[10,5,37,42],[14,2,33,45]];
function bbs() { return BB; }
/* modo: chao = base do desenho em y; teto = topo em y; centro = meio em y. x é sempre o centro. */
function place(g, k, mode, cx, y, sc, sy) { if (k == null || k === '') return; k = +k; const B = bbs(); if (!B) return; const [x0, y0, x1, y1] = k >= 200 ? (window.BB2 || [])[k - 200] || [0, 0, 47, 47] : B[k]; sc = sc || 1; sy = sy || sc; const mx = (x0 + x1 + 1) / 2;
  const top = mode === 'chao' ? y - (y1 + 1) * sy : mode === 'teto' ? y - y0 * sy : y - ((y0 + y1 + 1) / 2) * sy; drawDecor(g, k, cx - mx * sc, top, sc, sy); }
const SL = { janela: [44, 40], porta: [166, FLOORY + 1], lustre: [96, 0], sofa: [96, 110], deco: [22, 108], decoW: [130, 44], quadro: [128, 48], quadroW: [166, 21], canto: [24, 156], mesa: [158, 157], tapete: [96, 138], brinq: [60, 154] };
const caixa = k => (+k >= 200 ? (window.BB2 || [])[k - 200] : BB[k]) || [0, 0, 47, 47];
/* porta maior (pedido: tava pequena perto dos móveis); as largas encostam na parede em vez de vazar */
const PORTA = 1.4; function porta(g, k) { if (k == null || k === '') return; const b = caixa(k), w = (b[2] - b[0] + 1) * PORTA; place(g, k, 'chao', Math.min(SL.porta[0], RW - 3 - w / 2), SL.porta[1], PORTA); }
/* o que vai pendurado (quadro, tapeçaria) procura o lugar livre mais perto do preferido; se não couber em tamanho normal, diminui um pouco.
   Regra da sala: nada em cima de nada (teste: t7/sobrepoe89.py) */
const cx_ = (k, mode, cx, y, sc) => { const b = caixa(k), w = (b[2] - b[0] + 1) * sc, h = (b[3] - b[1] + 1) * sc, t = mode === 'chao' ? y - h : mode === 'teto' ? y : y - h / 2; return [cx - w / 2, t, cx + w / 2, t + h]; };
let parK = '', parV = null;
function pendurados(room, wd) { const key = ['janela', 'porta', 'lustre', 'sofa', 'deco', 'quadro'].map(k => room[k]).join('|'); if (key === parK) return parV;
  const tem = k => k != null && k !== '', O = [], v = {};
  if (tem(room.janela)) O.push(cx_(room.janela, 'centro', ...SL.janela, 1)); if (tem(room.lustre)) O.push(cx_(room.lustre, 'teto', ...SL.lustre, 1)); if (tem(room.sofa)) O.push(cx_(room.sofa, 'chao', ...SL.sofa, 1));
  if (tem(room.porta)) { const b = caixa(room.porta), w = (b[2] - b[0] + 1) * PORTA; O.push(cx_(room.porta, 'chao', Math.min(SL.porta[0], RW - 3 - w / 2), SL.porta[1], PORTA)); } if (!wd && tem(room.deco)) O.push(cx_(room.deco, 'chao', ...SL.deco, 1));
  const acha = (k, [px, py]) => { for (const sc of [1, .9, .8, .7, .6, .5]) { let m = null, md = 1e9; const [a, b, c, d] = cx_(k, 'centro', 0, 0, sc);
      for (let y = Math.ceil(3 - b); y + d <= FLOORY - 5; y++) for (let x = Math.ceil(2 - a); x + c <= RW - 2; x++) { const q = (x - px) ** 2 + (y - py) ** 2; if (q < md && !O.some(o => x + a < o[2] + 2 && x + c > o[0] - 2 && y + b < o[3] + 2 && y + d > o[1] - 2)) { md = q; m = [x, y, sc]; } }
      if (m) { O.push(cx_(k, 'centro', ...m)); return m; } } return null; };
  if (wd) v.deco = acha(room.deco, SL.decoW); if (tem(room.quadro)) v.quadro = acha(room.quadro, wd ? SL.quadroW : SL.quadro); parK = key; return parV = v; }
function drawRoom(g, room, t, pet, opt) { opt = opt || {}; g.imageSmoothingEnabled = false; g.drawImage(roomBg(room), 0, 0); const wd = WALLDECO.includes(+room.deco);
  place(g, room.janela, 'centro', SL.janela[0], SL.janela[1]); porta(g, room.porta);
  const pd = pendurados(room, wd); if (pd.quadro) place(g, room.quadro, 'centro', ...pd.quadro); if (pd.deco) place(g, room.deco, 'centro', ...pd.deco);
  place(g, room.tapete, 'centro', SL.tapete[0], SL.tapete[1], 1, .62);
  if (!wd) place(g, room.deco, 'chao', SL.deco[0], SL.deco[1]); place(g, room.sofa, 'chao', SL.sofa[0], SL.sofa[1]); const viva = pet && pet.o, tras = viva && pet.o.y < 147; if (tras) loVida.desenha(g, pet.mode, t, pet.wear, pet.o); place(g, room.mesa, 'chao', SL.mesa[0], SL.mesa[1]); if (room.topo) { const b = caixa(room.mesa); place(g, room.topo, 'chao', SL.mesa[0], SL.mesa[1] - (b[3] - b[1]) + 7); }
  if (room.canto) place(g, room.canto, 'chao', SL.canto[0], SL.canto[1]);
  if (viva) { if (!tras) loVida.desenha(g, pet.mode, t, pet.wear, pet.o); } else if (pet) { g.fillStyle = 'rgba(60,30,20,.18)'; g.beginPath(); g.ellipse(96, 150, 18, 4, 0, 0, 7); g.fill(); drawPet(g, pet.mode, 96, 153 + (pet.mode === 'sad' ? 6 : 0), 1, t, pet.wear); }
  place(g, room.brinq, 'chao', SL.brinq[0], SL.brinq[1], .5); place(g, room.lustre, 'teto', SL.lustre[0], SL.lustre[1]); if (viva) loVida.frente(g);
  if (opt.night) { g.fillStyle = 'rgba(20,20,60,.35)'; g.fillRect(0, 0, RW, RH); } }

/* quarto (sono) */
function drawBedroom(g, t, w, h) { g.imageSmoothingEnabled = false; g.fillStyle = '#2C3164'; g.fillRect(0, 0, w, h); const r = mulberry(9); g.fillStyle = '#FFF4B8'; for (let i = 0; i < 40; i++) g.fillRect(r() * w | 0, r() * 70 | 0, 1, 1);
  g.fillStyle = '#4A3B6B'; g.fillRect(128, 14, 52, 46); g.fillStyle = '#1B1E44'; g.fillRect(132, 18, 44, 38); g.fillStyle = '#FFF4B8'; g.beginPath(); g.arc(162, 30, 8, 0, 7); g.fill(); g.fillStyle = '#1B1E44'; g.beginPath(); g.arc(158, 27, 7, 0, 7); g.fill(); g.fillStyle = '#4A3B6B'; g.fillRect(153, 18, 2, 38); g.fillRect(132, 36, 44, 2);
  floorPaint(g, 'escura', w, h - 92, 92); g.fillStyle = 'rgba(10,10,40,.45)'; g.fillRect(0, 92, w, h - 92); g.fillStyle = '#3A2F5A'; g.fillRect(0, 88, w, 4);
  g.fillStyle = 'rgba(255,240,180,.10)'; g.beginPath(); g.moveTo(128, 60); g.lineTo(180, 60); g.lineTo(130, 150); g.lineTo(70, 150); g.fill();
  drawPet(g, 'sleep', 84, 156, 2, t); }
/* banheiro */
function drawBath(g, t, w, h) { g.imageSmoothingEnabled = false; for (let y = 0; y < h; y += 12) for (let x = 0; x < w; x += 12) { g.fillStyle = (x + y) / 12 % 2 ? '#CFEAF7' : '#E9F6FC'; g.fillRect(x, y, 12, 12); g.fillStyle = '#B5DBEE'; g.fillRect(x, y, 12, 1); g.fillRect(x, y, 1, 12); }
  g.fillStyle = '#9FD0E8'; g.fillRect(0, 110, w, h - 110); for (let x = 0; x < w; x += 10) { g.fillStyle = '#8CC4DF'; g.fillRect(x, 110, 1, h - 110); } g.fillStyle = '#FFFFFF'; g.fillRect(0, 108, w, 3);
  const r = mulberry(Math.floor(t / 300)); for (let i = 0; i < 8; i++) { const x = 40 + r() * 140, y = 20 + ((t / 12 + i * 37) % 90); g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x, y, 2 + (i % 3), 0, 7); g.stroke(); }
  drawPet(g, 'bath', 112, 152, 1.6, t); }
/* estrada (viagem): de norte a sul, o carrinho vem na direção da tela */
const TRIPS = {
  praia: { n: 'Praia', e: '🏖️', h: [3, 6], xp: [40, 70], d: 'Sol, areia e mar', L: [['Copacabana', 'Brasil', '🇧🇷'], ['Jericoacoara', 'Brasil', '🇧🇷'], ['Fernando de Noronha', 'Brasil', '🇧🇷'], ['Bondi Beach', 'Austrália', '🇦🇺'], ['Maldivas', 'Maldivas', '🇲🇻'], ['Bora Bora', 'Polinésia Francesa', '🇵🇫'], ['Cancún', 'México', '🇲🇽'], ['Algarve', 'Portugal', '🇵🇹'], ['Santorini', 'Grécia', '🇬🇷'], ['Waikiki', 'Estados Unidos', '🇺🇸'], ['Phuket', 'Tailândia', '🇹🇭'], ['Bali', 'Indonésia', '🇮🇩'], ['Zanzibar', 'Tanzânia', '🇹🇿'], ['Punta Cana', 'República Dominicana', '🇩🇴'], ['Amalfi', 'Itália', '🇮🇹'], ['Okinawa', 'Japão', '🇯🇵']] },
  montanha: { n: 'Montanha e campo', e: '🏔️', h: [4, 8], xp: [50, 80], d: 'Ar puro e paisagem', L: [['Alpes Suíços', 'Suíça', '🇨🇭'], ['Patagônia', 'Argentina', '🇦🇷'], ['Campos do Jordão', 'Brasil', '🇧🇷'], ['Chapada Diamantina', 'Brasil', '🇧🇷'], ['Monte Fuji', 'Japão', '🇯🇵'], ['Banff', 'Canadá', '🇨🇦'], ['Toscana', 'Itália', '🇮🇹'], ['Highlands', 'Escócia', '🏴'], ['Himalaia', 'Nepal', '🇳🇵'], ['Machu Picchu', 'Peru', '🇵🇪'], ['Capadócia', 'Turquia', '🇹🇷'], ['Fiordes', 'Noruega', '🇳🇴'], ['Serra Gaúcha', 'Brasil', '🇧🇷'], ['Andes', 'Chile', '🇨🇱']] },
  cidade: { n: 'Cidade', e: '🏙️', h: [1, 3], xp: [15, 35], d: 'Passeio rapidinho', L: [['Paris', 'França', '🇫🇷'], ['Tóquio', 'Japão', '🇯🇵'], ['Nova York', 'Estados Unidos', '🇺🇸'], ['Londres', 'Inglaterra', '🇬🇧'], ['Seul', 'Coreia do Sul', '🇰🇷'], ['Lisboa', 'Portugal', '🇵🇹'], ['Buenos Aires', 'Argentina', '🇦🇷'], ['Rio de Janeiro', 'Brasil', '🇧🇷'], ['São Paulo', 'Brasil', '🇧🇷'], ['Barcelona', 'Espanha', '🇪🇸'], ['Amsterdã', 'Holanda', '🇳🇱'], ['Cidade do México', 'México', '🇲🇽'], ['Istambul', 'Turquia', '🇹🇷'], ['Sydney', 'Austrália', '🇦🇺'], ['Berlim', 'Alemanha', '🇩🇪']] },
  turismo: { n: 'Pontos turísticos', e: '🗼', h: [2, 4], xp: [25, 50], d: 'Foto em lugar famoso', L: [['Torre Eiffel', 'França', '🇫🇷'], ['Cristo Redentor', 'Brasil', '🇧🇷'], ['Coliseu', 'Itália', '🇮🇹'], ['Muralha da China', 'China', '🇨🇳'], ['Taj Mahal', 'Índia', '🇮🇳'], ['Pirâmides de Gizé', 'Egito', '🇪🇬'], ['Estátua da Liberdade', 'Estados Unidos', '🇺🇸'], ['Sagrada Família', 'Espanha', '🇪🇸'], ['Big Ben', 'Inglaterra', '🇬🇧'], ['Ópera de Sydney', 'Austrália', '🇦🇺'], ['Petra', 'Jordânia', '🇯🇴'], ['Chichén Itzá', 'México', '🇲🇽'], ['Cataratas do Iguaçu', 'Brasil', '🇧🇷'], ['Angkor Wat', 'Camboja', '🇰🇭']] } };
function drawRoad(g, t, w, h, k, wear) { g.imageSmoothingEnabled = false; const sp = (t / 16) % 40;
  const side = { praia: ['#F4DFA2', '#E8CC85'], montanha: ['#7CBF5A', '#6AAD4A'], cidade: ['#B9B6C2', '#A9A6B3'], turismo: ['#9FD37A', '#8CC466'] }[k] || ['#9FD37A', '#8CC466'];
  g.fillStyle = side[0]; g.fillRect(0, 0, w, h); for (let y = -40 + (40 - sp); y < h; y += 20) { g.fillStyle = side[1]; g.fillRect(0, y, 56, 2); g.fillRect(w - 56, y + 10, 56, 2); }
  if (k === 'praia') { g.fillStyle = '#4FB3E8'; g.fillRect(0, 0, 30, h); for (let y = -40 + (40 - sp); y < h; y += 14) { g.fillStyle = '#BFE7FA'; g.fillRect(22 + (y / 14 % 2) * 2, y, 8, 2); } }
  const deco = { praia: ['🌴', '⛱️', '🐚'], montanha: ['🌲', '⛰️', '🌼'], cidade: ['🏢', '🏬', '🌳'], turismo: ['🏛️', '🌳', '📸'] }[k] || ['🌳'];
  g.font = '20px serif'; g.textAlign = 'center'; for (let i = 0; i < 8; i++) { const y = ((i * 46 + (200 - t / 16 % 368)) % 368) - 30, L = i % 2 === 0; g.fillText(deco[i % deco.length], L ? (k === 'praia' ? 44 : 22 + (i % 3) * 6) : w - 24 - (i % 3) * 6, y); }
  g.fillStyle = '#5B5868'; g.fillRect(56, 0, w - 112, h); g.fillStyle = '#4A4756'; g.fillRect(56, 0, 3, h); g.fillRect(w - 59, 0, 3, h);
  g.fillStyle = '#F5D547'; for (let y = -40 + (40 - sp); y < h; y += 40) g.fillRect(w / 2 - 2, y, 4, 22);
  drawPet(g, 'drive', w / 2, h - 10, 1.7, t, wear); }

/* ---------- animação ---------- */
const anim = { extra: null };
let raf = 0;
/* tela fechada: o quadro continua vivo pra guardar o estado, mas só trabalha 1 vez por segundo (economiza bateria) */
let escT = 0, escV = false; const escondido = n => { if (n - escT > 300) { escT = n; try { escV = !!window.frameElement && window.frameElement.offsetParent === null; } catch (e) { escV = false; } } return escV; };
let loopT = 0;
function loop() { raf = requestAnimationFrame(loop); const t = performance.now(); if (escondido(t) && t - loopT < 1000) return; loopT = t; const s = cur(); if (!s) return; const v = tick(s);
  const mc = $('mainC'); if (mc) { const g = nitido(mc, RW, RH); if (v.sleep) drawBedroom(g, t, RW, RH); else if (v.trip) drawRoad(g, t, RW, RH, v.trip.k, v.wear); else { const mode = mood(v) === 'feliz' || mood(v) === 'ok' ? 'idle' : 'sad'; drawRoom(g, v.room, t, { mode, wear: v.wear, o: window.loVida && loVida.passo(t, mode) }); } }
  if (anim.extra) try { anim.extra(t); } catch (e) {} }

/* ---------- mensagens ---------- */
const FOFAS = ['Amo morar com vocês dois 💗', 'Vocês são os melhores donos do mundo!', 'Hoje eu tô me sentindo muito amada 🥰', 'Bora brincar um pouquinho? 🎾', 'Sabia que lontras dormem de mãos dadas? Igual vocês 🦦💞', 'Tô com saudade de vocês!', 'Olha que sala linda a gente tem ✨', 'Um peixinho agora ia bem… 🐟', 'Vocês formam um casal muito fofo', 'Quando a gente viaja de novo? 🚗'];
function bubble(v) { const st = v.st, h = new Date().getHours();
  if (v.trip) return NOW() >= v.trip.end ? 'Voltei! Vem ver o que eu trouxe ✨' : null;
  if (v.sleep) return null;
  if (st.saude < 40) return 'Não tô me sentindo bem 🤒 Me dá um remedinho?';
  if (st.fome < 25) return 'Tô com fominha… 🐟';
  if (sleepy()) return 'Tô com soninho… me põe na caminha? 😴';
  if (st.energia < 20) return 'Tô cansadinha 🥱';
  if (st.higiene < 25) return 'Preciso de um banho 🛁';
  if (st.feliz < 30) return 'Tô entediada… bora jogar? 🎮';
  const L = Object.values(v.log || {}).filter(l => l.w !== ME).sort((a, b) => b.at - a.at)[0];
  if (L && NOW() - L.at < 3 * 36e5) return THEM + ' ' + ({ feed: 'me deu comida', bath: 'me deu banho', sleep: 'me pôs pra dormir', wake: 'me acordou', play: 'brincou comigo', trip: 'me levou pra viajar', claim: 'me buscou da viagem', buy: 'comprou coisa nova', wear: 'trocou minha roupa', farm: 'brincou comigo no lago da Cozy Farm', afago: 'me fez carinho', dupla: 'me fez carinho junto com você' }[L.k] || 'cuidou de mim') + ' 💗';
  return FOFAS[Math.floor(NOW() / 6e5) % FOFAS.length]; }

/* ---------- tela principal ---------- */
function bars(v) { const B = [['fome', '🐟', 'Barriga'], ['energia', '⚡', 'Energia'], ['higiene', '🫧', 'Higiene'], ['feliz', '💗', 'Felicidade']];
  return `<div class="bars">${B.map(([k, e, n]) => `<div class="bar"><span class="e">${e}</span><div class="t">${n}<div class="tr"><i style="width:${Math.round(v.st[k])}%;background:var(--c-${k})"></i></div></div></div>`).join('')}</div>`; }
function render() { const m = $('main'), s = cur(); if (!m) return; if (!s) { m.innerHTML = '<div class="card mut" style="text-align:center;margin-top:30px">Carregando a Lontrinha…</div>'; return; }
  const v = tick(s), lv = lvlOf(v.xp), x0 = xpAt(lv), x1 = xpAt(lv + 1), md = mood(v), b = bubble(v);
  const busy = v.sleep || v.trip, tr = v.trip, done = tr && NOW() >= tr.end;
  let ctrl = '';
  if (v.sleep) ctrl = `<div class="card col" style="display:flex;flex-direction:column;gap:10px;text-align:center"><b style="font-size:17px">😴 ${esc(v.name)} tá dormindo</b><span class="mut" style="font-weight:800;font-size:13.5px">${v.sleep.night ? 'Acorda sozinha às 6h. Se acordar antes, a energia não enche toda.' : 'Soneca: acorda com a energia cheia.'} Energia agora: ${Math.round(v.st.energia)}%</span><button class="btn w" onclick="wake()">☀️ Acordar</button></div>`;
  else if (tr) { const T = TRIPS[tr.k], tot = tr.end - tr.start, el = NOW() - tr.start, pc = clamp(el / tot * 100, 0, 100);
    ctrl = `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="row"><span style="font-size:28px">${tr.f}</span><div class="sp"><b style="font-size:16px">${esc(v.name)} foi pra ${esc(tr.p)}</b><div class="mut" style="font-weight:800;font-size:13px">${esc(tr.c)} · ${T.e} ${T.n}</div></div></div>
      <div class="prog"><i style="width:${pc}%"></i></div><div class="row mut" style="font-weight:800;font-size:13px"><span>${done ? 'Chegou! 🎉' : 'Volta em ' + hms(tr.end - NOW())}</span><span class="sp"></span><span>+${tr.rw.xp} XP · 🪙${tr.rw.c} · 🎟️${tr.rw.g}</span></div>
      ${done ? `<button class="btn w" onclick="claimTrip()">✨ Receber ${esc(v.name)} e os presentes</button>` : el >= 30 * 6e4 ? `<button class="btn sec w" onclick="fastTrip()">⏩ Acelerar viagem (ganhos −10%)</button>` : `<div class="mut" style="font-size:12.5px;font-weight:800;text-align:center">O botão de acelerar aparece depois de 30 min de viagem</div>`}</div>`; }
  const hot = k => ({ feed: v.st.fome < 35 || v.st.saude < 40, bath: v.st.higiene < 35, sleep: sleepy() || v.st.energia < 25, play: v.st.feliz < 35 }[k] ? ' hot' : '');
  m.innerHTML = `<div class="row"><div class="sp" style="min-width:0"><input class="name" id="loName" value="${esc(v.name)}" maxlength="16" aria-label="Nome do pet" onchange="rename(this.value)"></div>${coinPill()}<button class="ib" onclick="openShop()" aria-label="Loja">🛍️</button><button class="ib" onclick="toggleSnd()" aria-label="Som">${sndOn() ? '🔊' : '🔇'}</button></div>
    <div class="room"><canvas id="mainC" width="${RW}" height="${RH}"></canvas>${b && v.trip ? `<div class="bub">${esc(b)}</div>` : ''}<div class="tag"><span id="loJunto"${window.LOVIVO && !busy ? '' : ' hidden'}>💞 ${esc(THEM)} tá aqui</span>${md === 'doente' && !busy ? '<span>🤒 Doente</span>' : ''}${v.wear && !busy ? '<span>👕 ' + esc((ROUPAS.find(r => r[0] === v.wear) || [0, ''])[1]) + '</span>' : ''}</div></div>
    ${ctrl}
    <div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="lvl">Nv ${lv}<div class="tr"><i style="width:${clamp((v.xp - x0) / (x1 - x0) * 100, 0, 100)}%"></i></div><span class="mut" style="font-size:12px">${v.xp - x0}/${x1 - x0} XP</span></div>${bars(v)}${v.st.saude < 70 ? `<div class="bar"><span class="e">❤️‍🩹</span><div class="t">Saúde<div class="tr"><i style="width:${Math.round(v.st.saude)}%;background:var(--c-saude)"></i></div></div></div>` : ''}</div>
    ${busy ? '' : `<div class="acts"><button class="act${hot('feed')}" onclick="openFeed()"><span class="e">🐟</span>Comer</button><button class="act${hot('bath')}" onclick="openBath()"><span class="e">🛁</span>Banho</button><button class="act${hot('sleep')}" onclick="goSleep()"><span class="e">🌙</span>Dormir</button>
      <button class="act${hot('play')}" onclick="openGames()"><span class="e">🎮</span>Brincar</button><button class="act" onclick="openTrip()"><span class="e">🚗</span>Viajar</button><button class="act" onclick="openShop()"><span class="e">🛍️</span>Loja</button></div>`}
    ${diaryBtn(v)}`;
}
window.rename = n => { n = String(n || '').trim().slice(0, 16); if (!n) return; commit(s => { s.name = n; }); };
window.toggleSnd = () => { LOSND = !LOSND; try { localStorage.setItem('mt_lo_snd', LOSND ? '1' : '0'); } catch (e) {} if (LOSND) { ac(); sfx('pop'); } render(); if (!APPSND && LOSND) toast('Os sons do app tão desligados (Menu › Aparência e sons)'); };

/* ---------- diário: o que cada um fez, contado por ela ---------- */
const DTX = { feed: (x, g) => 'me deu ' + (x ? x.toLowerCase() : 'comida') + (g > 0 ? ', minha favorita da semana 💛' : g < 0 ? '. Eca, cuspi!' : ''), bath: () => 'me deu banho', sleep: () => 'me pôs pra dormir', wake: () => 'me acordou', play: x => 'jogou ' + (x || 'comigo') + (x ? ' comigo' : ''), trip: x => 'me levou pra viajar ' + (x || ''), claim: x => 'me buscou de ' + (x || 'viagem'), buy: x => 'comprou ' + (x || 'um presente') + ' pra mim', wear: () => 'trocou minha roupa', farm: () => 'brincou comigo no lago da Cozy Farm', afago: () => 'me fez carinho', dupla: () => 'me fez carinho em dupla' };
const DEM = { feed: '🍽️', bath: '🛁', sleep: '🌙', wake: '☀️', play: '🎮', trip: '🚗', claim: '✨', buy: '🛍️', wear: '👕', farm: '🌾', afago: '🤚', dupla: '💞' };
const dLog = v => Object.values(v.log || {}).filter(l => l && DTX[l.k]).sort((a, b) => b.at - a.at);
function diaryBtn(v) { const l = dLog(v)[0]; return `<button class="card diab" onclick="openDiary()"><span style="font-size:24px">📔</span><span class="sp"><b>Meu diário</b><small>${l ? esc(l.w + ' ' + DTX[l.k](l.x, l.g)) : 'Ainda tá em branco'}</small></span><span>›</span></button>`; }
function dayMood(L) { const n = L.length, ws = new Set(L.map(l => l.w)); return ws.size > 1 ? 'Hoje os dois cuidaram de mim. Dia perfeito 💗' : n >= 4 ? 'Que dia cheio! Tô mimada.' : L.some(l => l.k === 'claim' || l.k === 'trip') ? 'Dia de aventura!' : 'Um dia gostosinho.'; }
window.openDiary = () => { const v = tick(cur()), L = dLog(v), G = {}; L.forEach(l => { const k = new Date(l.at).toDateString(); (G[k] = G[k] || []).push(l); });
  const td = new Date().toDateString(), yd = new Date(NOW() - 864e5).toDateString(), nm = k => k === td ? 'Hoje' : k === yd ? 'Ontem' : new Date(k).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  $('fFeed').innerHTML = `<div class="fhead">${backBtn()}<h2>Diário</h2></div><div class="fbody">${Object.entries(G).map(([k, A]) => `<div class="card dia"><b class="dd">${nm(k)}</b><p>${dayMood(A).replace(/^Hoje os/, k === td ? 'Hoje os' : 'Os')}</p>${A.map(l => `<div class="dl"><span>${DEM[l.k]}</span><span class="sp">${esc(l.w)} ${esc(DTX[l.k](l.x, l.g))}</span><small>${new Date(l.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</small></div>`).join('')}</div>`).join('') || '<div class="card mut" style="text-align:center">Querido diário… ainda não aconteceu nada. Cuida de mim que eu escrevo aqui!</div>'}</div>`; openF('fFeed'); };
{ const st = document.createElement('style'); st.textContent = `.gsc{display:flex;flex-direction:column;gap:8px}.gsr{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gsl{display:flex;align-items:center;gap:7px;min-width:0}.gsl span{min-width:0}.gsl small,.gsl b{display:block}.gsl small{opacity:.7}.gsl b{overflow-wrap:anywhere;line-height:1.05}.gsq{flex:none;width:40px;height:40px;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:24px;background:rgba(120,70,60,.14)}.food.ama{background:#FFE9B8;color:#3B2433}.food.ama small{color:#6B4A2A}.food.eca .fic{opacity:.5}.fic{flex:none;display:inline-block;image-rendering:pixelated}.diab{display:flex;align-items:center;gap:10px;width:100%;text-align:left;font:inherit;color:inherit}.diab b,.diab small{display:block}.diab small{opacity:.7;margin-top:2px}.dia .dd{display:block;text-transform:capitalize;margin-bottom:2px}.dia p{margin:0 0 8px;opacity:.75}.dl{display:flex;gap:8px;align-items:baseline;padding:6px 0;border-top:2px dashed rgba(120,70,60,.18)}.dl small{opacity:.6}`; document.head.appendChild(st); }

/* ---------- comer ---------- */
/* as comidas são de graça; só o remédio custa. Cada uma: [id, desenho, nome, preço, efeito] */
const FOODS = [['petisco', 222, 'Bolinho de arroz', 0, { fome: 10 }], ['peixe', 223, 'Peixinho', 0, { fome: 25 }], ['camarao', 224, 'Camarão', 0, { fome: 40, feliz: 5 }], ['sushi', 225, 'Sushi', 0, { fome: 60, feliz: 10 }], ['bolo', 226, 'Bolo de peixe', 0, { fome: 45, feliz: 25 }], ['suco', 227, 'Suquinho', 0, { fome: 10, energia: 15 }], ['remedio', 228, 'Remedinho', 360, { saude: 50 }]];
/* gosto da semana: toda segunda ela ama uma comida e enjoa de outra. Sai da data, então é igual nos dois celulares.
   s.gs = { w: semana, am: 1, od: 1 } guarda o que o casal já descobriu */
const GCOM = FOODS.filter(f => f[0] !== 'remedio').map(f => f[0]), GINI = 2973; /* semana de 21/12/2026 */
const semG = at => { const d = new Date(at || NOW()); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7); };
const GMEM = {};
function gostoDa(w) { if (GMEM[w]) return GMEM[w]; let a = [], o = '', g = null; for (let k = GINI; k <= Math.max(GINI, w); k++) { let h = Math.imul(k ^ 0x5bd1e995, 2654435761) >>> 0; h = Math.imul(h ^ h >>> 15, 2246822519) >>> 0; h = (h ^ h >>> 13) >>> 0;
    const A = GCOM.filter(f => !a.includes(f)), am = A[h % A.length], O = GCOM.filter(f => f !== am && f !== o && f !== a[0]), od = O[(h >>> 9) % O.length]; a = [am, a[0]]; o = od; g = { am, od }; } return GMEM[w] = g; }
const gostoS = () => gostoDa(semG()), gostoC = id => { const g = gostoS(); return g.am === id ? 1 : g.od === id ? -1 : 0; };
const sabeG = v => v && v.gs && v.gs.w === semG() ? v.gs : {}, nomeC = id => FOODS.find(f => f[0] === id)[2];
function falasG(v) { const d = sabeG(v), g = gostoS(), L = []; if (d.am) L.push('Essa semana só penso em ' + nomeC(g.am).toLowerCase() + ' 😋'); else L.push('Tem uma comida que eu tô amando essa semana. Adivinha?'); if (d.od) L.push('Enjoei de ' + nomeC(g.od).toLowerCase() + '… semana que vem passa'); return L; }
const fIc = (n, z) => `<i class="fic" style="width:${z}px;height:${z}px;background:url(faz/food32.png) -${n % 10 * z}px -${Math.floor(n / 10) * z}px/${z * 10}px auto"></i>`;
/* comendo: linha 1 da folha = corpo vestido, depois a comida (4 mordidas), linha 2 = patinhas por cima */
const COM = ['petisco', 'peixe', 'camarao', 'sushi', 'bolo', 'suco', 'remedio', 'lo_petisco', 'lo_sushi', 'lo_bolinho'], EW = 54, EH = 47, ETOP = [3, 3, 2, 1, 0, 0, 1, 2];
const eatImgs = w => [img(roupa(w || 'nada', 'e')), img('lo/comidas.png')];
/* gt > 0: favorita (coraçõezinhos). gt < 0: enjoou: dá uma mordida, balança a cabeça e joga longe */
function coraP(g, x, y) { x = Math.round(x); y = Math.round(y); g.fillStyle = '#E8436A'; [[0, 0, 2, 1], [3, 0, 2, 1], [0, 1, 5, 1], [1, 2, 3, 1], [2, 3, 1, 1]].forEach(([a, b, w, h]) => g.fillRect(x + a, y + b, w, h)); }
function caraEca(g, d) { const F = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(d + x, y, w || 1, h || 1); }, o = '#190a09'; [18, 28].forEach(x => { F('#a06c57', x, 28, 4, 3); F('#a56f59', x, 31, 4, 1); }); /* olhinho apertado e língua pra fora */
  F(o, 18, 28, 2); F(o, 20, 29, 2); F(o, 18, 30, 2); F(o, 30, 28, 2); F(o, 28, 29, 2); F(o, 30, 30, 2); F(o, 22, 34, 6, 1); F('#D9606C', 23, 35, 4, 2); F('#B8475A', 25, 35, 1, 1); F('#D9606C', 24, 37, 2, 1); }
function drawEat(g, wear, id, e, dur, gt) { const [b, c] = eatImgs(wear), rc = gt < 0 && e > 800 ? e - 800 : 0, k = rc ? 0 : Math.floor(e / (gt > 0 ? 120 : 150)) % 8, st = rc ? 1 : Math.floor(e / (dur / 4.6)), f = COM.indexOf(id); g.imageSmoothingEnabled = false; g.clearRect(0, 0, EW, EH);
  if (rc && ok(b)) { const d = rc < 1100 ? Math.round(Math.sin(rc / 65) * 1.6) : 0, z = Math.min(1, Math.max(0, rc - 250) / 650); g.drawImage(b, 0, 0, EW, EH, d, 0, EW, EH); if (!['beach', 'halloween'].includes(wear)) caraEca(g, d); if (z < 1 && f >= 0 && ok(c)) g.drawImage(c, st * 28, f * 14, 28, 14, Math.round(10 + z * 46), Math.round(26 + ETOP[0] - Math.sin(z * 2.6) * 20 + z * 12), 28, 14); g.drawImage(b, 0, EH, EW, EH, d, 0, EW, EH); return; }
  if (gt > 0 && e > 1300) for (let i = 0; i < 4; i++) { const w = ((e - 1300) / 1100 + i * .27) % 1; coraP(g, [3, 45, 8, 40][i] + Math.sin(w * 6 + i) * 1.5, 26 - w * 24); }
  if (!ok(b)) { const im = img(SPR.eat.s); if (ok(im)) g.drawImage(im, k * 30, 0, 30, 31, 12, 16, 30, 31); return; }
  g.drawImage(b, k * EW, 0, EW, EH, 0, 0, EW, EH); if (st < 4 && f >= 0 && ok(c)) g.drawImage(c, st * 28, f * 14, 28, 14, 10, 26 + ETOP[k] - (k > 1 && k < 5 ? 1 : 0), 28, 14); g.drawImage(b, k * EW, EH, EW, EH, 0, 0, EW, EH); }
window.openFeed = () => { const v = tick(cur()); eatImgs(v.wear); $('fFeed').innerHTML = `<div class="fhead">${backBtn()}<h2>Hora de comer</h2>${coinPill()}</div><div class="fbody"><div class="mut" style="font-weight:800">Barriga: ${Math.round(v.st.fome)}%${v.st.saude < 40 ? ' · tá doentinha, o remédio ajuda' : ''}</div>
  ${FARM.some(f => f.q > 0) ? `<b>🌾 Da fazendinha</b><div class="feed">${FARM.filter(f => f.q > 0).map(f => `<button class="food" onclick="eat('${f.k}')">${fIc(f.ic, 48)}<span><b>${esc(f.n)} ×${f.q}</b><small>+${f.fx.fome} barriga, +${f.fx.feliz} felicidade</small></span></button>`).join('')}</div>` : '<div class="mut">Dica: cozinha na Cozy Farm pra ter comida especial aqui 🌾</div>'}
  ${painelG(v)}<b>Comidinhas de graça</b><div class="feed">${FOODS.filter(f => !f[3]).map(f => botC(f, v)).join('')}</div><b>Remédio</b><div class="feed">${FOODS.filter(f => f[3]).map(f => botC(f, v)).join('')}</div></div>`; openF('fFeed'); };
const EFN = { fome: 'barriga', feliz: 'felicidade', energia: 'energia', saude: 'saúde' };
function botC([id, e, n, p, ef], v) { const d = sabeG(v), g = gostoC(id), q = g > 0 && d.am ? 1 : g < 0 && d.od ? -1 : 0; return `<button class="food${q > 0 ? ' ama' : q < 0 ? ' eca' : ''}" onclick="eat('${id}')">${fIc(e, 48)}<span><b>${n}</b><small>${p ? '🪙' + fmt(p) + ' · ' : ''}${q < 0 ? 'Enjoou essa semana' : Object.entries(q > 0 ? Object.assign({}, ef, { feliz: (ef.feliz || 0) + 12 }) : ef).map(([k, x]) => '+' + x + ' ' + EFN[k]).join(', ')}</small></span></button>`; }
function painelG(v) { const d = sabeG(v), g = gostoS(), um = (ok, id, t) => `<div class="gsl">${ok ? fIc(FOODS.find(f => f[0] === id)[1], 40) : '<i class="gsq">?</i>'}<span><small>${t}</small><b>${ok ? nomeC(id) : 'Descubram'}</b></span></div>`;
  return `<div class="card gsc"><b>Gosto da semana</b><div class="gsr">${um(d.am, g.am, 'Tá amando')}${um(d.od, g.od, 'Enjoou de')}</div><small class="mut">${d.am && d.od ? 'Vocês acertaram os dois! Segunda muda tudo.' : 'Deem as comidas pra descobrir. Muda toda segunda.'}</small></div>`; }
window.eat = id => { const fz = FARM.find(f => f.k === id), F = fz ? [fz.k, fz.ic, fz.n, 0, fz.fx] : FOODS.find(f => f[0] === id); if (!F) return; const v = tick(cur()); if (id !== 'remedio' && v.st.fome >= 96) { toast('Tô cheinha! 😋'); return; } if (id === 'remedio' && v.st.saude >= 95) { toast('Tô bem de saúde! 💪'); return; } if (!pay(F[3])) return; if (fz) { fz.q--; if (EMBED) parent.postMessage({ t: 'loUse', k: fz.k }, '*'); }
  const g = fz ? 0 : gostoC(id); $('fFeed').innerHTML = `<div class="fhead">${backBtn()}<h2>Nhac nhac</h2></div><div class="fbody" style="justify-content:center"><div class="stage" style="background:radial-gradient(circle,#FFF4E0,#FFD9A8)"><canvas id="eatC" width="54" height="47"></canvas></div><div style="text-align:center">${fIc(F[1], 64)}</div><div class="big" id="eatT">${esc(v.name)} tá comendo ${F[2].toLowerCase()}…</div></div>`;
  sfx('eat'); const c = nitido($('eatC'), EW, EH); const t0 = performance.now();
  anim.extra = t => drawEat(c, v.wear, id, t - t0, 2600, g);
  if (g) setTimeout(() => { const q = $('eatT'); if (q) q.textContent = g > 0 ? 'Hmmm! É a favorita dessa semana!' : 'Eca! Enjoou de ' + F[2].toLowerCase(); sfx(g > 0 ? 'carinho' : 'hit'); }, g > 0 ? 1300 : 800);
  setTimeout(() => { anim.extra = null; const fx = g < 0 ? { fome: Math.round(F[4].fome * .4), feliz: -4 } : g > 0 ? Object.assign({}, F[4], { feliz: (F[4].feliz || 0) + 12 }) : F[4];
    commit(s => { Object.entries(fx).forEach(([k, x]) => { s.st[k] = clamp(s.st[k] + x, 0, 100); }); if (g) s.gs = Object.assign({}, sabeG(s), { w: semG(), [g > 0 ? 'am' : 'od']: 1 }); }, { dc: -F[3], xp: fz ? 10 : g < 0 || id === 'petisco' ? 1 : 5, log: 'feed', x: F[2], g }); closeF(); toast(id === 'remedio' ? 'Remédio tomado! Saúde +50 💊' : g > 0 ? F[2] + ' é a favorita da semana! Felicidade +' + fx.feliz + ' 💛' : g < 0 ? 'Eca! Ela enjoou de ' + F[2].toLowerCase() + ' essa semana' : F[2] + '? Delícia! 😋'); }, 2600); };

/* ---------- banho ---------- */
window.openBath = () => { const v = tick(cur()); if (v.st.higiene >= 96) { toast('Já tô cheirosinha! ✨'); return; }
  $('fBath').innerHTML = `<div class="fhead"><h2>Banho!</h2></div><div class="fbody" style="justify-content:center"><div class="stage"><canvas id="bathC" width="224" height="160"></canvas></div><div class="big">🫧 Esfrega, esfrega…</div></div>`; openF('fBath');
  sfx('bath'); setTimeout(() => sfx('bath'), 1800); const c = nitido($('bathC'), 224, 160); anim.extra = t => drawBath(c, t, 224, 160);
  setTimeout(() => { anim.extra = null; commit(s => { s.st.higiene = 100; s.st.feliz = clamp(s.st.feliz + 5, 0, 100); }, { xp: 8, log: 'bath' }); closeF(); toast('Cheirosinha! 🛁'); }, 4000); };

/* ---------- sono ---------- */
window.goSleep = () => { const v = tick(cur()); const night = sleepy(); if (!night && v.st.energia >= 90) { toast('Tô sem sono agora 😄'); return; }
  const d = new Date(); let until; if (night) { const u = new Date(d); if (d.getHours() >= 22) u.setDate(u.getDate() + 1); u.setHours(6, 0, 0, 0); until = +u; } else until = NOW() + 2 * 36e5;
  commit(s => { s.sleep = { at: NOW(), until, night }; }, { xp: 5, log: 'sleep' }); sfx('sleep'); toast(night ? 'Boa noite! 🌙 Acorda às 6h' : 'Soneca de até 2h 😴'); };
window.wake = () => { commit(s => { if (!s.sleep) return false; if (!s.sleep.night) s.st.energia = 100; s.sleep = null; }, { log: 'wake' }); sfx('wake'); };

/* ---------- viagem ---------- */
window.openTrip = () => { const v = tick(cur()); if (v.st.energia < 20) { toast('Tô cansada demais pra dirigir 🥱'); return; }
  $('fTrip').innerHTML = `<div class="fhead">${backBtn()}<h2>Pra onde?</h2></div><div class="fbody"><div class="mut" style="font-weight:800">${esc(v.name)} sorteia um lugar do mundo. Cada viagem dá XP, 🪙 10 a 50 e 🎟️ 1 a 5 fichas do gacha.</div>
    <div class="trip">${Object.entries(TRIPS).map(([k, T]) => `<button onclick="startTrip('${k}')"><span class="e">${T.e}</span><b>${T.n}</b><small>${T.d}<br>${T.h[0]} a ${T.h[1]} horas</small></button>`).join('')}</div></div>`; openF('fTrip'); };
window.startTrip = k => { const T = TRIPS[k], L = pick(T.L), mins = rnd(T.h[0] * 60, T.h[1] * 60), n = NOW();
  commit(s => { s.trip = { k, p: L[0], c: L[1], f: L[2], start: n, end: n + mins * 6e4, rw: { xp: rnd(T.xp[0], T.xp[1]), c: rnd(10, 50), g: rnd(1, 5) } }; s.st.energia = clamp(s.st.energia - 10, 0, 100); }, { log: 'trip', x: 'pra ' + L[0] + ', ' + L[1] });
  closeF(); sfx('car'); toast(T.e + ' Partiu ' + L[0] + '!'); };
window.fastTrip = () => { const s = cur(); if (!s || !s.trip || NOW() - s.trip.start < 30 * 6e4) return; commit(s => { const r = s.trip.rw; s.trip.rw = { xp: Math.round(r.xp * .9), c: Math.round(r.c * .9), g: Math.max(1, Math.round(r.g * .9)) }; s.trip.end = NOW(); s.trip.fast = 1; }); sfx('car'); };
window.claimTrip = () => { const s = cur(); if (!s || !s.trip || NOW() < s.trip.end) return; const r = s.trip.rw, p = s.trip.p;
  commit(s => { s.trip = null; s.st.feliz = clamp(s.st.feliz + 20, 0, 100); }, { dc: r.c, gx: r.g, xp: r.xp, log: 'claim', x: p }); sfx('claim'); toast(`+${r.xp} XP · +🪙${r.c} · +🎟️${r.g}`); };

/* ---------- loja ---------- */
let shopK = 'parede', shopSel = null;
window.openShop = () => { shopSel = null; drawShop(); openF('fShop'); };
window.shopTab = k => { shopK = k; shopSel = null; drawShop(); };
function owned(s, it) { return !!(s.own || {})[it.id] || it.p === 0; }
function using(s, it) { if (shopK === 'roupa') return s.wear === it.v; return String(s.room[shopK]) === String(it.v); }
function drawShop() { const s = tick(cur()), items = itemsOf(shopK), sel = shopSel ? items.find(i => i.id === shopSel) : null, c = CAT.find(x => x.k === shopK);
  const act = sel ? (owned(s, sel) ? (using(s, sel) ? (shopK === 'roupa' ? `<button class="btn sec" onclick="useIt('')">Tirar</button>` : (c.opc ? `<button class="btn sec" onclick="useIt('')">Tirar</button>` : `<span class="chip">Usando</span>`)) : `<button class="btn" onclick="useIt('${sel.id}')">Usar</button>`) : `<button class="btn" onclick="buyIt('${sel.id}')" ${COINS < sel.p ? 'disabled' : ''}>Comprar 🪙${fmt(sel.p)}</button>`) : '';
  $('fShop').innerHTML = `<div class="fhead">${backBtn()}<h2>Loja</h2>${coinPill()}</div><div class="fbody"><div class="tabs">${CAT.map(x => `<button class="${x.k === shopK ? 'on' : ''}" onclick="shopTab('${x.k}')">${x.e} ${x.n}</button>`).join('')}</div>
    <div class="prev"><canvas id="prevC" width="${shopK === 'roupa' ? 160 : RW}" height="${shopK === 'roupa' ? 110 : RH}"></canvas><div class="pn"><b>${sel ? esc(sel.n) : shopK === 'roupa' ? 'Toca numa roupa pra provar' : 'Toca num item pra ver na sala'}</b>${act}</div></div>
    <div class="grid">${items.map(it => `<button class="it${it.id === shopSel ? ' sel' : ''}" onclick="shopPick('${it.id}')"><canvas data-it="${it.id}" width="48" height="48"></canvas><span class="${owned(s, it) ? 'own' : ''}">${owned(s, it) ? 'Seu' : '🪙' + fmt(it.p)}</span>${using(s, it) ? '<span class="use">usando</span>' : NOVO.has(it.id) && !owned(s, it) ? '<span class="use nv">novo</span>' : ''}</button>`).join('')}</div></div>`;
  document.querySelectorAll('#fShop canvas[data-it]').forEach(cv => thumb(cv, items.find(i => i.id === cv.dataset.it)));
  const pc = nitido($('prevC'), shopK === 'roupa' ? 160 : RW, shopK === 'roupa' ? 110 : RH);
  anim.extra = t => { pc.imageSmoothingEnabled = false; if (shopK === 'roupa') { pc.fillStyle = '#FFE3EC'; pc.fillRect(0, 0, 160, 110); pc.fillStyle = '#F8C9D6'; for (let x = 0; x < 160; x += 16) pc.fillRect(x, 0, 8, 80); pc.fillStyle = '#E9B98A'; pc.fillRect(0, 80, 160, 30); drawPet(pc, 'idle', 80, 104, 1.3, t, sel ? sel.v : s.wear); }
    else { const room = Object.assign({}, s.room); if (sel) room[shopK] = sel.v; drawRoom(pc, room, t, { mode: 'idle', wear: s.wear }); } }; }
function thumb(cv, it) { const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const go = () => { g.clearRect(0, 0, 48, 48);
    if (shopK === 'roupa') { const o = img(roupa(it.v, 'i')), b = ok(o) ? o : img(SPR.idle.s); if (ok(b)) g.drawImage(b, 0, 0, 72, 72, -12, -16, 72, 72); }
    else if (shopK === 'chao') { floorPaint(g, it.v, 48, 48, 0); } else if (shopK === 'parede') { wallPaint(g, it.v, 48, 48); } else drawDecor(g, it.v, 0, 0, 1); };
  go(); const o = shopK === 'roupa' ? img(roupa(it.v, 'i')) : img(shopK === 'parede' || shopK === 'chao' ? 'lo/papel.png' : +it.v >= 200 ? 'lo/decor2.png' : 'lo/decor.png'); if (!ok(o)) o.addEventListener('load', go, { once: true }); }
window.shopPick = id => { shopSel = shopSel === id ? null : id; sfx('pop'); drawShop(); };
window.buyIt = id => { const it = itemsOf(shopK).find(i => i.id === id); if (!it || !pay(it.p)) return; const k = shopK;
  commit(s => { s.own[id] = 1; if (k === 'roupa') s.wear = it.v; else s.room[k] = it.v; }, { dc: -it.p, log: 'buy', x: it.n }); sfx('buy'); toast('Comprado! Já tá usando ✨'); drawShop(); };
window.useIt = id => { const k = shopK; const it = id ? itemsOf(k).find(i => i.id === id) : null; commit(s => { if (k === 'roupa') s.wear = it ? it.v : ''; else s.room[k] = it ? it.v : ''; }, k === 'roupa' ? { log: 'wear' } : {}); sfx('wear'); drawShop(); };

/* ---------- jogos (lo/jogos.js preenche) ---------- */
window.openGames = () => { if (window.LOGAMES) LOGAMES.open(); };

setInterval(() => { if (!document.querySelector('.full.on')) render(); }, 30000);
render(); loop();
