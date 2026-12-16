/* ===== Reorganização: Jogos x Nós, tela de Datas, sons, bateria, salvar desenho ===== */
(function () {
  const backBtn = () => { const b = document.querySelector('#desenho .top'); return b && b.firstElementChild ? b.firstElementChild.outerHTML : ''; };

  /* ---------- Jogos x Nós ---------- */
  const gJ = document.querySelector('#jogos .grid2'), gN = document.querySelector('#nos .grid2');
  if (gJ && gN) {
    const mu = $('tileMissu'), hs = gJ.querySelector('[onclick="go(\'historia\')"]');
    const small = el => { el.style.minHeight = ''; el.style.padding = '16px'; el.style.flexDirection = ''; el.style.alignItems = ''; el.style.justifyContent = ''; };
    if (mu) { small(mu); gN.appendChild(mu); }
    if (hs) { small(hs); gN.appendChild(hs); }
    gN.insertAdjacentHTML('beforeend', `<button class="tile" id="tileDatas" style="background:#E3F5EA;padding:16px;grid-column:1/-1" onclick="go('datas')">${typeof icTile === 'function' ? icTile('party', '#1C7A44') : ''}<span style="text-align:left"><b>Nossas datas</b><br><span id="tileDatasSub" style="font-size:13px;color:#1C7A44;font-weight:800"></span></span></button>`);
    /* tela própria de datas: move o cabeçalho e a lista pra dentro */
    const head = $('datesList') && $('datesList').previousElementSibling, list = $('datesList');
    document.querySelector('#nos').insertAdjacentHTML('afterend', `<section class="screen" id="datas" style="gap:14px"><div class="top" style="margin:0">${backBtn()}<h1 style="flex:1">Nossas datas</h1></div></section>`);
    if (head && list) { const sec = $('datas'); head.querySelector('h2') && (head.querySelector('h2').textContent = 'Datas especiais'); sec.appendChild(head); sec.appendChild(list); }
    /* gacha nos jogos */
    gJ.insertAdjacentHTML('beforeend', `<button class="tile" id="tileGacha" style="background:linear-gradient(135deg,#8E63E8,#E6336E);color:#fff;min-height:140px;align-items:flex-start;padding:16px;justify-content:space-between" onclick="go('gacha')"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 10a6 6 0 0 1 12 0v1H6z"/><rect x="5" y="11" width="14" height="10" rx="2"/><circle cx="10" cy="16" r="2"/><path d="M15 15h2"/></svg><span style="text-align:left"><b style="font-size:16px">Gacha</b><br><span style="opacity:.9">Cosméticos pro perfil</span></span></button>`);
    /* ordem dos jogos */
    const byClick = k => gJ.querySelector(`[onclick="go('${k}')"]`);
    ['pet', 'desenho', 'gartic', 'roleta', 'gacha', 'perguntas', 'adulto'].forEach(k => { const el = byClick(k); if (el) gJ.appendChild(el); });
    const pe = byClick('pet'), ad = byClick('adulto'); if (pe) pe.style.gridColumn = ''; if (ad) ad.style.gridColumn = '1/-1';
  }
  const prev = window.renderExtra2;
  window.renderExtra2 = function () { try { prev && prev(); } catch (e) { window.logErr && logErr('extra5', e); }
    try { const n = (S.dates || []).length, s = $('tileDatasSub'); if (s) { const nx = (S.dates || []).map(d => { const t = new Date(d.d + 'T12:00'), now = new Date(); let x = new Date(now.getFullYear(), t.getMonth(), t.getDate()); if (!d.r) x = t; if (d.r && x < new Date(now.getFullYear(), now.getMonth(), now.getDate())) x.setFullYear(now.getFullYear() + 1); return { n: d.n, x }; }).filter(o => o.x >= new Date(new Date().toDateString())).sort((a, b) => a.x - b.x)[0];
      s.textContent = nx ? `Próxima: ${nx.n} · ${Math.round((nx.x - new Date(new Date().toDateString())) / 864e5) === 0 ? 'hoje!' : 'em ' + Math.round((nx.x - new Date(new Date().toDateString())) / 864e5) + ' dias'}` : (n ? n + ' datas salvas' : 'Aniversários e datas de vocês'); } } catch (e) { window.logErr && logErr('datas', e); }
    if (cur === 'pet') { const tb = $('tabbar'); if (tb) tb.style.display = 'none'; } };
})();

