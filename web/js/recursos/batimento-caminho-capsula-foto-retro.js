/* ===== Recursos novos: batimento, "a caminho", contagem regressiva, cápsula do tempo, foto do dia e retrospectiva ===== */
(function () {
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const kOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => kOf(new Date());
  const dmy = k => { const [y, m, d] = (k || '').split('-'); return d + '/' + m + (y && +y !== new Date().getFullYear() ? '/' + y : ''); };
  const daysTo = k => { const [y, m, d] = k.split('-').map(Number); const a = new Date(y, m - 1, d), n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((a - n) / 864e5); };
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const BB = (document.querySelector('#desenho .top') || {}).firstElementChild ? document.querySelector('#desenho .top').firstElementChild.outerHTML : '';
  const scr = (id, title, body, style) => { if ($(id)) return; document.querySelector('#jogos').insertAdjacentHTML('afterend', `<section class="screen" id="${id}" style="gap:14px;${style || ''}"><div class="top" style="margin:0">${BB}<h1>${title}</h1></div>${body}</section>`); };
  const dist = (a, b) => { if (!a || !b || a.lat == null || b.lat == null) return null; const R = 6371000, x = (b.lat - a.lat) * Math.PI / 180, y = (b.lng - a.lng) * Math.PI / 180, q = Math.sin(x / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(q)); };
  const kmTxt = m => m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(m < 10000 ? 1 : 0).replace('.', ',') + ' km';
  const minTxt = m => m < 60 ? Math.max(1, Math.round(m)) + ' min' : Math.floor(m / 60) + 'h' + pad(Math.round(m % 60));
  const ev = (k, t, b, extra) => { try { if (window.pingEv) { pingEv(k, t, b); if (extra && S.pingEv && S.pingEv.length) Object.assign(S.pingEv[S.pingEv.length - 1], extra); save(); } } catch (e) {} };
  const writeMe = obj => { try { if (window.CDB && CDB.cid()) CDB.F.setDoc(CDB.D('couples', CDB.cid(), 'people', CDB.me()), obj, { merge: true }).catch(() => {}); } catch (e) {} };
  const inc = k => { try { window.msInc && msInc(k); } catch (e) {} };
  const shrinkP = (f, max) => new Promise(ok => shrink(f, max, ok));
  const ICON = {
    heart: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="#FF4D7A"/><path d="M7.6 8.6a2.4 2.4 0 0 1 2.2-1.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".8"/></svg>',
    car: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 15l1.6-5.2A2.5 2.5 0 0 1 8 8h8a2.5 2.5 0 0 1 2.4 1.8L20 15v3.5a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1V18h-9v.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" fill="#5BB0FF"/><path d="M6.3 13.5l1.1-3.3c.1-.4.5-.7 1-.7h7.2c.5 0 .9.3 1 .7l1.1 3.3z" fill="#DDF0FF"/><circle cx="7.5" cy="15.8" r="1.3" fill="#fff"/><circle cx="16.5" cy="15.8" r="1.3" fill="#fff"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="3.5" y="5" width="17" height="15.5" rx="3.5" fill="#FF8A65"/><rect x="3.5" y="5" width="17" height="5" rx="2.5" fill="#E8603C"/><path d="M8 3.5v3M16 3.5v3" stroke="#8A3A20" stroke-width="2" stroke-linecap="round"/></svg>',
    caps: '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="5" y="3" width="14" height="18" rx="7" fill="#B48CFF"/><path d="M5 12h14" stroke="#7A52D6" stroke-width="2"/><rect x="10" y="10" width="4" height="4" rx="1" fill="#FFD54A"/><path d="M8.5 6.5a3 3 0 0 1 2-1.2" stroke="#fff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".7"/></svg>',
    cam: '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="3" y="7" width="18" height="13" rx="3.5" fill="#4DD2C6"/><path d="M8.5 7l1.3-2.5h4.4L15.5 7" fill="#2FA89D"/><circle cx="12" cy="13.5" r="4" fill="#fff"/><circle cx="12" cy="13.5" r="2.4" fill="#2B6F68"/><circle cx="17.6" cy="10" r=".9" fill="#fff"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z" fill="#FFC83D"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="22" height="22"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="currentColor" stroke-width="2.2" fill="none"/></svg>'
  };

  /* ================= barra rápida na home ================= */
  function homeBar() { const sh = $('sheet'); if (!sh || $('hxCards')) { mapBtns(); return; } const g = sh.querySelector('.grid4'); if (!g) return;
    g.insertAdjacentHTML('afterend', '<div id="hxWrap" style="margin-top:12px"><div id="hxCards" class="hx-row"></div><div id="hxDots" class="hx-dots"></div></div>'); mapBtns();
    const row = $('hxCards'); row.addEventListener('scroll', () => { const i = Math.round(row.scrollLeft / Math.max(1, row.clientWidth)); [...$('hxDots').children].forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true }); }
  /* batimento e "tô indo aí" viram botões redondos no mapa, junto com centralizar e pausar */
  function mapBtns() { const pb = $('pauseBtn'); if (!pb || $('hxBeat')) return; const col = pb.parentNode;
    col.insertAdjacentHTML('beforeend', `<button class="mbtn hx-mb" id="hxBeat" aria-label="Segura pra mandar teu batimento">${ICON.heart.replace('width="26" height="26"', 'width="24" height="24"')}<span class="hx-tip" id="hxBeatTip">segura</span></button>
      <button class="mbtn hx-mb" id="hxEta" onclick="etaToggle()" aria-label="Tô indo aí: avisa quanto falta pra chegar">${ICON.car.replace('width="26" height="26"', 'width="24" height="24"')}</button>`);
    beatSetup(); }

  /* ================= batimento ================= */
  let bT0 = 0, bTimer = null;
  function beatSetup() { const b = $('hxBeat'); if (!b) return;
    const start = e => { e.preventDefault(); bT0 = Date.now(); b.classList.add('on'); try { navigator.vibrate && navigator.vibrate([60, 90, 80]); } catch (x) {} clearInterval(bTimer); bTimer = setInterval(() => { try { navigator.vibrate && navigator.vibrate([60, 90, 80]); } catch (x) {} const tp = $('hxBeatTip'); if (tp) { tp.textContent = Math.round((Date.now() - bT0) / 1000) + 's'; tp.classList.add('on'); } }, 860); };
    const end = () => { if (!bT0) return; clearInterval(bTimer); b.classList.remove('on'); const s = (Date.now() - bT0) / 1000; bT0 = 0; const tp = $('hxBeatTip'); if (tp) { tp.textContent = 'segura'; tp.classList.remove('on'); }
      if (s < .6) { toast('Segura o botão pra mandar'); return; } const n = Math.max(3, Math.min(20, Math.round(s * 1.15)));
      ev('beat', (S.me || 'Teu amor') + ' te mandou um batimento 💓', 'Segurou ' + Math.round(s) + 's pensando em você', { n }); inc('beat'); toast('Batimento enviado 💓'); };
    b.addEventListener('pointerdown', start); b.addEventListener('pointerup', end); b.addEventListener('pointerleave', end); b.addEventListener('pointercancel', end); b.addEventListener('contextmenu', e => e.preventDefault()); }
  let beatSeen = null;
  function beatWatch() { const L = (S.themEv || []).filter(x => x.k === 'beat'); const last = L[L.length - 1]; if (!last) { if (beatSeen === null) beatSeen = 0; return; }
    if (beatSeen === null) { beatSeen = last.at; return; } if (last.at <= beatSeen) return; beatSeen = last.at; if (Date.now() - last.at > 10 * 6e4) return; beatShow(last.n || 6); }
  function beatShow(n) { const pat = []; for (let i = 0; i < n; i++) pat.push(90, 110, 140, 520); try { navigator.vibrate && navigator.vibrate(pat); } catch (e) {}
    document.body.insertAdjacentHTML('beforeend', `<div id="beatOv" onclick="this.remove()"><div class="bo-h">${ICON.heart}</div><b>${esc(S.them || 'Teu amor')} te mandou um batimento</b><small>toca pra fechar</small></div>`);
    const o = $('beatOv'); o.style.setProperty('--n', n); setTimeout(() => o && o.remove(), n * 860 + 1500); }

  /* ================= a caminho ================= */
  window.etaToggle = () => { const e = S.etaMe; if (e && e.on) { etaEnd(false); return; }
    const a = S.myPos, b = S.themPos; if (!window.CLOUD) { S.etaMe = { on: 1, at: Date.now(), from: { lat: -23.56, lng: -46.65 }, to: { lat: -23.55, lng: -46.63 }, d0: 2400, demo: 1 }; save(); toast('Avisamos que você tá indo (demo)'); render(); return; }
    if (!a || a.lat == null || !b || b.lat == null || b.paused) { toast('Precisa das duas localizações ligadas'); return; }
    const d0 = dist(a, b); if (d0 < 200) { toast('Vocês já tão pertinho!'); return; }
    S.etaMe = { on: 1, at: Date.now(), from: { lat: a.lat, lng: a.lng }, to: { lat: b.lat, lng: b.lng }, d0 }; save();
    const m = estimate(d0, 0, a); ev('eta', (S.me || 'Teu amor') + ' tá indo te encontrar', 'Chega em ~' + minTxt(m) + ' · ' + kmTxt(d0));
    try { window.liveMap && liveMap(true); } catch (e) {} publishEta(true); toast('Avisado! Ele(a) vê quanto falta'); render(); };
  const estimate = (d, el, p) => { const e = S.etaMe || {}; let v = 0; if (el > 120 && e.d0 && e.d0 - d > 300) v = (e.d0 - d) / el; if ((!v || v < 1) && p && p.spd >= 12) v = p.spd / 3.6; if (!v || v < 1) v = d > 3000 ? 7 : 1.4; return d / v / 60; };
  function etaEnd(arrived) { const e = S.etaMe; if (!e) return; S.etaMe = null; save(); writeMe({ eta: JSON.stringify({ on: 0, at: Date.now(), arrived: !!arrived }) });
    if (arrived) { ev('chegou', (S.me || 'Teu amor') + ' chegou 💞', 'Tá aí com você'); toast('Chegou! 💞'); } else toast('Aviso de "a caminho" desligado');
    try { window.liveMap && liveMap(false); } catch (x) {} render(); }
  let lastEtaPub = 0, lastEtaMin = -1;
  function publishEta(force) { const e = S.etaMe; if (!e || !e.on || e.demo) return; const p = S.myPos; if (!p || p.lat == null) return;
    /* com rota pelas ruas (js/mapa/rota.js) o tempo e a distância vêm dela */
    const RT = window.mtRouteNow ? mtRouteNow() : null, dl = dist(p, e.to), el = (Date.now() - e.at) / 1000, d = RT ? RT.d : dl, min = RT ? Math.round(RT.min) : Math.round(estimate(dl, el, p));
    if (dl < 150) { etaEnd(true); return; } if (Date.now() - e.at > 4 * 36e5) { etaEnd(false); return; }
    try { window.liveMap && liveMap(true); } catch (x) {}
    if (!force && min === lastEtaMin && Date.now() - lastEtaPub < 120000) return; lastEtaMin = min; lastEtaPub = Date.now();
    const show = !S.priv || S.priv.eta !== false; writeMe({ eta: JSON.stringify(show ? { on: 1, at: e.at, d: Math.round(d), d0: Math.round(e.d0r || (e.d0r = RT ? RT.d : e.d0)), min, ts: Date.now(), r: RT ? RT.r : undefined } : { on: 1, at: e.at, ts: Date.now() }) }); }
  window.etaPub = f => publishEta(f);
  function etaCards() { let h = ''; const me = S.etaMe;
    if (me && me.on) { const RT = window.mtRouteNow ? mtRouteNow() : null, d = RT ? RT.d : me.demo ? 1800 : dist(S.myPos, me.to), min = RT ? Math.round(RT.min) : me.demo ? 9 : Math.round(estimate(d || 0, (Date.now() - me.at) / 1000, S.myPos)), pr = me.d0 && d != null ? Math.max(0, Math.min(1, 1 - d / me.d0)) : 0;
      h += `<div class="hx-card eta"><div class="row" style="gap:10px">${ICON.car}<div style="flex:1;min-width:0"><b>Você tá a caminho</b><small>${d != null ? 'faltam ' + kmTxt(d) + ' · ~' + minTxt(min) : 'calculando…'}</small></div><button class="hx-x" onclick="etaToggle()">Parar</button></div><div class="hx-pr"><i style="width:${pr * 100}%"></i><span style="left:${pr * 100}%">${ICON.car}</span></div></div>`; }
    const t = S.themEta || (!window.CLOUD && S.demoEtaThem ? S.demoEtaThem : null);
    if (t && t.on && Date.now() - (t.ts || t.at) < 15 * 6e4) { const pr = t.d0 && t.d != null ? Math.max(0, Math.min(1, 1 - t.d / t.d0)) : null;
      h += `<div class="hx-card eta them"><div class="row" style="gap:10px">${ICON.car}<div style="flex:1;min-width:0"><b>${esc(S.them)} tá vindo te encontrar</b><small>${t.min != null ? 'chega em ~' + minTxt(t.min) + ' · ' + kmTxt(t.d) : 'a caminho'}</small></div></div>${pr != null ? `<div class="hx-pr"><i style="width:${pr * 100}%"></i><span style="left:${pr * 100}%">${ICON.car}</span></div>` : ''}</div>`; }
    return h; }
  let etaSeen = null; function etaWatch() { const t = S.themEta; const k = t ? (t.on ? 'on' + t.at : 'off' + t.at + (t.arrived ? 'a' : '')) : ''; if (etaSeen === null) { etaSeen = k; return; } if (k === etaSeen) return; etaSeen = k;
    if (t && t.on) toast(S.them + ' tá vindo te encontrar 🚗'); else if (t && t.arrived) toast(S.them + ' chegou 💞'); }

  /* ================= contagem regressiva ================= */
  const EMO = ['✈️', '💞', '🎂', '🏖️', '🎉', '🎄', '🍿', '💍'];
  /* a contagem mora dentro de "Nossas datas" (js/telas/aba-nos.js, datasCd) */
  window.cdForm = v => { const f = $('cdFm'); if (!f) return; f.hidden = v === true ? false : v === false ? true : !f.hidden; drawCd(); if (!f.hidden) { try { f.scrollIntoView({ block: 'center' }); } catch (e) {} } };
  let cdEmo = EMO[0];
  window.cdPick = e => { cdEmo = e; drawCd(); };
  window.cdAdd = () => { const t = $('cdT').value.trim(), d = $('cdD').value; if (!t || !d) { toast('Coloca o nome e a data'); return; } if (daysTo(d) < 0) { toast('Escolhe uma data que ainda vai chegar'); return; }
    S.cds = (S.cds || []).concat([{ id: Date.now(), t, d, e: cdEmo }]); $('cdT').value = ''; $('cdD').value = ''; save(); ev('date', (S.me || '') + ' criou uma contagem regressiva', t + ' · ' + dmy(d)); cdForm(false); render(); toast('Contagem criada'); };
  window.cdDel = id => ask('Apagar essa contagem?', false, () => { S.cds = (S.cds || []).filter(c => c.id !== id); save(); render(); });
  const nextCd = () => (S.cds || []).filter(c => daysTo(c.d) >= 0).sort((a, b) => a.d.localeCompare(b.d))[0];
  function drawCd() { const e = $('cdE'); if (e) e.innerHTML = EMO.map(x => `<button class="cd-e${x === cdEmo ? ' on' : ''}" onclick="cdPick('${x}')">${x}</button>`).join(''); }
  function cdCard() { const c = nextCd(); if (!c) return ''; const n = daysTo(c.d);
    return `<div class="hx-card cd" onclick="go('datas')"><div class="cd-big sm"><b>${n === 0 ? '🎉' : n}</b>${n > 0 ? `<small>${n === 1 ? 'dia' : 'dias'}</small>` : ''}</div><div style="flex:1;min-width:0"><b>${n === 0 ? 'É hoje!' : 'Faltam ' + n + (n === 1 ? ' dia' : ' dias')}</b><small>${c.e || ''} ${esc(c.t)} · ${dmy(c.d)}</small></div></div>`; }

  /* ================= cápsula do tempo ================= */
  scr('capsulas', 'Cápsula do tempo', `<div class="card col" style="gap:10px"><b>Nova cápsula</b><div class="mut" style="font-size:13px">Escreve uma carta (e se quiser uma foto). Só abre na data que você escolher.</div>
    <textarea class="field" id="cpT" rows="5" maxlength="2000" placeholder="Querido(a)…" style="height:auto;padding:12px;resize:vertical"></textarea>
    <div class="row" style="gap:10px;flex-wrap:wrap"><label class="btn sec" style="flex:1 1 auto;padding:0 14px;white-space:nowrap;display:flex;align-items:center;justify-content:center;cursor:pointer;box-sizing:border-box"><input type="file" accept="image/*" style="display:none" onchange="cpPhoto(this)"><span id="cpPhL">Adicionar foto</span></label><input class="field" type="date" id="cpD" style="flex:1 1 150px"></div>
    <button class="btn" onclick="cpSend()">Lacrar cápsula</button></div><div class="col" id="cpList" style="gap:10px"></div>`);
  let cpPh = '';
  window.cpPhoto = async inp => { const f = inp.files && inp.files[0]; if (!f) return; cpPh = await shrinkP(f, 900); $('cpPhL').textContent = 'Foto adicionada ✓'; inp.value = ''; };
  window.cpSend = async () => { const t = $('cpT').value.trim(), d = $('cpD').value; if (!t) { toast('Escreve alguma coisa'); return; } if (!d || daysTo(d) < 1) { toast('Escolhe uma data a partir de amanhã'); return; }
    let ph = ''; if (cpPh) ph = window.mtStore ? await mtStore(cpPh) : cpPh;
    S.caps = (S.caps || []).concat([{ id: Date.now(), by: 'me', byN: S.me, t, d, ph, at: Date.now() }]); save();
    $('cpT').value = ''; $('cpD').value = ''; cpPh = ''; $('cpPhL').textContent = 'Adicionar foto';
    ev('caps', (S.me || 'Teu amor') + ' lacrou uma cápsula do tempo 💌', 'Só abre em ' + dmy(d)); drawCaps(); render(); toast('Cápsula lacrada até ' + dmy(d)); };
  /* a lista compartilhada guarda quem escreveu pelo nome; "by" local é traduzido */
  const mineCap = c => c.byN ? c.byN === S.me : c.by === 'me';
  window.cpOpen = id => { const c = (S.caps || []).find(x => x.id === id); if (!c) return; S.capsSeen = S.capsSeen || {}; S.capsSeen[id] = 1; save();
    document.body.insertAdjacentHTML('beforeend', `<div id="cpOv" onclick="if(event.target===this)this.remove()"><div class="cp-env"><div class="cp-flap"></div><div class="cp-letter"><small>${mineCap(c) ? 'Tua cápsula' : 'De ' + esc(c.byN || S.them)} · lacrada em ${new Date(c.at).toLocaleDateString('pt-BR')}</small><div class="cp-txt">${esc(c.t)}</div>${c.ph ? `<img src="${c.ph}" alt="">` : ''}<button class="btn" onclick="document.getElementById('cpOv').remove();render()">Fechar</button></div></div></div>`);
    drawCaps(); };
  function drawCaps() { const L = $('cpList'); if (!L) return; const all = (S.caps || []).slice().sort((a, b) => a.d.localeCompare(b.d));
    L.innerHTML = all.length ? all.map(c => { const n = daysTo(c.d), ready = n <= 0, mine = mineCap(c), seen = (S.capsSeen || {})[c.id];
      return `<div class="card row cp-it${ready ? ' ready' : ''}" ${ready || mine ? `onclick="cpOpen(${c.id})"` : ''}><span class="cp-ic${ready ? '' : ' lk'}">${ready ? ICON.caps : ICON.lock}</span><div style="flex:1;min-width:0"><b>${mine ? 'Tua cápsula pra ' + esc(S.them) : 'Cápsula de ' + esc(c.byN || S.them)}</b><div class="mut" style="font-size:13px">${ready ? (seen ? 'Aberta · ' + dmy(c.d) : 'Pronta pra abrir! Toca aqui') : 'Abre em ' + dmy(c.d) + ' · faltam ' + n + (n === 1 ? ' dia' : ' dias') + (mine ? ' (toca pra reler)' : '')}</div></div></div>`; }).join('')
      : '<div class="mut" style="text-align:center;padding:20px">Nenhuma cápsula ainda.</div>'; }
  function capsCard() { const r = (S.caps || []).filter(c => daysTo(c.d) <= 0 && !(S.capsSeen || {})[c.id] && !mineCap(c)); if (!r.length) return '';
    return `<div class="hx-card caps" onclick="go('capsulas')">${ICON.caps}<div style="flex:1"><b>Tem cápsula pra abrir hoje!</b><small>${esc(r[0].byN || S.them)} lacrou em ${new Date(r[0].at).toLocaleDateString('pt-BR')}</small></div></div>`; }
  let capsNotified = ''; function capsNotify() { const r = (S.caps || []).filter(c => daysTo(c.d) <= 0 && !(S.capsSeen || {})[c.id] && !mineCap(c)); if (!r.length) return; const k = today() + r.length; if (capsNotified === k || S.capsNt === k) return; capsNotified = k; S.capsNt = k; save(); try { window.Android && Android.notifySimple && Android.notifySimple('Cápsula do tempo 💌', 'Chegou o dia: tem uma cápsula pra você abrir'); } catch (e) {} }

  /* ================= foto do dia ================= */
  const seed = () => String(S.cid || S.start || 'meutchan');
  const fotoMin = k => { let h = 0; for (const c of seed() + k) h = (h * 31 + c.charCodeAt(0)) % 1000003; return 600 + h % 660; }; /* entre 10:00 e 20:59 */
  const fotoOpen = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes() >= fotoMin(today()); };
  let sdOk = ''; const mandaSeed = () => { try { if (sdOk !== seed() && window.Android && Android.setPrefStr) { Android.setPrefStr('fotoSeed', seed()); sdOk = seed(); } } catch (e) {} }; mandaSeed(); setInterval(mandaSeed, 20000); /* a hora surpresa sai daqui: se o casal conecta depois de abrir, tem que mandar de novo */
  /* rk = tipo de verdade. Vai como 'caps' porque o Android trata esse tipo como carinho: toca na hora, não espera o resumo nem depende do grupo Jogos */
  const FNA = { k: 'caps', rk: 'foto' };
  window.fdCutuca = () => { if (Date.now() - (S.fdCut || 0) < 36e5) { toast('Já chamou faz pouco. Espera um tiquinho'); return; } S.fdCut = Date.now(); ev('foto', 'Falta a tua foto do dia', (S.me || 'Teu amor') + ' já mandou e tá esperando a tua', FNA); toast('Chamado enviado pra ' + S.them); render(); };
  scr('fotodia', 'Foto do dia', `<div class="mut" style="font-size:13px;line-height:1.45">Todo dia, numa hora surpresa, os dois recebem o aviso. A foto do outro só aparece depois que você manda a tua.</div><div id="fdToday"></div><b style="font-size:13px">DIAS ANTERIORES</b><div class="fd-grid" id="fdHist"></div>`);
  const fd = k => { S.fotoDia = S.fotoDia || {}; return S.fotoDia[k] = S.fotoDia[k] || {}; };
  window.fdShot = async inp => { const f = inp.files && inp.files[0]; if (!f) return; inp.value = ''; const u = await shrinkP(f, 900), ref = window.mtStore ? await mtStore(u) : u, k = today();
    fd(k).me = ref; save(); writeMe({ foto: JSON.stringify({ k, ph: ref, at: Date.now() }) }); ev('foto', (S.me || 'Teu amor') + ' mandou a foto do dia 📸', 'Manda a tua pra ver', FNA); inc('foto'); toast('Foto do dia enviada 📸'); render(); };
  function syncThemFoto() { const t = S.themFoto; if (t && t.k && t.ph && fd(t.k).them !== t.ph) { fd(t.k).them = t.ph; save(); render(); } }
  const shotBtn = l => `<label class="btn" style="justify-content:center;cursor:pointer;width:100%">${ICON.cam}<span>${l}</span><input type="file" accept="image/*" capture="environment" style="display:none" onchange="fdShot(this)"></label>`;
  function fdPair(k, big) { const x = (S.fotoDia || {})[k] || {}, me = x.me, th = x.them;
    return `<div class="fd-pair${big ? ' big' : ''}"><div class="fd-ph">${me ? `<img src="${me}" alt="Tua foto">` : '<span>você</span>'}</div><div class="fd-ph${th && !me ? ' blur' : ''}">${th ? `<img src="${th}" alt="Foto de ${esc(S.them)}">${!me ? '<em>manda a tua pra ver</em>' : ''}` : `<span>${esc(S.them)}</span>`}</div></div>`; }
  function drawFoto() { const T = $('fdToday'); if (!T) return; const k = today(), x = (S.fotoDia || {})[k] || {};
    T.innerHTML = fotoOpen() ? `<div class="card col" style="gap:10px">${fdPair(k, true)}${x.me ? '<div class="mut" style="text-align:center;font-size:13px">Tua foto de hoje tá enviada ✓</div>' + (x.them ? '' : `<button class="btn sec" onclick="fdCutuca()">Chamar ${esc(S.them)} pra mandar</button>`) : shotBtn('Tirar a foto de hoje')}</div>`
      : `<div class="card" style="text-align:center"><b>A foto de hoje ainda não chegou</b><div class="mut" style="font-size:13px;margin-top:4px">O aviso vem numa hora surpresa entre 10h e 21h.</div></div>`;
    const H = $('fdHist'); const ks = Object.keys(S.fotoDia || {}).filter(z => z < k && (S.fotoDia[z].me || S.fotoDia[z].them)).sort().reverse()
    const vis = fdMore ? ks : ks.slice(0, 4);
    H.innerHTML = ks.length ? vis.map(z => `<div data-k="${z}"><small>${dmy(z)}</small>${fdPair(z)}</div>`).join('') : '<div class="mut" style="font-size:13px">Ainda sem fotos.</div>';
    let mb = $('fdMoreB'); if (!mb) { H.insertAdjacentHTML('afterend', '<button id="fdMoreB" class="gmore" onclick="fdMoreT()"></button>'); mb = $('fdMoreB'); }
    mb.style.display = ks.length > 4 ? 'flex' : 'none';
    mb.innerHTML = (fdMore ? 'Mostrar só as últimas' : 'Ver mais antigas (' + (ks.length - 4) + ')') + `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${fdMore ? 180 : 0}deg)"><path d="M6 9l6 6 6-6"/></svg>`; }
  let fdMore = false; window.fdMoreT = () => { fdMore = !fdMore; drawFoto(); };
  window.fdIsOpen = fotoOpen;
  function fotoCard() { if (!fotoOpen()) return ''; const k = today(), x = (S.fotoDia || {})[k] || {}; if (x.me && x.them) return '';
    return `<div class="hx-card foto" onclick="go('fotodia')">${ICON.cam}<div style="flex:1"><b>${x.me ? 'Esperando a foto de ' + esc(S.them) : 'Hora da foto do dia! 📸'}</b><small>${x.me ? 'Tua já foi' : x.them ? esc(S.them) + ' já mandou. Manda a tua pra ver' : 'Mostra o que você tá fazendo agora'}</small></div></div>`; }

  /* ================= retrospectiva ================= */
  scr('retro', 'Retrospectiva', '<div id="rtBox"></div>', 'padding:0;background:#120B1F;color:#fff');
  let rtP = null, rtI = 0, rtT = null;
  window.rvOpen = p => { if (!isDec()) { toast('A retrospectiva do ano chega em dezembro 🎁'); return; } rtP = p || defPeriod(); rtI = 0; go('retro'); setTimeout(drawRetro, 30); };
  window.rtMonth = (y, m) => { rtP = { y, m }; rtI = 0; const n = new Date(); if (y !== n.getFullYear() || m !== n.getMonth()) { S.rmSeen = y + '-' + pad(m + 1); save(); } go('retro'); setTimeout(drawRetro, 30); };
  window.rtClose = () => { clearTimeout(rtT); rtP = null; try { back(); } catch (e) { go('nos'); } };
  window.rvNav = d => { rtI = Math.max(0, Math.min(rtSlides.length - 1, rtI + d)); drawRetro(); };
  /* fica aberta em dezembro e em janeiro inteiro (aí ainda é a do ano que acabou) */ const anoR = () => { const d = new Date(); return d.getFullYear() - (d.getMonth() ? 0 : 1); }, isDec = () => { const d = new Date(); return d.getMonth() === 11 || d.getMonth() === 0; }; window.rvAno = () => isDec() ? anoR() : 0; const defPeriod = () => ({ y: anoR(), m: null });
  const inP = (k, p) => { if (!k) return false; const [y, m] = k.split('-').map(Number); return y === p.y && (p.m == null || m - 1 === p.m); };
  let rtSlides = [];
  function stats(p) { const s = {}, keyOfTs = t => kOf(new Date(t));
    s.label = p.m == null ? String(p.y) : MES[p.m] + ' de ' + p.y;
    const st = S.start ? new Date(S.start + 'T00:00') : null; s.days = st ? Math.max(0, Math.floor((Date.now() - st) / 864e5)) : 0;
    s.nights = Object.keys(S.together || {}).filter(k => S.together[k] && inP(k, p)).length;
    const sl = Object.entries(S.sleepLog || {}).filter(([k]) => inP(k, p)); const avg = w => { const v = sl.map(([, x]) => x && x[w]).filter(x => x && x.h && !x.demo); return v.length ? v.reduce((a, x) => a + x.h, 0) / v.length : null; }; s.slMe = avg('me'); s.slThem = avg('them');
    s.dt = Object.entries(S.dtMine || {}).filter(([k]) => inP(k, p)).reduce((a, [, v]) => a + Object.values(v || {}).filter(x => x && !x.skip).length, 0);
    s.dtThem = Object.entries(S.themDt || {}).filter(([k]) => inP(k, p)).reduce((a, [, v]) => a + Object.values(v || {}).filter(x => x && !x.skip).length, 0);
    s.muMe = 0; s.muThem = 0; Object.entries(S.missu || {}).forEach(([k, v]) => { if (inP(k, p) && v) { s.muMe += v.me || 0; s.muThem += v.them || 0; } });
    const top = w => { const c = {}; Object.entries(S.moodLog || {}).forEach(([k, v]) => { if (inP(k, p) && v && v[w] != null) c[v[w]] = (c[v[w]] || 0) + 1; }); const b = Object.entries(c).sort((a, z) => z[1] - a[1])[0]; return b ? { m: (window.MOODS || [])[b[0]], n: b[1] } : null; }; s.moodMe = top('me'); s.moodThem = top('them');
    s.stories = (S.stories || []).filter(x => inP(x.d, p)); s.photos = []; s.stories.forEach(x => (x.ph || []).forEach(u => s.photos.length < 4 && s.photos.push(u)));
    s.fotos = Object.entries(S.fotoDia || {}).filter(([k, v]) => inP(k, p) && v.me && v.them).length;
    const G = S.gartic || {}; s.draws = (G.sent || []).filter(g => g.ts && inP(keyOfTs(g.ts), p)).length + (G.inbox || []).filter(g => g.ts && inP(keyOfTs(g.ts), p)).length;
    s.caps = (S.caps || []).filter(c => inP(keyOfTs(c.at), p)).length;
    { const g = ((S.gym || {}).posts || []).filter(x => inP(x.k, p)); s.gyMe = g.filter(x => x.by === S.me).length; s.gyTh = g.length - s.gyMe; const pt = (S.pote || []).filter(x => x.at > 1 && inP(keyOfTs(x.at), p)), u = S.uid || 'me'; s.ptMe = pt.filter(x => x.by === u).length; s.ptTh = pt.length - s.ptMe; s.enc = (S.enc || []).filter(x => x.at && x.at < Date.now() && inP(keyOfTs(x.at), p)).length; s.metas = (S.metas || []).filter(x => x.k === 'outra' && (x.L || []).reduce((a, l) => a + (+l.v || 0), 0) >= x.g && x.g > 0).length; s.tc = p.m == null && window.tcTotal ? tcTotal() : null; s.mc = p.m == null && window.mcInfo ? mcInfo() : null; }
    s.cds = (S.cds || []).filter(c => inP(c.d, p)).map(c => c.e + ' ' + c.t).slice(0, 3);
    return s; }
  const hm = h => h == null ? '—' : Math.floor(h) + 'h' + pad(Math.round((h % 1) * 60));
  function slidesFor(p) { const s = stats(p), me = esc(S.me || 'Você'), th = esc(S.them || 'Teu amor'), L = [];
    L.push({ bg: 'linear-gradient(160deg,#FF4D7A,#7B2FF7)', h: `<small>${p.m == null ? 'a retrospectiva de' : 'o mês de'}</small><h2>${me} & ${th}</h2><div class="rt-big" style="font-size:clamp(40px,13vw,64px);letter-spacing:-1px">${s.label}</div><small>toca pra continuar</small>` });
    if (p.m == null) L.push({ bg: 'linear-gradient(160deg,#FF8A3D,#FF3D77)', h: `<small>vocês tão juntos há</small><div class="rt-big">${s.days.toLocaleString('pt-BR')}</div><h2>dias</h2><small>e contando 💞</small>` });
    if (s.nights || s.slMe != null) L.push({ bg: 'linear-gradient(160deg,#2B2266,#5546B5)', h: `<small>noites dormindo juntos</small><div class="rt-big">${s.nights}</div><div class="rt-duo"><div><b>${hm(s.slMe)}</b><small>sono médio de ${me}</small></div><div><b>${hm(s.slThem)}</b><small>sono médio de ${th}</small></div></div>` });
    if (s.dt || s.dtThem) L.push({ bg: 'linear-gradient(160deg,#7B2FF7,#2D6BFF)', h: `<small>no Deep Talk vocês responderam</small><div class="rt-big">${s.dt + s.dtThem}</div><h2>perguntas</h2><div class="rt-duo"><div><b>${s.dt}</b><small>${me}</small></div><div><b>${s.dtThem}</b><small>${th}</small></div></div>` });
    if (s.muMe || s.muThem) L.push({ bg: 'linear-gradient(160deg,#FF5A8A,#FF9A3D)', h: `<small>corações de saudade no Miss U</small><div class="rt-big">${(s.muMe + s.muThem).toLocaleString('pt-BR')}</div><small>${s.muMe >= s.muThem ? me : th} sentiu mais saudade: ${Math.max(s.muMe, s.muThem)} corações</small>` });
    if (s.moodMe || s.moodThem) L.push({ bg: 'linear-gradient(160deg,#22A35A,#2BB5A4)', h: `<small>o humor que mais apareceu</small><div class="rt-duo mood"><div><span>${s.moodMe ? s.moodMe.m[0] : '—'}</span><b>${s.moodMe ? s.moodMe.m[1] : ''}</b><small>${me}${s.moodMe ? ' · ' + s.moodMe.n + 'x' : ''}</small></div><div><span>${s.moodThem ? s.moodThem.m[0] : '—'}</span><b>${s.moodThem ? s.moodThem.m[1] : ''}</b><small>${th}${s.moodThem ? ' · ' + s.moodThem.n + 'x' : ''}</small></div></div>` });
    if (s.stories.length) L.push({ bg: 'linear-gradient(160deg,#4DD2C6,#2D6BFF)', h: `<small>momentos guardados na Nossa História</small><div class="rt-big">${s.stories.length}</div>${s.photos.length ? `<div class="rt-ph">${s.photos.map(u => `<img src="${u}" alt="">`).join('')}</div>` : ''}<small>${esc(s.stories[0].t)}${s.stories.length > 1 ? ' e mais ' + (s.stories.length - 1) : ''}</small>` });
    const duo = (a, b) => `<div class="rt-duo"><div><b>${a}</b><small>${me}</small></div><div><b>${b}</b><small>${th}</small></div></div>`, pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
    if (s.mc) L.push({ bg: 'linear-gradient(160deg,#FF4D7A,#7B5BFF)', h: `<small>o match de vocês no Deep Talk</small><div class="rt-big">${s.mc.p}%</div><h2>${esc(s.mc.w)}</h2><small>onde mais combinam: ${esc(s.mc.top)}</small>` });
    if (s.gyMe || s.gyTh) L.push({ bg: 'linear-gradient(160deg,#FF7A3D,#D42E7E)', h: `<small>no Gym Tchan foram</small><div class="rt-big">${s.gyMe + s.gyTh}</div><h2>treinos</h2>${duo(s.gyMe, s.gyTh)}` });
    if (s.tc && (s.tc.me || s.tc.them)) L.push({ bg: 'linear-gradient(160deg,#3B1C62,#E6336E)', h: `<small>placar do Tchantarola</small>${duo(s.tc.me, s.tc.them)}<small>${s.tc.me === s.tc.them ? 'Empate técnico' : (s.tc.me > s.tc.them ? me : th) + ' tem o ouvido mais afiado'}</small>` });
    if (s.ptMe || s.ptTh) L.push({ bg: 'linear-gradient(160deg,#F28AAE,#B98AE0)', h: `<small>elogios no Potinho</small><div class="rt-big">${s.ptMe + s.ptTh}</div>${duo(s.ptMe, s.ptTh)}` });
    const ex = window.mesExtra ? mesExtra(p) : {}; if (ex.farm || ex.pet || ex.duo) L.push({ bg: 'linear-gradient(160deg,#5BB85B,#1F8F84)', h: `<small>na Cozy Farm e com os pets</small><div class="rt-list">${[ex.farm ? '🌾 ' + ex.farm + (ex.farm === 1 ? ' planta colhida' : ' plantas colhidas') : '', ex.pet ? '🦦 ' + ex.pet + (ex.pet === 1 ? ' cuidado com os pets' : ' cuidados com os pets') : '', ex.duo ? '🎂 ' + ex.duo + (ex.duo === 1 ? ' prato feito a dois' : ' pratos feitos a dois') : ''].filter(Boolean).map(x => `<div>${x}</div>`).join('')}</div>` });
    if (p.m != null) { const F = []; Object.entries(S.fotoDia || {}).filter(([k]) => inP(k, p)).sort((a, z) => z[0].localeCompare(a[0])).forEach(([, v]) => [v.me, v.them].forEach(u => { const q = typeof u === 'string' ? u : u && (u.img || u.u || u.src); if (q && F.length < 4) F.push(window.mtSrc ? mtSrc(q) : q); })); if (F.length) L.push({ bg: 'linear-gradient(160deg,#4DD2C6,#7B5BFF)', h: `<small>as fotos do dia de vocês</small><div class="rt-ph">${F.map(u => `<img src="${u}" alt="">`).join('')}</div>` }); }
    if (L.length === 1) L.push({ bg: 'linear-gradient(160deg,#7B2FF7,#FF4D7A)', h: '<h2>Esse mês tá só começando</h2><small>volta mais pro fim pra ver o que vocês viveram</small>' });
    const extra = [s.fotos ? s.fotos + (s.fotos === 1 ? ' foto do dia juntos' : ' fotos do dia juntos') : '', s.draws ? s.draws + ' desenhos no Desenha e Adivinha' : '', s.caps ? s.caps + (s.caps === 1 ? ' cápsula lacrada' : ' cápsulas lacradas') : '', s.enc ? pl(s.enc, 'encontro surpresa', 'encontros surpresa') : '', s.metas ? pl(s.metas, 'meta batida', 'metas batidas') : ''].filter(Boolean);
    if (extra.length) L.push({ bg: 'linear-gradient(160deg,#B48CFF,#FF8FC7)', h: `<small>e ainda teve</small><div class="rt-list">${extra.map(x => `<div>${x}</div>`).join('')}</div>` });
    L.push({ bg: 'linear-gradient(160deg,#FF4D7A,#FFB547)', h: `<div class="rt-big" style="font-size:64px">💞</div><h2>${p.m == null ? 'Que venha mais um ano' : 'Mês que vem tem mais'}</h2>${s.cds.length ? `<small>vem aí: ${s.cds.map(esc).join(' · ')}</small>` : '<small>obrigado por mais um capítulo</small>'}<div class="rt-btns"><button onclick="event.stopPropagation();${p.m == null ? 'rvOpen()' : 'rtMonth(' + p.y + ',' + p.m + ')'}">Ver de novo</button></div>` });
    return L; }
  function drawRetro() { const B = $('rtBox'); if (!B || !rtP) return; rtSlides = slidesFor(rtP); const sl = rtSlides[rtI];
    B.innerHTML = `<div class="rt" style="background:${sl.bg}"><div class="rt-bars">${rtSlides.map((x, i) => `<i class="${i < rtI ? 'done' : i === rtI ? 'now' : ''}"></i>`).join('')}</div><button class="rt-close" onclick="rtClose()" aria-label="Fechar">✕</button>
      <div class="rt-tap l" onclick="rvNav(-1)"></div><div class="rt-tap r" onclick="rvNav(1)"></div><div class="rt-c">${sl.h}</div></div>`;
    clearTimeout(rtT); if (rtI < rtSlides.length - 1) rtT = setTimeout(() => { if (typeof cur !== 'undefined' && cur === 'retro') rvNav(1); }, 6000); }
  function retroCard() { if (!isDec()) return ''; const k = String(anoR()); if ((S.rtSeen || '') === k) return '';
    return `<div class="hx-card retro" onclick="S.rtSeen='${k}';save();rvOpen()">${ICON.star}<div style="flex:1"><b>A retrospectiva de ${k} tá pronta</b><small>toca pra ver o ano de vocês</small></div></div>`; }

  /* ================= atalhos no "Nós" ================= */
  function nosTiles() { const g = document.querySelector('#nos .grid2'); if (!g || $('tlCaps')) return;
    const T = (id, bg, ic, t, s, fn) => `<button class="tile" id="${id}" style="background:${bg};min-height:110px;align-items:flex-start;padding:16px;justify-content:space-between" onclick="${fn}">${ic}<span style="text-align:left"><b style="font-size:15px;display:block">${t}</b><span style="font-weight:700;opacity:.7">${s}</span></span></button>`;
    const O = (col, d) => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const oc = O('#7A52D6', '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M6 12h12"/><path d="M11 10h2v4h-2z"/>'), od = O('#C2502B', MTI.cal), of = O('#1F8F84', '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.5-2h5L16 6h1.5A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/>'), orr = O('#B07A00', MTI.star);
    g.insertAdjacentHTML('beforeend', T('tlCaps', '#EFE6FF', oc, 'Cápsula do tempo', 'cartas pro futuro', "go('capsulas')") + T('tlCd', '#FFE8DD', od, 'Contagem', 'próximo encontro', "go('datas')") + T('tlFd', '#DDF6F3', of, 'Foto do dia', 'hora surpresa', "go('fotodia')") + T('tlRt', '#FFF3D6', orr, 'Retrospectiva', 'o ano de vocês', 'rvOpen()')); }

  /* distância numa pílula fixa embaixo do "Juntos há", em vez de no meio dos pins */
  function distChip() { const map = document.querySelector('#home .map, #home #map, #map'); const a = S.myPos, b = S.themPos; let c = $('mapDist');
    const d = a && b && a.lat != null && b.lat != null && !b.paused ? dist(a, b) : null;
    if (!c) { const host = $('home'); if (!host) return; host.insertAdjacentHTML('beforeend', '<div id="mapDist"></div>'); c = $('mapDist'); }
    c.style.display = d != null && (typeof cur === 'undefined' || cur === 'home') ? '' : 'none'; if (d != null) c.textContent = '📍 ' + kmTxt(d) + ' de distância'; }
  /* ================= estilos ================= */
  const css = document.createElement('style');
  css.textContent = `.hx-mb{position:relative}.hx-mb.on{background:#5BB0FF;animation:hxp 1.6s infinite}.hx-mb.on svg path{fill:#fff}@keyframes hxp{50%{box-shadow:0 0 0 8px rgba(91,176,255,.25)}}
  #hxBeat:active,#hxBeat.on{background:#FF4D7A}#hxBeat.on svg{animation:hxb .86s infinite}#hxBeat.on svg path:first-child{fill:#fff}.hx-tip{position:absolute;right:52px;top:50%;transform:translateY(-50%);background:#2B2233;color:#fff;font-size:11px;font-weight:900;border-radius:10px;padding:4px 8px;white-space:nowrap;opacity:0;transition:opacity .2s;pointer-events:none}.hx-tip.on{opacity:1}
  .hx-row{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}.hx-row::-webkit-scrollbar{display:none}.hx-row>*{flex:0 0 100%;scroll-snap-align:center;box-sizing:border-box}
  .hx-dots{display:flex;justify-content:center;gap:6px;margin-top:6px}.hx-dots i{width:6px;height:6px;border-radius:3px;background:color-mix(in srgb,var(--pri) 25%,transparent);transition:width .2s}.hx-dots i.on{width:16px;background:var(--pri)}
  .ldist{display:none!important}#dist{display:none!important}#mapDist{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 92px);z-index:450;background:rgba(255,255,255,.92);color:#C2185B;font-weight:900;font-size:12px;border-radius:12px;padding:5px 10px;box-shadow:0 3px 10px rgba(120,40,80,.15);white-space:nowrap}
  .hx-bar{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.hx-b{display:flex;align-items:center;gap:10px;border:0;border-radius:18px;background:var(--card);padding:10px 12px;text-align:left;font-family:inherit;color:var(--fg);box-shadow:0 2px 10px rgba(120,40,80,.08);touch-action:none;user-select:none;-webkit-user-select:none}
  .hx-b b{display:block;font-size:14px}.hx-b small{display:block;font-size:11.5px;opacity:.65}.hx-ic{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;background:color-mix(in srgb,var(--pri) 12%,var(--card));flex:0 0 40px}
  .hx-beat.on{background:linear-gradient(135deg,#FF7AA0,#FF4D7A);color:#fff}.hx-beat.on .hx-ic{background:rgba(255,255,255,.25);animation:hxb .86s infinite}.hx-beat.on .hx-ic svg path:first-child{fill:#fff}
  @keyframes hxb{0%,100%{transform:scale(1)}12%{transform:scale(1.22)}24%{transform:scale(1)}36%{transform:scale(1.14)}}
  .hx-card{display:flex;flex-direction:column;gap:8px;background:var(--card);border-radius:18px;padding:12px 14px;box-shadow:0 2px 10px rgba(120,40,80,.08)}.hx-card:not(.eta){flex-direction:row;align-items:center;gap:12px}.hx-card b{display:block;font-size:14px}.hx-card small{display:block;font-size:12px;opacity:.7}
  .hx-card.eta{background:linear-gradient(135deg,color-mix(in srgb,#5BB0FF 20%,var(--card)),var(--card))}.hx-card.eta.them{background:linear-gradient(135deg,color-mix(in srgb,#FF8FB3 26%,var(--card)),var(--card))}
  .hx-card.cd{background:linear-gradient(135deg,color-mix(in srgb,#FF8A65 22%,var(--card)),var(--card))}.hx-card.caps{background:linear-gradient(135deg,color-mix(in srgb,#B48CFF 28%,var(--card)),var(--card))}.hx-card.foto{background:linear-gradient(135deg,color-mix(in srgb,#4DD2C6 26%,var(--card)),var(--card))}.hx-card.retro{background:linear-gradient(135deg,color-mix(in srgb,#FFC83D 30%,var(--card)),var(--card))}
  .hx-pr{position:relative;height:8px;border-radius:6px;background:color-mix(in srgb,var(--pri) 12%,transparent);margin:6px 14px 4px 0}.hx-pr i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#5BB0FF,#2D6BFF);transition:width .6s}.hx-pr span{position:absolute;top:50%;transform:translate(-50%,-55%);transition:left .6s}.hx-pr span svg{width:22px;height:22px}
  .hx-x{border:0;border-radius:12px;background:color-mix(in srgb,var(--pri) 14%,var(--card));color:var(--pri2);font-weight:900;height:32px;padding:0 12px;font-family:inherit}
  .cd-big{min-width:62px;height:62px;border-radius:18px;background:linear-gradient(160deg,#FF8A65,#FF4D7A);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}.cd-big b{font-size:24px}.cd-big small{font-size:11px;font-weight:800;opacity:.9}.cd-big.sm{min-width:50px;height:50px;border-radius:15px}.cd-big.sm b{font-size:19px}
  .cd-it{gap:12px;align-items:center}.cd-it.past{opacity:.55}.cd-e{width:42px;height:42px;border-radius:12px;border:2px solid var(--line);background:var(--card);font-size:20px}.cd-e.on{border-color:var(--pri);background:color-mix(in srgb,var(--pri) 12%,var(--card))}
  .cp-it{gap:12px;align-items:center}.cp-it.ready{box-shadow:0 0 0 2px #B48CFF inset}.cp-ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:#EFE6FF;flex:0 0 44px}.cp-ic.lk{background:color-mix(in srgb,var(--fg) 8%,var(--card));color:var(--mut)}
  #cpOv{position:fixed;inset:0;z-index:9600;background:rgba(18,8,30,.72);display:grid;place-items:center;padding:20px;animation:fdin .3s}.cp-env{position:relative;width:min(420px,100%);perspective:900px}.cp-flap{height:70px;background:linear-gradient(160deg,#C9A6FF,#9B6BF0);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top;animation:cpfl .8s .1s forwards;position:relative;z-index:2}
  .cp-letter{background:#FFFDF6;color:#3A2140;border-radius:16px;padding:22px 18px 16px;margin-top:-50px;box-shadow:0 20px 50px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:12px;animation:cpup .7s .5s both;max-height:75vh;overflow:auto}.cp-letter small{opacity:.6;font-weight:800;font-size:12px}.cp-txt{white-space:pre-wrap;line-height:1.6;font-size:16px;font-family:'Dancing Script',cursive,serif;font-size:21px}.cp-letter img{width:100%;border-radius:12px}
  @keyframes cpfl{to{transform:rotateX(180deg);z-index:0}}@keyframes cpup{from{transform:translateY(60px);opacity:0}}@keyframes fdin{from{opacity:0}}
  .fd-pair{display:grid;grid-template-columns:1fr 1fr;gap:6px}.fd-ph{position:relative;aspect-ratio:3/4;border-radius:12px;overflow:hidden;background:color-mix(in srgb,var(--pri) 10%,var(--card));display:grid;place-items:center;font-size:12px;font-weight:800;color:var(--mut)}.fd-ph img{width:100%;height:100%;object-fit:cover}.fd-ph.blur img{filter:blur(18px) saturate(1.2);transform:scale(1.15)}.fd-ph em{position:absolute;inset:auto 0 10px;text-align:center;font-style:normal;font-weight:900;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.5)}
  .fd-pair.big .fd-ph{border-radius:16px}.fd-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.fd-grid small{display:block;font-weight:800;font-size:11px;opacity:.6;margin-bottom:4px}
  #beatOv{position:fixed;inset:0;z-index:9700;background:radial-gradient(circle at 50% 42%,rgba(255,77,122,.75),rgba(40,8,24,.94) 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;text-align:center;animation:fdin .3s}#beatOv b{font-size:20px;padding:0 30px}#beatOv small{opacity:.7}
  .bo-h svg{width:150px;height:150px;filter:drop-shadow(0 10px 30px rgba(255,77,122,.6));animation:hxb .86s infinite}
  .rt{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;color:#fff;overflow:hidden}.rt-bars{display:flex;gap:4px;padding:calc(env(safe-area-inset-top) + 12px) 14px 0}.rt-bars i{flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,.3)}.rt-bars i.done{background:#fff}.rt-bars i.now{background:linear-gradient(90deg,#fff 0,#fff 50%,rgba(255,255,255,.3) 50%);background-size:200% 100%;animation:rtb 6s linear forwards}
  @keyframes rtb{from{background-position:100% 0}to{background-position:0 0}}.rt-close{position:absolute;right:14px;top:calc(env(safe-area-inset-top) + 24px);width:40px;height:40px;border-radius:50%;border:0;background:rgba(0,0,0,.25);color:#fff;font-size:18px;z-index:3}
  .rt-tap{position:absolute;top:70px;bottom:0;z-index:2}.rt-tap.l{left:0;width:30%}.rt-tap.r{right:0;width:70%}
  .rt-c{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px;padding:30px;animation:rtin .5s cubic-bezier(.2,.9,.3,1.2)}.rt-c h2{margin:0;font-size:28px}.rt-c small{font-size:15px;opacity:.85;font-weight:700}.rt-big{font-size:92px;font-weight:900;line-height:1;letter-spacing:-2px;text-shadow:0 6px 30px rgba(0,0,0,.25)}
  @keyframes rtin{from{opacity:0;transform:translateY(24px) scale(.96)}}.rt-duo{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;max-width:360px;margin-top:8px}.rt-duo>div{background:rgba(255,255,255,.16);border-radius:18px;padding:14px}.rt-duo b{display:block;font-size:26px}.rt-duo small{font-size:12px!important}
  .rt-duo.mood span{font-size:44px;display:block}.rt-duo.mood b{font-size:16px}.rt-ph{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;max-width:320px}.rt-ph img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:14px;border:3px solid rgba(255,255,255,.7)}
  .rt-list{display:flex;flex-direction:column;gap:10px;width:100%;max-width:340px}.rt-list div{background:rgba(255,255,255,.18);border-radius:16px;padding:14px;font-size:18px;font-weight:900}.rt-btns{display:flex;gap:10px;margin-top:10px;position:relative;z-index:3}.rt-btns button{border:0;border-radius:20px;background:#fff;color:#3A2140;font-weight:900;height:42px;padding:0 16px;font-family:inherit}`;
  document.head.appendChild(css);

  /* ================= liga no render ================= */
  let cdSent = null; function cdWidget() { const c = nextCd(), t = c ? (daysTo(c.d) === 0 ? '🎉 Hoje: ' + c.t : '⏳ ' + daysTo(c.d) + (daysTo(c.d) === 1 ? ' dia' : ' dias') + ' pra ' + c.t) : ''; if (t === cdSent) return; cdSent = t; try { window.Android && Android.setPrefStr && Android.setPrefStr('cdNext', t); } catch (e) {} }
  function renderAll() { homeBar(); nosTiles(); cdWidget();
    { const t = $('tlRt'); if (t) t.style.display = isDec() ? '' : 'none'; }
    const c = $('hxCards'); if (c) { const html = etaCards() + capsCard() + fotoCard() + retroCard(); if (c.dataset.h !== html) { c.dataset.h = html; c.innerHTML = html; }
      const n = c.children.length; $('hxWrap').style.display = n ? '' : 'none'; const dots = $('hxDots'); if (dots.children.length !== n) dots.innerHTML = n > 1 ? Array.from({ length: n }, (_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('') : ''; }
    { const b = $('hxEta'); if (b) b.classList.toggle('on', !!(S.etaMe && S.etaMe.on)); }
    distChip();
    if (typeof cur !== 'undefined') { if (cur === 'capsulas') drawCaps(); if (cur === 'fotodia') drawFoto(); } }
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { renderAll(); } catch (e) { window.logErr && logErr('novos', e); } return r; };
  const oGo = window.go; window.go = function (id) { const r = oGo.apply(this, arguments); try { if (id === 'retro' && !rtP && isDec()) { rtP = defPeriod(); rtI = 0; setTimeout(drawRetro, 30); } } catch (e) {} return r; };
  setInterval(() => { try { syncThemFoto(); beatWatch(); etaWatch(); publishEta(false); capsNotify(); if (typeof cur !== 'undefined' && cur === 'home') renderAll(); } catch (e) { window.logErr && logErr('novos', e); } }, 8000);
  setTimeout(() => { try { renderAll(); syncThemFoto(); beatWatch(); etaWatch(); } catch (e) {} }, 900);
})();
