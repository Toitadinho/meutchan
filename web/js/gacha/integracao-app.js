/* ===== Perfil e gacha ligados ao app: dados reais, fichas individuais na nuvem, cartão no mapa e no Menu ===== */
(function () {
  const P = (n, a) => window.SFX && SFX.play(n, a);
  /* efeitos de nome do gacha, usados no mapa */
  { const st = document.createElement('style'); st.textContent = ".nm-vermelho{color:#FF5A5A}.nm-laranja{color:#FF9A3D}.nm-amarelo{color:#FFD84D}.nm-verde{color:#5BE38A}.nm-azul{color:#5BB0FF}.nm-roxo{color:#B88BFF}.nm-rosa{color:#FF7AB8}.nm-branco{color:#fff}.gt{-webkit-background-clip:text!important;background-clip:text!important;color:transparent!important}.nm-g-por{background-image:linear-gradient(90deg,#FFB84D,#FF4D8A)}.nm-g-oceano{background-image:linear-gradient(90deg,#4DE3FF,#4D6BFF)}.nm-g-toxico{background-image:linear-gradient(90deg,#B8FF4D,#22D17A)}.nm-pastel{background-image:linear-gradient(90deg,#FFC2E2,#C2E2FF,#C2FFD9)}.nm-gelo{background-image:linear-gradient(180deg,#fff,#7FD9FF);filter:drop-shadow(0 0 4px #7FD9FF88)}.nm-sombra{color:#fff;text-shadow:3px 3px 0 #E6336E,6px 6px 0 #8E63E8}.nm-contorno{color:transparent;-webkit-text-stroke:1.5px #fff}.nm-brilho{background-image:linear-gradient(100deg,#fff 30%,#FFE9A8 45%,#fff 60%);background-size:250% 100%;animation:shine 3.2s var(--ease) infinite}.nm-ouro{background-image:linear-gradient(100deg,#C98A0A,#FFE58A 40%,#E0A21B 60%,#FFF1B8);background-size:250% 100%;animation:shine 4s var(--ease) infinite}.nm-fogo{background-image:linear-gradient(0deg,#FF3D00,#FFB13B 60%,#FFF3B0);background-size:100% 200%;animation:fireT 1.2s ease-in-out infinite alternate;filter:drop-shadow(0 0 6px #FF6A1A88)}.nm-neonp{color:#fff;animation:neonT 2.6s ease-in-out infinite}.nm-aurora{background-image:linear-gradient(90deg,#1FD1A0,#6B4DFF,#4DE3FF,#1FD1A0);background-size:300% 100%;animation:shine 6s ease-in-out infinite alternate}.nm-arco{background-image:linear-gradient(90deg,#FF6B6B,#FFD36B,#6BFF95,#6BC8FF,#B56BFF,#FF6B6B);background-size:200% 100%;animation:shine 4s linear infinite}.nm-holo{background-image:linear-gradient(120deg,#FFD6F5,#C9F2FF,#E0FFD6,#FFF3C9,#E6D6FF,#FFD6F5);background-size:300% 100%;animation:shine 5s ease-in-out infinite alternate}.nm-glitch{animation:nglitch 2.4s infinite}.nm-danca span{display:inline-block;animation:dance 1.8s ease-in-out infinite;animation-delay:calc(var(--i)*-.12s)}.nm-natal{background-image:repeating-linear-gradient(115deg,#E53935 0 6px,#fff 6px 12px)}.nm-reveillon{background-image:linear-gradient(100deg,#B8860B,#FFF6C9 40%,#D9A520 55%,#FFF);background-size:250% 100%;animation:shine 2.4s var(--ease) infinite;filter:drop-shadow(0 0 5px #FFD54A88)}.nm-carnaval{background-image:linear-gradient(90deg,#E91E63,#FFC107,#00BCD4,#7B1FA2,#E91E63);background-size:300% 100%;animation:shine 2.6s linear infinite}.nm-pascoa{background-image:linear-gradient(90deg,#F8BBD0,#B3E5FC,#FFF9C4,#C8E6C9)}.nm-namorados{background-image:linear-gradient(100deg,#FF4D6D,#FFC2D6 45%,#FF4D6D 60%);background-size:250% 100%;animation:shine 3s var(--ease) infinite}.nm-junina{background-image:linear-gradient(90deg,#FF8F00,#E53935)}.nm-halloween{color:#9CFF4D;text-shadow:0 0 8px #9CFF4D,0 3px 0 #2E7D32}.nm-primavera{background-image:linear-gradient(90deg,#F06292,#FFD54F,#81C784)}.nm-beijo{color:#FF3D7F;text-shadow:0 0 10px #FF3D7Faa}.nm-aniver{background-image:linear-gradient(90deg,#FFD54A,#FF7A9A,#8E63E8,#4DD2FF)}.ft-maquina{font-family:'Courier New',Courier,monospace!important;font-weight:700!important;letter-spacing:1px}.ft-gibi{font-family:'Comic Sans MS','Comic Neue','Chalkboard SE',cursive!important}.ft-classica{font-family:Georgia,'Times New Roman',serif!important;font-style:italic}.ft-impacto{font-family:Impact,'Arial Black',sans-serif!important;text-transform:uppercase;letter-spacing:1px;font-weight:900}.ft-elegante{font-family:Georgia,serif!important;font-variant:small-caps;letter-spacing:2px;font-weight:400!important}.ft-pixel{font-family:Silkscreen,monospace!important;font-weight:700!important}.ft-manuscrito{font-family:'Segoe Script','Bradley Hand','Brush Script MT','Dancing Script',cursive!important;font-weight:400!important}.ft-arredondada{font-family:Nunito,sans-serif!important;font-weight:900!important;letter-spacing:.5px}.ft-mono{font-family:ui-monospace,Menlo,Consolas,monospace!important;font-weight:600!important}.ft-fina{font-family:'Helvetica Neue',Arial,sans-serif!important;font-weight:300!important;letter-spacing:1px}.ft-retro{font-family:Georgia,serif!important;font-weight:900!important;font-style:italic;text-shadow:2px 2px 0 #0006}.ft-carimbo{font-family:'Courier New',monospace!important;font-weight:900!important;text-transform:uppercase;letter-spacing:3px}.ft-tubo{font-family:'Helvetica Neue',Arial,sans-serif!important;font-weight:200!important;letter-spacing:2px;text-shadow:0 0 6px currentColor}.ft-bolha{font-family:Nunito,sans-serif!important;font-weight:900!important;-webkit-text-stroke:1px #0005;letter-spacing:1px}@keyframes shine{from{background-position:150% 0}to{background-position:-100% 0}}@keyframes fireT{to{background-position:0 100%}}@keyframes neonT{0%,100%{text-shadow:0 0 4px #fff,0 0 10px #FF3DD2,0 0 20px #FF3DD2}50%{text-shadow:0 0 6px #fff,0 0 16px #FF3DD2,0 0 32px #B06CFF}}@keyframes nglitch{0%,64%,100%{text-shadow:2px 0 #FF2E88,-2px 0 #2EE6E6}66%{text-shadow:-4px 1px #FF2E88,4px -1px #2EE6E6;transform:translateX(1px)}69%{text-shadow:1px -2px #FF2E88,-1px 2px #2EE6E6;transform:translateX(-1px)}72%{text-shadow:0 0 transparent;transform:none}}@keyframes dance{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}" + '.lab.fxn{background:#1E1426!important;color:#fff!important}.lab .nmx{font-weight:900}'; document.head.appendChild(st); }
  const petName = () => (S.petFull && S.petFull.name) || (S.petSnap && S.petSnap.name) || '';
  const moodTxt = i => { const M = window.MOODS || []; return i != null && M[i] ? M[i][0] + ' ' + M[i][1] : '—'; }, gen = (i, w) => window.mtG ? mtG(moodTxt(i), { me: w }) : moodTxt(i);
  /* balão e fonte do chat vindos do gacha */
  { const st = document.createElement('style'); st.textContent = "#msgs .msg.bb-padrao{background:var(--pri);color:#fff}#msgs .msg.bb-menta{background:#2BB57E;color:#fff}#msgs .msg.bb-uva{background:#6B3FD1;color:#fff}#msgs .msg.bb-chiclete{background:#FF8FC7;color:#5A0B33}#msgs .msg.bb-limao{background:#C6F26B;color:#2A3A05}#msgs .msg.bb-ceu{background:#7FC4FF;color:#0B2A4D}#msgs .msg.bb-grafite{background:#3A3A44;color:#fff}#msgs .msg.bb-caderno{background:#FFFDF3 repeating-linear-gradient(180deg,transparent 0 15px,#9EC9FF 15px 16px);color:#2B2B6B;border-left:3px solid #FF7A7A}#msgs .msg.bb-postit{background:#FFF59D;color:#5A4A05;border-radius:2px;box-shadow:2px 3px 0 #0003;transform:rotate(-1.5deg)}#msgs .msg.bb-vidro{background:#ffffff22;backdrop-filter:blur(6px);border:1px solid #ffffff55;color:#fff}#msgs .msg.bb-aquarela{background:radial-gradient(circle at 20% 30%,#FFB3C7cc,transparent 50%),radial-gradient(circle at 80% 70%,#B3D4FFcc,transparent 50%),#FFF3E8;color:#5A3A5A}#msgs .msg.bb-ouro{background:linear-gradient(135deg,#FFE58A,#E0A21B);color:#5A3A00}#msgs .msg.bb-neon{background:#140B22;color:#fff;border:2px solid #FF3DD2;animation:neonB 2.6s ease-in-out infinite}#msgs .msg.bb-nuvem{background:#fff;color:#3A5A8A;border-radius:22px}#msgs .msg.bb-pixel{background:#E9F5D9;color:#1E2A1C;border-radius:0;box-shadow:0 -4px 0 0 #1E2A1C,0 4px 0 0 #1E2A1C,-4px 0 0 0 #1E2A1C,4px 0 0 0 #1E2A1C;font-family:Silkscreen,monospace;font-size:12px;overflow:visible;margin:4px}#msgs .msg.bb-carta{background:#FFF0E6;color:#8A2B3A;border:2px dashed #E6336E;border-radius:10px}#msgs .msg.bb-coracao{background:linear-gradient(135deg,#FF7AA8,#E6336E);color:#fff;box-shadow:0 0 12px #E6336E88}#msgs .msg.bb-quadrinho{background:radial-gradient(circle,#0002 1px,transparent 1.5px) 0 0/5px 5px,#FFF;color:#111;border:3px solid #111;border-radius:16px 16px 4px 16px;font-family:'Comic Sans MS','Comic Neue',cursive}#msgs .msg.bb-terminal{background:#06140A;color:#3DFF8A;border:1px solid #3DFF8A66;font-family:ui-monospace,monospace;border-radius:6px}#msgs .msg.bb-brilho{background:linear-gradient(135deg,#8E63E8,#E6336E);color:#fff}#msgs .msg.bb-brilho:after,#msgs .msg.bb-holo:after{content:'';position:absolute;inset:-20%;background:linear-gradient(115deg,transparent 40%,#ffffff88 50%,transparent 60%);animation:sheen 3s var(--ease) infinite}#msgs .msg.bb-holo{background:linear-gradient(120deg,#FFD6F5,#C9F2FF,#E0FFD6,#FFF3C9,#E6D6FF);background-size:400% 400%;animation:flow 6s var(--ease) infinite;color:#4A2B6B}#msgs .msg.bb-galaxia{background:radial-gradient(ellipse at 30% 60%,#5B2BB0,#140A30);color:#fff;border:1px solid #8A6BFF}#msgs .msg.bb-fogo{background:linear-gradient(0deg,#FF3D00,#FF9A1A);color:#fff;background-size:100% 200%;animation:fireT 1.1s ease-in-out infinite alternate;box-shadow:0 0 12px #FF6A1A88}#msgs .msg.bb-aurora{background:linear-gradient(120deg,#0B2440,#1FD1A0,#6B4DFF,#0B2440);background-size:300% 300%;animation:flow 8s var(--ease) infinite;color:#fff}#msgs .msg.bb-natal{background:repeating-linear-gradient(45deg,#C62828 0 10px,#E53935 10px 20px);color:#fff;border:2px solid #fff}#msgs .msg.bb-neve{background:linear-gradient(180deg,#E3F2FD,#fff);color:#1E3A5F;border:2px solid #BBDEFB}#msgs .msg.bb-reveillon{background:linear-gradient(135deg,#1A1A1A,#3A2A05);color:#FFE58A;border:1px solid #D9A520}#msgs .msg.bb-carnaval{background:linear-gradient(135deg,#7B1FA2,#E91E63);color:#fff;border:2px dashed #FFC107}#msgs .msg.bb-pascoa{background:linear-gradient(135deg,#F8BBD0,#B3E5FC);color:#4A2B4A}#msgs .msg.bb-namorados{background:linear-gradient(135deg,#FF4D6D,#C9184A);color:#fff;box-shadow:0 0 12px #FF4D6D88}#msgs .msg.bb-junina{background:repeating-conic-gradient(#E53935 0 25%,#fff 0 50%) 0 0/14px 14px;color:#4A0A0A;text-shadow:0 0 4px #fff,0 0 2px #fff}#msgs .msg.bb-halloween{background:#1B0B2E;color:#FFB13B;border:2px solid #FF8F00}#msgs .msg.bb-primavera{background:linear-gradient(135deg,#FFF9C4,#F8BBD0);color:#6A1B4D}#msgs .msg.bb-aniver{background:linear-gradient(135deg,#FFD54A,#FF7A9A);color:#4A1A0A}#msgs .msg.bb-beijo{background:#FFE0EC;color:#B0003A;border:2px solid #FF3D7F}@keyframes sheen{0%{transform:translateX(-70%)}60%,100%{transform:translateX(70%)}}@keyframes flow{0%,100%{background-position:0 50%}50%{background-position:100% 50%}}@keyframes fireT{to{background-position:0 100%}}@keyframes neonB{0%,100%{box-shadow:0 0 8px #FF3DD2,inset 0 0 6px #FF3DD266}50%{box-shadow:0 0 16px #FF3DD2,inset 0 0 10px #FF3DD299}}"; document.head.appendChild(st); }
  function chatSkin() { const ms = $('msgs'); if (!ms) return; const me = ((S.gx || {}).eq) || {}, th = ((S.themGx || {}).eq) || {};
    ms.querySelectorAll('.msg').forEach(el => { const mine = el.classList.contains('me'), e = mine ? me : th;
      if (e.bb) { el.classList.add(e.bb); el.style.background = ''; } if (e.cf) el.classList.add('ft-' + e.cf.slice(3)); }); }
  window.chatSkin = chatSkin;
  /* fichas ganhas no app (cada um ganha as suas) */
  const FICHA = { missao: 2, dormir: 1, historia: 1, forcaD: 1 };
  const oe = window.earn;
  if (typeof oe === 'function') window.earn = function (k) { const r = oe.apply(this, arguments); if (r > 0 && FICHA[k]) { if (S.gx) { S.gx.tok = (S.gx.tok || 0) + FICHA[k]; S.gx.at = Date.now(); } else S.gxPend = (S.gxPend || 0) + FICHA[k]; save(); setTimeout(() => toast('+' + FICHA[k] + (FICHA[k] === 1 ? ' ficha' : ' fichas') + ' pro gacha'), 3400); } return r; };
  /* contador de reações enviadas (aparece no cartão) */
  const orx = window.sendRx;
  if (typeof orx === 'function') window.sendRx = function () { S.rxN = (S.rxN || 0) + 1; S.gx = S.gx || null; if (S.gx) S.gx.rxN = S.rxN; return orx.apply(this, arguments); };

  const devOf = L => L && L.bat && !L.paused ? { bat: L.bat, chg: !!L.chg, net: L.net || '', wifi: !!L.wifi, ts: L.ts || 0 } : null;
  const data = extra => Object.assign({ t: 'gData', gx: S.gx || null, add: S.gxPend || 0, start: S.start, theme: S.theme || 'auto', ms: window.msData ? msData() : null,
    me: { name: S.me, photo: S.photoMe || '', gen: S.gen || '', mood: gen(S.mood, 'me'), pet: petName(), rx: S.rxN || 0, dev: devOf(S.myPos), mus: window.musDados ? musDados('me') : null, slp: window.slpData ? slpData('me') : null },
    them: { name: S.them, photo: S.photoThem || '', gen: S.themGen || '', mood: gen(S.themMood, 'par'), pet: petName(), rx: (S.themGx && S.themGx.rxN) || 0, dev: devOf(S.themPos), mus: window.musDados ? musDados('them') : null, slp: window.slpData ? slpData('them') : null, gx: S.themGx || null } }, extra || {});

  /* cartão por cima de tudo */
  document.body.insertAdjacentHTML('beforeend', '<div id="mpOv" style="position:fixed;inset:0;z-index:9000;display:none"><iframe id="mpFrame" title="Perfil" style="width:100%;height:100%;border:0;background:transparent;color-scheme:normal" allowtransparency="true"></iframe></div>');
  let cardWho = null, cardReady = false;
  window.gxData = (x) => data(x);
  window.openProfile = who => { cardWho = who; const ov = $('mpOv'), f = $('mpFrame'); ov.style.display = 'block';
    if (!f.getAttribute('src')) { mtFrame(f, 'gacha.html?card=1'); return; } if (cardReady) f.contentWindow.postMessage(data({ card: who }), '*'); };
  let held = null;
  window.addEventListener('gxready', () => { if (!S.gx && held) { S.gx = Object.assign({}, held.gx, { rxN: S.rxN || 0 }); save(); } held = null; [$('gachaFrame'), $('mpFrame')].forEach(f => { try { if (f && f.getAttribute('src')) f.contentWindow.postMessage(data(), '*'); } catch (x) {} }); });
  const closeCard = () => { $('mpOv').style.display = 'none'; cardWho = null; };

  window.addEventListener('message', e => { const d = e.data || {}; const gf = $('gachaFrame'), mf = $('mpFrame');
    const from = gf && e.source === gf.contentWindow ? 'gacha' : mf && e.source === mf.contentWindow ? 'card' : null; if (!from) return;
    if (d.t === 'gHello') { if (from === 'card') { cardReady = true; e.source.postMessage(data({ card: cardWho }), '*'); } else e.source.postMessage(data(), '*'); }
    if (d.t === 'gSave' && d.gx && window.CLOUD && window.__gxReady !== true) { held = d; return; }
    if (d.t === 'gSave' && d.gx) { if (d.ack) S.gxPend = Math.max(0, (S.gxPend || 0) - d.ack); S.gx = Object.assign({}, d.gx, { rxN: S.rxN || 0 }, ['b100', 'b200', 'b100c', 'b100d', 'b200a'].reduce((o, k) => { if (S[k] || (S.gx && S.gx[k])) o[k] = 1; return o; }, {})); save(); try { applyTheme(); } catch (x) {} }
    if (d.t === 'gClose') closeCard(); if (d.t === 'gGo' && d.id === 'missoesdia') { closeCard(); go(d.id); }
    if (d.t === 'gRx') { closeCard(); try { sendRx('🥰 Carinho'); } catch (x) {} P('send'); }
    if (d.t === 'gVisual') { closeCard(); openGacha('cole'); }
  });
  /* abrir o gacha numa aba específica */
  window.openGacha = tabName => { go('gacha'); const f = $('gachaFrame'); if (!f) return; const send = () => { try { f.contentWindow.postMessage(data(), '*'); if (tabName) f.contentWindow.postMessage({ t: 'gTab', tab: tabName }, '*'); } catch (x) {} };
    if (f.contentDocument && f.contentDocument.readyState === 'complete' && f.getAttribute('src')) send(); else f.addEventListener('load', () => setTimeout(send, 300), { once: true }); };
  const oGo = window.go; window.go = function (id) { const r = oGo.apply(this, arguments); if (id === 'gacha') { const f = $('gachaFrame'); try { if (f && f.contentWindow && f.getAttribute('src')) f.contentWindow.postMessage(data(), '*'); } catch (x) {} } return r; };

  /* Menu: meu perfil e o perfil do parceiro */
  const pc = document.querySelector('#perfil .card');
  if (pc && !$('pfCards')) pc.insertAdjacentHTML('afterend', `<div class="grid2" id="pfCards">
    <button class="tile" style="background:var(--soft);color:var(--pri2);padding:14px" onclick="openGacha('perfil')"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 17c.8-2 2-3 3.5-3s2.7 1 3.5 3M15 10h3M15 14h3"/></svg><b>Meu perfil</b></button>
    <button class="tile" style="background:var(--lilsoft,#EEE6FF);color:var(--lil2,#6A3FD0);padding:14px" onclick="openProfile('them')"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg><b id="pfThemCard">Perfil</b></button></div>`);

  const prev = window.renderExtra2;
  window.renderExtra2 = function () { try { prev && prev(); } catch (e) { window.logErr && logErr('extra7', e); }
    try { chatSkin(); } catch (e) { window.logErr && logErr('chat', e); }
    try { const t = $('pfThemCard'); if (t) t.textContent = 'Perfil de ' + (S.them || 'teu amor'); if (cur !== 'home' && $('mpOv').style.display === 'block' && cur !== 'perfil') closeCard(); } catch (e) { window.logErr && logErr('perfil', e); } };
})();

