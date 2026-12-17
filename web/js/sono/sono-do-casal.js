/* ===== Sono do casal: detecção pelos sensores, status ao vivo, noite juntos automática,
   comparativo, metas, rituais de boa noite/bom dia e celular na cama ===== */
(function () {
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const kOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const hmTxt = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + 'h' + pad(m % 60); };
  const clock = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const agoTxt = t => { const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? pad(m % 60) : ''); };
  const dist = (a, b, c, d) => { const R = 6371, x = (c - a) * Math.PI / 180, y = (d - b) * Math.PI / 180, q = Math.sin(x / 2) ** 2 + Math.cos(a * Math.PI / 180) * Math.cos(c * Math.PI / 180) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(q)); };
  const goal = () => S.sleepGoal || 7;

  /* ---------- noites detectadas pelo celular (nativo) ---------- */
  const native = () => !!(window.Android && Android.getNights);
  let natCache = null, natAt = 0;
  const nat = () => { if (!native()) return null; if (natCache && Date.now() - natAt < 20000) return natCache; try { natCache = JSON.parse(Android.getNights()); natAt = Date.now(); } catch (e) { natCache = null; } return natCache; };
  const natNight = k => { const n = nat(); return n && (n.nights || []).find(x => x.k === k) || null; };

  /* minhas noites resumidas (vão pra nuvem: horário, duração, celular na cama, lugar) */
  window.myNights = () => { const o = {}, cut = (() => { const d = new Date(); d.setDate(d.getDate() - 60); return kOf(d); })(); /* 60 noites pro calendário do casal */
    const n = nat(); if (n) (n.nights || []).forEach(x => { if (x.k >= cut) o[x.k] = { f: x.f, t: x.t, h: x.h, ct: x.ct || 0, la: x.la, lo: x.lo }; });
    Object.entries(S.sleepLog || {}).forEach(([k, v]) => { if (k >= cut && !o[k] && v && v.me && !v.me.demo && v.me.h) o[k] = { h: v.me.h, f: v.me.from || 0, t: v.me.to || 0, ct: v.me.ct || 0 }; });
    if (S.priv && S.priv.sono === false) return { goal: goal(), bed: S.bed || '23:00', wake: S.wake || '07:00' }; if (S.priv && S.priv.ct === false) Object.values(o).forEach(x => { if (x && typeof x === 'object') delete x.ct; });
    o.goal = goal(); o.bed = S.bed || '23:00'; o.wake = S.wake || '07:00'; return o; };
  const themNight = k => { const t = S.themNights || {}; if (t[k] && t[k].h) return t[k]; if (!window.CLOUD) { const d = demoThem(k); return d; } return null; };
  const myNight = k => { const n = natNight(k); if (n) return n; const v = ((S.sleepLog || {})[k] || {}).me; if (v && v.h && !v.demo) return { h: v.h, f: v.from || 0, t: v.to || 0, ct: v.ct || 0 }; if (!window.CLOUD && !native()) return demoMe(k); return null; };
  /* exemplos na demo */
  const hs = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return ((h >>> 0) % 1000) / 1000; };
  const demoNight = (k, who, off) => { if (k > kOf(new Date())) return null; const [Y, M, D] = k.split('-').map(Number); const f = new Date(Y, M - 1, D - 1, 23, 0).getTime() + (hs(k + who) * 80 - 20 + off) * 6e4, h = 5.6 + hs(who + k) * 2.6; return { f, t: f + h * 36e5, h, ct: Math.round(hs(k + who + 'c') * 45), la: -23.55, lo: -46.63 }; };
  const demoMe = k => demoNight(k, 'me', 0), demoThem = k => demoNight(k, 'them', 15);

  /* o relatório da noite passa a usar os sensores quando tem */
  window.sleepOfHook = function (k, who, oSleepOf) {
    if (who === 'me') { const n = natNight(k); if (n) { S.sleepLog = S.sleepLog || {}; const L = S.sleepLog; L[k] = L[k] || {};
        const v = { h: n.h, w: n.w || 0, q: SLX.qual(n.h, n.w || 0), auto: true, from: n.f, to: n.t, ct: n.ct || 0 };
        if (!L[k].me || L[k].me.demo || L[k].me.to !== v.to) { L[k].me = v; setTimeout(save, 0); } return v; } }
    return oSleepOf(k, who);
  };

  /* horário de dormir/acordar vai pro detector */
  let cfgSent = '';
  const sendCfg = () => { if (!(window.Android && Android.setSleepCfg)) return; const k = (S.bed || '23:00') + '|' + (S.wake || '07:00'); if (k === cfgSent) return; cfgSent = k; try { Android.setSleepCfg(S.bed || '23:00', S.wake || '07:00'); } catch (e) {} };

  /* ---------- status ao vivo ---------- */
  /* "dormindo" só vale dentro do horário de sono da pessoa (a partir da hora de deitar, 30 min de folga) ou com o Dormir juntos ativo */
  const mn = t => { const [a, b] = String(t || '0:0').split(':').map(Number); return a * 60 + (b || 0); };
  const inWin = (t, bed, wake) => { const d = new Date(t), m = d.getHours() * 60 + d.getMinutes(), bm = mn(bed || '23:00'), wm = mn(wake || '07:00'), len = (wm - bm + 1440) % 1440 || 480, x = (m - bm + 1440) % 1440; return x <= len || x >= 1440 - 30; };
  const tgOn = who => { const sp = S.sleeping; if (!sp || !sp.together) return null; if (who === 'me' ? sp.meEnd : sp.themEnd) return null; return { st: 'dorme', since: sp.start }; };
  const mySlp = () => { const tg = tgOn('me'); if (tg) return tg; const n = nat(); let r;
    if (n) r = n.st === 's' ? { st: 'dorme', since: n.start } : (S.mySlp && S.mySlp.st === 'acordado' ? S.mySlp : null); else r = S.mySlp || null;
    if (r && r.st === 'dorme' && !inWin(r.since, S.bed, S.wake)) return null; return r; };
  window.slInWin = inWin;
  const themSlp = () => { const tg = tgOn('them'); if (tg) return tg; const s0 = S.themSlp, tn = S.themNights || {};
    const s = s0 && s0.st === 'dorme' && !inWin(s0.since, tn.bed, tn.wake) ? null : s0; if (s && Date.now() - s.since < 20 * 36e5) return s;
    if (!window.CLOUD) { const h = new Date().getHours(); return h >= 23 || h < 7 ? { st: 'dorme', since: Date.now() - 95 * 6e4 } : { st: 'acordado', since: new Date().setHours(7, 12, 0, 0), h: 7.3 }; } return null; };
  const slpTxt = s => !s ? '' : s.st === 'dorme' ? 'dormindo há ' + agoTxt(s.since) : 'acordou às ' + clock(s.since) + (s.h ? ' · dormiu ' + hmTxt(s.h) : '');
  window.slpData = who => { const s = who === 'me' ? mySlp() : themSlp(); return s ? { st: s.st, since: s.since, h: s.h || 0, txt: slpTxt(s) } : null; };

  /* ---------- noite juntos automática ---------- */
  function autoTogether() { const tn = S.themNights || {}; let changed = false;
    Object.keys(tn).forEach(k => { if (k === 'goal' || (S.together && S.together[k])) return; const a = myNight(k), b = tn[k]; if (!a || !b || !a.f || !b.f) return;
      const ov = Math.min(a.t, b.t) - Math.max(a.f, b.f); if (ov < 2 * 36e5) return;
      if (a.la == null || b.la == null || dist(a.la, a.lo, b.la, b.lo) > .3) return;
      S.together = S.together || {}; S.together[k] = true; changed = true; });
    if (changed) { save(); toast('Vocês dormiram juntos: noite registrada sozinha 💜'); } }

  /* ---------- missões de sono (conta uma vez por noite) ---------- */
  function countNight() { const k = kOf(new Date()); if (!window.msInc || (!native() && !window.CLOUD)) return; /* demo não conta */
    const a = myNight(k); if (!a) return;
    if (S.slCounted !== k) { S.slCounted = k; if (a.h >= 7) msInc('sono7'); if (a.h >= goal()) msInc('sonoMeta'); if ((a.ct || 0) <= 15) msInc('cama'); save(); }
    const b = themNight(k); if (b && b.f && a.f && S.slDuo !== k) { S.slDuo = k; if (Math.abs(a.f - b.f) <= 30 * 6e4) msInc('sinc'); if ((a.ct || 0) <= 15 && (b.ct || 0) <= 15) msInc('camaDuo'); save(); } }

  /* ---------- rituais ---------- */
  window.slGoodNight = () => { if (typeof sendRx === 'function') sendRx('boa noite 🌙'); S.bnAt = Date.now(); window.msInc && msInc('bn'); save(); render(); };
  window.slGoodMorning = () => { if (typeof sendRx === 'function') sendRx('bom dia ☀️'); S.bdAt = Date.now(); window.msInc && msInc('bd'); save(); render(); };
  window.slGoal = d => { S.sleepGoal = Math.max(5, Math.min(10, goal() + d)); save(); render(); };

  /* sequência de noites batendo a meta */
  const streak = (get, g) => { let n = 0; const d = new Date(); if (!get(kOf(d))) d.setDate(d.getDate() - 1); for (let i = 0; i < 60; i++) { const x = get(kOf(d)); if (!x || x.h < g) break; n++; d.setDate(d.getDate() - 1); } return n; };

  /* ---------- tela de sono: bloco "Vocês dois" ---------- */
  const IC = {
    moon: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7 7 0 0 1 15.5 3.5z" fill="#F4F1FF"/><circle cx="18.5" cy="6" r="1" fill="#FFE27A"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="4.6" fill="#FFC83D"/><g stroke="#FFC83D" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g></svg>',
    phone: '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="6.5" y="2.5" width="11" height="19" rx="2.8" fill="#CFC6F5"/><rect x="8.3" y="5" width="7.4" height="12.5" rx="1" fill="#4B3BA0"/><circle cx="12" cy="19.3" r=".9" fill="#4B3BA0"/></svg>',
    fire: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3c1 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0C6.5 10 9 8.5 9.5 6c1.3 1.3 1.8 2.6 1.6 4C12.6 8.5 12.7 5.7 12 3z" fill="#FF8A3D"/></svg>'
  };
  function duoHtml() {
    const n = new Date(), me = S.me || 'Você', th = S.them || 'Teu amor', mS = mySlp(), tS = themSlp(), hr = n.getHours();
    const stChip = (nm, s, col) => `<div class="sd-st"><i style="background:${col}"></i><div><b>${esc(nm)}</b><small>${s ? (s.st === 'dorme' ? '😴 ' : '☀️ ') + slpTxt(s) : 'sem dados ainda'}</small></div></div>`;
    const night = hr >= 18 || hr < 3, bnDone = S.bnAt && Date.now() - S.bnAt < 10 * 36e5, bdDone = S.bdAt && Date.now() - S.bdAt < 10 * 36e5;
    const btn = night ? `<button class="sd-btn" onclick="slGoodNight()" ${bnDone ? 'disabled' : ''}>${IC.moon}${bnDone ? 'Boa noite enviado' : 'Dar boa noite'}</button>`
      : `<button class="sd-btn day" onclick="slGoodMorning()" ${bdDone ? 'disabled' : ''}>${IC.sun}${bdDone ? 'Bom dia enviado' : (tS && tS.st === 'dorme' ? 'Deixar um bom dia' : 'Mandar bom dia')}</button>`;
    /* 7 noites dos dois */
    const ks = []; for (let i = 6; i >= 0; i--) { const d = new Date(n); d.setDate(d.getDate() - i); ks.push(kOf(d)); }
    const A = ks.map(k => myNight(k)), B = ks.map(k => themNight(k));
    const X = i => 14 + i * 52, Y = h => 116 - (Math.max(5, Math.min(9.5, h)) - 5) / 4.5 * 100;
    const line = (arr, col) => { let p = '', prev = -1; arr.forEach((x, i) => { if (!x) { prev = -1; return; } if (prev < 0) p += `M${X(i)} ${Y(x.h)}`; else { const cx = (X(prev) + X(i)) / 2; p += ` C${cx} ${Y(arr[prev].h)} ${cx} ${Y(x.h)} ${X(i)} ${Y(x.h)}`; } prev = i; });
      return `<path d="${p}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/>` + arr.map((x, i) => x ? `<circle cx="${X(i)}" cy="${Y(x.h)}" r="4" fill="${col}" stroke="#2B2266" stroke-width="2"/>` : '').join(''); };
    const gy = Y(goal());
    const chart = `<svg viewBox="0 0 340 130" width="100%" height="130" preserveAspectRatio="none">${[6, 8, 9].map(h => `<line x1="0" x2="340" y1="${Y(h)}" y2="${Y(h)}" stroke="rgba(255,255,255,.12)" stroke-dasharray="3 4"/><text x="2" y="${Y(h) - 4}" fill="rgba(255,255,255,.45)" font-size="9">${h}h</text>`).join('')}
      <line x1="0" x2="340" y1="${gy}" y2="${gy}" stroke="#5BD6A0" stroke-opacity=".55" stroke-width="1.2"/><text x="338" y="${gy - 4}" text-anchor="end" fill="#5BD6A0" font-size="9" font-weight="700">meta ${goal()}h</text>${line(A, '#9F8BFF')}${line(B, '#FF8FB3')}</svg>
      <div class="row" style="justify-content:space-between;font-size:11px;opacity:.7;padding:0 4px">${ks.map(k => { const [y, m, d] = k.split('-').map(Number); return '<span>' + ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][new Date(y, m - 1, d).getDay()] + '</span>'; }).join('')}</div>`;
    /* última noite: sincronia */
    const lk = ks[6], a = A[6] || A[5], b = B[6] || B[5];
    let sync = '';
    if (a && b && a.f && b.f) { const ov = Math.max(0, Math.min(a.t, b.t) - Math.max(a.f, b.f)), un = Math.max(a.t, b.t) - Math.min(a.f, b.f), pct = Math.round(ov / un * 100), dif = Math.round(Math.abs(a.f - b.f) / 6e4);
      sync = `<div class="sd-kpi"><b>${pct}%</b><small>de sincronia na última noite</small></div><div class="sd-kpi"><b>${dif < 60 ? dif + ' min' : hmTxt(dif / 60)}</b><small>de diferença pra pegar no sono</small></div>`; }
    const avg = arr => { const v = arr.filter(Boolean); return v.length ? v.reduce((s, x) => s + x.h, 0) / v.length : null; }, am = avg(A), at = avg(B);
    const who = am != null && at != null ? (Math.abs(am - at) < 1 / 12 ? 'Empate técnico essa semana' : (am > at ? 'Você' : esc(th)) + ' dormiu mais: +' + Math.round(Math.abs(am - at) * 60) + ' min por noite') : '';
    const tg = (S.themNights || {}).goal || 7, sm = streak(myNight, goal()), st2 = streak(themNight, tg);
    const ctA = a ? a.ct || 0 : null, ctB = b ? b.ct || 0 : null;
    const duoWeek = ks.filter((k, i) => A[i] && B[i] && (A[i].ct || 0) <= 15 && (B[i].ct || 0) <= 15).length;
    return `<b style="font-size:13px;letter-spacing:.3px">VOCÊS DOIS</b>
      <div class="slc sd" style="background:#332A78">
        <div class="sd-sts">${stChip(me, mS, '#9F8BFF')}${stChip(th, tS, '#FF8FB3')}</div>${btn}
      </div>
      <div class="slc sd" style="background:#332A78"><div class="row" style="justify-content:space-between;font-size:12px;font-weight:800"><span>Sono da semana</span><span class="row" style="gap:10px"><span class="sd-lg"><i style="background:#9F8BFF"></i>${esc(me)}</span><span class="sd-lg"><i style="background:#FF8FB3"></i>${esc(th)}</span></span></div>${chart}
        ${am != null || at != null ? `<div class="sd-kpis"><div class="sd-kpi"><b>${am != null ? hmTxt(am) : '—'}</b><small>tua média</small></div><div class="sd-kpi"><b>${at != null ? hmTxt(at) : '—'}</b><small>média de ${esc(th)}</small></div>${sync}</div>` : ''}
        ${who ? `<div class="sd-note">${who}</div>` : ''}</div>
      <div class="slc sd" style="background:#332A78"><div class="row" style="justify-content:space-between"><div><b style="font-size:14px">Meta de sono</b><div style="font-size:12px;opacity:.75">quantas horas tu quer dormir por noite</div></div>
        <div class="row" style="gap:6px"><button class="sd-pm" onclick="slGoal(-0.5)" aria-label="Diminuir meta">−</button><b style="min-width:46px;text-align:center;font-size:17px">${String(goal()).replace('.', ',')}h</b><button class="sd-pm" onclick="slGoal(0.5)" aria-label="Aumentar meta">+</button></div></div>
        <div class="sd-kpis"><div class="sd-kpi"><b>${IC.fire} ${sm}</b><small>${sm === 1 ? 'noite seguida' : 'noites seguidas'} na meta</small></div><div class="sd-kpi"><b>${IC.fire} ${st2}</b><small>sequência de ${esc(th)}</small></div></div></div>
      <div class="slc sd" style="background:#332A78"><div class="row" style="gap:8px">${IC.phone}<b style="font-size:14px">Celular na cama</b></div><div style="font-size:12px;opacity:.75;margin-top:2px">tempo de tela depois da hora de deitar, na última noite</div>
        <div class="sd-kpis"><div class="sd-kpi"><b>${ctA == null ? '—' : ctA + ' min'}</b><small>você</small></div><div class="sd-kpi"><b>${ctB == null ? '—' : ctB + ' min'}</b><small>${esc(th)}</small></div></div>
        <div class="sd-ch"><div class="row" style="justify-content:space-between"><b style="font-size:13px">Desafio: larguem o celular</b><span style="font-size:12px;font-weight:900">${Math.min(3, duoWeek)}/3</span></div><div style="font-size:12px;opacity:.8;margin-top:2px">Os dois com até 15 min de celular depois de deitar em 3 noites da semana vale fichas no gacha.</div><div class="sd-bar"><i style="width:${Math.min(100, duoWeek / 3 * 100)}%"></i></div></div></div>`;
  }
  const css = document.createElement('style');
  css.textContent = `.sd{display:flex;flex-direction:column;gap:10px}.sd-sts{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sd-st{display:flex;gap:8px;align-items:flex-start}.sd-st i{width:10px;height:10px;border-radius:50%;margin-top:5px;flex:0 0 10px}.sd-st b{display:block;font-size:14px}.sd-st small{display:block;font-size:12px;opacity:.85;line-height:1.35}
  .sd-btn{height:44px;border:0;border-radius:22px;background:linear-gradient(135deg,#6F5BE0,#4B3BA0);color:#fff;font-weight:900;font-size:14px;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 4px 12px rgba(0,0,0,.25);font-family:inherit}.sd-btn.day{background:linear-gradient(135deg,#FFB547,#FF7A59)}.sd-btn:disabled{opacity:.55}
  .sd-lg{display:inline-flex;align-items:center;gap:4px}.sd-lg i{width:10px;height:4px;border-radius:2px}
  .sd-kpis{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sd-kpi{background:rgba(255,255,255,.07);border-radius:12px;padding:8px 10px}.sd-kpi b{display:flex;align-items:center;gap:4px;font-size:18px}.sd-kpi small{display:block;font-size:11px;opacity:.75;margin-top:2px}
  .sd-note{font-size:12.5px;font-weight:800;background:rgba(91,214,160,.15);color:#9FF0C8;border-radius:10px;padding:7px 10px}
  .sd-pm{width:34px;height:34px;border-radius:50%;border:0;background:#4B3BA0;color:#fff;font-size:20px;font-weight:900;font-family:inherit}
  .sd-ch{background:rgba(255,255,255,.07);border-radius:12px;padding:10px}.sd-bar{height:7px;border-radius:6px;background:rgba(255,255,255,.12);margin-top:8px;overflow:hidden}.sd-bar i{display:block;height:100%;background:linear-gradient(90deg,#5BD6A0,#9FF0C8);border-radius:6px}`;
  document.head.appendChild(css);

  window.renderSonoHook = function () { const r = null;
    try { const st = $('slStats'); if (st && !$('slDuo')) st.insertAdjacentHTML('afterend', '<div id="slDuo" class="col" style="gap:10px"></div>'); const box = $('slDuo'); if (box) box.innerHTML = duoHtml();
      if (native()) { const ch = $('slAuto'); if (ch) ch.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.14);border-radius:10px;padding:5px 10px;font-size:12px;font-weight:800"><i class="dt" style="background:#5BD6A0"></i>${nat() && nat().st === 's' ? 'Dormindo agora · monitorando' : 'Monitorando sozinho pelos sensores'}</span>`;
        const rg = $('slRange'); if (rg) rg.textContent = 'Janela de sono: ' + S.bed + ' – ' + S.wake + ' (ajusta sozinho se dormir fora dela)'; }
      const ln = $('slW'); const lk = SLX.sel() || SLX.lastNight(), lv = SLX.sleepOf(lk, SLX.who()); if (ln && lv && lv.from) ln.textContent += ' · ' + clock(lv.from) + ' → ' + clock(lv.to);
    } catch (e) { window.logErr && logErr('sono2', e); }
    return r; };

  /* texto do aviso no fim da tela */
  /* ---------- notificação no app quando o outro dorme/acorda ---------- */
  let seenKey = null;
  function watchThem() { const s = S.themSlp; if (!s) return; if (s.st === 'dorme' && !themSlp()) return; const k = s.st + s.since; if (seenKey === null) { seenKey = k; return; } if (k === seenKey) return; seenKey = k;
    if (S.notif && S.notif.sono === false) return; if (Date.now() - (s.ts || s.since) > 40 * 6e4) return;
    toast(s.st === 'dorme' ? S.them + ' foi dormir 🌙' : S.them + ' acordou ☀️' + (s.h ? ' · dormiu ' + hmTxt(s.h) : '')); }

  /* chave de notificação "Sono do teu amor" nas configurações */
  function notifSwitch() { const n5 = $('swN5'); if (n5 && !$('swN6')) n5.closest('.li').insertAdjacentHTML('afterend', '<div class="li"><span style="flex:1">Sono do teu amor<br><span class="mut" style="font-size:12px">Avisa quando foi dormir e quando acordou</span></span><button class="sw" id="swN6" onclick="toggleN(\'sono\')"></button></div>');
    const b = $('swN6'); if (b) b.classList.toggle('on', !S.notif || S.notif.sono !== false); }
  const oN = window.toggleN; if (typeof oN === 'function') window.toggleN = function (k) { if (k === 'sono' && S.notif.sono === undefined) S.notif.sono = true; const r = oN.apply(this, arguments); if (k === 'sono') { try { Android.setPref('sono', S.notif.sono !== false); } catch (e) {} notifSwitch(); } return r; };
  try { if (window.Android && Android.setPref) Android.setPref('sono', !S.notif || S.notif.sono !== false); } catch (e) {}

  /* status no mapa: aparece no rótulo do pin quando a pessoa tá dormindo */
  window.slpLabel = who => { const s = who === 'me' ? mySlp() : themSlp(); return s && s.st === 'dorme' ? '😴 dormindo há ' + agoTxt(s.since) : ''; };

  /* laço leve */
  let lastNat = '';
  function loop() { try { sendCfg(); const n = nat(); const sig = n ? JSON.stringify([n.st, (n.nights || []).length, ((n.nights || []).slice(-1)[0] || {}).t]) : '';
      if (sig && sig !== lastNat) { const first = !lastNat; lastNat = sig; natCache = null; nat(); for (let i = 0; i < 3; i++) { const d = new Date(); d.setDate(d.getDate() - i); window.SLX && SLX.sleepOf(kOf(d), 'me'); } if (!first || n.st) save(); }
      autoTogether(); countNight(); watchThem(); notifSwitch();
    } catch (e) { window.logErr && logErr('sono2', e); } }
  setTimeout(loop, 1500); setInterval(loop, 30000);
  const oR = window.renderExtra2; if (typeof oR === 'function') window.renderExtra2 = function () { const r = oR.apply(this, arguments); try { notifSwitch(); } catch (e) {} return r; };
})();
