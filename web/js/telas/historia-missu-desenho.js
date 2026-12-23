/* ===== Ajustes: história, desenho ao vivo, Miss U segurando, nome, pet na home, mapa juntinhos ===== */
(function () {
  const st = document.createElement('style');
  st.textContent = `
  .hsCard{cursor:pointer;transition:transform .15s}.hsCard:active{transform:scale(.98)}
  .hsRx{display:inline-flex;align-items:center;gap:4px;background:var(--soft);border-radius:14px;padding:3px 9px;font-size:13px;font-weight:800}
  .rxBtn{width:46px;height:46px;border-radius:50%;border:0;background:var(--soft);font-size:22px}.rxBtn.on{background:#FFD6E3;box-shadow:inset 0 0 0 2px var(--pri)}
  #phView{position:fixed;inset:0;z-index:300;background:rgba(10,4,12,.94);display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px}
  #phView.on{display:flex}#phView img{max-width:100%;max-height:80vh;object-fit:contain}
  #phView .nav{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:24px}
  .erz{height:30px;border-radius:15px!important;width:auto!important;padding:0 10px;display:inline-flex;align-items:center;gap:5px;background:var(--soft)!important;color:var(--pri2);font:800 12px Nunito,sans-serif;border:2px solid transparent!important}.erz.on{border-color:var(--fg)!important;background:#fff!important;color:#2B1B2E}
  #gpens{flex-wrap:wrap;justify-content:center}#gpens button{width:30px;height:30px}
  .pens2{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.pens2 button{width:30px;height:30px;border-radius:50%;border:3px solid transparent;box-shadow:0 0 0 1px rgba(0,0,0,.08)}
  .pens2 button.on{border-color:var(--fg);transform:scale(1.12)}
  .sizes{display:flex;gap:8px;justify-content:center}.sizes button{height:34px;min-width:44px;border-radius:17px;border:0;background:var(--soft);color:var(--pri2);font-weight:900;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 10px}.sizes button.on{background:var(--pri);color:#fff}
  #petSlot.has{animation:petIdle 2.4s ease-in-out infinite;cursor:pointer}#petSlot.has.zz{animation:none}
  @keyframes petIdle{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
  .petHeart{position:absolute;pointer-events:none;animation:phUp 1s ease-out forwards}@keyframes phUp{to{transform:translateY(-46px) scale(1.3);opacity:0}}
  .lduo{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:6px}
  .lduo .row2{display:flex;align-items:center}.lduo .pin{width:50px;height:50px;border-radius:50%;border:4px solid #fff;color:#fff;font-weight:900;font-size:19px;display:flex;align-items:center;justify-content:center;background-size:cover;background-position:center;box-shadow:0 4px 12px rgba(80,20,60,.3)}
  .lduo .hz{width:34px;height:34px;margin:0 -8px;z-index:2;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(120,40,80,.25);animation:beat 1.2s ease-in-out infinite}
  @keyframes beat{0%,100%{transform:scale(1)}15%{transform:scale(1.18)}30%{transform:scale(1)}}
  .lduo .lab{background:#fff;color:#2B1B2E;border-radius:12px;padding:5px 10px;font-size:11px;font-weight:800;box-shadow:0 3px 10px rgba(120,40,80,.15);white-space:nowrap}`;
  document.head.appendChild(st);
  const meKey = () => S.uid || 'me', themKey = () => S.puid || 'them';

  /* ---------- Nossa História: abrir, ampliar fotos, reagir, editar ---------- */
  const RX = ['❤️', '😍', '🥹', '😂', '🔥'];
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" id="mHs" onclick="if(event.target===this)closeModal()"><div class="box col" id="hsBox" style="max-height:88vh;overflow:auto"></div></div>
    <div id="phView" onclick="if(event.target===this)phClose()"><button class="nav" style="left:10px" onclick="phNav(-1)" aria-label="Anterior">‹</button><img id="phImg" alt="Foto"><button class="nav" style="right:10px" onclick="phNav(1)" aria-label="Próxima">›</button>
      <button class="btn sec" style="width:auto;padding:0 22px;background:rgba(255,255,255,.15);color:#fff" onclick="phClose()">Fechar</button></div>`);
  let hsOpenId = null, phList = [], phI = 0;
  const dLong = d => d ? new Date(d + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const rxSum = s => { const r = s.rx || {}, c = {}; Object.values(r).forEach(e => c[e] = (c[e] || 0) + 1); return Object.entries(c).map(([e, n]) => `<span class="hsRx">${e}${n > 1 ? ' ' + n : ''}</span>`).join(''); };
  window.renderHistX = () => {
    const el = $('hsList'); if (!el) return;
    const L = (S.stories || []).slice().sort((a, b) => (b.d || '').localeCompare(a.d || ''));
    el.innerHTML = L.map(s => `<div class="card col hsCard" onclick="hsOpen(${s.id})"><div style="font-size:12px;font-weight:900;color:var(--pri2)">${dLong(s.d)}</div><div style="font-size:18px;font-weight:900">${esc(s.t)}</div>
      <div style="font-size:14px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-wrap">${esc(s.x)}</div>
      ${s.ph && s.ph.length ? `<div class="row" style="gap:8px">${s.ph.map(u => `<span class="hs-f" style="width:31%"><img src="${u}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:14px"></span>`).join('')}</div>` : ''}
      ${s.rx && Object.keys(s.rx).length ? `<div class="row" style="gap:6px;flex-wrap:wrap">${rxSum(s)}</div>` : ''}</div>`).join('') ||
      '<div class="card mut" style="text-align:center">Ainda não tem nenhum momento. Escreve o primeiro!</div>';
  };
  window.hsOpen = id => { const s = (S.stories || []).find(x => x.id === id); if (!s) return; hsOpenId = id; const mine = (s.rx || {})[meKey()];
    const thr = (s.rx || {})[themKey()];
    $('hsBox').innerHTML = `<div style="font-size:12px;font-weight:900;color:var(--pri2)">${dLong(s.d)}</div><h2 style="margin:0">${esc(s.t)}</h2>
      ${s.ph && s.ph.length ? `<div style="display:grid;grid-template-columns:${s.ph.length === 1 ? '1fr' : '1fr 1fr'};gap:8px">${s.ph.map((u, i) => `<span class="hs-f"${s.ph.length === 3 && i === 0 ? ' style="grid-column:1/3"' : ''}><img src="${u}" alt="Foto ${i + 1}" onclick="phOpen(${i})" style="width:100%;${s.ph.length === 3 && i === 0 ? 'aspect-ratio:16/10' : 'aspect-ratio:1'};object-fit:cover;border-radius:16px;cursor:zoom-in"></span>`).join('')}</div>` : ''}
      <div style="font-size:15px;line-height:1.55;white-space:pre-wrap">${esc(s.x)}</div>
      <div class="mut" style="font-size:12px;font-weight:800">${thr ? esc(S.them) + ' reagiu ' + thr : 'Reage a esse momento'}</div>
      <div class="row" style="justify-content:space-between">${RX.map(e => `<button class="rxBtn ${mine === e ? 'on' : ''}" onclick="hsReact('${e}')" aria-label="Reagir ${e}">${mtEmo(e, 28)}</button>`).join('')}</div>
      <div class="row"><button class="btn sec" onclick="hsEdit(${s.id})">Editar</button><button class="btn sec" style="color:#C62828" onclick="closeModal();hsDel(${s.id})">Apagar</button></div>`;
    openModal('mHs'); };
  window.hsReact = e => { const s = (S.stories || []).find(x => x.id === hsOpenId); if (!s) return; s.rx = s.rx || {}; if (s.rx[meKey()] === e) delete s.rx[meKey()]; else s.rx[meKey()] = e; save(); render(); hsOpen(hsOpenId);
    if (S.rx && s.rx[meKey()]) { S.myRx = { t: e + ' no momento "' + s.t + '"', at: Date.now() }; save(); } };
  window.phOpen = i => { const s = (S.stories || []).find(x => x.id === hsOpenId); if (!s) return; phList = s.ph || []; phI = i; $('phImg').src = phList[i]; $('phView').classList.add('on'); };
  window.phNav = d => { if (!phList.length) return; phI = (phI + d + phList.length) % phList.length; $('phImg').src = phList[phI]; };
  window.phClose = () => $('phView').classList.remove('on');
  let hsEditId = null;
  const oNew = window.hsNew; window.hsNew = function () { hsEditId = null; oNew.apply(this, arguments); };
  window.hsEdit = id => { const s = (S.stories || []).find(x => x.id === id); if (!s) return; closeModal(); oNew(); hsEditId = id; $('hsT').value = s.t; $('hsX').value = s.x; $('hsD').value = s.d || ''; window.__hsSet((s.ph || []).slice()); };
  window.hsSave = () => { const t = $('hsT').value.trim(), x = $('hsX').value.trim(); if (!t || !x) { toast('Coloca título e o que aconteceu'); return; }
    const ph = window.__hsGet(); S.stories = S.stories || [];
    if (hsEditId) { const s = S.stories.find(z => z.id === hsEditId); if (s) Object.assign(s, { t, x, d: $('hsD').value, ph }); toast('Momento atualizado'); }
    else { S.stories.push({ id: Date.now(), t, d: $('hsD').value, x, ph }); toast('Guardado na nossa história'); if (window.earn) earn('historia'); }
    hsEditId = null; save(); back(); render(); };

  /* ---------- editar meu nome ---------- */
  const pfRow = document.querySelector('#perfil .card[style*="padding:4px 16px"]');
  if (pfRow) pfRow.insertAdjacentHTML('afterbegin', `<div class="li"><span style="flex:1">Meu nome</span><input class="field" id="pfNameIn" maxlength="20" style="width:160px;height:40px" onchange="setMyName(this.value)"></div>`);
  window.setMyName = v => { v = (v || '').trim(); if (!v) { $('pfNameIn').value = S.me; return; } S.me = v; save(); render(); toast('Nome atualizado'); };
  if ($('pfNameIn')) $('pfNameIn').value = S.me || '';

  /* ---------- Miss U: toca 1x ou segura ---------- */
  let muT = null, muI = null, muN = 0;
  window.muDown = e => { e.preventDefault(); missU(); muN = 0; clearTimeout(muT); clearInterval(muI);
    muT = setTimeout(function tick() { missU(); muN++; muT = setTimeout(tick, Math.max(55, 180 - muN * 12)); }, 380); };
  window.muUp = () => { clearTimeout(muT); clearInterval(muI); muT = null; };

  /* ---------- Desenho do casal ao vivo ---------- */
  const PAL = ['#2B1B2E', '#6B5A6E', '#E6336E', '#FF7FA6', '#C2185B', '#8E63E8', '#B79CFF', '#1F6FB5', '#64B5F6', '#00A3A3', '#25A35A', '#9BCB3C', '#F5B529', '#F08A24', '#E53935', '#8D5A3B', '#ffffff'];
  const SIZES = [[3, 'Fino'], [7, 'Médio'], [14, 'Grosso']];
  window.PAL = PAL;
  const ERASER = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21h10"/><path d="M5.5 14.5 14 6a2.1 2.1 0 0 1 3 0l3 3a2.1 2.1 0 0 1 0 3l-8.5 8.5H8.5l-3-3a2.1 2.1 0 0 1 0-3z"/><path d="m9 11 5 5"/></svg>';
  window.eraserBtn = (on, act) => `<button class="erz ${on ? 'on' : ''}" onclick="${act}" aria-label="Borracha">${ERASER}<span>Borracha</span></button>`;
  let dPen = '#E6336E', dW = 7, strokes = [], stk = null, cv = null, cx = null, lastPut = 0, widgetT = 0;
  const loadLocal = () => { try { strokes = JSON.parse(localStorage.getItem('mt_draw') || '[]'); } catch (e) { strokes = []; } };
  const saveLocal = () => { try { localStorage.setItem('mt_draw', JSON.stringify(strokes.slice(-400))); } catch (e) {} };
  loadLocal();
  function redraw() { if (!cv || !cx) return; const W = cv.clientWidth; cx.clearRect(0, 0, cv.width, cv.height); strokes.concat(stk ? [stk] : []).forEach(s => drawStroke(s, W)); }
  function drawStroke(s, W) { if (!s.p || !s.p.length) return; cx.strokeStyle = s.c; cx.lineWidth = s.w * W / 360; cx.beginPath(); const p = s.p; cx.moveTo(p[0][0] * W, p[0][1] * W); if (p.length === 1) cx.lineTo(p[0][0] * W + .1, p[0][1] * W); for (let i = 1; i < p.length; i++) cx.lineTo(p[i][0] * W, p[i][1] * W); cx.stroke(); }
  function pensUI() {
    $('pens').className = 'col'; $('pens').style.gap = '10px';
    $('pens').innerHTML = `<div class="pens2">${PAL.filter(c => c !== '#ffffff').map(c => `<button class="${c === dPen ? 'on' : ''}" style="background:${c}" aria-label="Cor" onclick="dSetPen('${c}')"></button>`).join('')}${eraserBtn(dPen === '#ffffff', "dSetPen('#ffffff')")}</div>
      <div class="sizes">${SIZES.map(([w, n]) => `<button class="${w === dW ? 'on' : ''}" onclick="dSetW(${w})"><span style="width:${w + 2}px;height:${w + 2}px;border-radius:50%;background:currentColor;display:inline-block"></span>${n}</button>`).join('')}</div>`;
  }
  window.dSetPen = c => { dPen = c; pensUI(); }; window.dSetW = w => { dW = w; pensUI(); };
  window.setupCv = function () {
    const c = $('cv'), r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; cv = c;
    if (!c._ok2 || c.width !== Math.round(r.width * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); cx = c.getContext('2d'); cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.lineCap = 'round'; cx.lineJoin = 'round'; }
    if (!c._ok2) { c._ok2 = true;
      const pos = e => { const b = c.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [+((t.clientX - b.left) / b.width).toFixed(4), +((t.clientY - b.top) / b.width).toFixed(4)]; };
      const st = e => { e.preventDefault(); stk = { id: 's' + Date.now() + Math.random().toString(36).slice(2, 6), c: dPen, w: dPen === '#ffffff' ? dW * 2.5 : dW, p: [pos(e)], by: 'me', at: Date.now() }; redraw(); live(); };
      const mv = e => { if (!stk) return; e.preventDefault(); stk.p.push(pos(e)); const W = c.clientWidth, p = stk.p; cx.strokeStyle = stk.c; cx.lineWidth = stk.w * W / 360; cx.beginPath(); cx.moveTo(p[p.length - 2][0] * W, p[p.length - 2][1] * W); cx.lineTo(p[p.length - 1][0] * W, p[p.length - 1][1] * W); cx.stroke(); if (Date.now() - lastPut > 300) live(); };
      const en = () => { if (!stk) return; const s = stk; stk = null; strokes.push(s); saveLocal(); if (window.cloudDraw && window.CLOUD) cloudDraw.put(s.id, s); toWidget(); };
      c.addEventListener('touchstart', st, { passive: false }); c.addEventListener('touchmove', mv, { passive: false }); c.addEventListener('touchend', en); c.addEventListener('mousedown', st); c.addEventListener('mousemove', mv); window.addEventListener('mouseup', en);
    }
    pensUI(); redraw();
  };
  function live() { lastPut = Date.now(); if (stk && window.cloudDraw && window.CLOUD) cloudDraw.put(stk.id, stk); }
  window.onDrawSync = list => { const mineLive = stk; strokes = list.filter(s => !mineLive || s.id !== mineLive.id); saveLocal(); redraw();
    const lastThem = list.filter(s => s.by === 'them').pop(); if (lastThem && Date.now() - lastThem.at < 15000) toWidget('them'); };
  function toWidget(who) { clearTimeout(widgetT); widgetT = setTimeout(() => {
    const W = 360, H = 360, t = document.createElement('canvas'); t.width = W; t.height = H; const x = t.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.lineCap = 'round'; x.lineJoin = 'round';
    const k = cv ? cv.clientHeight / cv.clientWidth : 1.4, sc = Math.min(1, 1 / k);
    strokes.forEach(s => { if (!s.p.length) return; x.strokeStyle = s.c; x.lineWidth = s.w * sc; x.beginPath(); x.moveTo(s.p[0][0] * W * sc + (W - W * sc) / 2, s.p[0][1] * W * sc); s.p.forEach(q => x.lineTo(q[0] * W * sc + (W - W * sc) / 2, q[1] * W * sc)); x.stroke(); });
    if (!strokes.some(z => z.p && z.p.length)) { S.lastDrawing = ''; save(); if (window.Android && Android.setDrawingWidget) try { Android.setDrawingWidget('', ''); } catch (e) {} return; }
    const u = t.toDataURL('image/png'); S.lastDrawing = u; save(); const by = strokes.length ? strokes[strokes.length - 1].by : 'me';
    if (window.Android && Android.setDrawingWidget) try { Android.setDrawingWidget(u, by === 'them' ? S.them : S.me); } catch (e) {} }, 700); }
  window.clearCv = () => ask('Apagar o desenho pros dois?', false, () => { strokes = []; stk = null; saveLocal(); redraw(); if (window.cloudDraw && window.CLOUD) cloudDraw.clear(); toWidget(); });
  window.sendDrawing = () => { toWidget(); toast(window.CLOUD ? 'Salvo! O desenho já aparece ao vivo pra ' + S.them : 'Desenho salvo no widget'); if (window.earn) earn('desenho'); };
  const dTitle = document.querySelector('#desenho .top h1'); if (dTitle) dTitle.insertAdjacentHTML('afterend', '<span class="chip" style="background:#E3F5EA;color:#1C7A44;margin-left:auto">ao vivo</span>');
  const sBtn = document.querySelector('#desenho .btn[onclick="sendDrawing()"]'); if (sBtn) sBtn.textContent = 'Salvar no widget';

  /* ---------- pet na tela inicial reagindo ---------- */
  let petFace = null;
  const applyFace = () => { const slot = $('petSlot'); if (!slot || !petFace) return; const img = slot.querySelector('img'); if (!img) return;
    if (img.getAttribute('src') !== petFace.url) img.src = petFace.url; slot.classList.toggle('zz', !!petFace.sleep || !!petFace.dead); };
  window.addEventListener('message', e => { const d = e.data || {}; if (d.t !== 'petFace') return; petFace = d; applyFace(); });
  const pc = $('petcorner'); if (pc) pc.onclick = ev => { const fr = $('petFrame'); try { fr.contentWindow.postMessage({ t: 'petPoke' }, '*'); } catch (x) {}
    const slot = $('petSlot'); if (slot && slot.classList.contains('has')) { const h = document.createElement('div'); h.className = 'petHeart'; h.innerHTML = ic('heartf', '#FF5C8D', 22); h.style.left = '26px'; h.style.top = '-18px'; slot.parentElement.appendChild(h); setTimeout(() => h.remove(), 1000); }
    setTimeout(() => go('pet'), 650); };

  /* ---------- hook do render ---------- */
  const prev = window.renderExtra2;
  window.renderExtra2 = function () { try { prev && prev(); } catch (e) { window.logErr && logErr('base', e); } if ($('swN4')) $('swN4').classList.toggle('on', S.notif.lugares !== false); if (cur === 'historia') renderHistX(); if (cur === 'desenho') { setTimeout(() => { if ($('cv')) setupCv(); }, 30); } };
  const oPh = window.renderPetBits; if (oPh) window.renderPetBits = function () { oPh.apply(this, arguments); if (S.petSnap && !S.petSnap.dead) applyFace(); };
})();