/* ===== presente único: +100 fichas pra cada um (só no app instalado, uma vez por pessoa, marcado na nuvem) ===== */
(function () {
  const give = () => { try {
    if (!window.Android) return; if (window.CLOUD && window.__gxReady !== true) return;
    if (S.gx && S.gx.b100) { S.b100 = 1; return; } if (S.b100) return;
    S.b100 = 1; if (S.gx) { S.gx.tok = (S.gx.tok || 0) + 100; S.gx.b100 = 1; S.gx.at = Date.now(); } else S.gxPend = (S.gxPend || 0) + 100;
    save();
    setTimeout(() => toast('Presente: +100 fichas pro gacha! 🎁'), 1500);
  } catch (e) { window.logErr && logErr('b100', e); } };
  window.addEventListener('gxready', () => setTimeout(give, 800));
  setTimeout(give, 4000); setTimeout(give, 15000);
})();

/* ===== presente único (15/12/2026): +200 fichas pra cada um, mesmo esquema do +100 ===== */
(function () {
  const give = () => { try {
    if (!window.Android) return; if (window.CLOUD && window.__gxReady !== true) return;
    if (S.gx && S.gx.b200) { S.b200 = 1; return; } if (S.b200) return;
    S.b200 = 1; if (S.gx) { S.gx.tok = (S.gx.tok || 0) + 200; S.gx.b200 = 1; S.gx.at = Date.now(); } else S.gxPend = (S.gxPend || 0) + 200;
    save();
    setTimeout(() => toast('Presente: +200 fichas pro gacha! 🎁'), 2500);
  } catch (e) { window.logErr && logErr('b200', e); } };
  window.addEventListener('gxready', () => setTimeout(give, 1200));
  setTimeout(give, 5000); setTimeout(give, 16000);
})();

