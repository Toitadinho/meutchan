/* ===== Tela Jogos nova (canvas 16/12)
   título + saldo de moedas, card "Desafio do dia" (Deep Talk) no degradê com o botão Jogar,
   "Jogar juntos" em grade de 3 com bolinha quando é tua vez, e a Área +18 numa faixa com cadeado. ===== */
(function () {
  const $ = id => document.getElementById(id);
  const SV = (d, w, sw) => `<svg aria-hidden="true" width="${w || 21}" height="${w || 21}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 2}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const P = {
    q: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.9-1.1 1.6v.3M12 16.8h.01"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>', brush: '<path d="M14.5 4.5l5 5L10 19H5v-5z"/><path d="M12 7l5 5"/>',
    hang: '<path d="M5 21h8M8 21V4h7v3"/><circle cx="15" cy="9.5" r="2"/><path d="M15 11.5v4M13 18l2-2.5 2 2.5M13 13.5h4"/>',
    talk: '<path d="M4 5h11v8H8l-4 3z"/><path d="M15 9h5v8l-3-2h-6v-2"/>', target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6"/>',
    wheel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.8"/><path d="M12 3.5v6.7M12 13.8v6.7M3.5 12h6.7M13.8 12h6.7M6 6l4.7 4.7M13.3 13.3 18 18M6 18l4.7-4.7M13.3 10.7 18 6"/>',
    caps: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h5.5M15 12h5.5"/><circle cx="12" cy="12" r="3"/>',
    paw: '<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.8"/><circle cx="15" cy="6.5" r="1.8"/><circle cx="18" cy="10.5" r="1.8"/><path d="M12.5 12c3 0 5 3.2 5 5.2 0 1.6-1.4 2.3-3 2-1-.2-1.4-.6-2-.6s-1 .4-2 .6c-1.6.3-3-.4-3-2 0-2 2-5.2 5-5.2z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>', chev: '<path d="M9 6l6 6-6 6"/>'
  };
  const myId = () => (window.CLOUD ? S.uid : 'me') || 'me';
  /* quantas coisas esperam por você em cada jogo (vira a bolinha com número) */
  const VEZ = {
    gartic: () => ((S.gartic || {}).inbox || []).filter(x => x.st === 'aberta').length,
    forca: () => ((S.forca || {}).ch || []).filter(c => c.st === 'jogando' && c.by !== myId()).length,
    desenho: () => { const ev = (S.themEv || []).filter(e => e.k === 'draw').slice(-1)[0]; return ev && Date.now() - ev.at < 30 * 6e4 ? 1 : 0; },
    gacha: () => 0, pet: () => 0, perguntas: () => 0, missoes: () => 0, roleta: () => 0
  };
  /* ícones dos jogos: traço + preenchimento suave na cor do jogo */
  const D = (d) => `<svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const F = 'fill="currentColor" fill-opacity=".18"';
  const ICG = {
    gartic: D(`<path d="M3.5 18.5c2.5-3.5 4.5 1.5 7.5-2" />`+`<path d="M15 3.8l3.2 3.2-7.7 7.7-3.7.5.5-3.7z" ${F}/>`+`<path d="M18.2 13.5a2 2 0 1 1 2.6 1.9c-.4.1-.6.5-.6.9M20.2 19h.01"/>`),
    desenho: D(`<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2s-.9-1.4-.9-2.4.9-1.6 2-1.6h1.9A4 4 0 0 0 21 11c0-4.4-4-8-9-8z" ${F}/>`+`<circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7" r="1.2" fill="currentColor"/><circle cx="15.5" cy="7.5" r="1.2" fill="currentColor"/>`),
    forca: D(`<path d="M4 21h9M7 21V3h8v3"/><circle cx="15" cy="8.6" r="2.3" ${F}/><path d="M15 10.9v4.4M12.8 12.8h4.4M13.4 18.4l1.6-3.1 1.6 3.1"/>`),
    perguntas: D(`<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3h8A2.5 2.5 0 0 1 16 5.5v5a2.5 2.5 0 0 1-2.5 2.5H8.2L4.5 16v-3.2A2.5 2.5 0 0 1 3 10.5z" ${F}/><path d="M8.2 6.6a1.4 1.4 0 1 1 1.9 1.3c-.4.2-.7.5-.7 1M9.4 10.6h.01"/><path d="M18.5 8.6A2.5 2.5 0 0 1 21 11.1v4a2.5 2.5 0 0 1-2 2.4V21l-3.4-3.4H12a2.5 2.5 0 0 1-2-1"/>`),
    roleta: D(`<circle cx="12" cy="13.5" r="7.8" ${F}/><path d="M12 5.7v15.6M4.2 13.5h15.6M6.5 8l11 11M17.5 8l-11 11"/><circle cx="12" cy="13.5" r="1.8" fill="currentColor"/><path d="M10 2.5h4L12 5.5z" fill="currentColor"/>`),
    gacha: D(`<circle cx="12" cy="8.5" r="5.8" ${F}/><circle cx="10" cy="7.5" r="1.4"/><circle cx="14" cy="9.6" r="1.4"/><path d="M6.5 14.3h11v6.2a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z"/><circle cx="10" cy="17.9" r="1.4"/><path d="M14 17h2.2v2H14z"/>`),
    pet: D(`<path d="M12 2.8c4 0 7.2 5 7.2 10.2a7.2 7.2 0 0 1-14.4 0C4.8 7.8 8 2.8 12 2.8z" ${F}/><rect x="8.6" y="9.2" width="6.8" height="5.4" rx="1.4"/><path d="M10.6 11.4h.01M13.4 11.4h.01"/><circle cx="9.6" cy="17.6" r=".9" fill="currentColor"/><circle cx="12" cy="18.3" r=".9" fill="currentColor"/><circle cx="14.4" cy="17.6" r=".9" fill="currentColor"/>`),
    fazenda: D(`<path d="M3.5 10.5 12 4l8.5 6.5V20h-17z" ${F}/><path d="M9 20v-5.5h6V20M9 14.5l6 5.5M15 14.5 9 20M10 9.5h4"/>`),
    lontra: D(`<path d="M5.5 9.5a6.5 6.2 0 0 1 13 0V14a6.5 6 0 0 1-13 0z" ${F}/><circle cx="6.2" cy="6.6" r="1.6"/><circle cx="17.8" cy="6.6" r="1.6"/><circle cx="9.5" cy="11" r=".9" fill="currentColor"/><circle cx="14.5" cy="11" r=".9" fill="currentColor"/><path d="M11 13.4h2l-1 1.1z" fill="currentColor"/><path d="M12 14.5v1.2M10.3 16.3c.9.6 2.5.6 3.4 0M3 13.3l3 .4M3.3 15.6l2.8-.6M21 13.3l-3 .4M20.7 15.6l-2.8-.6"/>`)
  };
  /* Lumi: bichinho de orelhas de folha e anteninha */
  const GAMES = [
    ['gartic', 'Desenha & Adivinha', 'soft', 'pri'], ['desenho', 'Desenho do casal', 'lilsoft', 'lil2'], ['forca', 'Jogo da forca', 'blue', 'blue2'],
    ['perguntas', 'Perguntas do dia', 'peach', 'orange2'], ['roleta', 'Roleta', 'green', 'green2'], ['gacha', 'Gatchan', 'soft', 'pri'], ['pet', 'Tchamagotchi', 'green', 'green2'], ['lontra', 'Lontrinha', 'peach', 'orange2'], ['fazenda', 'Nosso Sítio', 'green', 'green2']
  ];
  /* ordem escolhida pelo casal (botão Organizar) */
  const order = () => { const o = Array.isArray(S.jgOrder) ? S.jgOrder : []; return GAMES.slice().sort((a, b) => { const ia = o.indexOf(a[0]), ib = o.indexOf(b[0]); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); }); };
  let editing = false;
  window.jgEdit = () => { editing = !editing; draw(); };
  window.jgMove = (id, d) => { const L = order().map(g => g[0]), i = L.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; S.jgOrder = L; save(); draw(); };
  function deepInfo() { try { const D = window.DEEP; const now = D.now ? D.now() : new Date(); const k = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
      const ts = D.dayTalks(now), m = (S.dtMine || {})[k] || {}, tot = ts.reduce((a, t) => a + t.qs.length, 0), done = ts.reduce((a, t) => a + t.qs.filter(q => m[q.id] != null).length, 0);
      return { t: ts.map(t => t.n).join(' e '), tot, done }; } catch (e) { return { t: 'Dois papos por dia', tot: 0, done: 0 }; } }
  function draw() { const sc = $('jogos'); if (!sc) return; let box = $('jg3');
    if (!box) { sc.insertAdjacentHTML('afterbegin', '<div id="jg3" class="col" style="gap:18px"></div>'); box = $('jg3'); }
    [...sc.children].forEach(e => { if (e.id !== 'jg3') e.style.display = 'none'; });
    const di = deepInfo(), left = Math.max(0, di.tot - di.done);
    box.innerHTML = `<div class="jg3-hd"><h1>Jogos</h1></div>
      <div class="jg3-day"><svg aria-hidden="true" class="jg3-orb" width="200" height="200" viewBox="0 0 200 200"><ellipse cx="100" cy="100" rx="92" ry="52" fill="none" stroke="#fff" stroke-width="1.2" transform="rotate(-20 100 100)"/></svg>
        <span class="jg3-di">${SV(P.q, 26)}</span><span class="jg3-dt"><small>DESAFIO DO DIA</small><b>Deep Talk</b><span>${left ? left + (left === 1 ? ' pergunta' : ' perguntas') + ' pra hoje · ' + esc(di.t) : 'Feito hoje! Renova às 20h'}</span></span>
        <button onclick="go('deep')">${left ? 'Jogar' : 'Ver'}</button></div>
      <div class="jg3-sh"><h2 class="jg3-h2">Jogar juntos</h2><button class="jg3-org${editing ? ' on' : ''}" onclick="jgEdit()">${editing ? 'Pronto' : SV('<path d="M4 7h16M4 12h16M4 17h16"/>', 16) + 'Organizar'}</button></div>
      ${editing ? '<div class="jg3-tip">Usa as setinhas pra mudar a ordem dos jogos</div>' : ''}
      <div class="jg3-g${editing ? ' ed' : ''}">${order().map(([id, n, bg, fg], k, A) => { const v = (VEZ[id] || (() => 0))(); return `<div class="jg3-w"><button class="jg3-b" style="background:var(--${bg})" onclick="${editing ? '' : `go('${id}')`}"><span class="jg3-bi" style="color:var(--${fg})">${ICG[id] || ''}</span><span class="jg3-bt">${n}</span>${v && !editing ? `<em>${v > 9 ? '9+' : v}</em>` : ''}</button>${editing ? `<span class="jg3-mv"><button aria-label="Mover pra trás" ${k === 0 ? 'disabled' : ''} onclick="jgMove('${id}',-1)">${SV('<path d="M15 6l-6 6 6 6"/>', 16, 2.4)}</button><button aria-label="Mover pra frente" ${k === A.length - 1 ? 'disabled' : ''} onclick="jgMove('${id}',1)">${SV('<path d="M9 6l6 6-6 6"/>', 16, 2.4)}</button></span>` : ''}</div>`; }).join('')}</div>
      <button class="jg3-18" onclick="go('adulto')"><svg aria-hidden="true" class="jg3-18o" width="220" height="220" viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" fill="none" stroke="#FF5C8A" stroke-width="1" stroke-dasharray="2 6"/><circle cx="110" cy="110" r="70" fill="none" stroke="#FF5C8A" stroke-width="1"/></svg>
        <span class="jg3-18i">${SV('<path d="M12 21c-4.2 0-7-2.9-7-6.8 0-3.5 2.4-5.6 3.8-8 .4 1.7 1.5 2.8 2.5 3.3C11 6.2 12.8 3.8 15 2.5c-.3 2.9 1 4.6 2.3 6.3 1 1.4 1.7 3 1.7 5.2 0 4.1-2.8 7-7 7z" fill="currentColor" fill-opacity=".22"/><path d="M12 21c-1.8 0-3-1.3-3-3 0-1.8 1.4-2.9 2.2-4.3.9 1.1 3.8 2.1 3.8 4.6 0 1.6-1.3 2.7-3 2.7z" fill="currentColor"/>', 28, 1.8)}</span>
        <span class="jg3-18t"><small>SÓ PRA VOCÊS DOIS</small><b>Área +18</b><span>Dados, verdade ou desafio, missões secretas e mais</span></span>
        <span class="jg3-18b">${SV('<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>', 16, 2.2)}Entrar</span></button>`; }

  const css = document.createElement('style');
  css.textContent = `
  .jg3-hd{display:flex;align-items:center;justify-content:space-between}.jg3-hd h1{font-size:30px}
  .jg3-coin{display:flex;align-items:center;gap:7px;height:38px;padding:0 14px 0 8px;border-radius:999px;background:var(--card);box-shadow:var(--sh3);font-size:16px;font-weight:900}
  .jg3-coin i{width:24px;height:24px;border-radius:50%;background:#FFC83D;color:#7A4D00;font-style:normal;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 -2px 0 #E0A100}
  .jg3-day{position:relative;overflow:hidden;border-radius:26px;padding:18px;background:linear-gradient(135deg,#3A1F5C 0%,#7A2A6E 55%,#E6336E 100%);color:#fff;box-shadow:0 12px 28px rgba(122,42,110,.30);display:flex;align-items:center;gap:14px}
  .jg3-orb{position:absolute;right:-40px;top:-40px;opacity:.3}
  .jg3-di{width:56px;height:56px;border-radius:18px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;flex:none;position:relative}
  .jg3-dt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;position:relative}.jg3-dt small{font-size:11px;font-weight:900;letter-spacing:.1em;color:#FFD3E1}.jg3-dt b{font-size:20px;font-weight:900}.jg3-dt span{font-size:12.5px;font-weight:800;color:#FFE3EC;line-height:1.3}
  .jg3-day button{position:relative;border:0;background:#fff;color:#C2185B;font-family:inherit;font-weight:900;font-size:15px;height:42px;padding:0 18px;border-radius:14px;flex:none}
  .jg3-h2{font-size:20px!important;margin:4px 0 -6px!important}
  .jg3-sh{display:flex;align-items:center;justify-content:space-between;margin:4px 0 -6px}.jg3-sh .jg3-h2{margin:0!important}
  .jg3-org{display:flex;align-items:center;gap:6px;height:34px;padding:0 13px;border:0;border-radius:999px;background:var(--card);color:var(--pri2);font-family:inherit;font-size:13px;font-weight:900;box-shadow:var(--sh3)}.jg3-org.on{background:var(--pri);color:#fff;box-shadow:0 3px 0 var(--pri2)}
  .jg3-tip{font-size:12.5px;font-weight:800;color:var(--mut);margin-bottom:-6px}
  .jg3-w{position:relative;display:flex;flex-direction:column}.jg3-w .jg3-b{width:100%}
  .jg3-g.ed .jg3-b{animation:jgW .5s ease-in-out infinite alternate;outline:2px dashed var(--line);outline-offset:-2px}@keyframes jgW{from{transform:rotate(-1.2deg)}to{transform:rotate(1.2deg)}}
  .jg3-mv{display:flex;justify-content:center;gap:8px;margin-top:6px}.jg3-mv button{width:36px;height:28px;border:0;border-radius:10px;background:var(--card);color:var(--pri2);box-shadow:var(--sh3);display:flex;align-items:center;justify-content:center}.jg3-mv button:disabled{opacity:.3}
  .jg3-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  .jg3-b{position:relative;height:96px;border:0;border-radius:20px;color:var(--fg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:8px 6px;font-family:inherit}
  .jg3-b:active{transform:scale(.96)}
  .jg3-bi{width:50px;height:50px;border-radius:16px!important;border-radius:13px;background:var(--glass);display:flex;align-items:center;justify-content:center}.jg3-bt{font-size:13px;font-weight:800;line-height:1.15;text-align:center}
  .jg3-b em{position:absolute;top:8px;right:8px;min-width:20px;height:20px;border-radius:10px;background:var(--pri);color:#fff;font-style:normal;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;padding:0 5px;border:2px solid var(--card)}
  .jg3-18{position:relative;overflow:hidden;display:flex;align-items:center;gap:14px;width:100%;border:0;border-radius:26px;padding:18px;font-family:inherit;color:#fff;text-align:left;
    background:radial-gradient(120% 140% at 100% 0%,#B3123F 0%,rgba(179,18,63,0) 55%),linear-gradient(135deg,#12060E 0%,#3A0A22 55%,#6E0F2E 100%);box-shadow:0 12px 28px rgba(110,15,46,.38),inset 0 0 0 1px rgba(255,92,138,.18)}
  .jg3-18:active{transform:scale(.985)}
  .jg3-18o{position:absolute;right:-60px;top:-70px;opacity:.35}
  .jg3-18i{width:56px;height:56px;border-radius:18px;background:rgba(255,92,138,.16);color:#FF6B95;display:flex;align-items:center;justify-content:center;flex:none;position:relative;box-shadow:inset 0 0 0 1px rgba(255,92,138,.35)}
  .jg3-18t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;position:relative}.jg3-18t small{font-size:11px;font-weight:900;letter-spacing:.1em;color:#FF8FB0}.jg3-18t b{font-size:20px;font-weight:900}.jg3-18t span{font-size:12.5px;font-weight:700;color:#F2C7D5;line-height:1.3}
  .jg3-18b{position:relative;display:flex;align-items:center;gap:6px;height:40px;padding:0 14px;border-radius:14px;background:#FF3D73;color:#fff;font-size:14px;font-weight:900;flex:none;box-shadow:0 4px 0 #9E1440}`;
  document.head.appendChild(css);

  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { if (typeof cur === 'undefined' || cur === 'jogos') draw(); } catch (e) { window.logErr && logErr('jogos', e); } return r; };
  setTimeout(() => { try { draw(); } catch (e) {} }, 900);
  /* aplica já na abertura, pra não aparecer o visual antigo por um instante */
  try { draw(); } catch (e) {}
})();
