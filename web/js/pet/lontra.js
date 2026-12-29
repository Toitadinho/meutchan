/* ===== Lontrinha: pet que o casal cuida junto (tela, ponte com lontra.html, escolha de pet no mapa) ===== */
(function () {
  /* ---------- tela ---------- */
  const ref = $('pet');
  if (!ref || $('lontra')) return;
  ref.insertAdjacentHTML('afterend', `<section class="screen" id="lontra" style="gap:0;padding:calc(env(safe-area-inset-top) + 10px) 0 0;overflow:hidden">
    <div class="row" style="padding:0 12px 4px;gap:8px;align-items:center"><span id="loBackSlot"></span><b style="font-size:17px;font-weight:900">Lontrinha</b></div>
    <iframe id="loFrame" title="Lontrinha" style="flex:1;width:100%;border:0;background:transparent;display:block"></iframe></section>`);
  const back0 = document.querySelector('#desenho .top');
  if (back0 && back0.firstElementChild) $('loBackSlot').appendChild(back0.firstElementChild.cloneNode(true));
  const fr = $('loFrame');
  let loaded = false;
  const ensure = () => { if (!loaded) { loaded = true; mtFrame(fr, 'lontra.html?embed=1'); } };

  /* ---------- ponte ---------- */
  let lastSig = '';
  function push(force) {
    const msg = { t: 'loState', s: S.lontra || null, coins: S.coins || 0, id: S.uid || '', me: S.me || 'Eu', them: S.them || 'Amor', dark: !!S.dark, farm: window.fzPetFood ? fzPetFood('lo') : [], pm: S.photoMe || '', pt: S.photoThem || '', snd: (() => { try { return localStorage.getItem('mt_snd') !== '0'; } catch (e) { return true; } })() };
    const sig = JSON.stringify(msg); if (!force && sig === lastSig) return; lastSig = sig;
    try { fr.contentWindow.postMessage(msg, '*'); } catch (e) {}
  }
  window.loPush = push;
  window.addEventListener('message', e => {
    if (e.source !== fr.contentWindow) return; const d = e.data || {};
    if (d.t === 'loHello') push(true);
    else if (d.t === 'loUse') { window.fzUseFood && fzUseFood(String(d.k || '')); push(true); }
    else if (d.t === 'loEv') { const n = String(d.name || 'Lontrinha').slice(0, 16), x = String(d.x || '').slice(0, 40), who = S.me || 'Teu amor';
      const T = { feed: 'deu ' + (x ? x.toLowerCase() : 'comida') + ' pra ' + n + ' 🐟', bath: 'deu banho na ' + n + ' 🛁', play: 'jogou ' + x + ' com a ' + n + ' 🎮', sleep: 'colocou a ' + n + ' pra dormir 🌙', wake: 'acordou a ' + n + ' ☀️', trip: 'mandou a ' + n + ' viajar ' + x + ' 🚗', claim: 'buscou a ' + n + ' de ' + x + ' ✨', buy: 'comprou ' + x + ' pra ' + n + ' 🛍️', wear: 'trocou o look da ' + n + ' 👕' }[d.k];
      if (['feed', 'bath', 'play', 'sleep', 'trip', 'claim'].includes(d.k)) { window.semInc && semInc('pet'); window.msInc && msInc('lo'); }
      if (window.msInc) { if (d.k === 'play') { msInc('lojog'); if (/golfe/i.test(x)) msInc('golfe'); } if (d.k === 'bath') msInc('lobanho'); if (d.k === 'claim') msInc('loViagem'); }
      if ((d.k === 'rec' || d.k === 'recS') && window.pingEv) pingEv('recorde', who + ' passou teu recorde ' + (d.k === 'rec' ? '' : 'da semana ') + 'no ' + x + ': ' + String(d.v || '').slice(0, 20), 'Bora dar o troco? 😏', 0);
      if (T && window.pingEv) { pingEv('lontra', who + ' ' + T, 'Vem cuidar dela também 🦦', 0); } }
    else if (d.t === 'loSave' && d.s && typeof d.s === 'object') {
      /* chegou coisa do par depois que a tela da lontra leu o estado (d.b)? junta em vez de passar por cima */
      S.lontra = d.b && S.lontra && window.mtM3 && JSON.stringify(d.b) !== JSON.stringify(S.lontra) ? mtM3(d.b, d.s, S.lontra) : d.s; const dc = Math.round(Number(d.dc) || 0); if (dc) S.coins = Math.max(0, (S.coins || 0) + dc);
      const gx = Math.max(0, Math.min(10, Math.round(Number(d.gx) || 0))); if (gx) { if (S.gx) { S.gx.tok = (S.gx.tok || 0) + gx; S.gx.at = Date.now(); } else S.gxPend = (S.gxPend || 0) + gx; }
      save(); push(true); try { window.renderPetBits && renderPetBits(); } catch (x) {}
    }
  });
  setInterval(() => { if (loaded && cur === 'lontra') push(); }, 1500);

  /* ---------- ao vivo: carinho em dupla ----------
     couples/<casal>/live/lontra = { <uid>: { o: visto às, t: último carinho } }   (só ouve com a tela dela aberta) */
  (function () {
    const manda = o => { try { fr.contentWindow.postMessage(o, '*'); } catch (e) {} }, aqui = () => cur === 'lontra' && document.visibilityState === 'visible';
    const ref = () => CDB.D('couples', CDB.cid(), 'live', 'lontra'), pode = () => window.CLOUD && window.CDB && CDB.cid() && CDB.pu(), JAN = 6000;
    const grava = o => { if (pode()) CDB.F.setDoc(ref(), { [CDB.me()]: o }, { merge: true }).catch(() => {}); };
    let un = null, cid = '', live = {}, meuT = 0, delaT = 0, primeiro = true, vT = 0, on = null, era = false;
    const conta = () => { const v = !!(live.o && Date.now() - live.o < 75000); if (v !== on) { on = v; manda({ t: 'loVivo', on: v }); } };
    const junta = () => { if (meuT && delaT && Math.abs(meuT - delaT) < JAN && Date.now() - Math.min(meuT, delaT) < JAN) manda({ t: 'loDupla', dono: !pode() || CDB.me() < CDB.pu() }); }; /* só um dos dois soma o bônus */
    function recebe(p) { const novo = !primeiro && p.t && p.t !== live.t; primeiro = false; live = p; if (novo) { delaT = Date.now(); manda({ t: 'loMao' }); junta(); } conta(); }
    function liga() { if (!aqui()) { if (un) { un(); un = null; } if (era) grava({ o: 0 }); era = false; live = {}; primeiro = true; meuT = delaT = 0; vT = 0; on = null; return; }
      era = true; if (!pode()) return; if (Date.now() - vT > 40000) { vT = Date.now(); grava({ o: vT }); } conta(); if (un && cid === CDB.cid()) return; if (un) un(); cid = CDB.cid(); primeiro = true;
      un = CDB.F.onSnapshot(ref(), s => recebe(((s.data() || {})[CDB.pu()]) || {}), () => { un = null; }); }
    window.addEventListener('message', e => { if (e.source !== fr.contentWindow) return; const d = e.data || {}; if (d.t === 'loHello') on = null; if (d.t !== 'loToque') return; meuT = Date.now(); vT = meuT; grava({ t: meuT, o: meuT }); junta();
      if (!window.CLOUD) setTimeout(() => recebe({ t: Date.now(), o: Date.now() }), 1800); }); /* na demonstração, o outro lado é de mentirinha */
    setInterval(liga, 1500); document.addEventListener('visibilitychange', liga);
  })();

  /* ---------- avisos do pet: necessidades e mensagens fofas (pra quem tá com o app aberto e pro outro) ---------- */
  const R8 = { awake: { fome: 10, energia: 6.5, higiene: 6, feliz: 8 }, sleep: { fome: 2.5, energia: -12.5, higiene: 1.5, feliz: 0 } };
  function loNow(l) { const s = JSON.parse(JSON.stringify(l)), now = Date.now(); if (s.trip) return s; let t = s.lt || now; let zh = 0; const dec = (r, h) => { ['fome', 'higiene', 'energia'].forEach(k => { if (r[k] > 0) zh += Math.max(0, h - s.st[k] / r[k]); }); Object.keys(r).forEach(k => { s.st[k] = Math.max(0, Math.min(100, s.st[k] - r[k] * h)); }); };
    if (s.sleep) { const e = Math.min(now, s.sleep.until); if (e > t) { dec(R8.sleep, (e - t) / 36e5); t = e; } if (now >= s.sleep.until) s.sleep = null; } if (!s.sleep && now > t) dec(R8.awake, (now - t) / 36e5);
    if (zh > 0) s.st.saude = Math.max(0, (s.st.saude == null ? 100 : s.st.saude) - 5 * zh); return s; }
  window.loNow = loNow;
  const CUTE = ['Amo morar com vocês dois 💗', 'Vocês são os melhores donos do mundo! 🦦', 'Tô com saudade de vocês, vem me ver?', 'Sabia que lontras dormem de mãos dadas? Igual vocês 💞', 'Bora brincar um pouquinho? 🎮', 'Hoje eu acordei muito feliz por ter vocês ✨', 'Quando a gente viaja de novo? 🚗', 'Mandei um beijinho de lontra pra vocês 😘'];
  function loAlerts() { const l = S.lontra; if (!l || l.v !== 2) return; const v = loNow(l), now = Date.now(), n = l.name || 'Lontrinha', h = new Date().getHours(), al = Object.assign({}, l.al || {}); let msg = null, key = null;
    if (v.trip) { if (now >= v.trip.end && !al['trip' + v.trip.start]) { key = 'trip' + v.trip.start; msg = 'Voltei de ' + v.trip.p + '! Vem ver o que eu trouxe ✨'; } }
    else if (!v.sleep) { const need = [['saude', v.st.saude < 40, 'Não tô me sentindo bem 🤒 Preciso de um remedinho'], ['fome', v.st.fome < 25, 'Tô com fominha… me dá um peixinho? 🐟'], ['sono', h >= 22 || h < 1, 'Tô com soninho, me põe na caminha? 😴'], ['cansada', v.st.energia < 20, 'Tô cansadinha… 🥱'], ['banho', v.st.higiene < 20, 'Tô precisando de um banho 🛁']].find(x => x[1] && now - (al[x[0]] || 0) > 4 * 36e5);
      if (need) { key = need[0]; msg = need[2]; } else if (now >= (l.msgAt || 0) && h >= 9 && h < 22) { key = 'msg'; msg = CUTE[Math.floor(Math.random() * CUTE.length)]; } }
    if (!msg) return; if (key === 'msg') S.lontra.msgAt = now + (3 + Math.random() * 3) * 36e5; else { al[key] = now; S.lontra.al = al; } save();
    try { if (window.Android && Android.notifySimple) Android[Android.notifyCalm ? "notifyCalm" : "notifySimple"](n + ' 🦦', msg); } catch (e) {} try { window.pingEv && pingEv('lontraMsg', n + ' 🦦', msg, 30); } catch (e) {} }
  window.loAlerts = loAlerts; setTimeout(loAlerts, 8000); setInterval(loAlerts, 60000);

  /* ---------- navegação: some a barra de abas dentro da lontra ---------- */
  const oGo = window.go;
  window.go = function (id) { if (id === 'lontra') ensure(); const r = oGo.apply(this, arguments); if (id === 'lontra') { const tb = $('tabbar'); if (tb) tb.style.display = 'none'; setTimeout(() => push(true), 60); } return r; };
  const prevR = window.renderExtra2;
  window.renderExtra2 = function () { try { prevR && prevR(); } catch (e) { window.logErr && logErr('lontra', e); } if (cur === 'lontra') { const tb = $('tabbar'); if (tb) tb.style.display = 'none'; const bb = $('bubble'); if (bb) bb.style.display = 'none'; } };

  /* ---------- escolher o pet (botão Pet do mapa) ---------- */
  const st = document.createElement('style');
  st.textContent = `.loPick{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:6px}
  .loPick button{border:0;font:inherit;color:var(--fg);border-radius:22px;padding:14px 10px 12px;display:flex;flex-direction:column;align-items:center;gap:6px;box-shadow:var(--sh3)}
  .loPick .pv{width:92px;height:92px;border-radius:20px;display:flex;align-items:center;justify-content:center;overflow:hidden}
  .loPick .pv img{height:88px;width:auto;image-rendering:pixelated}
  .loPick b{font-size:16px;font-weight:900}.loPick small{font-size:12px;font-weight:800;color:var(--mut);text-align:center;line-height:1.3}`;
  document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" id="mPets" onclick="if(event.target===this)closeModal()"><div class="box col"><h2 style="margin:0">Qual pet?</h2><div class="mut" style="font-size:13px;margin-top:2px">Os dois usam as mesmas moedas do casal.</div><div class="loPick" id="loPick"></div></div></div>`);
  const lmood = () => { const l = S.lontra; if (!l || l.v !== 2) return 'Cuidem juntos'; if (l.trip) return 'Tá viajando'; if (l.sleep) return 'Dormindo'; const st = loNow(l).st, m = Math.min(st.fome, st.energia, st.higiene, st.feliz); return st.saude < 40 ? 'Tá doentinha' : m < 25 ? 'Precisa de cuidados' : m < 50 ? 'Querendo carinho' : 'Feliz da vida'; };
  window.mtPets = () => {
    const p = S.petSnap;
    $('loPick').innerHTML = `<button style="background:var(--green)" onclick="closeModal();go('pet')"><span class="pv" style="background:#C8D3B6">${p && p.img ? `<img src="${p.img}" alt="">` : '<b style="font-size:30px">🥚</b>'}</span><b>Tchamagotchi</b><small>${p ? esc(p.name) : 'Escolham um ovo'}</small></button>
      <button style="background:var(--peach)" onclick="closeModal();go('lontra')"><span class="pv" style="background:#FFF4E6"><span style="width:72px;height:72px;background:url(lo/idle.png) 0 0/576px 72px;image-rendering:pixelated;transform:scale(1.2)"></span></span><b>${esc((S.lontra && S.lontra.name) || 'Lontrinha')}</b><small>${lmood()}</small></button>`;
    openModal('mPets');
  };
})();
