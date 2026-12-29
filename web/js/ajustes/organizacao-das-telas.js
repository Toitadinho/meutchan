/* ===== Aba Jogos: os 3 mais usados em destaque, o resto em "Mais jogos" ===== */
(function () {
  const $ = id => document.getElementById(id);
  const idOf = b => { const o = b.getAttribute('onclick') || ''; const m = o.match(/go\('([^']+)'\)|openGacha\(/); return m ? (m[1] || 'gacha') : null; };
  /* conta quantas vezes cada tela é aberta */
  const oGo = window.go; if (typeof oGo === 'function') window.go = function (id) { try { S.useN = S.useN || {}; S.useN[id] = (S.useN[id] || 0) + 1; } catch (e) {} return oGo.apply(this, arguments); };
  let open = false;
  window.jgMore = () => { open = !open; arrange(); };
  const DEF = ['desenho', 'pet', 'gacha', 'roleta', 'forca', 'gartic', 'missu', 'historia', 'adulto'];
  function arrange() {
    const g = document.querySelector('#jogos .grid2'); if (!g) return;
    let more = $('jgMore'); if (!more) { g.insertAdjacentHTML('afterend', '<button id="jgMoreB" class="jg-mb" onclick="jgMore()"></button><div id="jgMore" class="grid2" style="display:none"></div>'); more = $('jgMore'); }
    const tiles = [...g.children, ...more.children].filter(b => b.id !== 'dtBig' && idOf(b));
    const use = S.useN || {}, vez = b => !!(window.jgTurn && jgTurn(idOf(b))), rank = b => { const id = idOf(b); return (vez(b) ? 1e7 : 0) + (use[id] || 0) * 100 - (DEF.indexOf(id) < 0 ? 50 : DEF.indexOf(id)); };
    const sorted = tiles.slice().sort((a, b) => rank(b) - rank(a)), nTop = Math.max(3, sorted.filter(vez).length), top = sorted.slice(0, nTop), rest = sorted.slice(nTop);
    top.forEach(b => { b.style.gridColumn = ''; g.appendChild(b); });
    if (top.length % 2 === 1) { top[top.length - 1].style.gridColumn = '1/-1'; top[top.length - 1].style.minHeight = '96px'; }
    rest.forEach(b => { b.style.gridColumn = ''; if (b.style.minHeight === '96px') b.style.minHeight = '140px'; more.appendChild(b); });
    more.style.display = open && rest.length ? 'grid' : 'none';
    const mb = $('jgMoreB'); mb.style.display = rest.length ? 'flex' : 'none';
    mb.innerHTML = (open ? 'Menos jogos' : 'Mais jogos (' + rest.length + ')') + `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${open ? 180 : 0}deg)"><path d="M6 9l6 6 6-6"/></svg>`;
  }
  /* ===== aba Nós: todos os atalhos no mesmo formato (ícone do mesmo tamanho, título e subtítulo) ===== */
  const SUB = { pedidos: 'um pro outro', humor: 'como cada um tá', listas: 'mercado e filmes', sono: 'noites de vocês' };
  function nosUniform() { const g = document.querySelector('#nos .grid2'); if (!g) return; { const d = document.getElementById('tileDatas'); if (d && g.firstElementChild !== d) g.prepend(d); }
    [...g.children].forEach(t => { if (!t.classList.contains('tile') || t.dataset.nu) return; const id = idOf(t) || ''; const ic = t.querySelector('svg'); if (!ic) return;
      const col = (ic.getAttribute('stroke') && ic.getAttribute('stroke') !== 'none') ? ic.getAttribute('stroke') : (ic.querySelector('[fill]:not([fill="none"])') || {}).getAttribute ? ic.querySelector('[fill]:not([fill="none"])').getAttribute('fill') : '';
      const b = t.querySelector('b'); const title = (b ? b.textContent : t.textContent).trim();
      let sub = t.querySelector('#tileDatasSub'); if (!sub) { const sp = [...t.querySelectorAll('span')].reverse().find(x => x !== b && x.textContent.trim() && x.textContent.trim() !== title && !x.querySelector('b')); sub = document.createElement('span'); sub.textContent = sp ? sp.textContent.trim() : (SUB[id] || ''); }
      const icv = ic.cloneNode(true); icv.setAttribute('width', '24'); icv.setAttribute('height', '24'); icv.removeAttribute('style');
      const bg = t.style.background || t.style.backgroundColor;
      const disp = t.style.display; t.innerHTML = ''; t.removeAttribute('style'); t.style.background = bg; t.style.display = disp; if (id === 'datas') t.style.gridColumn = '1/-1';
      const box = document.createElement('span'); box.className = 'nu-ic'; box.appendChild(icv);
      const tx = document.createElement('span'); tx.className = 'nu-tx'; const bb = document.createElement('b'); bb.textContent = title; sub.className = 'nu-sub'; sub.removeAttribute('style'); if (col) sub.style.color = col;
      tx.appendChild(bb); tx.appendChild(sub); t.appendChild(box); t.appendChild(tx); t.classList.add('nu'); t.dataset.nu = 1; }); }
  const css = document.createElement('style'); css.textContent = '#nos .grid2{grid-auto-rows:1fr}#nos .grid2 .tile.nu{flex-direction:row;align-items:center;justify-content:flex-start;gap:12px;padding:14px;min-height:78px;text-align:left}#nos .nu-ic{width:44px;height:44px;flex:0 0 44px;border-radius:14px;background:rgba(255,255,255,.72);display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.06)}#nos .nu-tx{display:flex;flex-direction:column;gap:2px;min-width:0}#nos .nu-tx b{font-size:15px;color:#3A2140}#nos .nu-sub{font-size:12px;font-weight:800;opacity:.8;line-height:1.25;white-space:normal}body.dark #nos .nu-ic{background:rgba(255,255,255,.14)}body.dark #nos .nu-tx b{color:inherit}.mn-h{display:flex;align-items:center;justify-content:space-between;width:100%;border:0;background:none;padding:14px 6px 6px;font-family:inherit;color:var(--pri2);font-size:13px;font-weight:900;letter-spacing:.4px;text-transform:uppercase}.mn-h svg{transition:transform .2s;transform:rotate(-90deg)}.mn-h.open svg{transform:none}.mn-box{display:flex;flex-direction:column;gap:10px}.mn-box .card{margin:0}.jg-mb{display:flex;align-items:center;justify-content:center;gap:6px;height:48px;border-radius:16px;border:2px dashed var(--line);background:transparent;color:var(--pri2);font-weight:900;font-size:15px;font-family:inherit;width:100%}'; document.head.appendChild(css);
  /* ===== Menu em seções (algumas recolhidas) ===== */
  const SECS = [['casal', 'Você e o casal', ['Meu nome', 'Me trate', 'Mudar minha foto', 'Data que começamos', 'Widgets e foto do casal'], true],
    ['local', 'Localização e privacidade', ['Compartilhar localização', '#locDiag', 'Música que tá tocando', 'Privacidade: o que meu amor vê', 'Permissões e funcionamento'], true],
    ['notif', 'Notificações', ['@notif', '#ngBox'], false],
    ['visual', 'Aparência e sons', ['Tema escuro', 'Tema do ano', 'Ver datas dos temas', 'Sons do app'], false],
    ['mem', 'Memórias e ajuda', ['#otaThem', 'Exportar nossas memórias', 'Restaurar de um backup', 'Voltar pra um dia anterior', 'Copiar diagnóstico', 'Limpar erros'], false]];
  window.mnT = k => { S.mnOpen = S.mnOpen || {}; S.mnOpen[k] = !mnIsOpen(k); save(); menuSections(); };
  const mnIsOpen = k => { const d = SECS.find(x => x[0] === k); return S.mnOpen && k in S.mnOpen ? S.mnOpen[k] : d[3]; };
  function menuSections() { const sc = $('perfil'); if (!sc) return; const main = [...sc.querySelectorAll(':scope > .card')].find(c => /Meu nome/.test(c.textContent)); if (!main && !$('mnSec_casal')) return;
    if (!$('mnSec_casal')) { main.insertAdjacentHTML('beforebegin', SECS.map(([k, t]) => `<button class="mn-h" id="mnH_${k}" onclick="mnT('${k}')"><span>${t}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="mn-box" id="mnSec_${k}"></div>`).join('')); }
    const allRows = [...sc.querySelectorAll('.li, #locDiag, #ngBox, #otaThem')];
    const first = el => (el.innerText || '').split('\n')[0].trim();
    SECS.forEach(([k, , items]) => { const box = $('mnSec_' + k); let card = box.querySelector(':scope > .card.mn-c'); if (!card) { box.insertAdjacentHTML('afterbegin', '<div class="card mn-c" style="padding:4px 16px"></div>'); card = box.querySelector(':scope > .card.mn-c'); }
      items.forEach(it => { let el = null;
        if (it === '@notif') { el = [...sc.querySelectorAll('.card')].find(c => !c.classList.contains('mn-c') && /NOTIFICAÇÕES/.test(c.textContent) && c.id !== 'ngBox'); if (el && el.parentNode !== box) box.appendChild(el); return; }
        if (it === '#ngBox') { el = $('ngBox'); if (el && el.parentNode !== box) box.appendChild(el); return; }
        if (it[0] === '#') el = $(it.slice(1)); else el = allRows.find(r => first(r) === it || first(r).startsWith(it));
        if (el && el.parentNode !== card) card.appendChild(el); });
      if (k === 'local') { const ld = $('locDiag'), sw = $('swLoc'); if (ld && sw) { const row = sw.closest('.li'); if (row && row.nextElementSibling !== ld) row.after(ld); } }
      const open = mnIsOpen(k); box.style.display = open ? '' : 'none'; $('mnH_' + k).classList.toggle('open', open);
      card.style.display = card.children.length ? '' : 'none'; });
    if (main && !main.querySelector('.li, label, button')) main.style.display = 'none'; }
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { if (typeof cur === 'undefined' || cur === 'jogos') arrange(); nosUniform(); if (typeof cur === 'undefined' || cur === 'perfil') menuSections(); } catch (e) { window.logErr && logErr('jogos', e); } return r; };
  setTimeout(() => { try { arrange(); nosUniform(); } catch (e) {} }, 500); setInterval(() => { try { if (typeof cur !== 'undefined' && cur === 'perfil') menuSections(); } catch (e) {} }, 2500);
})();
