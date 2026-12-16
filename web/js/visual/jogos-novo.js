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
  const GAMES = [
    ['gartic', 'Desenha & Adivinha', P.pencil, 'soft', 'pri'], ['desenho', 'Desenho do casal', P.brush, 'lilsoft', 'lil2'], ['forca', 'Jogo da forca', P.hang, 'blue', 'blue2'],
    ['perguntas', 'Perguntas do dia', P.talk, 'peach', 'orange2'], ['missoes', 'Missões secretas', P.target, 'peach', 'orange2'], ['roleta', 'Roleta de encontros', P.wheel, 'green', 'green2'],
    ['gacha', 'Máquina de cápsulas', P.caps, 'soft', 'pri'], ['pet', 'Tchamagotchi', P.paw, 'green', 'green2']
  ];
  function deepInfo() { try { const D = window.DEEP; const now = D.now ? D.now() : new Date(); const k = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
      const ts = D.dayTalks(now), m = (S.dtMine || {})[k] || {}, tot = ts.reduce((a, t) => a + t.qs.length, 0), done = ts.reduce((a, t) => a + t.qs.filter(q => m[q.id] != null).length, 0);
      return { t: ts.map(t => t.n).join(' e '), tot, done }; } catch (e) { return { t: 'Dois papos por dia', tot: 0, done: 0 }; } }
  function draw() { const sc = $('jogos'); if (!sc) return; let box = $('jg3');
    if (!box) { sc.insertAdjacentHTML('afterbegin', '<div id="jg3" class="col" style="gap:18px"></div>'); box = $('jg3'); }
    [...sc.children].forEach(e => { if (e.id !== 'jg3') e.style.display = 'none'; });
    const di = deepInfo(), left = Math.max(0, di.tot - di.done);
    box.innerHTML = `<div class="jg3-hd"><h1>Jogos</h1><span class="jg3-coin" onclick="go('pet')"><i>T</i>${(S.coins || 0).toLocaleString('pt-BR')}</span></div>
      <div class="jg3-day"><svg aria-hidden="true" class="jg3-orb" width="200" height="200" viewBox="0 0 200 200"><ellipse cx="100" cy="100" rx="92" ry="52" fill="none" stroke="#fff" stroke-width="1.2" transform="rotate(-20 100 100)"/></svg>
        <span class="jg3-di">${SV(P.q, 26)}</span><span class="jg3-dt"><small>DESAFIO DO DIA</small><b>Deep Talk</b><span>${left ? left + (left === 1 ? ' pergunta' : ' perguntas') + ' pra hoje · ' + esc(di.t) : 'Feito hoje! Renova às 20h'}</span></span>
        <button onclick="go('deep')">${left ? 'Jogar' : 'Ver'}</button></div>
      <h2 class="jg3-h2">Jogar juntos</h2>
      <div class="jg3-g">${GAMES.map(([id, n, ic, bg, fg]) => { const v = (VEZ[id] || (() => 0))(); return `<button class="jg3-b" style="background:var(--${bg})" onclick="go('${id}')"><span class="jg3-bi" style="color:var(--${fg})">${SV(ic)}</span><span class="jg3-bt">${n}</span>${v ? `<em>${v > 9 ? '9+' : v}</em>` : ''}</button>`; }).join('')}</div>
      <button class="jg3-18" onclick="go('adulto')"><span class="jg3-li">${SV(P.lock, 20)}</span><span class="jg3-lt"><b>Área +18</b><small>Protegida por PIN</small></span><span style="color:var(--mut2)">${SV(P.chev, 18)}</span></button>`; }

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
  .jg3-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  .jg3-b{position:relative;height:96px;border:0;border-radius:20px;color:var(--fg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:8px 6px;font-family:inherit}
  .jg3-b:active{transform:scale(.96)}
  .jg3-bi{width:40px;height:40px;border-radius:13px;background:var(--glass);display:flex;align-items:center;justify-content:center}.jg3-bt{font-size:13px;font-weight:800;line-height:1.15;text-align:center}
  .jg3-b em{position:absolute;top:8px;right:8px;min-width:20px;height:20px;border-radius:10px;background:var(--pri);color:#fff;font-style:normal;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;padding:0 5px;border:2px solid var(--card)}
  .jg3-18{display:flex;align-items:center;gap:14px;width:100%;border:0;background:var(--card);border-radius:22px;padding:14px;box-shadow:var(--sh2);font-family:inherit;color:var(--fg);text-align:left}
  .jg3-li{width:44px;height:44px;border-radius:14px;background:#2B1B2E;color:#fff;display:flex;align-items:center;justify-content:center;flex:none}body.dark .jg3-li{background:#120E22}
  .jg3-lt{flex:1;display:flex;flex-direction:column;gap:1px}.jg3-lt b{font-size:16px;font-weight:900}.jg3-lt small{font-size:12.5px;font-weight:700;color:var(--mut)}`;
  document.head.appendChild(css);

  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { if (typeof cur === 'undefined' || cur === 'jogos') draw(); } catch (e) { window.logErr && logErr('jogos', e); } return r; };
  setTimeout(() => { try { draw(); } catch (e) {} }, 900);
})();
