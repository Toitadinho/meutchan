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
    const msg = { t: 'loState', s: S.lontra || null, coins: S.coins || 0, me: S.me || 'Eu', them: S.them || 'Amor', dark: !!S.dark, pm: S.photoMe || '', pt: S.photoThem || '', snd: (() => { try { return localStorage.getItem('mt_snd') !== '0'; } catch (e) { return true; } })() };
    const sig = JSON.stringify(msg); if (!force && sig === lastSig) return; lastSig = sig;
    try { fr.contentWindow.postMessage(msg, '*'); } catch (e) {}
  }
  window.loPush = push;
  window.addEventListener('message', e => {
    if (e.source !== fr.contentWindow) return; const d = e.data || {};
    if (d.t === 'loHello') push(true);
    else if (d.t === 'loEv') { const n = String(d.name || 'Lontrinha').slice(0, 16), x = String(d.x || '').slice(0, 40), who = S.me || 'Teu amor';
      const T = { feed: 'deu comida pra ' + n + ' 🐟', bath: 'deu banho na ' + n + ' 🛁', play: 'brincou com a ' + n + ' 🎾', sleep: 'colocou a ' + n + ' pra dormir 🌙', wake: 'acordou a ' + n + ' ☀️', trip: 'levou a ' + n + ' ' + x + ' 🚗', claim: 'buscou a ' + n + ' da viagem ✨', buy: 'comprou ' + x + ' pra ' + n + ' 🛍️', wear: 'trocou o look da ' + n + ' 👕', name: 'mudou o nome da lontrinha ' + x }[d.k];
      if (T && window.pingEv) { pingEv('lontra', who + ' ' + T, d.duo ? 'Cuidado em dupla: +15 XP pra ' + n + ' 💞' : 'Vem cuidar dela também', 0); } }
    else if (d.t === 'loSave' && d.s && typeof d.s === 'object') {
      S.lontra = d.s; const dc = Math.round(Number(d.dc) || 0); if (dc) S.coins = Math.max(0, (S.coins || 0) + dc);
      save(); push(true); try { window.renderPetBits && renderPetBits(); } catch (x) {}
    }
  });
  setInterval(() => { if (loaded && cur === 'lontra') push(); }, 1500);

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
  const lmood = () => { const l = S.lontra; if (!l || !l.stats) return 'Cuidem juntos'; if (l.trip) return 'Tá viajando'; if (l.sleeping) return 'Dormindo'; const m = Math.min(l.stats.hunger, l.stats.energy, l.stats.hygiene, l.stats.fun); return m < 20 ? 'Precisa de cuidados' : m < 50 ? 'Querendo carinho' : 'Feliz da vida'; };
  window.mtPets = () => {
    const p = S.petSnap;
    $('loPick').innerHTML = `<button style="background:var(--green)" onclick="closeModal();go('pet')"><span class="pv" style="background:#C8D3B6">${p && p.img ? `<img src="${p.img}" alt="">` : '<b style="font-size:30px">🥚</b>'}</span><b>Tchamagotchi</b><small>${p ? esc(p.name) : 'Escolham um ovo'}</small></button>
      <button style="background:var(--peach)" onclick="closeModal();go('lontra')"><span class="pv" style="background:#FFF4E6"><img src="media/otter/pose-idle.webp" alt=""></span><b>${esc((S.lontra && S.lontra.name) || 'Lontrinha')}</b><small>${lmood()}</small></button>`;
    openModal('mPets');
  };
})();
