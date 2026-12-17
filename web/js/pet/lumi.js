/* ===== Lumi: segundo pet, um só pro casal =====
   A tela "lumi" abre lumi.html num quadro. O estado fica em S.lumi (vai pra nuvem pelos campos do casal);
   cada ação lá dentro manda {t:'lumiSave'} e aqui a gente salva; quando a nuvem muda, mandamos de volta. */
(function () {
  const $ = id => document.getElementById(id);
  const ref = $('pet'); if (!ref) return;
  ref.insertAdjacentHTML('afterend', `<section class="screen" id="lumi" style="gap:0;padding:calc(env(safe-area-inset-top) + 10px) 0 0;overflow:hidden">
    <div class="row" style="padding:0 14px 6px;gap:10px;align-items:center"><button class="back" onclick="back()" aria-label="Voltar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button><b style="font-size:20px;flex:1">Lumi</b><span class="mut" style="font-size:12px;font-weight:800">o pet de vocês dois</span></div>
    <div id="lumiBox" style="flex:1;display:flex;min-height:0"></div></section>`);
  const css = document.createElement('style');
  css.textContent = '#lumi{background:#fff3e8}body.dark #lumi{background:#221a33;color:#f5eefc}#lumiFrame{flex:1;width:100%;border:0;background:transparent;display:block}';
  document.head.appendChild(css);

  let fr = null, sent = '';
  const post = (force) => { if (!fr || !fr.contentWindow) return; const j = JSON.stringify(S.lumi || null); if (!force && j === sent) return; sent = j;
    try { fr.contentWindow.postMessage({ t: 'lumiState', s: S.lumi || null, me: S.me || 'Você', them: S.them || '', dark: !!S.dark }, '*'); } catch (e) {} };
  function open() { const box = $('lumiBox'); if (!box || fr) return; box.innerHTML = '<iframe id="lumiFrame" title="Lumi"></iframe>'; fr = $('lumiFrame'); sent = ''; mtFrame(fr, 'lumi.html?embed=1'); }
  function close() { const box = $('lumiBox'); if (box) box.innerHTML = ''; fr = null; }
  window.addEventListener('message', e => {
    if (!fr || e.source !== fr.contentWindow) return; const d = e.data || {};
    if (d.t === 'lumiHello') post(true);
    else if (d.t === 'lumiSave' && d.s && typeof d.s === 'object') { S.lumi = d.s; sent = JSON.stringify(S.lumi); save(); }
  });
  /* a nuvem trouxe mudança do outro celular: repassa pro quadro */
  setInterval(() => { if (fr && typeof cur !== 'undefined' && cur === 'lumi') post(false); }, 1500);
  const oS = window.show;
  window.show = function (id) { const r = oS.apply(this, arguments); try { if (id === 'lumi') open(); else if (fr) close(); } catch (e) { window.logErr && logErr('lumi', e); } return r; };
})();
