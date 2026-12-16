/* ===== Menu no estilo novo (canvas 16/12): mesmo conteúdo de antes, só com visual novo.
   Perfil no topo (fotos, nome, código do casal, editar), seções em cartões que abrem e fecham,
   ícone em cada linha, chaves em rosa e "Desconectar e sair" em vermelho no fim. ===== */
(function () {
  const $ = id => document.getElementById(id);
  const SV = (d, w) => `<svg aria-hidden="true" width="${w || 19}" height="${w || 19}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const P = {
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>', cam: '<path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    pin: '<path d="M12 21s-6.5-5.8-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    clip: '<rect x="6" y="4" width="12" height="17" rx="2.5"/><path d="M9 4.5h6v2.5H9zM9 12h6M9 16h4"/>', shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>', paw: '<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.8"/><circle cx="15" cy="6.5" r="1.8"/><circle cx="18" cy="10.5" r="1.8"/><path d="M12.5 12c3 0 5 3.2 5 5.2 0 1.6-1.4 2.3-3 2-1-.2-1.4-.6-2-.6s-1 .4-2 .6c-1.6.3-3-.4-3-2 0-2 2-5.2 5-5.2z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2M9 9.5h.01M15 9.5h.01"/>', flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    bat: '<rect x="3" y="7.5" width="16" height="9" rx="2.5"/><path d="M21 10.5v3M6.5 10.5v3"/>', moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', chat: '<path d="M5 18.5l-1.5 3 4-1.6A9 9 0 1 0 3 12a8.9 8.9 0 0 0 2 5.6"/>',
    game: '<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 10.5v4M5.5 12.5h4"/>', home: '<path d="M4 11l8-6.5 8 6.5v8.5a1 1 0 0 1-1 1h-4.5v-5.5h-5v5.5H5a1 1 0 0 1-1-1z"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>', sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    down: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>', up: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19.5h14"/>', key: '<circle cx="8" cy="15" r="3.5"/><path d="M10.5 12.5 19 4M16 7l2.5 2.5"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>', out: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16.5 14.5 12 10 7.5M14.5 12H4"/>', dot: '<circle cx="12" cy="12" r="3.5"/>'
  };
  const MAP = [[/^meu nome/i, 'user'], [/meu perfil/i, 'user'], [/perfil de/i, 'heart'], [/widget/i, 'grid'], [/foto/i, 'cam'], [/data que/i, 'cal'], [/compartilhar loc/i, 'pin'], [/privacidade/i, 'eye'], [/diagn/i, 'clip'], [/permiss/i, 'shield'],
    [/fixa/i, 'bell'], [/pet/i, 'paw'], [/humor/i, 'smile'], [/chegada|lugares/i, 'flag'], [/bateria/i, 'bat'], [/sono|tema escuro|silêncio|não perturbe/i, 'moon'], [/carinho/i, 'heart'], [/^chat/i, 'chat'],
    [/jogos/i, 'game'], [/coisas do casal|casal/i, 'home'], [/tema/i, 'spark'], [/datas/i, 'cal'], [/som/i, 'sound'], [/exportar/i, 'down'], [/restaurar/i, 'up'], [/código/i, 'key']];
  const icFor = t => { const m = MAP.find(([r]) => r.test(t)); return P[m ? m[1] : 'dot']; };

  function icons() { document.querySelectorAll('#perfil .mn-box .li').forEach(li => { if (li.dataset.mi) return; li.dataset.mi = 1;
    li.querySelectorAll(':scope > .mut').forEach(m => { if (m.textContent.trim() === '›') { m.classList.add('mn-chev'); m.innerHTML = SV('<path d="M9 6l6 6-6 6"/>', 17); } });
    const sp = li.querySelector('span') || li, lab = ((sp.childNodes[0] && sp.childNodes[0].textContent) || sp.textContent).trim(); li.insertAdjacentHTML('afterbegin', `<span class="mi">${SV(icFor(lab))}</span>`); }); }

  function top() { const sc = $('perfil'); if (!sc || $('mnTop2')) return; const card = $('pfNames') && $('pfNames').closest('.card'); if (!card) return;
    /* perfil no topo igual ao canvas: minha foto, meu nome, código do casal e editar */
    card.style.display = 'none'; const pc = $('pfCards'); if (pc) pc.style.display = 'none';
    card.insertAdjacentHTML('beforebegin', `<h1 class="mn-ttl">Menu</h1><div class="mn-top2" id="mnTop2"><label class="mn-ph" id="mnPh"><input type="file" accept="image/*" style="display:none" onchange="setPhoto(this,'me')"></label>
      <div class="mn-tx"><b id="mnName"></b><span class="mn-code" id="mnCode"></span></div><button class="mn-ed" aria-label="Editar perfil" onclick="openGacha('perfil')">${SV(P.pen, 18)}</button></div>`);
    /* Meu perfil e Perfil dela viram linhas de "Você e o casal" */
    const box = document.querySelector('#mnSec_casal .card.mn-c'); if (box && !$('mnPfMe')) box.insertAdjacentHTML('beforeend', `<button class="li" id="mnPfMe" onclick="openGacha('perfil')"><span>Meu perfil no app</span><span class="mut">›</span></button><button class="li" id="mnPfThem" onclick="openProfile('them')"><span id="mnPfThemT">Perfil de ${esc(S.them || 'teu amor')}</span><span class="mut">›</span></button>`);
    /* "Desconectar e sair" vira botão vermelho no fim; o código do casal já aparece no topo */
    const out = sc.querySelector('[onclick="logout()"]'); if (out) { const bx = out.closest('.card'); bx.classList.add('mn-end'); out.classList.add('mn-out'); out.innerHTML = SV(P.out, 19) + '<span>Desconectar e sair</span>'; const cr = bx.querySelector('.li'); if (cr && cr !== out) cr.style.display = 'none'; } }

  function fill() { const c = $('mnCode'), pc = $('pfCode'); if (c && pc) c.textContent = 'Código do casal · ' + pc.textContent.trim();
    const n = $('mnName'); if (n) n.textContent = S.me || 'Você'; const t = $('mnPfThemT'); if (t) t.textContent = 'Perfil de ' + (S.them || 'teu amor');
    const ph = $('mnPh'); if (ph) { const u = S.photoMe && window.mtSrc ? mtSrc(S.photoMe) : S.photoMe; ph.style.backgroundImage = u ? `url('${u}')` : ''; ph.dataset.l = u ? '' : ((S.me || '?')[0] || '?').toUpperCase(); } }

  const css = document.createElement('style');
  css.textContent = `
  #perfil{gap:12px}.mn-ttl{margin:0 0 4px;font-size:26px;font-weight:900}
  .mn-top2{display:flex;align-items:center;gap:14px;padding:14px;border-radius:22px;background:var(--card);box-shadow:var(--sh2)}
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
})();