/* ===== presente único (18/12/2026): +100 fichas pra cada um, mesmo esquema do +100 ===== */
(function () {
  const give = () => { try {
    if (!window.Android) return; if (window.CLOUD && window.__gxReady !== true) return;
    if (S.gx && S.gx.b100c) { S.b100c = 1; return; } if (S.b100c) return;
    S.b100c = 1; if (S.gx) { S.gx.tok = (S.gx.tok || 0) + 100; S.gx.b100c = 1; S.gx.at = Date.now(); } else S.gxPend = (S.gxPend || 0) + 100;
    save();
    setTimeout(() => toast('Presente: +100 fichas pro gacha! 🎁'), 3500);
  } catch (e) { window.logErr && logErr('b100c', e); } };
  window.addEventListener('gxready', () => setTimeout(give, 1600));
  setTimeout(give, 6000); setTimeout(give, 17000);
})();

/* ===== presente único (22/12/2026, visual novo do Gatchan): +100 fichas pra cada um, mesmo esquema do +100 ===== */
(function () {
  const give = () => { try {
    if (!window.Android) return; if (window.CLOUD && window.__gxReady !== true) return;
    if (S.gx && S.gx.b100d) { S.b100d = 1; return; } if (S.b100d) return;
    S.b100d = 1; if (S.gx) { S.gx.tok = (S.gx.tok || 0) + 100; S.gx.b100d = 1; S.gx.at = Date.now(); } else S.gxPend = (S.gxPend || 0) + 100;
    save();
    setTimeout(() => toast('Gatchan de cara nova! Presente: +100 fichas 🎁'), 3500);
  } catch (e) { window.logErr && logErr('b100d', e); } };
  window.addEventListener('gxready', () => setTimeout(give, 2000));
  setTimeout(give, 7000); setTimeout(give, 18000);
})();

/* ===== presente único (ano novo 2027): +200 fichas pra cada um, até 31/01/2027, mesmo esquema do +100 ===== */
(function () {
  const give = () => { try {
    if (!window.Android || Date.now() > Date.parse('2027-02-01T00:00:00-03:00')) return; if (window.CLOUD && window.__gxReady !== true) return;
    if (S.gx && S.gx.b200a) { S.b200a = 1; return; } if (S.b200a) return;
    S.b200a = 1; if (S.gx) { S.gx.tok = (S.gx.tok || 0) + 200; S.gx.b200a = 1; S.gx.at = Date.now(); } else S.gxPend = (S.gxPend || 0) + 200;
    save();
    setTimeout(() => toast('Feliz ano novo! Presente: +200 fichas 🎁'), 3500);
  } catch (e) { window.logErr && logErr('b200a', e); } };
  window.addEventListener('gxready', () => setTimeout(give, 2000));
  setTimeout(give, 7000); setTimeout(give, 18000);
})();
