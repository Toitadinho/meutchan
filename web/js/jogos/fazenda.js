/* ===== Cozy Farm: fazendinha do casal (tela, ponte com fazenda.html e card em Jogos) ===== */
(function () {
  const ref = $('lontra') || $('pet');
  if (!ref || $('fazenda')) return;
  ref.insertAdjacentHTML('afterend', `<section class="screen" id="fazenda" style="gap:0;padding:0;overflow:hidden;background:#8fc25c">
    <iframe id="fzFrame" title="Cozy Farm" style="flex:1;width:100%;height:100%;border:0;display:block;background:#8fc25c"></iframe></section>`);
  const fr = $('fzFrame');
  let loaded = false;
  const ensure = () => { if (!loaded) { loaded = true; mtFrame(fr, 'fazenda.html?embed=1'); setTimeout(() => { try { weather(); } catch (e) {} }, 1500); } };
  const snd = () => { try { return localStorage.getItem('mt_snd') !== '0'; } catch (e) { return true; } };

  /* ---------- ponte ---------- */
  let lastSig = '', lastN = 0; /* lastN: número do último fzSave que entrou; volta no fzState pra fazenda saber o que já foi salvo */
  function push(force) {
    if (window.CLOUD && window.__gxReady !== true) return; /* espera a nuvem carregar antes de mostrar a fazenda */
    const msg = { t: 'fzState', n: lastN, s: S.farm || null, coins: S.coins || 0, me: S.me || 'Eu', them: S.them || 'Amor', snd: snd(), pm: S.photoMe || '', pt: S.photoThem || '', pos: { [S.me || 'Eu']: S.fzPos || null, [S.them || 'Amor']: S.themFzPos || null }, wx: WX, lo: (() => { const l = S.lontra; if (!l || l.v !== 2) return null; const v = window.loNow ? loNow(l) : l; return { n: String(l.name || 'Lontrinha').slice(0, 16), ok: !v.trip && !v.sleep, w: v.wear || '' }; })(),
      /* bicho do Tchamagotchi: passeia na fazenda nos horários da Lontrinha */
      tc: (() => { const p = S.petSnap; return p && p.k ? { n: String(p.name || p.bicho || 'Tchama').slice(0, 14), k: p.k, c: p.c || '', ok: !p.sleep && !p.dead && !p.fora } : null; })() };
    const sig = JSON.stringify(msg); if (!force && sig === lastSig) return; lastSig = sig;
    try { fr.contentWindow.postMessage(msg, '*'); } catch (e) {}
  }
  window.fzPush = push;
  /* avisa quando a tela da fazenda aparece ou some: ela salva, para o desenho e o som */
  let lastVis = null; const vis = () => { const on = typeof cur !== 'undefined' && cur === 'fazenda'; if (!loaded || on === lastVis) return; lastVis = on; try { fr.contentWindow.postMessage({ t: 'fzVis', on }, '*'); } catch (e) {} };
  /* ---------- clima de verdade (Open-Meteo, sem chave) pela localização de um de vocês ---------- */
  let WX = null, wxAt = 0;
  function wxPos() { const a = S.myPos, b = S.themPos; const ok = p => p && p.lat != null && p.lng != null; if (!window.CLOUD) return { lat: -23.55, lng: -46.63 }; return ok(a) ? a : ok(b) ? b : null; }
  async function weather() { const p = wxPos(); if (!p || Date.now() - wxAt < 15 * 6e4) return; wxAt = Date.now();
    try { const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + (+p.lat).toFixed(2) + '&longitude=' + (+p.lng).toFixed(2) + '&current=precipitation,rain,showers,weather_code,is_day,temperature_2m&timezone=auto';
      const r = await fetch(u); const j = await r.json(); const c = j.current || {}, code = c.weather_code | 0;
      /* só conta chuva que molha: garoa mínima e trovoada sem água são quase sempre erro da previsão */
      const rain = Math.max(c.precipitation || 0, (c.rain || 0) + (c.showers || 0)) >= 0.2;
      WX = { rain, code, temp: c.temperature_2m, at: Date.now() }; lastSig = ''; push(); } catch (e) { wxAt = Date.now() - 10 * 6e4; } }
  window.fzWeather = () => WX;
  setInterval(() => { if (loaded) weather(); }, 60000);
  window.addEventListener('gxready', () => setTimeout(() => push(true), 300));
  window.addEventListener('message', e => {
    if (e.source !== fr.contentWindow) return; const d = e.data || {};
    if (d.t === 'fzHello') { lastN = 0; push(true); lastVis = null; vis(); }
    else if (d.t === 'fzSave' && d.s && typeof d.s === 'object') {
      S.farm = S.farm && d.b && window.mtJunta ? mtJunta(d.b, d.s, S.farm, true) : d.s; /* só o que ela mexeu entra; o que chegou do par no meio fica */ lastN = d.n | 0; const dc = Math.round(Number(d.dc) || 0); if (dc) S.coins = Math.max(0, (S.coins || 0) + dc);
      save(); lastSig = ''; setTimeout(push, 0); try { window.renderPetBits && renderPetBits(); } catch (x) {}
    }
    else if (d.t === 'fzPos' && d.p && typeof d.p === 'object') { S.fzPos = d.p; save(); }
    else if (d.t === 'fzEv' && d.txt && window.pingEv) { pingEv('fazenda', (S.me || 'Teu amor') + ' ' + String(d.txt).slice(0, 80), 'Na Cozy Farm de vocês 🌾', 2); }
    else if (d.t === 'fzCnt') { const k = d.k === 'duo' ? 'duo' : 'farm'; const n = Math.max(1, Math.min(30, d.n | 0)); window.semInc && semInc(k, n); window.msInc && msInc(k === 'duo' ? 'cozinha' : 'colher', n); }
    else if (d.t === 'fzLo') { const l = S.lontra; if (l && l.v === 2 && l.st && !l.trip && !l.sleep) { const v = window.loNow ? loNow(l) : l; v.st.feliz = Math.min(100, (v.st.feliz || 0) + 8); v.lt = Date.now(); v.log = v.log || {}; v.log[Date.now().toString(36) + 'fz'] = { at: Date.now(), w: S.me || 'Eu', k: 'farm', x: '' }; S.lontra = v; save(); } }
    else if (d.t === 'fzTc') { try { $('petFrame').contentWindow.postMessage({ t: 'petFz' }, '*'); } catch (x) {} window.msInc && msInc('tama'); }
    /* foto tirada na fazenda: vai pro chat, e de lá aparece no Álbum dos dois */
    else if (d.t === 'fzFoto' && typeof d.img === 'string' && /^data:image\/jpeg;base64,/.test(d.img) && d.img.length < 6e5) { S.msgs.push({ me: true, img: d.img, at: Date.now() }); save(); try { render(); } catch (x) {} toast('Foto guardada no álbum de vocês'); }
    /* cinema na praia: as fotos só passam na tela, não ficam guardadas na fazenda */
    else if (d.t === 'fzCine') { let L = []; try { L = window.mtFotosNoite ? mtFotosNoite(new Date(Date.now() - 216e5).toDateString()) : []; } catch (x) { window.logErr && logErr('fzCine', x); } try { fr.contentWindow.postMessage({ t: 'fzCine', L }, '*'); } catch (x) {} }
    else if (d.t === 'fzBack') { try { back(); } catch (x) { go('jogos'); } }
  });
  setInterval(() => { vis(); if (loaded && typeof cur !== 'undefined' && cur === 'fazenda') push(); }, 1500);

  /* ---------- comidinhas feitas na fazenda, pros pets (a mochila é do casal) ---------- */
  const PETF = [['lo_petisco', 'Petisco de peixe', 216, { fome: 45, feliz: 10 }], ['lo_sushi', 'Sushi da fazenda', 217, { fome: 70, feliz: 15 }], ['lo_bolinho', 'Bolinho de peixe e mel', 218, { fome: 55, feliz: 25 }],
    ['tc_papinha', 'Papinha de abóbora', 219, { fome: 50, feliz: 10 }], ['tc_bolinho', 'Bolinho de cenoura', 220, { fome: 40, feliz: 20 }], ['tc_salada', 'Saladinha de frutas', 221, { fome: 35, feliz: 25 }]];
  window.fzPetFood = kind => { const inv = (S.farm && S.farm.inv) || {}; return PETF.filter(p => p[0].startsWith(kind + '_') && inv[p[0]] > 0).map(([k, n, ic, fx]) => ({ k, n, ic, fx, q: inv[k] })); };
  window.fzUseFood = k => { const inv = S.farm && S.farm.inv; if (!inv || !(inv[k] > 0) || !PETF.some(p => p[0] === k)) return false; inv[k]--; if (inv[k] <= 0) delete inv[k]; save(); push(true); return true; };

  /* ---------- navegação: tela cheia, sem barra de abas ---------- */
  const oGo = window.go;
  window.go = function (id) { if (id === 'fazenda') ensure(); const r = oGo.apply(this, arguments); document.documentElement.classList.toggle('fzOn', id === 'fazenda'); if (id === 'fazenda') { const tb = $('tabbar'); if (tb) tb.style.display = 'none'; setTimeout(() => push(true), 60); } vis(); return r; };
  const prevR = window.renderExtra2;
  window.renderExtra2 = function () { try { prevR && prevR(); } catch (e) { window.logErr && logErr('fazenda', e); } document.documentElement.classList.toggle('fzOn', typeof cur !== 'undefined' && cur === 'fazenda'); if (typeof cur !== 'undefined' && cur === 'fazenda') { const tb = $('tabbar'); if (tb) tb.style.display = 'none'; const bb = $('bubble'); if (bb) bb.style.display = 'none'; } };
  const st = document.createElement('style');
  st.textContent = 'html.fzOn #fx{display:none!important}#fazenda.on{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column}';
  document.head.appendChild(st);
})();
