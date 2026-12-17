/* ===== Tela Mapa nova (canvas 16/12)
   - mapa na tela toda, em tons rosados (noturno no tema escuro)
   - topo: sino "O que rolou" (abre cartão com os últimos eventos), selo "Compartilhamento ativo",
     botão de opções (Gerar novo lugar, Pausar localização, Centralizar). Abrir um fecha o outro.
   - embaixo, acima das abas: atalhos Pet, Momentos (abre o painel com humor, pedidos, listas, sono e cartões),
     Batimento (segura) e o botão rosa "Estou a caminho" (distância e tempo). ===== */
(function () {
  const $ = id => document.getElementById(id);
  const SV = (d, w, sw) => `<svg aria-hidden="true" width="${w || 19}" height="${w || 19}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 2}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const P = {
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    spark: '<path d="M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>', pause: '<path d="M9.5 6v12M14.5 6v12"/>', play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    target: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
    pets: '<path d="M12 20.5s-6.5-3.7-6.5-8.3A3.6 3.6 0 0 1 12 10a3.6 3.6 0 0 1 6.5 2.2c0 4.6-6.5 8.3-6.5 8.3z" fill="currentColor" fill-opacity=".18"/><circle cx="4.6" cy="7.6" r="1.9"/><circle cx="9" cy="3.9" r="1.9"/><circle cx="15" cy="3.9" r="1.9"/><circle cx="19.4" cy="7.6" r="1.9"/>',
    paw: '<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.8"/><circle cx="15" cy="6.5" r="1.8"/><circle cx="18" cy="10.5" r="1.8"/><path d="M12.5 12c3 0 5 3.2 5 5.2 0 1.6-1.4 2.3-3 2-1-.2-1.4-.6-2-.6s-1 .4-2 .6c-1.6.3-3-.4-3-2 0-2 2-5.2 5-5.2z"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 9"/>', beat: '<path d="M3 12h4l2-4 3 8 2.5-6 1.5 2H21"/>',
    nav: '<path d="M4 11.5 20 4l-7.5 16-1.8-6.7z"/>', pin: '<path d="M12 21s-6.5-5.8-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2M9 9.5h.01M15 9.5h.01"/>', game: '<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 10.5v4M5.5 12.5h4"/>',
    car: '<path d="M5 16.5V12l2-5h10l2 5v4.5"/><path d="M4 16.5h16v2H4z"/><circle cx="8" cy="14" r=".8" fill="currentColor"/><circle cx="16" cy="14" r=".8" fill="currentColor"/>',
    chev: '<path d="M6 9l6 6 6-6"/>'
  };
  let open = '';   /* '' | 'feed' | 'opt' | 'mom' */

  const kmTxt = m => m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(m < 10000 ? 1 : 0).replace('.', ',') + ' km';
  const geo = (a, b) => { if (!a || !b || a.lat == null || b.lat == null) return null; const R = 6371e3, t = Math.PI / 180, dl = (b.lat - a.lat) * t, dn = (b.lng - a.lng) * t, x = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  function distM() { const d = geo(S.myPos, S.themPos); if (d != null && !(S.themPos && S.themPos.paused)) return d;
    const t = ($('dist') && $('dist').textContent) || ''; const m = t.match(/([\d.,]+)\s*(km|m)\b/); if (!m) return null; const v = parseFloat(m[1].replace('.', '').replace(',', '.')); return m[2] === 'km' ? v * 1000 : v; }
  window.mtDist = distM;
  const minTxt = m => m < 60 ? Math.max(1, Math.round(m)) + ' min' : Math.floor(m / 60) + 'h' + String(Math.round(m % 60)).padStart(2, '0');

  /* ---------- o que rolou (cartão) ---------- */
  const KIND = { beat: ['beat', 'soft', 'pri'], rx: ['heart', 'soft', 'pri'], mood: ['smile', 'lilsoft', 'lil2'], sono: ['moon', 'lilsoft', 'lil2'], eta: ['car', 'blue', 'blue2'], chegou: ['pin', 'soft', 'pri'],
    foto: ['img', 'lilsoft', 'lil2'], caps: ['heart', 'peach', 'orange2'], deep: ['heart', 'lilsoft', 'lil2'], dt: ['heart', 'lilsoft', 'lil2'], draw: ['game', 'green', 'green2'], gRes: ['game', 'green', 'green2'], fcNew: ['game', 'blue', 'blue2'] };
  const when = at => { const d = new Date(at), n = new Date(), h = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); const y = new Date(n); y.setDate(n.getDate() - 1);
    return d.toDateString() === n.toDateString() ? 'Hoje, ' + h : d.toDateString() === y.toDateString() ? 'Ontem, ' + h : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ', ' + h; };
  function feedHtml() { const L = (Array.isArray(S.feed) ? S.feed : []).slice(-4).reverse();
    const rows = L.length ? L.map(x => { const k = KIND[x.k] || ['heart', 'soft', 'pri']; return `<div class="mt-fr"><span class="mt-fi" style="background:var(--${k[1]});color:var(--${k[2]})">${SV(P[k[0]], 17)}</span><span class="mt-ft"><b>${esc((x.t || '').replace(/\s*[\u{1F300}-\u{1FAFF}☀-➿]️?/gu, ''))}</b><small>${when(x.at)}</small></span></div>`; }).join('')
      : '<div class="mut" style="font-size:13px;padding:6px 2px 4px">Tudo que vocês fizerem aparece aqui.</div>';
    return `<div class="mt-fh"><b>O que rolou</b><button onclick="mtClose();S.feedSeenAt=Date.now();save();go('notifs')">Ver tudo</button></div>${rows}`; }

  /* ---------- montagem ---------- */
  /* peças que o app antigo cria depois (coração do batimento, botões laterais, canto do pet): puxa pro visual novo quando aparecem */
  function adopt() { if (!$('mtTop')) return;
    const beat = $('hxBeat'); if (beat && $('mbpSlot') && beat.parentNode !== $('mbpSlot')) { $('mbpSlot').appendChild(beat); beat.className = 'mbp-heart hx-mb'; beat.innerHTML = '<svg aria-hidden="true" width="88" height="88" viewBox="0 0 24 24" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round">' + P.heart + '</svg><span class="hx-tip" id="hxBeatTip">segura</span>';
      let t0 = 0; beat.addEventListener('pointerdown', () => { t0 = Date.now(); $('mbpH').textContent = 'mandando…'; });
      const up = () => { if (!t0) return; const ok = Date.now() - t0 >= 600; t0 = 0; $('mbpH').textContent = ok ? 'enviado!' : 'segura um pouco mais'; if (ok) setTimeout(() => mtBeat(false), 1100); };
      beat.addEventListener('pointerup', up); beat.addEventListener('pointercancel', up); beat.addEventListener('pointerleave', up); }
    const pb = $('pauseBtn'), col = pb && pb.parentNode; if (col && col.id !== 'mbpSlot') col.style.display = 'none';
    const tog = $('togDays'); if (tog && tog.closest('#map > div')) tog.closest('#map > div').style.display = 'none';
    const pc = $('petcorner'); if (pc) pc.style.display = 'none';
  }
  function build() { const home = $('home'), map = $('map'); if (!home || !map || $('mtTop')) return;
    /* esconde o que saiu do layout (continua no app, só não fica no mapa) */
    const tog = $('togDays'); if (tog) tog.closest('#map > div').style.display = 'none';
    const pb = $('pauseBtn'); const col = pb && pb.parentNode;
    map.insertAdjacentHTML('beforeend', `<div id="mtTop"><button class="mt-sq" id="mtFeedB" aria-label="O que rolou" onclick="mtTog('feed')"></button><span class="mt-pill" id="mtPill"></span><span style="flex:1"></span><button class="mt-sq" id="mtOptB" aria-label="Opções do mapa" onclick="mtTog('opt')"></button></div>
      <button id="mtEtaBan" onclick="try{mapFit()}catch(e){}"></button>
      <div class="mt-pop" id="mtFeed"></div>
      <div class="mt-pop mt-opt" id="mtOpt"><button onclick="mtClose();plStart()"><span class="mt-oi">${SV(P.spark, 18)}</span>Gerar novo lugar</button><button onclick="mtClose();go('lugares')"><span class="mt-oi">${SV(P.pin, 18)}</span>Lugares salvos</button><button onclick="mtClose();toggleLoc()"><span class="mt-oi" id="mtPauseI"></span><span id="mtPauseT">Pausar localização</span></button><button onclick="mtClose();try{mapFit()}catch(e){toast('Centralizado no casal')}"><span class="mt-oi">${SV(P.target, 18)}</span>Centralizar</button></div>`);
    home.insertAdjacentHTML('beforeend', `<div id="mtBar"><button class="mt-sc" id="mtPetB" onclick="mtClose();mtPets(true)"><span class="mt-pi" id="mtPetI">${SV(P.pets, 22)}</span><span>Pet</span><i class="mt-pd" id="mtPetD"></i></button><button class="mt-sc" id="mtMomB" onclick="mtTog('mom')">${SV(P.img, 21)}<span>Momentos</span></button><span class="mt-sc" id="mtBeatSlot"></span><button class="mt-eta" id="mtEta" onclick="etaToggle()"></button></div>`);
    /* o batimento continua sendo o mesmo botão (segura pra mandar), só muda de lugar */
    /* Batimento: o atalho abre um pop-up com um coração grande; segura o coração pra mandar */
    $('mtBeatSlot').outerHTML = `<button class="mt-sc" id="mtBeatB" onclick="mtClose();mtBeat(true)">${SV(P.beat, 21)}<span>Batimento</span></button>`;
    document.body.insertAdjacentHTML('beforeend', `<div id="mtBeatPop" onclick="if(event.target===this)mtBeat(false)"><div class="mbp-box"><button class="mbp-x" aria-label="Fechar" onclick="mtBeat(false)">${SV(P.x, 18, 2.2)}</button>
      <b class="mbp-t">Manda teu batimento</b><small class="mbp-s">Segura o coração pensando em ${esc(S.them || 'teu amor')}. Quanto mais tempo, mais batidas ${esc(S.them || 'ele(a)')} sente no celular.</small><div class="mbp-slot" id="mbpSlot"></div><span class="mbp-h" id="mbpH">segura</span></div></div>`);
    adopt();
    /* Momentos: o painel de baixo (humor, pedidos, listas, sono, cartões) vira um cartão que abre por cima */
    const sh = $('sheet'); if (sh) { sh.classList.add('mt-mom'); if (sh.firstElementChild) sh.firstElementChild.classList.add('mt-hdl'); sh.insertAdjacentHTML('afterbegin', `<div class="mt-mh"><b>Momentos</b><button aria-label="Fechar" onclick="mtClose()">${SV(P.x, 18, 2.2)}</button></div><button class="mt-hist" id="mtHist" onclick="mtClose();go('historia')"></button><div class="mt-her" id="mtHer"></div>`); home.appendChild(sh);
      /* no Momentos ficam só a Nossa História e o último humor e reação dela; o resto foi pra aba Nós */
      [...sh.children].forEach(c => { if (!['mtHist', 'mtHer'].includes(c.id) && !c.classList.contains('mt-mh')) c.classList.add('mt-gone'); });
      /* sono e bateria já aparecem em outros lugares: saem daqui */
      const sl = $('sleepLine'); if (sl) { const c = sl.closest('.card'); if (c) c.style.display = 'none'; } }
    document.documentElement.classList.add('mtOn'); paint(); }

  function paint() { if (!$('mtTop')) return; const on = S.loc !== false;
    const fb = $('mtFeedB'), ob = $('mtOptB'), nNew = (Array.isArray(S.feed) ? S.feed : []).filter(x => x.who === 'them' && x.at > (S.feedSeenAt || 0)).length;
    fb.innerHTML = open === 'feed' ? SV(P.x, 18, 2.2) : SV(P.bell, 19) + (nNew ? '<i class="mt-dot"></i>' : ''); fb.classList.toggle('on', open === 'feed');
    ob.innerHTML = open === 'opt' ? SV(P.x, 18, 2.2) : SV(P.layers, 19); ob.classList.toggle('on', open === 'opt');
    $('mtPill').innerHTML = `<i style="background:${on ? '#25A35A' : '#9C8197'}"></i>${on ? 'Compartilhamento ativo' : 'Localização pausada'}`;
    $('mtPauseI').innerHTML = SV(on ? P.pause : P.play, 18); $('mtPauseT').textContent = on ? 'Pausar localização' : 'Voltar a compartilhar';
    $('mtFeed').classList.toggle('on', open === 'feed'); if (open === 'feed') $('mtFeed').innerHTML = feedHtml();
    $('mtOpt').classList.toggle('on', open === 'opt');
    const sh = $('sheet'); if (sh) sh.classList.toggle('on', open === 'mom');
    const hr = $('mtHer'); if (hr && open === 'mom') { const th = esc(S.them || 'teu amor'), mv = ($('hmVal') && $('hmVal').textContent.trim()) || '—';
      hr.innerHTML = `<button onclick="mtClose();go('humor')"><span class="mt-hx">${SV(P.smile, 20)}</span><b>Humor</b><small>${th}: ${esc(mv)}</small></button><button onclick="mtClose();go('humor');setTimeout(()=>{const t=document.getElementById('rxTitle');if(t)t.scrollIntoView({behavior:'smooth',block:'start'})},250)"><span class="mt-hx">${SV(P.heart, 20)}</span><b>Reações</b><small>Mandar um carinho</small></button>`; }
    const hb = $('mtHist'); if (hb && open === 'mom') { const L = (S.stories || []).slice().sort((a, b) => (b.d || '').localeCompare(a.d || '')), pf = x => (Array.isArray(x.ph) ? x.ph[0] : x.ph) || x.img || '', ph = L.find(pf);
      const src = ph ? pf(ph) : '', u = src && window.mtSrc ? mtSrc(src) : src;
      hb.innerHTML = `<span class="mt-hi"${u ? ` style="background-image:url('${u}')"` : ''}>${u ? '' : SV(P.img, 22)}</span><span class="mt-ht"><b>Nossa História</b><small>${L.length ? L.length + (L.length === 1 ? ' momento' : ' momentos') + ' · último: ' + esc(L[0].t || '') : 'Guarde o primeiro momento de vocês'}</small></span>${SV('<path d="M9 6l6 6-6 6"/>', 18)}`; } $('mtMomB').classList.toggle('on', open === 'mom');
    /* ela tá vindo: faixa no topo do mapa com o tempo e a distância que faltam */
    const te = S.themEta, tOn = te && te.on && Date.now() - (te.ts || te.at || 0) < 3 * 36e5, eb = $('mtEtaBan');
    if (eb) { eb.style.display = tOn ? '' : 'none'; if (tOn) eb.innerHTML = `<span class="meb-i">${SV(P.car, 20, 2.2)}</span><span class="meb-t"><b>${esc(S.them || 'Teu amor')} tá a caminho</b><small>${te.min != null ? 'chega em ~' + minTxt(te.min) : 'saiu agora'}${te.d != null ? ' · faltam ' + kmTxt(te.d) : ''}</small></span><span class="meb-live">AO VIVO</span>`; }
    /* pet: mostra a carinha dele no atalho e uma bolinha quando ele precisa de algo */
    const ps = S.petSnap, pd = $('mtPetD'), pi = $('mtPetI');
    if (pi && !pi.dataset.ok) { pi.innerHTML = SV(P.pets, 22); pi.dataset.ok = 1; }
    if (pd) { const st = (ps && ps.st) || {}, low = !ps || ps.dead || ps.sleep ? false : Object.values(st).some(v => typeof v === 'number' && v < 30); pd.style.display = low || lumiInfo().low ? '' : 'none'; }
    const e = S.etaMe && S.etaMe.on, d = distM(), mins = d != null ? d / (d > 3000 ? 7 : 1.4) / 60 : null;
    $('mtEta').classList.toggle('on', !!e);
    $('mtEta').innerHTML = SV(e ? P.car : P.nav, 20, 2.2) + `<span><b>${e ? 'A caminho' : 'Estou a caminho'}</b><small>${e ? 'toca pra encerrar' : d != null ? kmTxt(d) + ' · ' + minTxt(mins) : 'avisa quanto falta'}</small></span>`; }

  /* nomes dos pins (nome · lugar · há quanto tempo): nunca saem da tela; se encostarem na borda, deslizam pra dentro */
  function clampLabs() { const mp = $('map'); if (!mp) return; const mr = mp.getBoundingClientRect(); if (!mr.width) return;
    mp.querySelectorAll('.lav .lab').forEach(l => { l.style.transform = ''; const r = l.getBoundingClientRect(); let dx = 0;
      if (r.left < mr.left + 8) dx = mr.left + 8 - r.left; else if (r.right > mr.right - 8) dx = mr.right - 8 - r.right; if (dx) l.style.transform = 'translateX(' + Math.round(dx) + 'px)'; }); }
  window.mtClamp = clampLabs; setInterval(() => { if (typeof cur === 'undefined' || cur === 'home') clampLabs(); }, 1200);
  let bound = false; const bindClamp = () => { if (bound || !window.LMAP) return; bound = true; LMAP.on('move zoom moveend zoomend resize', () => requestAnimationFrame(clampLabs)); };
  window.mtTog = w => { open = open === w ? '' : w; if (w === 'feed' && open) { S.feedSeenAt = Date.now(); try { save(); } catch (e) {} } paint(); };
  window.mtClose = () => { open = ''; paint(); };

  /* ---------- escolher o pet: Tchamagotchi ou Lumi ---------- */
  function lumiInfo() { const L = S.lumi; if (!L) return { txt: 'Toca pra conhecer', low: false };
    const h = L.trip || L.sleeping ? 0 : Math.max(0, (Date.now() - (L.lastTickAt || Date.now())) / 36e5), v = (x, r) => Math.max(5, (x || 0) - h * r);
    const fo = v(L.hunger, 4), en = v(L.energy, 3), hi = v(L.hygiene, 2), fe = v(L.happiness, 3);
    if (L.trip) return { txt: Date.now() >= L.trip.endsAt ? 'Voltou da viagem!' : 'Viajando', low: Date.now() >= L.trip.endsAt };
    if (L.sleeping) return { txt: 'Dormindo', low: false };
    const t = fo < 30 ? 'Com fome' : en < 30 ? 'Com soninho' : hi < 30 ? 'Precisando de banho' : fe >= 78 ? 'Radiante' : fe >= 52 ? 'Feliz' : fe < 32 ? 'Tristinho' : 'Tranquilo';
    return { txt: t, low: fo < 30 || en < 30 || hi < 30 || fe < 30 }; }
  const LUMI_MINI = '<svg viewBox="0 0 120 120" width="74" height="74" aria-hidden="true"><defs><radialGradient id="lmB" cx="42%" cy="34%" r="80%"><stop offset="0%" stop-color="#7ce8c3"/><stop offset="70%" stop-color="#3ecf9b"/><stop offset="100%" stop-color="#27b183"/></radialGradient></defs><path d="M42 36Q22 20 26 4Q44 10 48 28Z" fill="#2ea873"/><path d="M78 36Q98 20 94 4Q76 10 72 28Z" fill="#2ea873"/><path d="M60 30Q58 18 64 12" stroke="#1e9e73" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="66" cy="10" r="7" fill="#ffc94d"/><path d="M60 26Q94 26 96 64Q98 96 78 105Q60 112 42 105Q22 96 24 64Q26 26 60 26Z" fill="url(#lmB)"/><ellipse cx="60" cy="86" rx="21" ry="18" fill="#fff6e3"/><ellipse cx="44" cy="56" rx="5" ry="6.5" fill="#2c2140"/><ellipse cx="76" cy="56" rx="5" ry="6.5" fill="#2c2140"/><circle cx="46" cy="53.5" r="2" fill="#fff"/><circle cx="78" cy="53.5" r="2" fill="#fff"/><ellipse cx="37" cy="67" rx="6" ry="3.6" fill="#ff9d9d" opacity=".75"/><ellipse cx="83" cy="67" rx="6" ry="3.6" fill="#ff9d9d" opacity=".75"/><path d="M53 66Q60 74 67 66Q60 70 53 66Z" fill="#8c4a3c"/></svg>';
  window.mtPets = on => { let p = $('mtPetPop');
    if (!p) { document.body.insertAdjacentHTML('beforeend', '<div id="mtPetPop" onclick="if(event.target===this)mtPets(false)"><div class="mpp-box"></div></div>'); p = $('mtPetPop'); }
    if (!on) { p.classList.remove('on'); return; }
    const ps = S.petSnap, li = lumiInfo(), st = (ps && ps.st) || {}, tLow = ps && !ps.dead && !ps.sleep && Object.values(st).some(v => typeof v === 'number' && v < 30);
    p.querySelector('.mpp-box').innerHTML = `<button class="mbp-x" aria-label="Fechar" onclick="mtPets(false)">${SV(P.x, 18, 2.2)}</button>
      <div class="mbp-t">Qual pet?</div><div class="mbp-s">Os dois são de vocês dois</div>
      <div class="mpp-g"><button class="mpp-c tc" onclick="mtPets(false);go('pet')"><span class="mpp-im">${ps && ps.img ? `<img src="${ps.img}" alt="" style="${ps.dead ? 'filter:grayscale(1)' : ''}">` : SV(P.paw, 40)}</span><b>${esc(ps && ps.name || 'Tchamagotchi')}</b><small>${ps ? esc(ps.dead ? 'Precisa de ajuda' : ps.sleep ? 'Dormindo' : ps.msg || 'Tchamagotchi') : 'Escolham um ovo'}</small>${tLow ? '<i class="mpp-d"></i>' : ''}<span class="mpp-tag">Tchamagotchi</span></button>
        <button class="mpp-c lm" onclick="mtPets(false);go('lumi')"><span class="mpp-im">${window.catThumbHtml ? catThumbHtml(72) : LUMI_MINI}</span><b>${esc((S.lumi && S.lumi.name && S.lumi.name !== 'Lumi') ? S.lumi.name : 'Dev')}</b><small>${esc(li.txt)}</small>${li.low ? '<i class="mpp-d"></i>' : ''}<span class="mpp-tag">Gatinho</span></button></div>`;
    p.classList.add('on'); };
  window.mtBeat = on => { try { adopt(); } catch (e) {} const p = $('mtBeatPop'); if (!p) return; p.classList.toggle('on', !!on); if (on) { const h = $('mbpH'); if (h) h.textContent = 'segura'; } };

  const css = document.createElement('style');
  css.textContent = `
  html.mtOn #home #map{position:absolute;inset:0;height:auto;min-height:0}
  html.glmap #home .leaflet-tile-pane{filter:none!important}
  html.mtOn:not(.glmap) #home .leaflet-tile-pane{filter:sepia(.35) hue-rotate(295deg) saturate(.55) brightness(1.08) contrast(.92)}
  html.mtOn:not(.glmap) body.dark #home .leaflet-tile-pane{filter:invert(1) hue-rotate(200deg) saturate(.5) brightness(.72) contrast(.9) sepia(.15)}
  html.mtOn #home #mapDist,html.mtOn #home #dist{display:none!important}
  #mtTop{position:absolute;left:20px;right:20px;top:calc(env(safe-area-inset-top) + 22px);display:flex;align-items:center;gap:10px;z-index:460}
  .mt-sq{width:44px;height:44px;border-radius:14px;border:0;background:var(--card);color:var(--fg);box-shadow:var(--sh3);display:flex;align-items:center;justify-content:center;position:relative;flex:none}
  .mt-sq.on{background:var(--pri);color:#fff}.mt-dot{position:absolute;top:10px;right:11px;width:8px;height:8px;border-radius:50%;background:var(--pri);border:2px solid var(--card)}
  .mt-pill{display:flex;align-items:center;gap:7px;height:34px;padding:0 13px;border-radius:999px;background:var(--card);box-shadow:var(--sh3);font-size:12.5px;font-weight:900;white-space:nowrap}
  .mt-pill i{width:8px;height:8px;border-radius:50%}
  .mt-pop{position:absolute;top:calc(env(safe-area-inset-top) + 76px);z-index:470;background:var(--card);border-radius:22px;box-shadow:0 12px 30px rgba(120,40,80,.22);padding:16px;display:none}
  .mt-pop.on{display:block;animation:mtIn .18s ease}@keyframes mtIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
  #mtFeed{left:20px;right:70px;max-width:300px}
  .mt-fh{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.mt-fh b{font-size:17px;font-weight:900}.mt-fh button{border:0;background:none;color:var(--pri2);font-weight:900;font-size:13px;font-family:inherit;padding:4px}
  .mt-fr{display:flex;align-items:center;gap:12px;padding:8px 0}.mt-fi{width:34px;height:34px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex:none}
  .mt-ft{min-width:0;display:flex;flex-direction:column;gap:1px}.mt-ft b{font-size:13.5px;font-weight:900;line-height:1.25}.mt-ft small{font-size:12px;font-weight:700;color:var(--mut)}
  #mtEtaBan{position:absolute;left:20px;right:20px;top:calc(env(safe-area-inset-top) + 76px);z-index:455;display:flex;align-items:center;gap:12px;border:0;border-radius:20px;background:#2F80D8;color:#fff;padding:10px 14px 10px 10px;box-shadow:0 10px 24px rgba(31,95,181,.35);font-family:inherit;text-align:left;animation:mtIn .25s ease}
  .meb-i{width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;flex:none}.meb-t{flex:1;min-width:0;display:flex;flex-direction:column}.meb-t b{font-size:15px;font-weight:900}.meb-t small{font-size:12.5px;font-weight:800;opacity:.9}
  .meb-live{font-size:10px;font-weight:900;letter-spacing:.08em;background:rgba(255,255,255,.22);border-radius:8px;padding:3px 7px;animation:mtLive 1.6s infinite}@keyframes mtLive{50%{opacity:.45}}
  .mt-pi{width:26px;height:26px;display:flex;align-items:center;justify-content:center}.mt-pi img{width:30px;height:30px;object-fit:contain;image-rendering:pixelated}
  #mtBar{display:none;grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.75fr)!important;gap:4px!important;padding:12px 10px 10px!important}
  html.mtOn #home.on #mtBar{display:grid!important}
  #mtBar .mt-sc{width:100%!important;padding:0 2px;font-size:clamp(10px,2.9vw,11.5px)}
  #mtBar .mt-sc>span:not(.mt-pi):not(.hx-tip){display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #mtBar .mt-eta{min-width:0;width:100%;margin-left:0;padding:0 10px;gap:7px}
  #mtBar .mt-eta span{min-width:0}#mtBar .mt-eta small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#mtBar .mt-eta b{line-height:1.1}
  #mtBar .mt-eta b{font-size:clamp(12px,3.5vw,14px)}#mtBar .mt-eta small{font-size:clamp(10px,3vw,11.5px)}
  @media(max-width:380px){#mtBar .mt-eta>svg{display:none}#mtBar .mt-eta{padding:0 9px}}@media(max-width:340px){#mtBar .mt-sc svg{width:19px;height:19px}}
  #map .lav .lab{max-width:calc(100vw - 32px)!important;transition:none}
  .mt-pd{position:absolute;top:6px;right:calc(50% - 20px);width:10px;height:10px;border-radius:50%;background:var(--pri);border:2px solid var(--card)}
  .mt-opt{right:20px;width:236px;padding:8px}.mt-opt button{display:flex;align-items:center;gap:12px;width:100%;height:50px;border:0;background:none;border-radius:14px;font-family:inherit;font-size:14.5px;font-weight:800;color:var(--fg);padding:0 8px;text-align:left}
  .mt-opt button:active{background:var(--soft)}.mt-oi{width:32px;height:32px;border-radius:10px;background:var(--soft);color:var(--pri);display:flex;align-items:center;justify-content:center;flex:none}
  #mtBar{position:fixed;left:0;right:0;bottom:calc(84px + env(safe-area-inset-bottom));z-index:21;background:var(--card);border-radius:24px 24px 0 0;box-shadow:0 -6px 20px rgba(120,40,80,.12);display:none;align-items:center;gap:2px;padding:12px 14px 10px}
  html.mtOn #home.on #mtBar{display:flex}
  html.mtOn #home.on ~ #tabbar,html.mtOn #tabbar.mtFlat{border-radius:0;box-shadow:none}
  #tabbar.mtFlat #tabs{border-top:1px solid rgba(150,100,140,.14);margin:0 14px}
  .mt-sc{flex:1 1 0;min-width:0;height:54px;border:0;background:none;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:var(--fg);font-family:inherit;font-size:11.5px;font-weight:800;position:relative;box-shadow:none!important;width:auto!important}
  .mt-sc svg{color:var(--mut)}.mt-sc.on{background:var(--soft)}.mt-sc.on svg{color:var(--pri)}
  #mtPetPop{position:fixed;inset:0;z-index:60;background:rgba(30,10,30,.5);display:none;align-items:center;justify-content:center;padding:24px}#mtPetPop.on{display:flex;animation:mtIn .2s ease}
  .mpp-box{position:relative;width:100%;max-width:360px;background:var(--card);border-radius:28px;padding:24px 18px 20px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;box-shadow:0 20px 50px rgba(30,10,30,.35)}
  .mpp-g{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;margin-top:16px}
  .mpp-c{position:relative;border:0;border-radius:22px;padding:16px 10px 14px;display:flex;flex-direction:column;align-items:center;gap:4px;font-family:inherit;color:var(--fg);cursor:pointer;transition:transform .15s}.mpp-c:active{transform:scale(.97)}
  .mpp-c.tc{background:#E4EBD6}.mpp-c.lm{background:#DDF6EC}body.dark .mpp-c.tc{background:#2E3A2A}body.dark .mpp-c.lm{background:#1F3B33}
  .mpp-im{width:78px;height:78px;display:flex;align-items:center;justify-content:center;color:#3F6A2E}.mpp-im img{width:74px;height:74px;object-fit:contain;image-rendering:pixelated}
  .mpp-c b{font-size:16px;font-weight:900;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mpp-c small{font-size:12px;font-weight:800;color:var(--mut);line-height:1.25;min-height:30px}
  .mpp-tag{font-size:10.5px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;padding:3px 8px;border-radius:8px;background:rgba(255,255,255,.65);color:#3F6A2E}body.dark .mpp-tag{background:rgba(0,0,0,.25);color:#BFE3B0}
  .mpp-d{position:absolute;top:12px;right:12px;width:12px;height:12px;border-radius:50%;background:#FF4D6D;box-shadow:0 0 0 3px var(--card)}
  #mtBeatPop{position:fixed;inset:0;z-index:60;background:rgba(30,10,30,.5);display:none;align-items:center;justify-content:center;padding:24px}#mtBeatPop.on{display:flex;animation:mtIn .2s ease}
  .mbp-box{position:relative;width:100%;max-width:340px;background:var(--card);border-radius:28px;padding:26px 22px 24px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;box-shadow:0 20px 50px rgba(30,10,30,.35)}
  .mbp-x{position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:12px;border:0;background:var(--soft);color:var(--pri2);display:flex;align-items:center;justify-content:center}
  .mbp-t{font-size:21px;font-weight:900;margin-top:4px}.mbp-s{font-size:13px;font-weight:700;color:var(--mut);line-height:1.4;max-width:260px}
  .mbp-slot{margin:22px 0 8px}.mbp-heart{width:170px!important;height:170px!important;border-radius:50%!important;border:0;background:radial-gradient(circle at 35% 30%,#FF7AA2,var(--pri) 60%,var(--pri2))!important;box-shadow:0 14px 34px rgba(194,24,91,.4),0 0 0 10px var(--soft)!important;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;position:relative}
  .mbp-heart svg{transition:transform .15s}.mbp-heart.on svg{animation:hxb .86s infinite}.mbp-heart.on{box-shadow:0 14px 34px rgba(194,24,91,.5),0 0 0 18px var(--soft)!important}.mbp-heart .hx-tip{display:none}
  .mbp-h{font-size:14px;font-weight:900;color:var(--pri2);letter-spacing:.04em;text-transform:uppercase}
  .mt-eta{flex:0 0 auto;height:54px;border:0;border-radius:18px;background:var(--pri);color:#fff;box-shadow:0 4px 0 var(--pri2);display:flex;align-items:center;gap:9px;padding:0 14px 0 12px;font-family:inherit;text-align:left;margin-left:4px;margin-bottom:4px}
  .mt-eta:active{transform:translateY(3px);box-shadow:0 1px 0 var(--pri2)}.mt-eta span{display:flex;flex-direction:column}.mt-eta b{font-size:14px;font-weight:900;line-height:1.15}.mt-eta small{font-size:11.5px;font-weight:800;color:#FFE3EC;white-space:nowrap}
  .mt-eta.on{background:#2F80D8;box-shadow:0 4px 0 #1F5FB5;animation:mtP 1.6s infinite}@keyframes mtP{50%{box-shadow:0 4px 0 #1F5FB5,0 0 0 8px rgba(47,128,216,.22)}}
  #sheet.mt-mom{position:fixed!important;left:12px;right:12px;bottom:calc(84px + 80px + env(safe-area-inset-bottom));margin:0!important;max-height:62vh;overflow-y:auto;border-radius:24px!important;padding:14px 16px 16px!important;z-index:22;display:none;box-shadow:0 14px 34px rgba(120,40,80,.25)!important;background:var(--card)!important}
  #sheet.mt-mom.on{display:block;animation:mtIn .2s ease}html:not(.mtOn) #sheet.mt-mom{display:block}
  #sheet.mt-mom>.mt-hdl{display:none}
  .mt-hist{display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:20px;background:var(--soft);padding:10px 14px 10px 10px;margin-bottom:12px;font-family:inherit;color:var(--fg);text-align:left}.mt-hist>svg{color:var(--pri2);flex:none}
  .mt-hi{width:54px;height:54px;border-radius:16px;background:var(--card) center/cover;color:var(--pri);display:flex;align-items:center;justify-content:center;flex:none}.mt-ht{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.mt-ht b{font-size:16px;font-weight:900}.mt-ht small{font-size:12.5px;font-weight:700;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #hxFeed{display:none!important}
  #sheet.mt-mom>*:not(.mt-mh):not(#mtHist):not(#mtHer){display:none!important}
  .mt-her{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mt-her button{border:0;border-radius:20px;padding:14px;text-align:left;font-family:inherit;display:flex;flex-direction:column;gap:3px;min-height:86px;justify-content:center}
  .mt-her button:first-child{background:var(--lilsoft);color:var(--fg)}.mt-her button:last-child{background:var(--soft);color:var(--fg)}.mt-her button:first-child .mt-hx{color:var(--lil2)}.mt-her button:last-child .mt-hx{color:var(--pri)}
  .mt-hx{width:36px;height:36px;border-radius:12px;background:var(--glass);display:flex;align-items:center;justify-content:center;margin-bottom:4px}
  .mt-her small{font-size:12px;font-weight:700;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.mt-her b{font-size:16px;font-weight:900;line-height:1.2}.mt-her i{font-style:normal;font-size:11.5px;font-weight:800;color:var(--mut)}
  .mt-mh{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.mt-mh b{font-size:18px;font-weight:900}.mt-mh button{width:34px;height:34px;border-radius:11px;border:0;background:var(--soft);color:var(--pri2);display:flex;align-items:center;justify-content:center}`;
  document.head.appendChild(css);

  const flat = () => { const t = $('tabbar'); if (t) t.classList.toggle('mtFlat', typeof cur !== 'undefined' && cur === 'home'); if (typeof cur !== 'undefined' && cur !== 'home' && open) { open = ''; } };
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { build(); adopt(); flat(); bindClamp(); if (typeof cur === 'undefined' || cur === 'home') { paint(); requestAnimationFrame(clampLabs); } } catch (e) { window.logErr && logErr('mapa', e); } return r; };
  setTimeout(() => { try { build(); flat(); } catch (e) { window.logErr && logErr('mapa', e); } }, 900);
  setInterval(() => { try { if (typeof cur !== 'undefined' && cur === 'home') paint(); } catch (e) {} }, 15000);
  /* aplica já na abertura, pra não aparecer o visual antigo por um instante */
  try { build(); flat(); bindClamp(); paint(); } catch (e) {}
})();
