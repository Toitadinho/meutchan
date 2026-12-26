/* ===== "O que rolou": linha do tempo do casal (abre pelo sino do mapa) ===== */
(function () {
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const kOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const MAX = 250, DAYS = 7;
  const F = () => { S.feed = Array.isArray(S.feed) ? S.feed : []; return S.feed; };
  function add(who, k, t, at, sub) { const L = F(); at = at || Date.now(); if (L.some(x => x.k === k && x.who === who && Math.abs(x.at - at) < 1500 && x.t === t)) return;
    L.push({ who, k, t: String(t || '').slice(0, 140), s: sub ? String(sub).slice(0, 120) : '', at }); L.sort((a, b) => a.at - b.at);
    const cut = Date.now() - DAYS * 864e5; S.feed = L.filter(x => x.at >= cut).slice(-MAX); save(); if (typeof cur !== 'undefined' && cur === 'notifs') draw(); }
  window.feedAdd = add;

  /* o que eu faço (tudo que já vira aviso pro outro) */
  const oP = window.pingEv; if (typeof oP === 'function') window.pingEv = function (k, t, b) { const n = (S.pingEv || []).length, r = oP.apply(this, arguments); if ((S.pingEv || []).length !== n || (S.pingEv || []).slice(-1)[0] && (S.pingEv.slice(-1)[0].at > Date.now() - 1500)) add('me', k, t, Date.now(), b); return r; };
  const oRx = window.sendRx; if (typeof oRx === 'function') window.sendRx = function (r) { const x = oRx.apply(this, arguments); add('me', 'rx', (S.me || 'Você') + ' mandou ' + r); return x; };
  const oMood = window.setMood; if (typeof oMood === 'function') window.setMood = function (i) { const x = oMood.apply(this, arguments); try { const m = (window.MOODS || [])[i]; if (m) add('me', 'mood', (S.me || 'Você') + ' tá ' + m[0] + ' ' + m[1].toLowerCase()); } catch (e) {} return x; };

  /* o que o outro faz (o que chega pela nuvem) */
  let seenEv = null, seenMood, seenSlp = null, seenRx = null, seenEta = null;
  function watch() { const th = S.them || 'Teu amor';
    const ev = S.themEv || []; const mx = ev.reduce((m, e) => Math.max(m, e.at || 0), 0);
    if (seenEv === null) seenEv = Math.max(mx, (S.feedSeenEv || 0)); ev.filter(e => e.at > seenEv).forEach(e => add('them', e.k, e.t, e.at, e.b)); if (mx > seenEv) { seenEv = mx; S.feedSeenEv = mx; }
    const m = S.themMood; if (seenMood === undefined) seenMood = m; else if (m != null && m !== seenMood) { seenMood = m; const mm = (window.MOODS || [])[m]; if (mm) add('them', 'mood', th + ' tá ' + mm[0] + ' ' + mm[1].toLowerCase()); }
    const s = S.themSlp; const sk = s ? s.st + s.since : ''; if (seenSlp === null) seenSlp = sk; else if (sk && sk !== seenSlp) { seenSlp = sk; add('them', 'sono', s.st === 'dorme' ? th + ' foi dormir 😴' : th + ' acordou ☀️', s.since, s.h ? 'dormiu ' + Math.floor(s.h) + 'h' + pad(Math.round((s.h % 1) * 60)) : ''); }
    const r = (S.rx || []).slice(-1)[0]; const rk = r ? r.t + r.h : ''; if (seenRx === null) seenRx = rk; else if (rk && rk !== seenRx) { seenRx = rk; if (/ de /.test(r.t)) add('them', 'rx', th + ' te mandou ' + r.t.replace(/ de .*$/, '')); }
    const e = S.themEta; const ek = e && e.on ? 'on' + e.at : ''; if (seenEta === null) seenEta = ek; else if (ek && ek !== seenEta) { seenEta = ek; add('them', 'eta', th + ' tá indo te encontrar 🚗', e.at, e.min != null ? 'chegada em ~' + e.min + ' min' : ''); } }

  /* tela */
  const IC = { lontraMsg: '🦦', recorde: '🏆', duVez: '🎮', duFim: '🎮', beat: '💓', rx: '💗', mood: '😊', sono: '🌙', eta: '🚗', chegou: '💞', foto: '📸', caps: '💌', deep: '💬', dt: '💬', draw: '🎨', gRes: '🎨', fcNew: '🔤', fcRes: '🔤', roleta: '🎡', req: '🙏', reqDone: '✅', reqOk: '✅', date: '📅', list: '📝', hist: '📖', histRx: '📖', place: '📍', gym: '💪', lontra: '🦦', missu: '💗', qd: '❓', online: '💚', fs: '📷', bn: '🌙', bd: '☀️' };
  window.FEED_IC = IC;
  /* ícone do aviso (humor mostra a carinha) e texto sem emoji */
  window.feedIco = (x, s) => { const m = x.k === 'mood' && (x.t || '').match(/\p{Extended_Pictographic}\uFE0F?/u); return m && window.MTF && MTF[m[0]] ? mtEmo(m[0], s + 4) : mtKind(x.k, s); };
  window.feedTxt = t => String(t || '').replace(/\s*[\u{1F300}-\u{1FAFF}☀-➿]️?/gu, '').trim();
  const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'agora' : m < 60 ? 'há ' + m + ' min' : new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  let filt = 'all';
  window.feedF = f => { filt = f; draw(); };
  function draw() { const box = $('nList'); if (!box) return; const t0 = new Date(); t0.setHours(0, 0, 0, 0); const L = F().filter(x => x.at >= t0.getTime() && (filt === 'all' || x.who === filt)).slice().reverse();
    const top = document.querySelector('#notifs .top h1'); if (top) top.textContent = 'O que rolou hoje';
    [...$('notifs').children].forEach(e => { if (!e.classList.contains('top') && e.id !== 'nList' && e.id !== 'feedTabs') e.style.display = 'none'; });
    let tabs = $('feedTabs'); if (!tabs) { box.insertAdjacentHTML('beforebegin', '<div id="feedTabs" class="row" style="gap:8px"></div>'); tabs = $('feedTabs'); }
    tabs.innerHTML = [['all', 'Tudo'], ['them', esc(S.them || 'Teu amor')], ['me', 'Você']].map(([k, t]) => `<button class="chip fd-t${filt === k ? ' on' : ''}" onclick="feedF('${k}')">${t}</button>`).join('');
    if (!L.length) { box.innerHTML = '<div class="mut" style="text-align:center;padding:24px 8px;line-height:1.5">Hoje ainda não rolou nada por aqui.<br>Tudo o que vocês fizerem no app hoje vai aparecendo aqui: carinhos, fotos, treinos, jogos, pet, sono e mais.</div>'; return; }
    const today = kOf(new Date()), y = new Date(); y.setDate(y.getDate() - 1); const yest = kOf(y); let lastDay = '', h = '';
    L.forEach(x => { const d = new Date(x.at), k = kOf(d); if (k !== lastDay) { lastDay = k; h += `<div class="fd-day">${k === today ? 'Hoje' : k === yest ? 'Ontem' : d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })}</div>`; }
      const nm = x.who === 'me' ? (S.me || 'Você') : (S.them || 'Amor');
      h += `<div class="fd-it"><span class="fd-av ${x.who}">${esc(nm[0] || '?')}<i>${feedIco(x, 14)}</i></span><span class="fd-tx"><b>${esc(feedTxt(x.t))}</b>${x.s ? `<small>${esc(x.s)}</small>` : ''}</span><span class="fd-at">${ago(x.at)}</span></div>`; });
    box.innerHTML = h; }
  const css = document.createElement('style');
  css.textContent = `.fd-t{border:0;background:var(--card);color:var(--fg);box-shadow:var(--shadow);padding:8px 14px;font-weight:900}.fd-t.on{background:var(--pri);color:#fff}
  #nList .fd-day{font-size:12px;font-weight:900;color:var(--pri2);text-transform:uppercase;letter-spacing:.4px;padding:12px 0 4px}#nList .fd-day:first-child{padding-top:4px}
  .fd-it{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid color-mix(in srgb,var(--pri) 8%,transparent)}.fd-av{position:relative;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:900;flex:0 0 38px}.fd-av.me{background:var(--pri)}.fd-av.them{background:#8E6BEF}
  .fd-av i{position:absolute;right:-4px;bottom:-4px;font-style:normal;font-size:14px;background:var(--card);border-radius:50%;width:22px;height:22px;display:grid;place-items:center;color:var(--pri2);box-shadow:0 1px 4px rgba(0,0,0,.15)}
  .fd-tx{flex:1;min-width:0}.fd-tx b{display:block;font-size:14px;line-height:1.3}.fd-tx small{display:block;font-size:12px;color:var(--mut);margin-top:2px}.fd-at{font-size:11.5px;color:var(--mut);white-space:nowrap}`;
  document.head.appendChild(css);
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { if (typeof cur !== 'undefined' && cur === 'notifs') draw(); } catch (e) { window.logErr && logErr('feed', e); } return r; };
  setInterval(() => { try { watch(); } catch (e) {} }, 6000); setTimeout(() => { try { watch(); } catch (e) {} }, 2500);
  /* a lista antiga de exemplo some de vez */
  setTimeout(() => { try { draw(); } catch (e) {} }, 1200);
})();

/* ===== garante os scripts novos mesmo se o celular abrir um index.html antigo ===== */
(function () {
  const NOVOS = ['js/jogos/cards-dos-jogos.js'];
  const go2 = () => NOVOS.forEach(src => { if (document.querySelector('script[src="' + src + '"]')) return; const s = document.createElement('script'); s.src = src; s.onerror = () => { window.logErr && logErr('carregar', src); }; document.body.appendChild(s); window.__mtLate = (window.__mtLate || 0) + 1; });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go2); else go2();
})();

