/* ===== Jogo da forca: sozinho ou desafiando o parceiro ===== */
(function () {
  const P = (n, a) => window.SFX && SFX.play(n, a);
  const back = (document.querySelector('#desenho .top') || {}).firstElementChild, BB = back ? back.outerHTML : '';
  const MAX = 6, ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const base = ch => ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const isL = ch => /[a-z]/.test(base(ch));
  const myId = () => (window.CLOUD ? S.uid : 'me') || 'me';
  if (window.EARN) { EARN.forca = [10, 3, 'Ganhou na forca']; EARN.forcaD = [20, 3, 'Acertou o desafio da forca']; }

  /* ---------- telas ---------- */
  const tile = `<button class="tile" id="tileForca" style="background:#E8F1FF;min-height:140px;align-items:flex-start;padding:16px;justify-content:space-between" onclick="go('forca')"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1F5FB5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21h9"/><path d="M7 21V3h9v3"/><circle cx="16" cy="9" r="2.4"/><path d="M16 11.5v4.5M16 13l-2 1.6M16 13l2 1.6"/></svg><span style="text-align:left"><b style="font-size:16px">Jogo da forca</b><br><span style="color:#1F5FB5">Sozinho ou desafio</span></span></button>`;
  const gJ = document.querySelector('#jogos .grid2');
  if (gJ && !$('tileForca')) { const ad = gJ.querySelector(`[onclick="go('adulto')"]`); ad ? ad.insertAdjacentHTML('beforebegin', tile) : gJ.insertAdjacentHTML('beforeend', tile); }
  const css = document.createElement('style');
  css.textContent = `#fcKb{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
  #fcKb button{height:44px;border-radius:12px;border:0;background:var(--card);color:var(--fg);font-weight:900;font-size:17px;box-shadow:var(--shadow);text-transform:uppercase}
  #fcKb button.ok{background:#25A35A;color:#fff;box-shadow:none}#fcKb button.no{background:var(--field);color:var(--mut);box-shadow:none;text-decoration:line-through}
  .fcW{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 14px;width:100%}.fcG{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--cg,4px);max-width:100%}
  .fcC{width:var(--cw,24px);height:calc(var(--cw,24px) * 1.42);border-bottom:3px solid var(--pri2);display:flex;align-items:flex-end;justify-content:center;font-size:calc(var(--cw,24px) * .92);font-weight:900;text-transform:uppercase;padding-bottom:2px}
  .fcC.miss{color:#C2185B;border-color:#C2185B}.fcC.sym{border:0}
  .fcCat{border:0;border-radius:14px;padding:8px 12px;font-weight:800;font-size:13px;background:var(--field);color:var(--fg)}.fcCat.on{background:var(--pri);color:#fff}
  #fcSvg .pt{transition:opacity .25s}`;
  document.head.appendChild(css);
  if (!$('forca')) document.querySelector('#jogos').insertAdjacentHTML('afterend', `
  <section class="screen" id="forca" style="gap:14px"><div class="top" style="margin:0">${BB}<h1>Jogo da forca</h1></div>
    <div class="card col" style="gap:10px"><b style="font-size:16px">Jogar sozinho</b><div class="mut" style="font-size:13px">Palavra sorteada do tema. Ganhou, ganha moedas pro pet.</div>
      <div id="fcCats" style="display:flex;flex-wrap:wrap;gap:6px"></div><button class="btn" onclick="fcSolo()">Jogar</button><div class="mut" id="fcStats" style="font-size:12px;text-align:center"></div></div>
    <div class="card col" style="gap:10px"><b style="font-size:16px" id="fcDesTit">Desafiar</b><div class="mut" style="font-size:13px">Escreve uma palavra ou frase. Só aparece pra ele(a) com os tracinhos.</div>
      <input class="field" id="fcWord" maxlength="40" placeholder="Palavra secreta" autocomplete="off" autocapitalize="none">
      <input class="field" id="fcHint" maxlength="60" placeholder="Dica (opcional)"><button class="btn" onclick="fcSend()">Mandar desafio</button></div>
    <h2>Desafios pra você</h2><div class="col" id="fcIn"></div>
    <h2>Teus desafios</h2><div class="col" id="fcOut"></div>
  </section>
  <section class="screen" id="forcaPlay" style="gap:12px"><div class="top" style="margin:0">${BB}<h1 id="fcTit">Forca</h1></div>
    <div class="card" style="text-align:center;padding:12px"><div class="mut" style="font-size:13px;font-weight:800" id="fcInfo"></div>
      <svg id="fcSvg" viewBox="0 0 200 170" style="width:min(62vw,240px);display:block;margin:6px auto 0" aria-hidden="true"></svg>
      <div style="font-size:13px;font-weight:900;color:var(--pri2)" id="fcLeft"></div></div>
    <div class="fcW" id="fcWordV"></div>
    <div id="fcRes"></div>
    <div id="fcKb"></div>
  </section>`);

  /* ---------- estado ---------- */
  let cat = 'Tudo', fp = null;
  const box = () => { S.forca = S.forca && Array.isArray(S.forca.ch) ? S.forca : { ch: [] }; return S.forca; };
  const game = () => fp && (fp.kind === 'solo' ? S.forcaSolo : box().ch.find(x => x.id === fp.id));
  const errs = g => g.g.split('').filter(l => !base(g.word).includes(l)).length;
  const won = g => g.word.split('').filter(isL).every(ch => g.g.includes(base(ch)));
  if (!window.CLOUD && !box().ch.length) { box().ch.push({ id: 1, by: 'them', word: 'praia', hint: 'onde a gente quer ir nas férias', g: '', st: 'jogando', at: Date.now() }); save(); }

  window.fcSolo = () => { const GT = window.GT || {}, keys = Object.keys(GT), k = cat === 'Tudo' ? keys[Math.floor(Math.random() * keys.length)] : cat, L = GT[k] || ['amor'];
    S.forcaSolo = { word: window.gtSorteia && GT[k] ? gtSorteia(k) : L[Math.floor(Math.random() * L.length)], theme: k, g: '', st: 'jogando' }; save(); fp = { kind: 'solo' }; go('forcaPlay'); fcDraw(); };
  let catTudo = false; window.fcMais = () => { catTudo = !catTudo; fcList(); };
  window.fcCat = k => { cat = k; fcList(); };
  window.fcOpen = id => { fp = { kind: 'ch', id }; go('forcaPlay'); fcDraw(); };
  window.fcSend = () => { const w = $('fcWord').value.trim().replace(/\s+/g, ' '), h = $('fcHint').value.trim();
    if (w.split('').filter(isL).length < 3) { toast('Escreve uma palavra com pelo menos 3 letras'); return; }
    if (/[^\p{L} \-]/u.test(w)) { toast('Só letras, espaço e hífen'); return; }
    box().ch.unshift({ id: Date.now(), by: myId(), word: w.toLowerCase(), hint: h, g: '', st: 'jogando', at: Date.now() }); S.forca.ch = S.forca.ch.slice(0, 30);
    $('fcWord').value = ''; $('fcHint').value = ''; save(); P('send'); toast('Desafio enviado pro(a) ' + S.them); fcList();
    if (!window.CLOUD) { const id = S.forca.ch[0].id; setTimeout(() => { const c = box().ch.find(x => x.id === id); if (!c || c.st !== 'jogando') return; const ok = Math.random() < .6; c.st = ok ? 'ganhou' : 'perdeu'; c.g = ok ? [...new Set(c.word.split('').filter(isL).map(base))].join('') : 'xzkwyq'; save(); render(); }, 12000); } };
  window.fcGuess = l => { const g = game(); if (!g || g.st !== 'jogando' || g.g.includes(l)) return; g.g += l;
    if (base(g.word).includes(l)) P('pop'); else P('miss');
    if (won(g)) { g.st = 'ganhou'; g.done = Date.now(); setTimeout(() => P('win'), 200); const r = window.earn ? earn(fp.kind === 'solo' ? 'forca' : 'forcaD', true) : 0; S.forcaStats = S.forcaStats || { w: 0, l: 0 }; S.forcaStats.w++; toast(r ? 'Acertou! +' + r + ' moedas pro pet' : 'Acertou!'); }
    else if (errs(g) >= MAX) { g.st = 'perdeu'; g.done = Date.now(); setTimeout(() => P('lose'), 200); S.forcaStats = S.forcaStats || { w: 0, l: 0 }; S.forcaStats.l++; }
    save(); fcDraw(); };
  document.addEventListener('keydown', e => { if (cur === 'forcaPlay' && /^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey) fcGuess(e.key.toLowerCase()); });

  /* ---------- desenho da forca ---------- */
  function svg(n, st) { const ink = 'var(--fg)', p = 'var(--pri2)', o = k => `class="pt" style="opacity:${n > k || (st === 'perdeu') ? 1 : 0}"`;
    const face = st === 'perdeu' ? `<path d="M131 47l5 5M136 47l-5 5M144 47l5 5M149 47l-5 5" stroke="${p}" stroke-width="2.5"/><path d="M134 62q6-4 12 0" stroke="${p}" stroke-width="2.5" fill="none"/>`
      : st === 'ganhou' ? `<circle cx="134" cy="50" r="2.5" fill="${p}"/><circle cx="146" cy="50" r="2.5" fill="${p}"/><path d="M133 58q7 6 14 0" stroke="${p}" stroke-width="2.5" fill="none"/>`
      : `<circle cx="134" cy="50" r="2.5" fill="${p}"/><circle cx="146" cy="50" r="2.5" fill="${p}"/>`;
    return `<g stroke="${ink}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M20 160h90M50 160V12h90v18"/><path d="M50 40l26-28" stroke-width="4"/></g>
      <g stroke="${p}" stroke-width="5" stroke-linecap="round" fill="none"><circle ${o(0)} cx="140" cy="53" r="17" fill="var(--card)"/><g ${o(0)}>${face}</g>
      <path ${o(1)} d="M140 70v44"/><path ${o(2)} d="M140 82l-20 16"/><path ${o(3)} d="M140 82l20 16"/><path ${o(4)} d="M140 114l-17 28"/><path ${o(5)} d="M140 114l17 28"/></g>`; }

  window.fcDraw = function () { const g = game(); if (!g) return; const e = errs(g), fin = g.st !== 'jogando';
    $('fcTit').textContent = fp.kind === 'solo' ? 'Forca' : 'Desafio de ' + S.them;
    $('fcInfo').textContent = fp.kind === 'solo' ? 'Tema: ' + g.theme : (g.hint ? 'Dica: ' + g.hint : 'Sem dica, boa sorte');
    $('fcSvg').innerHTML = svg(e, g.st);
    $('fcLeft').textContent = fin ? '' : (MAX - e === 1 ? 'Última chance!' : (MAX - e) + ' erros restantes');
    { const wv = $('fcWordV'), avail = (wv.clientWidth || (innerWidth - 40)) - 4, longest = Math.max(...g.word.split(' ').map(w => w.length)), gap = longest > 12 ? 2 : 4;
      const cw = Math.max(13, Math.min(24, Math.floor((avail - (longest - 1) * gap) / longest))); wv.style.setProperty('--cw', cw + 'px'); wv.style.setProperty('--cg', gap + 'px'); }
    $('fcWordV').innerHTML = g.word.split(' ').map(w => `<div class="fcG">${w.split('').map(ch => { if (!isL(ch)) return `<div class="fcC sym">${esc(ch)}</div>`; const show = g.g.includes(base(ch)); return `<div class="fcC${!show && fin ? ' miss' : ''}">${show || fin ? esc(ch) : ''}</div>`; }).join('')}</div>`).join('');
    $('fcRes').innerHTML = !fin ? '' : `<div class="card col" style="text-align:center;gap:10px"><b style="font-size:18px;color:${g.st === 'ganhou' ? '#1C7A44' : '#C2185B'}">${g.st === 'ganhou' ? 'Acertou!' : 'Enforcou!'}</b>
      ${fp.kind === 'solo' ? `<button class="btn" onclick="fcSolo()">Jogar de novo</button>` : `<button class="btn sec" onclick="back()">Voltar</button>`}</div>`;
    $('fcKb').style.display = fin ? 'none' : '';
    $('fcKb').innerHTML = ABC.map(l => { const u = g.g.includes(l), ok = u && base(g.word).includes(l); return `<button class="${u ? (ok ? 'ok' : 'no') : ''}" ${u ? 'disabled' : ''} onclick="fcGuess('${l}')" aria-label="Letra ${l.toUpperCase()}">${l}</button>`; }).join(''); };

  /* ---------- listas ---------- */
  const stTxt = c => c.st === 'jogando' ? 'jogando' : c.st === 'ganhou' ? 'acertou' : 'não acertou';
  function fcList() { if (!$('fcCats')) return; const keys = ['Tudo'].concat(Object.keys(window.GT || {}));
    const vis = catTudo ? keys : keys.slice(0, 9); if (!vis.includes(cat)) vis.push(cat);
    $('fcCats').innerHTML = vis.map(k => `<button class="fcCat${k === cat ? ' on' : ''}" onclick="fcCat('${k.replace(/'/g, "\\'")}')">${esc(k)}</button>`).join('') + `<button class="fcCat" style="background:var(--lilsoft);color:var(--lil2)" onclick="fcMais()">${catTudo ? 'Mostrar menos' : 'Ver todas (' + (keys.length - 1) + ')'}</button>`;
    const st = S.forcaStats || { w: 0, l: 0 }; $('fcStats').textContent = st.w + st.l ? `${st.w} vitórias · ${st.l} derrotas` : '';
    $('fcDesTit').textContent = 'Desafiar ' + (S.them || 'teu amor');
    const all = box().ch, inn = all.filter(c => c.by !== myId()), out = all.filter(c => c.by === myId());
    $('fcIn').innerHTML = inn.length ? inn.map(c => `<button class="card row" style="border:0;text-align:left;padding:12px 14px;color:var(--fg)" onclick="fcOpen(${c.id})"><div style="flex:1"><div style="font-weight:900">${c.st === 'jogando' ? c.word.replace(/\p{L}/gu, '_ ').replace(/ {2}/g, '   ') : esc(c.word.toUpperCase())}</div><div class="mut" style="font-size:12px">${c.hint ? 'Dica: ' + esc(c.hint) : 'Sem dica'}</div></div><span class="chip" style="background:${c.st === 'jogando' ? 'var(--pri)' : c.st === 'ganhou' ? '#25A35A' : 'var(--field)'};color:${c.st === 'perdeu' ? 'var(--mut)' : '#fff'}">${c.st === 'jogando' ? 'Jogar' : stTxt(c)}</span></button>`).join('') : `<div class="mut" style="font-size:13px">Nenhum desafio de ${esc(S.them || '')} ainda</div>`;
    $('fcOut').innerHTML = out.length ? out.map(c => `<div class="card row" style="padding:12px 14px"><div style="flex:1"><div style="font-weight:900">${esc(c.word)}</div><div class="mut" style="font-size:12px">${c.st === 'jogando' ? (c.g ? 'tentou ' + c.g.length + ' letras, ' + errs(c) + ' erros' : 'ainda não jogou') : S.them + ' ' + stTxt(c)}</div></div><span class="chip" style="background:${c.st === 'ganhou' ? '#25A35A' : c.st === 'perdeu' ? '#C2185B' : 'var(--field)'};color:${c.st === 'jogando' ? 'var(--fg)' : '#fff'}">${c.st === 'jogando' ? 'esperando' : stTxt(c)}</span></div>`).join('') : '<div class="mut" style="font-size:13px">Manda o primeiro!</div>'; }

  /* avisos dentro do app: desafio novo e resultado do teu desafio */
  function watch() { const all = box().ch, me = myId(); if (!S.forcaSeen) { S.forcaSeen = {}; all.forEach(c => S.forcaSeen[c.id] = c.st); return; } let ch = false;
    all.forEach(c => { const was = S.forcaSeen[c.id]; if (was === c.st) return; ch = true; S.forcaSeen[c.id] = c.st;
      if (c.by !== me && was === undefined && c.st === 'jogando') { toast(S.them + ' te mandou um desafio na forca'); P('notif'); }
      if (c.by === me && was === 'jogando' && c.st !== 'jogando') { toast(c.st === 'ganhou' ? S.them + ' acertou "' + c.word + '"' : S.them + ' não acertou "' + c.word + '"'); P(c.st === 'ganhou' ? 'win' : 'lose'); } });
    if (ch) { try { localStorage.setItem('laco', JSON.stringify(S)); } catch (e) {} } }

  const prev = window.renderExtra2;
  window.renderExtra2 = function () { try { prev && prev(); } catch (e) { window.logErr && logErr('extra6b', e); }
    try { watch(); if (cur === 'forca') fcList(); if (cur === 'forcaPlay' && fp) fcDraw(); } catch (e) { window.logErr && logErr('forca', e); } };
  const oGo = window.go; window.go = function (id) { const r = oGo.apply(this, arguments); if (id === 'forca') try { fcList(); } catch (e) {} return r; };
})();
