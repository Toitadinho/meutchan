/* ===== Barra de abas nova (canvas 16/12): Mapa · Nós · Jogos · Chat · Menu
   A aba ativa ganha uma bolinha rosa com o ícone branco.  O Pet fica dentro de Jogos. ===== */
(function () {
  const IC = {
    home: '<path d="M12 21s-6.5-5.8-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    nos: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    jogos: '<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r="0.9" fill="currentColor"/><circle cx="17.5" cy="13.8" r="0.9" fill="currentColor"/>',
    chat: '<path d="M5 18.5l-1.5 3 4-1.6A9 9 0 1 0 3 12a8.9 8.9 0 0 0 2 5.6"/>',
    perfil: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>'
  };
  const NEW = [['home', 'Mapa'], ['nos', 'Nós'], ['jogos', 'Jogos'], ['chat', 'Chat'], ['perfil', 'Menu']];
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
  #tabbar .tab.on .tb-i svg{stroke-width:2.2}#tabbar .tab:active .tb-i{transform:scale(.92)}`;
  document.head.appendChild(css);
  /* marca a aba da tela atual (inclusive telas abertas por cima, que não são abas) */
  const mark = () => { const i = TABS.findIndex(t => t[0] === cur); document.querySelectorAll('#tabbar .tab').forEach((b, j) => b.classList.toggle('on', j === i)); };
  /* registra quais telas abrem nos primeiros 10 s (vai no "Copiar diagnóstico") */
  const T0 = Date.now(), boot = [];
  const oShow = window.show; window.show = function (id) { if (Date.now() - T0 < 10000) { let w = ''; try { w = ((new Error().stack || '').split('\n')[2] || '').trim().replace(/^at\s+/, '').slice(0, 60); } catch (e) {} boot.push(((Date.now() - T0) / 1000).toFixed(1) + 's ' + id + ' ← ' + w); try { localStorage.setItem('mt_boot', JSON.stringify(boot)); } catch (e) {} } const r = oShow.apply(this, arguments); try { mark(); } catch (e) {} return r; };
  setTimeout(mark, 300);
})();
