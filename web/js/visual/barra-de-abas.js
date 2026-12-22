/* ===== Barra de abas nova (canvas 16/12): Mapa · Nós · Dia a dia · Jogos · Chat · Menu
   A aba ativa ganha uma bolinha rosa com o ícone branco.  O Pet fica dentro de Jogos. ===== */
(function () {
  const IC = {
    home: MTI.pin,
    nos: MTI.heart,
    dia: MTI.sun,
    jogos: MTI.game,
    chat: MTI.chat,
    perfil: MTI.user
  };
  const NEW = [['home', 'Mapa'], ['nos', 'Nós'], ['dia', 'Dia a dia'], ['jogos', 'Jogos'], ['chat', 'Chat'], ['perfil', 'Menu']];
  TABS.splice(0, TABS.length, ...NEW.map(([id, l]) => [id, l, '']));
  const tabs = document.getElementById('tabs');
  tabs.innerHTML = NEW.map(([id, l], i) => `<button class="tab" data-i="${i}" onclick="tab(${i})" aria-label="${l}"><span class="tb-i"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[id]}</svg></span><span>${l}</span></button>`).join('');
  const css = document.createElement('style');
  css.textContent = `#bubble{display:none!important}
  #tabbar{height:calc(84px + env(safe-area-inset-bottom))}#tabs{height:84px;padding:10px 8px 16px;box-sizing:border-box}
  #tabbar .tab{gap:3px;font-size:11px;font-weight:800;color:var(--mut2);font-family:inherit}
  #tabbar .tab svg{transform:none!important;stroke:currentColor!important;transition:none}
  #tabbar .tb-i{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;transition:background .25s,transform .25s}
  #tabbar .tab.on{color:var(--pri2);font-weight:900}#tabbar .tab.on .tb-i{background:var(--pri);color:#fff;box-shadow:0 6px 14px rgba(194,24,91,.35)}
  #tabbar .tab.on .tb-i svg{stroke-width:2.2}#tabbar .tab.pend .tb-i{position:relative}#tabbar .tab.pend:not(.on) .tb-i::after{content:'';position:absolute;top:5px;right:5px;width:9px;height:9px;border-radius:50%;background:var(--pri);border:2px solid var(--card)}#tabbar .tab:active .tb-i{transform:scale(.92)}`;
  document.head.appendChild(css);
  /* marca a aba da tela atual (inclusive telas abertas por cima, que não são abas) */
  const mark = () => { const i = TABS.findIndex(t => t[0] === cur); document.querySelectorAll('#tabbar .tab').forEach((b, j) => b.classList.toggle('on', j === i)); };
  /* registra quais telas abrem nos primeiros 10 s (vai no "Copiar diagnóstico") */
  const T0 = Date.now(), boot = [];
  /* bolinha no Dia a dia enquanto faltar alguma coisa hoje */
  const dot = () => { const b = document.querySelectorAll('#tabbar .tab')[TABS.findIndex(t => t[0] === 'dia')]; if (!b || !S.paired) return; let p = false; try { p = !!(window.hojePend && hojePend()); } catch (e) {} b.classList.toggle('pend', p); b.setAttribute('aria-label', p ? 'Dia a dia, tem coisa pra fazer hoje' : 'Dia a dia'); };
  const oRen = window.render; window.render = function () { const r = oRen.apply(this, arguments); dot(); return r; }; setInterval(dot, 60000); setTimeout(dot, 1500);
  const oShow = window.show; window.show = function (id) { if (Date.now() - T0 < 10000) { let w = ''; try { w = ((new Error().stack || '').split('\n')[2] || '').trim().replace(/^at\s+/, '').slice(0, 60); } catch (e) {} boot.push(((Date.now() - T0) / 1000).toFixed(1) + 's ' + id + ' ← ' + w); try { localStorage.setItem('mt_boot', JSON.stringify(boot)); } catch (e) {} } const r = oShow.apply(this, arguments); try { mark(); } catch (e) {} return r; };
  setTimeout(mark, 300);
})();
