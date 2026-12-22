/* ===== Contador das missões do gacha (cada um conta as próprias ações) ===== */
(function () {
  const pad = n => String(n).padStart(2, '0');
  const dk = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const wkKey = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dk(d); };
  const G = () => { const t = dk(new Date()), w = wkKey(); let g = S.gm;
    if (!g || typeof g !== 'object') g = S.gm = { d: t, c: {}, wk: w, w: {}, wd: [], t: {} };
    if (g.d !== t) { g.d = t; g.c = {}; } if (g.wk !== w) { g.wk = w; g.w = {}; g.wd = []; } g.t = g.t || {}; g.wd = g.wd || [];
    if (g.wd.indexOf(t) < 0) g.wd.push(t); return g; };
  const inc = (k, n) => { try { const g = G(); n = n || 1; g.c[k] = (g.c[k] || 0) + n; g.w[k] = (g.w[k] || 0) + n; g.t[k] = (g.t[k] || 0) + n; save(); window.semInc && semInc(k, n); } catch (e) { window.logErr && logErr('missoes', e); } };
  window.msInc = inc;
  window.msData = () => { const g = G(); return { d: g.d, c: g.c, wk: g.wk, w: g.w, wd: g.wd.length, tot: Object.assign({}, g.t, { rx: Math.max(S.rxN || 0, g.t.rx || 0) }) }; };

  const W = (name, key, ok) => { const o = window[name]; if (typeof o !== 'function') return; window[name] = function () { const args = arguments, r = o.apply(this, args); try { if (!ok || ok.apply(this, args)) inc(key); } catch (e) {} return r; }; };
  W('sendRx', 'rx');
  { const o = window.sendMsg; if (typeof o === 'function') window.sendMsg = function () { const before = (S.msgs || []).length, inp = document.getElementById('msgIn') || document.querySelector('#chat input, #chat textarea'); const had = inp ? (inp.value || '').trim().length > 0 : true; const r = o.apply(this, arguments); if (had || (S.msgs || []).length > before) inc('chat'); return r; }; }
  W('setMood', 'humor', () => { const g = G(); return !g.c.humor; });
  W('dtAns', 'dtq', (id, v) => v && !v.skip);
  W('gSend', 'draw');
  W('gTry', 'guess');
  { let last = 0; const f = () => { const n = Date.now(); if (n - last < 3000) return false; last = n; return true; }; W('fcSend', 'forca', f); W('fcGuess', 'forca', f); }
  W('spin', 'roleta');
  W('hsSave', 'hist');
  W('addItem', 'list');
  W('addReq', 'req');
  G(); save && setTimeout(save, 0);
})();
