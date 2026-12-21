/* ===== Nosso Sítio: fazendinha do casal (tela, ponte com fazenda.html e card em Jogos) ===== */
(function () {
  const ref = $('lontra') || $('pet');
  if (!ref || $('fazenda')) return;
  ref.insertAdjacentHTML('afterend', `<section class="screen" id="fazenda" style="gap:0;padding:0;overflow:hidden;background:#6AAF4C">
    <iframe id="fzFrame" title="Nosso Sítio" style="flex:1;width:100%;height:100%;border:0;display:block;background:#6AAF4C"></iframe></section>`);
  const fr = $('fzFrame');
  let loaded = false;
  const ensure = () => { if (!loaded) { loaded = true; mtFrame(fr, 'fazenda.html?embed=1'); } };
  const snd = () => { try { return localStorage.getItem('mt_snd') !== '0'; } catch (e) { return true; } };

  /* ---------- ponte ---------- */
  let lastSig = '';
  function push(force) {
    if (window.CLOUD && window.__gxReady !== true) return; /* espera a nuvem carregar antes de mostrar a fazenda */
    const msg = { t: 'fzState', s: S.farm || null, coins: S.coins || 0, me: S.me || 'Eu', them: S.them || 'Amor', snd: snd(), pm: S.photoMe || '', pt: S.photoThem || '', pos: { [S.me || 'Eu']: S.fzPos || null, [S.them || 'Amor']: S.themFzPos || null } };
    const sig = JSON.stringify(msg); if (!force && sig === lastSig) return; lastSig = sig;
    try { fr.contentWindow.postMessage(msg, '*'); } catch (e) {}
  }
  window.fzPush = push;
  window.addEventListener('gxready', () => setTimeout(() => push(true), 300));
  window.addEventListener('message', e => {
    if (e.source !== fr.contentWindow) return; const d = e.data || {};
    if (d.t === 'fzHello') push(true);
    else if (d.t === 'fzSave' && d.s && typeof d.s === 'object') {
      S.farm = d.s; const dc = Math.round(Number(d.dc) || 0); if (dc) S.coins = Math.max(0, (S.coins || 0) + dc);
      save(); lastSig = ''; try { window.renderPetBits && renderPetBits(); } catch (x) {}
    }
    else if (d.t === 'fzPos' && d.p && typeof d.p === 'object') { S.fzPos = d.p; save(); }
    else if (d.t === 'fzEv' && d.txt && window.pingEv) { pingEv('fazenda', (S.me || 'Teu amor') + ' ' + String(d.txt).slice(0, 80), 'Na fazendinha de vocês 🌾', 2); }
    else if (d.t === 'fzBack') { try { back(); } catch (x) { go('jogos'); } }
  });
  setInterval(() => { if (loaded && typeof cur !== 'undefined' && cur === 'fazenda') push(); }, 1500);

  /* ---------- navegação: tela cheia, sem barra de abas ---------- */
  const oGo = window.go;
  window.go = function (id) { if (id === 'fazenda') ensure(); const r = oGo.apply(this, arguments); document.documentElement.classList.toggle('fzOn', id === 'fazenda'); if (id === 'fazenda') { const tb = $('tabbar'); if (tb) tb.style.display = 'none'; setTimeout(() => push(true), 60); } return r; };
  const prevR = window.renderExtra2;
  window.renderExtra2 = function () { try { prevR && prevR(); } catch (e) { window.logErr && logErr('fazenda', e); } document.documentElement.classList.toggle('fzOn', typeof cur !== 'undefined' && cur === 'fazenda'); if (typeof cur !== 'undefined' && cur === 'fazenda') { const tb = $('tabbar'); if (tb) tb.style.display = 'none'; const bb = $('bubble'); if (bb) bb.style.display = 'none'; } };
  const st = document.createElement('style');
  st.textContent = 'html.fzOn #fx{display:none!important}#fazenda.on{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column}';
  document.head.appendChild(st);
})();
