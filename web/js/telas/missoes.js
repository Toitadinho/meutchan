/* ===== Missões: tela única com as do dia, as da semana, a do casal e a secreta =====
   As listas vêm de js/gacha/missoes-lista.js; o que já foi pego fica em S.gx.fm (o mesmo lugar do Gatchan). */
(function () {
  const $ = id => document.getElementById(id);
  /* todos os sinos levam pros Avisos do chat */
  window.tabTo = id => tab(TABS.findIndex(t => t[0] === id));
  window.mtAvisos = () => { tabTo('chat'); ctView('av'); };

  const SV = (d, w, sw) => `<svg aria-hidden="true" width="${w || 22}" height="${w || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 1.9}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = { rx: 'heart2', chat: 'chat', humor: 'smile', dtq: 'talk', draw: 'desenho', guess: 'busca', forca: 'forca', roleta: 'roleta', hist: 'book', list: 'list', req: 'check', moon: 'moon', sun: 'sun', phone: 'phone', days: 'cal', tchan: 'tchan', lontra: 'lontra', gym: 'gym', leaf: 'leaf', tama: 'tama', golf: 'golf', pote: 'pote', mic: 'mic' };
  const TO = { rx: 'humor', chat: "tabTo('chat')", humor: 'humor', dtq: 'deep', draw: 'gartic', guess: 'gartic', forca: 'forca', roleta: 'roleta', hist: 'historia', list: 'listas', req: 'pedidos', sono7: 'sono', bn: 'sono', bd: 'sono', cama: 'sono', sinc: 'sono', foto: 'fotodia', beat: "tabTo('home')", days: '', sonoMeta: 'sono', camaDuo: 'sono', tcDia: 'tchan', tcMand: 'tchan', tcOk: 'tchan', lo: 'lontra', tcBom: 'tchan', missu: 'missu', gym: 'gym', colher: 'fazenda', tama: 'pet', lojog: 'lontra', golfe: 'lontra', lobanho: 'lontra', pote: 'potinho', voz: "tabTo('chat')", reqFeito: 'pedidos' };
  const FM = () => { const f = (S.gx || {}).fm || {}; return { cl: f.cl || {}, wk: f.wk || {} }; };
  const list = kind => { const D = msData(), d = kind === 'd', L = d ? MSL.day() : MSL.week(), key = d ? MSL.today() : MSL.wk(), got = (d ? FM().cl : FM().wk)[key] || {};
    return L.map(m => { const v = d ? D.c[m.k] || 0 : m.k === 'days' ? D.wd : D.w[m.k] || 0; return { ...m, kind, v: Math.min(v, m.n), ok: v >= m.n, got: !!got[m.id] }; }); };
  const secret = () => { const t = MSL.today(), a = S.mission && S.mission.k === t ? S.mission : null, b = S.themMission && S.themMission.k === t ? S.themMission : null; return { a, b, conf: b && b.st === 'aguardando' }; };
  window.miReady = () => { try { const s = semInfo(); return [...list('d'), ...list('w')].some(m => m.ok && !m.got) || (s.ok && !s.got) || !!secret().conf; } catch (e) { return false; } };
  window.miSub = () => { try { const d = list('d'), s = semInfo(); return `Hoje ${d.filter(m => m.ok).length} de ${d.length} · do casal ${s.G.filter(g => g.v >= g.n).length} de ${s.G.length}`; } catch (e) { return 'Do dia, da semana e do casal'; } };
  window.miGet = (kind, id) => { const m = list(kind).find(x => x.id === id); if (!m || !m.ok || m.got) return; if (!S.gx) { toast('Abre o Gatchan uma vez pra começar a juntar fichas'); openGacha('fichas'); return; }
    const f = S.gx.fm = S.gx.fm || {}, b = kind === 'd' ? 'cl' : 'wk', key = kind === 'd' ? MSL.today() : MSL.wk(); f[b] = { [key]: { ...((f[b] || {})[key] || {}), [id]: 1 } };
    S.gx.tok = (S.gx.tok || 0) + m.r; S.gx.at = Date.now(); save(); render(); toast('+' + m.r + (m.r === 1 ? ' ficha' : ' fichas')); try { SFX.play('win'); } catch (e) {} };

  const BB = document.querySelector('#desenho .top').firstElementChild.outerHTML;
  $('jogos').insertAdjacentHTML('afterend', `<section class="screen" id="missoesdia" style="gap:12px"><div class="top" style="margin:0">${BB}<h1>Missões</h1></div><div id="miB" class="col" style="gap:12px"></div></section>`);
  const bar = p => `<i class="mi-b"><b style="width:${Math.min(100, p * 100)}%"></b></i>`;
  const row = m => { const to = TO[m.k] || '', fn = m.ok && !m.got ? `miGet('${m.kind}','${m.id}')` : m.got || !to ? '' : to.includes('(') ? to : `go('${to}')`;
    return `<button class="mi-r${m.got ? ' got' : ''}" onclick="${fn}"><span class="mi-i">${SV(MTI[IC[m.ic]] || MTI.star)}</span><span class="mi-t"><b>${m.t}</b><span class="mi-p">${bar(m.v / m.n)}<small>${m.v}/${m.n}</small></span></span>${m.got ? `<span class="mi-ok">${SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 18, 3)}</span>` : `<span class="mi-f${m.ok ? ' go' : ''}">${m.ok ? 'Pegar ' : '+'}${m.r}</span>`}</button>`; };
  function draw() { const s = semInfo(), x = secret(), th = esc(S.them || 'Teu amor'), e = new Date(); e.setHours(24, 0, 0, 0); const h = Math.ceil((e - Date.now()) / 36e5);
    const st = !x.a ? 'Sorteia a tua de hoje' : x.a.st === 'ok' ? 'Cumprida e confirmada' : x.a.st === 'aguardando' ? 'Esperando ' + th + ' confirmar' : 'Tem uma ativa. Cumpre sem ninguém perceber';
    $('miB').innerHTML = `<div class="mi-h"><h2>Hoje</h2><span>troca em ${h}h</span></div><div class="mi-c">${list('d').map(row).join('')}</div>
      <div class="mi-h"><h2>Esta semana</h2><span>troca na segunda</span></div><div class="mi-c">${list('w').map(row).join('')}</div>
      <div class="mi-h"><h2>Do casal</h2><span>conta as dos dois</span></div><div class="mi-c">${s.G.map(g => `<button class="mi-r" onclick="${g.fn}"><span class="mi-t"><b>${g.t}</b><span class="mi-p">${bar(g.v / g.n)}<small>${Math.min(g.v, g.n)}/${g.n}</small></span><small class="mi-w">${esc(S.me || 'Você')} ${g.me} · ${th} ${g.th}</small></span></button>`).join('')}
        <div class="mi-rw">${s.ok && !s.got ? '<button class="btn" onclick="semClaim()">Pegar recompensa</button>' : s.got ? 'Recompensa da semana já é de vocês' : 'Fechando as quatro: 10 fichas pra cada um e 500 moedas do casal'}</div></div>
      <div class="mi-h"><h2>Secreta</h2><span>na Área Hot, com PIN</span></div><div class="mi-c"><button class="mi-r" onclick="go('adulto')"><span class="mi-i hot">${SV(MTI.lock)}</span><span class="mi-t"><b>Missão secreta</b><small class="mi-w">${st}</small>${x.conf ? `<small class="mi-w" style="color:var(--pri2)">${th} cumpriu a dele(a). Entra pra confirmar</small>` : ''}</span>${SV('<path d="M9 6l6 6-6 6"/>', 18, 2.2)}</button></div>`; }
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `#roleta{overflow-x:hidden}
  .mi-h{display:flex;align-items:baseline;justify-content:space-between;margin:6px 2px -4px}.mi-h h2{font-size:18px;margin:0}.mi-h span{font-size:13px;font-weight:800;color:var(--mut)}
  .mi-c{background:var(--card);border-radius:22px;padding:2px 14px;box-shadow:0 4px 14px rgba(120,40,80,.08)}.mi-r{width:100%;display:flex;align-items:center;gap:12px;border:0;background:none;text-align:left;font-family:inherit;color:var(--fg);padding:12px 0;min-height:66px}.mi-r+.mi-r{border-top:1px solid var(--line)}.mi-r.got{opacity:.6}
  .mi-i{width:42px;height:42px;border-radius:14px;background:var(--soft);color:var(--pri2);display:grid;place-items:center;flex:none}.mi-i.hot{background:#3A0A22;color:#FF8FB0}.mi-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.mi-t b{font-size:14.5px;line-height:1.3}.mi-p{display:flex;align-items:center;gap:9px}.mi-p small{font-size:12.5px;font-weight:900;color:var(--mut)}.mi-w{font-size:12.5px;font-weight:700;color:var(--mut)}
  .mi-b{flex:1;height:8px;border-radius:5px;background:color-mix(in srgb,var(--pri) 14%,transparent);overflow:hidden}.mi-b b{display:block;height:100%;border-radius:5px;background:var(--pri)}.mi-f{font-weight:900;font-size:14px;color:#8A5D00;background:#FFF1CC;border-radius:12px;padding:7px 11px;white-space:nowrap}.mi-f.go{background:var(--pri);color:#fff}.mi-ok{color:#25A35A}
  .mi-rw{padding:12px 0 14px;border-top:1px solid var(--line);font-size:13px;font-weight:800;color:var(--mut)}.mi-rw .btn{width:100%}
  .dr-sg{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--card);border-radius:16px;padding:4px;box-shadow:0 4px 14px rgba(120,40,80,.08);flex:none}.dr-sg button{height:42px;border:0;border-radius:13px;background:none;color:var(--mut);font-family:inherit;font-size:14px;font-weight:900}.dr-sg button.on{background:var(--pri);color:#fff}` }));

  /* Desenhar juntos: uma tela com dois modos */
  window.drMode = id => { if (cur !== id) show(id); };
  ['desenho', 'gartic'].forEach(id => { const sc = $(id), t = sc && sc.querySelector('.top'); if (!t) return; const h = t.querySelector('h1'); if (h) h.textContent = 'Desenhar juntos';
    t.insertAdjacentHTML('afterend', `<div class="dr-sg" role="tablist"><button role="tab" aria-selected="${id === 'gartic'}" class="${id === 'gartic' ? 'on' : ''}" onclick="drMode('gartic')">Adivinha</button><button role="tab" aria-selected="${id === 'desenho'}" class="${id === 'desenho' ? 'on' : ''}" onclick="drMode('desenho')">Quadro do casal</button></div>`); });
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = oR ? oR.apply(this, arguments) : null; try { if (cur === 'missoesdia') draw(); } catch (e) { window.logErr && logErr('missoes', e); } return r; };
})();
