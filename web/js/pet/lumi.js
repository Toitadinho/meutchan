/* ===== Lumi: segundo pet, um só pro casal =====
   A tela "lumi" abre lumi.html num quadro. O estado fica em S.lumi (vai pra nuvem pelos campos do casal);
   cada ação lá dentro manda {t:'lumiSave'} e aqui a gente salva; quando a nuvem muda, mandamos de volta. */
(function () {
  const $ = id => document.getElementById(id);
  const ref = $('pet'); if (!ref) return;
  ref.insertAdjacentHTML('afterend', `<section class="screen" id="lumi" style="gap:0;padding:calc(env(safe-area-inset-top) + 10px) 0 0;overflow:hidden">
    <div class="row" style="padding:0 14px 6px;gap:10px;align-items:center"><button class="back" onclick="back()" aria-label="Voltar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button><b style="font-size:20px;flex:1" id="lumiTitle">Gatinho</b><span class="mut" style="font-size:12px;font-weight:800">o gatinho de vocês dois</span></div>
    <div id="lumiBox" style="flex:1;display:flex;min-height:0"></div></section>`);
  const css = document.createElement('style');
  css.textContent = '#lumi{background:#fff3e8}body.dark #lumi{background:#221a33;color:#f5eefc}#lumiFrame{flex:1;width:100%;border:0;background:transparent;display:block}';
  document.head.appendChild(css);

  window.CAT_BASE = 'devcat/'; { const i = new Image(); i.onerror = () => { window.CAT_BASE = 'https://raw.githubusercontent.com/Toitadinho/meutchan/main/web/devcat/'; }; i.src = 'devcat/padrao.webp'; }
  window.catOutfitNow = () => { const L = S.lumi || {}, d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate(), hm = d.getHours() * 60 + d.getMinutes(), wd = d.getDay();
    if (L.sleeping) return 'pajamas'; if (L.outfit && L.outfit !== 'auto') return L.outfit;
    if (md >= 1024 && md <= 1101) return 'halloween'; if (md >= 1215 || md <= 102) return 'holidays'; if (hm >= 1320 || hm < 420) return 'pajamas';
    if (wd >= 1 && wd <= 5 && hm >= 540 && hm < 1020) return 'work'; if (wd === 0 || wd === 6) return 'weekend'; if (md >= 103 && md <= 320) return 'summer'; return 'padrao'; };
  window.catThumbHtml = (size) => `<span style="display:block;width:${size}px;height:${Math.round(size * 208 / 192)}px;background:url(${window.CAT_BASE}${catOutfitNow()}.webp) ${-6 * size}px 0/${8 * size}px ${Math.round(11 * size * 208 / 192)}px no-repeat"></span>`;
  let fr = null, sent = '';
  const post = (force) => { if (!fr || !fr.contentWindow) return; const j = JSON.stringify(S.lumi || null); if (!force && j === sent) return; sent = j;
    try { fr.contentWindow.postMessage({ t: 'lumiState', s: S.lumi || null, me: S.me || 'Você', them: S.them || '', dark: !!S.dark }, '*'); } catch (e) {} };
  function open() { const t = $('lumiTitle'); if (t) t.textContent = (S.lumi && S.lumi.name && S.lumi.name !== 'Lumi') ? S.lumi.name : 'Dev'; const box = $('lumiBox'); if (!box || fr) return; box.innerHTML = '<iframe id="lumiFrame" title="Gatinho"></iframe>'; fr = $('lumiFrame'); sent = ''; mtFrame(fr, 'lumi.html?embed=1'); }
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
