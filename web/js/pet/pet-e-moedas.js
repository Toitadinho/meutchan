/* ===== Tchamagotchi dentro do Meu Tchan: carteira de moedas, tela do pet, card na tela inicial ===== */
(function () {
  if (S.coins == null) S.coins = 30;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* ---------- ganhar moedas ---------- */
  const EARN = {
    visita: [25, 1, 'Entrou no app hoje'],
    pergunta: [40, 3, 'Respondeu uma pergunta'],
    humor: [10, 1, 'Marcou o humor do dia'],
    recado: [5, 1, 'Deixou recado no humor'],
    missu: [2, 10, 'Miss U'],
    missao: [40, 1, 'Cumpriu a missão do dia'],
    pedido: [20, 3, 'Fez um pedido do(a) parceiro(a)'],
    confirma: [10, 3, 'Confirmou um pedido'],
    historia: [30, 1, 'Novo momento na Nossa História'],
    dormir: [30, 1, 'Dormiram juntos'],
    desenho: [10, 2, 'Mandou desenho pro widget'],
    roleta: [5, 1, 'Girou a roleta do date'],
    foto: [15, 1, 'Mandou foto surpresa'],
    lugar: [10, 2, 'Marcou um lugar no mapa']
  };
  window.EARN = EARN;
  window.earn = (k, quiet) => {
    const e = EARN[k]; if (!e) return 0; const d = today();
    S.earnLog = S.earnLog && S.earnLog.d === d ? S.earnLog : { d, c: {} };
    const c = S.earnLog.c[k] || 0; if (c >= e[1]) return 0;
    S.earnLog.c[k] = c + 1; S.coins += e[0]; save(); syncPet();
    if (!quiet) setTimeout(() => toast('+' + e[0] + ' moedas pro ' + ((S.petSnap && S.petSnap.name) || 'pet')), 1700);
    renderPetBits(); return e[0];
  };
  const wrap = (name, k, test, delay) => { const f = window[name]; if (typeof f !== 'function') return;
    window[name] = function () { const before = test ? test() : null; const r = f.apply(this, arguments);
      const chk = () => { if (!test || test() !== before) earn(k); }; delay ? setTimeout(chk, delay) : chk(); return r; }; };
  const pts = () => S.pts && S.pts.me;
  wrap('ansDay', 'pergunta', pts); wrap('ansQ', 'pergunta', pts);
  wrap('setMood', 'humor');
  wrap('hmSaveNote', 'recado', () => { const m = S.moodLog && S.moodLog[today()]; return !!(m && m.meNote); });
  wrap('missU', 'missu');
  wrap('msDone', 'missao', () => S.mission && S.mission.st);
  wrap('doneReq', 'pedido', () => JSON.stringify((S.reqs || []).map(r => r.st)));
  wrap('confirmReq', 'confirma', () => JSON.stringify((S.reqs || []).map(r => r.st)));
  wrap('hsSave', 'historia', () => (S.stories || []).length);
  wrap('slTogether', 'dormir', () => !!(S.sleeping && S.sleeping.together), 1800);
  wrap('sendDrawing', 'desenho');
  wrap('spin', 'roleta', () => (S.dateIdeas || []).length < 2 ? 'x' : Math.random());
  wrap('fsSend', 'foto', () => (S.msgs || []).length, 1500);
  wrap('plSave', 'lugar', () => (S.places || []).length);

  /* ---------- tela do pet ---------- */
  const sec = $('pet');
  sec.style.cssText = 'gap:0;padding:calc(env(safe-area-inset-top) + 10px) 0 0;overflow:hidden;background:#3F4936';
  sec.innerHTML = `<div class="row" style="padding:0 12px 8px;gap:8px;align-items:center"><span id="petBackSlot"></span><div style="flex:1"></div><span class="petcoin" id="petTopCoins"></span><button class="petInfo" onclick="openModal('mEarn')" aria-label="Como ganhar moedas">i</button></div>
    <iframe id="petFrame" title="Tchamagotchi" style="flex:1;width:100%;border:0;background:transparent;display:block"></iframe>`;
  mtFrame($('petFrame'), 'pet.html?embed=1');
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" id="mEarn" onclick="if(event.target===this)closeModal()"><div class="box col"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Como ganhar moedas</h2><span class="petcoin" id="earnCoins"></span></div><div class="mut" style="font-size:13px;margin:6px 0 10px">As moedas são do casal e servem na loja do pet. Cada coisa tem um limite por dia.</div><div id="earnList"></div><button class="btn" style="margin-top:14px" onclick="closeModal()">Entendi</button></div></div>`);
  const back0 = document.querySelector('#desenho .top');
  if (back0 && back0.firstElementChild) $('petBackSlot').appendChild(back0.firstElementChild.cloneNode(true));

  const st = document.createElement('style');
  st.textContent = `.petcoin{display:inline-flex;align-items:center;gap:6px;background:#FFF4CC;color:#8A5E00;border-radius:14px;padding:5px 12px 5px 6px;font-weight:900;font-size:15px}
  .petcoin i{width:18px;height:18px;border-radius:50%;background:#E8C54A;box-shadow:inset -2px -2px 0 #B89B3A;display:block}
  .earnRow{display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-top:1px solid var(--line);font-size:13px;font-weight:700}
  .earnRow b{color:#B4610E;white-space:nowrap}.earnRow.done{opacity:.45}
  #petcorner .slot.has{border-style:solid;background:#E4EBD6;overflow:hidden;padding:0}
  #petcorner .slot.has img{width:70px;height:70px;object-fit:contain;image-rendering:pixelated}
  #petBub{max-width:150px}
  .petInfo{width:36px;height:36px;border-radius:50%;border:0;background:#C8D3B6;color:#2F3A26;font:900 18px Georgia,serif;font-style:italic;flex-shrink:0}
  #pet .back{background:#C8D3B6;color:#2F3A26}`;
  document.head.appendChild(st);

  const fr = $('petFrame');
  function syncPet() { try { fr.contentWindow.postMessage({ t: 'coins', n: S.coins }, '*'); fr.contentWindow.postMessage({ t: 'petFarm', L: window.fzPetFood ? fzPetFood('tc') : [] }, '*'); } catch (e) {} }
  window.syncPet = syncPet;
  setInterval(() => { if (typeof cur !== 'undefined' && cur === 'pet') try { fr.contentWindow.postMessage({ t: 'petFarm', L: window.fzPetFood ? fzPetFood('tc') : [] }, '*'); } catch (e) {} }, 2000);
  window.addEventListener('message', e => {
    if (e.source !== fr.contentWindow) return; const d = e.data || {};
    if (d.t === 'petHello') syncPet();
    else if (d.t === 'farmUse') { window.fzUseFood && fzUseFood(String(d.k || '')); syncPet(); }
    else if (d.t === 'petCare') { window.semInc && semInc('pet'); window.msInc && msInc('tama'); }
    else if (d.t === 'coinDelta') { S.coins = Math.max(0, S.coins + d.d); save(); syncPet(); renderPetBits(); }
    else if (d.t === 'petState') { S.petSnap = d; save(); renderPetBits(); }
    else if (d.t === 'petAlert') { if (S.notif && S.notif.pet === false) return; if (typeof nlog === 'function') { try { nlog(d.msg); } catch (x) {} }
      if (window.Android && Android.notifySimple) Android[Android.notifyCalm ? "notifyCalm" : "notifySimple"]('Tchamagotchi', d.msg); else if (cur !== 'pet') toast(d.msg); }
  });

  /* ---------- tela inicial e jogos ---------- */
  const pc = $('petcorner');
  pc.innerHTML = `<div class="slot" id="petSlot"></div><div id="petBub" style="background:#fff;color:#7A5A74;border-radius:14px 14px 14px 4px;padding:6px 10px;font-size:11px;font-weight:800;margin-bottom:54px;box-shadow:0 3px 10px rgba(120,40,80,.12)"></div>`;
  pc.setAttribute('role', 'button'); pc.setAttribute('aria-label', 'Abrir o Tchamagotchi');
  const tile = document.querySelector('#jogos .tile[onclick="go(\'pet\')"]');
  if (tile) { tile.style.border = '0'; tile.style.background = '#E4EBD6'; }

  function renderPetBits() {
    const p = S.petSnap, slot = $('petSlot'), bub = $('petBub');
    if (slot) { if (p && p.img) { slot.className = 'slot has'; slot.innerHTML = `<img src="${p.img}" alt="${esc(p.name)}" style="${p.dead ? 'filter:grayscale(1);opacity:.6' : p.sleep ? 'filter:brightness(.7)' : ''}">`; }
      else { slot.className = 'slot'; slot.innerHTML = '<b style="font-size:22px">?</b>Ovo'; } }
    if (bub) bub.innerHTML = p ? `<b style="color:var(--pri2)">${esc(p.name)}</b><br>${esc(p.msg)}` : 'Toca pra escolher um ovo';
    if (tile) tile.querySelector('span').innerHTML = `<b style="font-size:16px">Tchamagotchi</b><br><span style="color:#C2185B">${p ? esc(p.name) + ' · ' + esc(p.msg) : 'Escolham um ovo'}</span>`;
    ['petTopCoins', 'earnCoins'].forEach(id => { if ($(id)) $(id).innerHTML = '<i></i>' + S.coins; });
    if ($('earnList')) { const c = (S.earnLog && S.earnLog.d === today()) ? S.earnLog.c : {};
      $('earnList').innerHTML = Object.entries(EARN).map(([k, [n, cap, l]]) => `<div class="earnRow ${(c[k] || 0) >= cap ? 'done' : ''}"><span>${l}${cap > 1 ? ` <span class="mut">(${c[k] || 0}/${cap} hoje)</span>` : ''}</span><b>+${n}</b></div>`).join('') +
        `<div class="earnRow"><span>Desenha &amp; Adivinha</span><b>+10 a +30</b></div><div class="earnRow"><span>Minigames do pet</span><b>+3 a +20</b></div>`; }
    if ($('gkCoins')) $('gkCoins').textContent = S.coins;
  }
  window.renderPetBits = renderPetBits;

  const prevR = window.renderExtra2;
  window.renderExtra2 = function () { try { prevR && prevR(); } catch (e) { window.logErr && logErr('extra3', e); } const tb = $('tabbar'); if (tb && cur === 'pet') tb.style.display = 'none'; const bb = $('bubble'); if (bb) bb.style.display = cur === 'pet' ? 'none' : ''; renderPetBits(); if (cur === 'pet') syncPet(); };

  // moedas do Desenha & Adivinha também avisam o pet
  ['gTry', 'gSend'].forEach(n => { const f = window[n]; if (typeof f === 'function') window[n] = function () { const r = f.apply(this, arguments); setTimeout(syncPet, 1700); return r; }; });

  /* prévia da notificação fixa */
  function renderNfPrev() { const el = $('nfPrev'); if (!el || typeof nfData !== 'function') return; const d = nfData();
    el.innerHTML = `<div class="mut" style="font-size:12px;font-weight:800;margin-bottom:6px">Prévia da notificação</div><div style="display:flex;gap:12px;align-items:center;background:#F4EFF3;border-radius:20px;padding:12px 14px">
      <div style="width:48px;height:48px;border-radius:50%;flex-shrink:0;border:2px solid var(--pri);background:${d.photo ? `url(${d.photo}) center/cover` : 'var(--lil)'};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px">${d.photo ? '' : esc((S.them || '?').charAt(0).toUpperCase())}</div>
      <div style="min-width:0;flex:1"><div style="font-weight:900;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(S.them || '')} · ${esc(d.where)}</div><div style="font-size:13px;color:#4A3A48;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(d.addr)}</div><div class="mut" style="font-size:12px">Bateria ${d.bat} · ${esc(d.net)} · ${d.wt}</div></div></div>`; }
  const prevR2 = window.renderExtra2; window.renderExtra2 = function () { try { prevR2 && prevR2(); } catch (e) { window.logErr && logErr('extra4', e); } try { renderNfPrev(); } catch (e) { window.logErr && logErr('notifPrev', e); } };
  renderNfPrev();
  if (S.logged && S.paired) earn('visita', true);
  renderPetBits();
})();
