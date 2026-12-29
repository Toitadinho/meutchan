/* ===== Menu no estilo novo (canvas 16/12): mesmo conteúdo de antes, só com visual novo.
   Perfil no topo (fotos, nome, código do casal, editar), seções em cartões que abrem e fecham,
   ícone em cada linha, chaves em rosa e "Desconectar e sair" em vermelho no fim. ===== */
(function () {
  const $ = id => document.getElementById(id);
  const SV = (d, w) => `<svg aria-hidden="true" width="${w || 19}" height="${w || 19}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const P = {
    user: MTI.user, cam: MTI.cam,
    cal: MTI.cal, grid: MTI.grid,
    pin: MTI.pin, eye: MTI.eye,
    clip: MTI.clip, shield: MTI.shield,
    bell: MTI.bell, paw: MTI.paw,
    smile: MTI.smile, flag: MTI.flag,
    bat: MTI.bat, moon: MTI.moon,
    heart: MTI.heart, chat: MTI.chat, mus: MTI.music || '<path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>',
    game: MTI.game, home: MTI.home,
    spark: MTI.spark, sound: MTI.sound,
    down: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>', up: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19.5h14"/>', key: MTI.key,
    pen: MTI.pen, out: MTI.out, trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10.5 11v5.5M13.5 11v5.5"/>', dot: '<circle cx="12" cy="12" r="3.5"/>'
  };
  const MAP = [[/^música que/i, 'mus'], [/^meu nome/i, 'user'], [/^me trate/i, 'smile'], [/meu perfil/i, 'user'], [/perfil de/i, 'heart'], [/widget/i, 'grid'], [/foto/i, 'cam'], [/data que/i, 'cal'], [/compartilhar loc/i, 'pin'], [/privacidade/i, 'eye'], [/diagn/i, 'clip'], [/limpar erros/i, 'trash'], [/permiss/i, 'shield'],
    [/avisos calmos/i, 'bell'], [/fixa/i, 'bell'], [/pet/i, 'paw'], [/humor/i, 'smile'], [/chegada|lugares/i, 'flag'], [/bateria/i, 'bat'], [/sono|tema escuro|silêncio|não perturbe/i, 'moon'], [/carinho/i, 'heart'], [/^chat/i, 'chat'],
    [/jogos/i, 'game'], [/coisas do casal|casal/i, 'home'], [/tema/i, 'spark'], [/datas/i, 'cal'], [/som/i, 'sound'], [/exportar/i, 'down'], [/restaurar/i, 'up'], [/código/i, 'key']];
  const icFor = t => { const m = MAP.find(([r]) => r.test(t)); return P[m ? m[1] : 'dot']; };

  function icons() { document.querySelectorAll('#perfil .mn-box .li').forEach(li => { if (li.dataset.mi) return; li.dataset.mi = 1;
    li.querySelectorAll(':scope > .mut').forEach(m => { if (m.textContent.trim() === '›') { m.classList.add('mn-chev'); m.innerHTML = SV('<path d="M9 6l6 6-6 6"/>', 17); } });
    const sp = li.querySelector('span') || li, lab = ((sp.childNodes[0] && sp.childNodes[0].textContent) || sp.textContent).trim(); li.insertAdjacentHTML('afterbegin', `<span class="mi">${SV(icFor(lab))}</span>`); }); }

  window.mnIcons = () => { try { icons(); } catch (e) {} };
  function top() { const sc = $('perfil'); if (!sc || $('mnTop2')) return; const card = $('pfNames') && $('pfNames').closest('.card'); if (!card) return;
    /* perfil no topo igual ao canvas: minha foto, meu nome, código do casal e editar */
    card.style.display = 'none'; const pc = $('pfCards'); if (pc) pc.style.display = 'none';
    card.insertAdjacentHTML('beforebegin', `<h1 class="mn-ttl">Menu</h1><div class="mn-top2" id="mnTop2"><div class="mn-pfw" id="mnPfW"><iframe id="mnPfFrame" title="Meu perfil" scrolling="no"></iframe></div>
      <div class="mn-pfb"><button class="mn-more" id="mnMore" onclick="mnPfToggle()"><span id="mnMoreT">Ver perfil completo</span>${SV('<path d="M6 9l6 6 6-6"/>', 18)}</button><button class="mn-ed" aria-label="Editar visual do perfil" onclick="openGacha('perfil')">${SV(P.pen, 18)}</button></div></div>`);
    if (window.mtFrame) mtFrame($('mnPfFrame'), 'gacha.html?menu=1'); else $('mnPfFrame').src = 'gacha.html?menu=1';
    /* Meu perfil e Perfil dela viram linhas de "Você e o casal" */
    const box = document.querySelector('#mnSec_casal .card.mn-c'); if (box && !$('mnPfMe')) box.insertAdjacentHTML('beforeend', `<div class="li" id="mnCodeRow"><span>Código do casal</span><span class="mut" id="mnCode" style="margin-left:auto"></span></div><button class="li" id="mnPfThem" onclick="openProfile('them')"><span id="mnPfThemT">Perfil de ${esc(S.them || 'teu amor')}</span><span class="mut">›</span></button>`);
    /* "Desconectar e sair" vira botão vermelho no fim; o código do casal já aparece no topo */
    const out = sc.querySelector('[onclick="logout()"]'); if (out) { const bx = out.closest('.card'); bx.classList.add('mn-end'); out.classList.add('mn-out'); out.innerHTML = SV(P.out, 19) + '<span>Desconectar e sair</span>'; const cr = bx.querySelector('.li'); if (cr && cr !== out) cr.style.display = 'none'; } }

  let pfH = 0, pfTop = 0, pfOpen = false;
  const pfSize = () => { const w = $('mnPfW'); if (!w || !pfH) return; w.style.height = (pfOpen ? pfH : Math.min(pfTop, pfH)) + 'px'; const f = $('mnPfFrame'); if (f) f.style.height = pfH + 'px';
    const t = $('mnMoreT'); if (t) t.textContent = pfOpen ? 'Mostrar menos' : 'Ver perfil completo'; const m = $('mnMore'); if (m) m.classList.toggle('open', pfOpen); w.classList.toggle('open', pfOpen); };
  window.mnPfToggle = () => { pfOpen = !pfOpen; pfSize(); };
  window.addEventListener('message', e => { const f = $('mnPfFrame'); if (!f || e.source !== f.contentWindow) return; const d = e.data || {};
    if (d.t === 'gHello' && window.gxData) f.contentWindow.postMessage(gxData(), '*');
    if (d.t === 'gMH') { pfH = d.h; pfTop = d.top; pfSize(); }
    if (d.t === 'gSave' && d.gx) { /* a prévia não muda nada; quem salva é o gacha */ } });
  let lastSent = '';
  const pfSync = () => { const f = $('mnPfFrame'); if (!f || !f.contentWindow || !window.gxData) return; const k = JSON.stringify([S.gx && S.gx.eq, S.gx && S.gx.me, S.me, S.photoMe && S.photoMe.length, S.mood]); if (k === lastSent) return; lastSent = k; try { f.contentWindow.postMessage(gxData(), '*'); } catch (e) {} };
  function fill() { pfSync(); const c = $('mnCode'), pc = $('pfCode'); if (c && pc) c.textContent = pc.textContent.trim();
 const t = $('mnPfThemT'); if (t) t.textContent = 'Perfil de ' + (S.them || 'teu amor');
  }

  const css = document.createElement('style');
  css.textContent = `
  #perfil{gap:12px}.mn-ttl{margin:0 0 4px;font-size:26px;font-weight:900}
  .mn-top2{display:flex;flex-direction:column;gap:10px}
  .mn-pfw{position:relative;height:250px;overflow:hidden;border-radius:28px;transition:height .35s cubic-bezier(.3,.9,.3,1)}
  .mn-pfw:not(.open)::after{content:"";position:absolute;left:0;right:0;bottom:0;height:36px;background:linear-gradient(transparent,var(--bg));pointer-events:none}
  .mn-pfw iframe{display:block;width:100%;height:600px;border:0;background:transparent}
  .mn-pfb{display:flex;gap:10px}.mn-more{flex:1;height:46px;border:0;border-radius:16px;background:var(--soft);color:var(--pri2);font-family:inherit;font-size:14.5px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:6px}
  .mn-more svg{transition:transform .3s}.mn-more.open svg{transform:rotate(180deg)}.mn-pfb .mn-ed{width:46px;height:46px;border-radius:16px}
  .mn-ph{width:60px;height:60px;flex:none;border-radius:50%;border:3px solid var(--soft);background:#B98AE0 center/cover;display:flex;align-items:center;justify-content:center;color:#fff;font-size:22px;font-weight:900}.mn-ph::after{content:attr(data-l)}
  .mn-top2 .mn-tx b{font-size:18px;font-weight:900}
  #perfil .mn-top{flex-direction:row!important;align-items:center!important;gap:14px;padding:14px!important;border-radius:22px;box-shadow:0 6px 20px rgba(194,24,91,.10)}
  #perfil .mn-top .pin{width:56px!important;height:56px!important;font-size:20px!important;border-width:3px!important}#perfil .mn-top #pfThem{margin-left:-18px!important}
  .mn-tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:5px;align-items:flex-start}.mn-tx #pfNames{font-size:18px!important}
  .mn-code{padding:4px 10px;border-radius:999px;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;font-size:11.5px!important;background:var(--lilsoft);color:var(--lil2);font-size:12px;font-weight:900}body.dark .mn-code,body.dark #perfil #pfCards .tile:nth-child(2){color:#B79CFF!important}
  .mn-tx .row{justify-content:flex-start!important;gap:5px}.mn-tx .chip{font-size:11px;padding:3px 8px}
  .mn-ed{width:40px;height:40px;border-radius:13px;border:0;background:var(--soft);color:var(--pri);display:flex;align-items:center;justify-content:center;flex:none}
  #perfil #pfCards{gap:10px}#perfil #pfCards .tile{border-radius:20px;min-height:76px;box-shadow:none}
  #perfil .mn-h{background:var(--card);border-radius:22px;height:52px;padding:0 16px;box-shadow:0 6px 20px rgba(194,24,91,.10);font-size:12px;letter-spacing:.08em;margin:0}
  #perfil .mn-h svg{stroke:var(--mut2)}#perfil .mn-h.open{border-radius:22px 22px 0 0;box-shadow:0 -2px 12px rgba(194,24,91,.05)}
  #perfil .mn-box{margin-top:-12px;gap:0;background:var(--card);border-radius:0 0 22px 22px;padding:0 16px 8px;box-shadow:0 10px 20px rgba(194,24,91,.10)}
  #perfil .mn-box .card{background:none;box-shadow:none;border-radius:0;padding:0!important}
  #perfil .mn-box .card>div:not(.li):first-child{font-size:11px!important;letter-spacing:.08em;color:var(--mut2)!important;margin:12px 0 2px!important}
  #perfil .mn-box .li{min-height:52px;border-bottom:0;border-top:1px solid rgba(150,100,140,.14);font-size:14.5px;padding:4px 0;gap:12px}
  #perfil .mn-box .card.mn-c>.li:first-child{border-top:0}
  #perfil .mn-box .li{width:100%;background:none;font-family:inherit;color:var(--fg);text-align:left;border-top:1px solid rgba(150,100,140,.14)!important;border-bottom:0!important;border-left:0;border-right:0;border-radius:0}
  #perfil .mn-box .li>.mi+span{flex:1 1 auto;min-width:0}#perfil .mn-box .li>span:not(.mi):not(:nth-child(2)){flex:0 0 auto}#perfil .mn-box .li .mut{font-weight:700}
  #perfil .mn-box .li>.mut:last-child{color:var(--mut2);margin-left:auto;display:flex}
  .mi{width:36px;height:36px;border-radius:12px;background:var(--soft);color:var(--pri);display:flex!important;align-items:center;justify-content:center;flex:0 0 36px!important}
  #perfil .mn-box .field{max-width:160px;height:40px;border:0!important;background:none!important;text-align:right;color:var(--mut);font-size:13.5px;font-weight:800;padding:0 2px;box-shadow:none}
  #perfil .mn-box select.field{direction:rtl;-webkit-appearance:none;appearance:none;padding-right:16px;background:none!important}
  #perfil .mn-box .field+.mut,#perfil .mn-box .li>.field:last-child{margin-left:auto}
  #perfil .mn-box input[type=date].field::-webkit-calendar-picker-indicator{opacity:.45}
  #perfil .mn-end{background:none;box-shadow:none;padding:0!important;margin-top:4px}
  .mn-out{display:flex!important;align-items:center;justify-content:center;gap:10px;height:54px;border-radius:20px!important;background:var(--card)!important;color:#D23A3A!important;font-weight:900;font-size:15px;box-shadow:0 6px 20px rgba(194,24,91,.10);text-align:center!important;width:100%}
  body.dark .mn-out{color:#FF7A7A!important}`;
  document.head.appendChild(css);

  const run = () => { try { top(); icons(); fill(); setTimeout(() => { try { icons(); } catch (e) {} }, 60); } catch (e) { window.logErr && logErr('menu', e); } };
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; if (typeof cur === 'undefined' || cur === 'perfil') run(); return r; };
  setTimeout(run, 800);
  /* aplica já na abertura, pra não aparecer o visual antigo por um instante */
  try { top(); icons(); } catch (e) {}
})();