/* ===== Gacha, sons, bateria, salvar desenho, mapa ao vivo ===== */
(function () {
  const P = (n, a) => window.SFX && SFX.play(n, a);
  const back = (document.querySelector('#desenho .top') || {}).firstElementChild;
  /* ---- tela do gacha (protótipo embutido) ---- */
  if (!$('gacha')) document.querySelector('#jogos').insertAdjacentHTML('afterend', `<section class="screen" id="gacha" style="padding:0;gap:0;background:var(--bg)"><div style="display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 12px) 14px 0;background:var(--bg)">${back ? back.outerHTML : ''}<b style="color:var(--fg);font-size:16px;flex:1;opacity:.7">Voltar</b></div><iframe id="gachaFrame" title="Gacha de cosméticos" style="flex:1;width:100%;border:0;display:block;min-height:0"></iframe></section>`);
  const gs = $('gacha'); gs.style.display = ''; gs.style.flexDirection = 'column';
  const oGo = window.go; window.go = function (id) { if (id === 'gacha') { const f = $('gachaFrame'); if (f && !f.getAttribute('src')) mtFrame(f, 'gacha.html?embed=1'); } const r = oGo.apply(this, arguments); if (id === 'gacha' || id === 'pet') { const tb = $('tabbar'); if (tb) tb.style.display = 'none'; } return r; };
  /* ---- som: liga/desliga no perfil ---- */
  const tSel = $('themeSel'); if (tSel && !$('swSnd')) tSel.closest('.li').insertAdjacentHTML('afterend', '<div class="li"><span style="flex:1">Sons do app<br><span class="mut" style="font-size:12px">Pet, roleta, gacha, Miss U e moedas</span></span><button class="sw" id="swSnd" onclick="toggleSnd()"></button></div>');
  window.toggleSnd = () => { const v = !SFX.on(); SFX.set(v); if (v) P('happy'); render(); };
  /* ---- aviso de bateria ---- */
  const n4 = $('swN4'); if (n4 && !$('swN5')) n4.closest('.li').insertAdjacentHTML('afterend', '<div class="li"><span style="flex:1">Bateria baixa do teu amor<br><span class="mut" style="font-size:12px">Avisa quando chegar em 20%</span></span><button class="sw" id="swN5" onclick="toggleN(\'bateria\')"></button></div>');
  const oN = window.toggleN; window.toggleN = function (k) { if (k === 'bateria' && S.notif.bateria === undefined) S.notif.bateria = true; oN.apply(this, arguments); if (k === 'bateria' && window.Android && Android.setPref) { try { Android.setPref('bateria', S.notif.bateria !== false); } catch (e) {} } };
  try { if (window.Android && Android.setPref) Android.setPref('bateria', !S.notif || S.notif.bateria !== false); } catch (e) {}
  let batWarn = false;
  function checkBat() { const tp = S.themPos; if (!window.CLOUD || !tp || !tp.bat || tp.paused) return; const b = parseInt(tp.bat, 10); if (isNaN(b)) return;
    if (b <= 20 && !tp.chg) { if (!batWarn && S.notif.bateria !== false) { batWarn = true; if (!window.Android) { toast(S.them + ' tá com ' + b + '% de bateria'); P('notif'); } } } else if (b >= 30 || tp.chg) batWarn = false; }
  /* ---- salvar o desenho ---- */
  function drawingPng() { const c = $('cv'); if (!c) return null; const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const x = t.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, t.width, t.height); x.drawImage(c, 0, 0);
    x.font = `800 ${Math.round(t.width / 30)}px Nunito, sans-serif`; x.fillStyle = 'rgba(194,24,91,.55)'; x.textAlign = 'right'; x.fillText((S.me || '') + ' & ' + (S.them || '') + ' · ' + new Date().toLocaleDateString('pt-BR'), t.width - t.width / 30, t.height - t.width / 30); return t.toDataURL('image/png'); }
  window.saveDrawingImg = () => { const u = drawingPng(); if (!u) return; const name = 'desenho-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.png';
    if (window.Android && Android.saveImage) { let r = ''; try { r = Android.saveImage(u, name); } catch (e) { r = 'erro'; } toast(r === 'gallery' ? 'Salvo na galeria, na pasta Meu Tchan' : r === 'app' ? 'Desenho salvo' : 'Não deu pra salvar'); if (r === 'gallery' || r === 'app') P('coin'); return; }
    const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('Desenho baixado'); P('coin'); };
  const row = document.querySelector('#desenho .btn[onclick="sendDrawing()"]'); if (row && !$('dwSave')) row.insertAdjacentHTML('beforebegin', '<button class="btn sec" id="dwSave" onclick="saveDrawingImg()" aria-label="Salvar desenho na galeria"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg> Galeria</button>');
  /* ---- sons nos pontos do app ---- */
  const wrap = (n, f) => { const o = window[n]; if (typeof o === 'function') window[n] = f(o); };
  wrap('spin', o => function () { const w = $('wheel'), t0 = w && w.style.transform; const r = o.apply(this, arguments);
    if (w && w.style.transform !== t0) { const n = (S.dateIdeas || []).length, N = Math.min(70, n * 6); for (let k = 1; k <= N; k++) { const t = 1 - Math.pow(1 - k / N, 1 / 3); setTimeout(() => P('tick'), t * 4150); } setTimeout(() => P('spinWin'), 4300); } return r; });
  let hN = 0, hT = 0; wrap('missU', o => function () { const r = o.apply(this, arguments); if (Date.now() - hT > 700) hN = 0; hT = Date.now(); P('heart', hN++); return r; });
  wrap('sendMsg', o => function () { const had = $('msgIn') && $('msgIn').value.trim(); const r = o.apply(this, arguments); if (had) P('send'); return r; });
  wrap('earn', o => function (k, q) { const r = o.apply(this, arguments); if (r > 0) setTimeout(() => P('coin'), 1650); return r; });
  /* ---- mapa ao vivo: com o mapa aberto (ou o parceiro olhando) manda posição rápida ---- */
  function liveTick() { if (!window.liveMap || !window.CLOUD || !S.paired) return; const vis = !document.hidden, mine = vis && cur === 'home', theirs = !window.Android && vis && S.themLiveAt && Date.now() - S.themLiveAt < 90000; try { liveMap(!!(mine || theirs)); } catch (e) { window.logErr && logErr('live', e); } }
  setInterval(liveTick, 5000); document.addEventListener('visibilitychange', liveTick);
  const prev = window.renderExtra2;
  window.renderExtra2 = function () { try { prev && prev(); } catch (e) { window.logErr && logErr('extra6a', e); }
    try { if ($('swSnd')) $('swSnd').classList.toggle('on', SFX.on()); if ($('swN5')) $('swN5').classList.toggle('on', S.notif.bateria !== false);
      const tb = $('tabbar'); if (tb && cur === 'gacha') tb.style.display = 'none';
      if (cur === 'gacha') { const f = $('gachaFrame'); if (f && !f.getAttribute('src')) mtFrame(f, 'gacha.html?embed=1'); }
      checkBat(); liveTick(); } catch (e) { window.logErr && logErr('extra6', e); } };
})();
