/* ===== Deep Talk: 3 perguntas por dia, as mesmas pros dois, em formato passo a passo ===== */
(function () {
  const P = (n, a) => window.SFX && SFX.play(n, a);
  const G = window.DT2GEN, ALL = G.ALL;
  const dKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  /* o "dia" do Deep Talk vira às 20h: das 20h em diante já valem as perguntas do dia seguinte */
  const dtNow = () => { const d = new Date(); if (d.getHours() >= 20) d.setDate(d.getDate() + 1); return d; };
  const seed = () => String(S.cid || S.start || 'meutchan');
  const dayTalks = date => G.talks(date, seed());
  const LBL = { opc: 'Pergunta', quem: 'Quem de nós?', ou: 'Isto ou aquilo' };
  window.DEEP = { dayTalks, ALL, now: dtNow };

  /* ---------- respostas: {o: índice} | {t: texto} | {skip: 1} ---------- */
  let curK = null;
  const mine = k => { S.dtMine = S.dtMine || {}; return S.dtMine[k] = S.dtMine[k] || {}; };
  const theirs = k => (S.themDt || {})[k] || {};
  const norm = (q, v) => { if (v == null) return null; if (typeof v === 'object') return v; if (q && q.k === 'quem' && typeof v === 'string') return { o: ['me', 'them', 'both', 'none'].indexOf(v) }; if (typeof v === 'number') return { o: v }; return { t: String(v) }; };
  const optsOf = (q, who) => q.k === 'quem' ? (who === 'me' ? ['Eu', S.them || 'Você', 'Nós dois', 'Nenhum'] : [S.them || 'Ele(a)', 'Você', 'Nós dois', 'Nenhum']) : q.o;
  const lab = (q, v, who) => { v = norm(q, v); if (!v) return ''; if (v.skip) return 'Pulou essa'; if (v.t != null) return '“' + v.t + '”'; const o = optsOf(q, who); return o[v.o] != null ? o[v.o] : ''; };
  const match = (q, a, b) => { a = norm(q, a); b = norm(q, b); if (!a || !b || a.skip || b.skip || a.t != null || b.t != null || q.g) return null; if (q.k === 'quem') return a.o === [1, 0, 2, 3][b.o]; return a.o === b.o; };
  window.dtAns = (id, v) => { const k = curK || dKey(dtNow()), m = mine(k), q = ALL[id]; if (!q || m[id] != null) return; if (v == null) return;
    m[id] = v; if (!v.skip) { S.pts = S.pts || { me: 0, them: 0 }; S.pts.me += 10; if (window.earn) earn('pergunta', true); }
    save(); P(v.skip ? 'tap' : 'pop');
    if (!window.CLOUD && !v.skip) setTimeout(() => { S.themDt = S.themDt || {}; S.themDt[k] = S.themDt[k] || {}; if (S.themDt[k][id] != null) return; const n = q.k === 'quem' ? 4 : q.o.length; S.themDt[k][id] = { o: Math.floor(Math.random() * n) }; save(); render(); }, 3000); };

  /* ---------- tela do Deep Talk ---------- */
  const BB = (document.querySelector('#desenho .top') || {}).firstElementChild ? document.querySelector('#desenho .top').firstElementChild.outerHTML : '';
  document.querySelector('#jogos').insertAdjacentHTML('afterend', `<section class="screen" id="deep" style="gap:14px"><div class="top" style="margin:0">${BB}<h1>Deep Talk</h1></div>
    <div class="mut" style="font-size:14px;margin-top:-6px">Dois papos por dia (renovam às 20h), cada um sobre um tema. As perguntas são as mesmas pros dois, e a resposta de quem você ama aparece depois que você responder.</div>
    <div class="col" id="dtToday" style="gap:12px"></div><h2 style="margin-top:6px">Dias anteriores</h2><div class="col" id="dtHist" style="gap:10px"></div></section>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="dtFlow" role="dialog" aria-modal="true" aria-label="Deep Talk"><div class="dtf-top"><button class="dtf-x" onclick="dtClose()" aria-label="Fechar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="dtf-bars" id="dtfBars"></div><span class="dtf-n" id="dtfN"></span></div><div class="dtf-body" id="dtfBody"></div><div class="dtf-foot" id="dtfFoot"></div></div>`);
  const css = document.createElement('style');
  css.textContent = `#dtFlow{position:fixed;inset:0;z-index:8500;background:var(--card);color:var(--fg);display:none;flex-direction:column}#dtFlow.on{display:flex}
  .dtf-top{display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top) + 14px) 18px 6px}.dtf-x{width:44px;height:44px;border-radius:50%;border:0;background:var(--field);color:var(--fg);display:flex;align-items:center;justify-content:center;flex-shrink:0}
  .dtf-bars{flex:1;display:flex;gap:6px}.dtf-bars i{flex:1;height:7px;border-radius:4px;background:var(--line)}.dtf-bars i.on{background:var(--pri)}.dtf-n{font-weight:900;font-size:15px;color:var(--mut)}
  .dtf-body{flex:1;overflow-y:auto;padding:18px 20px 20px}.dtf-theme{font-weight:900;font-size:14px;color:var(--mut);margin-bottom:8px}.dtf-chip{display:inline-block;background:var(--field);color:var(--mut);font-weight:900;font-size:12px;letter-spacing:1.6px;text-transform:uppercase;padding:7px 12px;border-radius:10px}
  .dtf-q{font-size:24px;line-height:1.32;font-weight:800;margin:14px 0 20px}
  .dtf-op{width:100%;display:flex;align-items:center;gap:14px;text-align:left;background:var(--card);color:var(--fg);border:2px solid var(--line);border-radius:20px;padding:15px 16px;margin-bottom:11px;font:inherit;font-size:16px;font-weight:700;box-shadow:0 4px 0 var(--line);transition:transform .08s}
  .dtf-op:active{transform:translateY(2px);box-shadow:0 2px 0 var(--line)}.dtf-op .rd{width:26px;height:26px;border-radius:50%;border:2px solid var(--line);flex-shrink:0;display:flex;align-items:center;justify-content:center}
  .dtf-op.on{border-color:var(--pri);background:color-mix(in srgb,var(--pri) 16%,var(--card));color:var(--fg);box-shadow:0 4px 0 var(--pri)}.dtf-op.on .rd{background:var(--pri);border-color:var(--pri)}
  .dtf-ou{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}.dtf-ou .dtf-op{justify-content:center;text-align:center;min-height:76px;margin:0;font-weight:900}
  .dtf-other{width:100%;display:flex;align-items:center;gap:12px;background:transparent;color:var(--mut);border:2px dashed var(--line);border-radius:20px;padding:15px 18px;font:inherit;font-size:16px;font-weight:700;text-align:left}
  .dtf-other.on{border-color:var(--pri);color:var(--fg);background:color-mix(in srgb,var(--pri) 16%,var(--card))}.dtf-txt{width:100%;margin-top:10px;min-height:90px;border-radius:16px;border:2px solid var(--pri);background:var(--field);color:var(--fg);padding:12px 14px;font:inherit;font-size:16px;resize:none}
  .dtf-foot{padding:12px 20px calc(env(safe-area-inset-bottom) + 14px);border-top:1px solid var(--line);display:flex;flex-direction:column;align-items:center;gap:6px}
  .dtf-go{width:100%;height:56px;border-radius:28px;border:0;background:var(--pri);color:#fff;font:inherit;font-size:18px;font-weight:900;box-shadow:0 5px 0 var(--pri2)}.dtf-go:disabled{background:var(--field);color:var(--mut2);box-shadow:none}
  .dtf-skip{border:0;background:none;color:var(--mut);font:inherit;font-weight:800;font-size:16px;padding:10px}
  .dtr{display:flex;gap:8px;align-items:flex-start;background:var(--field);border-radius:14px;padding:10px 12px;font-size:14px;color:var(--fg)}.dtr b{white-space:nowrap}
  .dtt{display:flex;align-items:center;gap:12px;background:var(--card);border-radius:20px;padding:14px;box-shadow:var(--shadow);border:0;width:100%;text-align:left;font:inherit;color:var(--fg)}
  .dtt .em{width:48px;height:48px;border-radius:14px;background:var(--field);display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0}.dtt .tx{flex:1;min-width:0}.dtt b{display:block;font-size:16px;font-weight:900}.dtt small{color:var(--mut);font-weight:700;font-size:13px}
  .dtt .go{font-weight:900;font-size:13px;padding:8px 12px;border-radius:12px;background:var(--pri);color:#fff;white-space:nowrap}.dtt .go.ok{background:#25A35A}.dtt .go.see{background:var(--soft);color:var(--pri2)}
  #dtBig{grid-column:1/-1;background:linear-gradient(135deg,#3A1F5C,#7A2A6E 55%,#E6336E);color:#fff;border-radius:24px;padding:16px;display:flex;flex-direction:column;gap:10px;box-shadow:var(--shadow);border:0;text-align:left;font:inherit}
  #dtBig .h{display:flex;align-items:center;gap:10px}#dtBig .h b{font-size:20px;font-weight:900;flex:1}#dtBig .h span{font-size:12px;font-weight:900;background:#ffffff26;border-radius:10px;padding:5px 9px}
  #dtBig .r{display:flex;align-items:center;gap:10px;background:#ffffff1f;border-radius:16px;padding:10px 12px}#dtBig .r .e{font-size:22px}#dtBig .r .t{flex:1;font-weight:800;font-size:15px;line-height:1.2}#dtBig .r .t small{display:block;font-weight:700;font-size:12px;opacity:.85}#dtBig .r .s{font-size:12px;font-weight:900;border-radius:10px;padding:5px 9px;background:#fff;color:#7A2A6E;white-space:nowrap}#dtBig .r .s.ok{background:#25A35A;color:#fff}
  body.dark[class*="t-"]{--soft:color-mix(in srgb,var(--pri) 28%,#2E2550)}`;
  document.head.appendChild(css);

  /* ---------- fluxo passo a passo ---------- */
  let talk = null, fq = [], fi = 0, sel = null, txt = '', otherOpen = false, showRes = false;
  const statusOf = (t, k) => { const m = mine(k), done = t.qs.filter(q => m[q.id] != null).length; return { done, left: t.qs.length - done }; };
  window.dtOpen = (i, off) => { const dd = dtNow(); dd.setDate(dd.getDate() - (off || 0)); const k = curK = dKey(dd), m = mine(k); talk = dayTalks(dd)[i || 0]; fq = talk.qs; fi = fq.findIndex(q => m[q.id] == null); showRes = fi < 0; if (fi < 0) fi = fq.length; sel = null; txt = ''; otherOpen = false; $('dtFlow').classList.add('on'); drawFlow(); };
  window.dtClose = () => { curK = null; $('dtFlow').classList.remove('on'); render(); try { render2(); } catch (e) {} };
  window.dtSel = i => { sel = i; otherOpen = false; drawFlow(); P('tap'); };
  window.dtOther = () => { otherOpen = true; sel = 'txt'; drawFlow(); setTimeout(() => { const t = $('dtfTxt'); if (t) { t.focus(); t.value = txt; } }, 30); };
  window.dtTxt = v => { txt = v; const g = $('dtfGo'); if (g) g.disabled = !txt.trim(); };
  window.dtSave = skip => { const q = fq[fi]; if (!q) return; let v = null; if (skip) v = { skip: 1 }; else if (sel === 'txt') { if (!txt.trim()) return; v = { t: txt.trim().slice(0, 240) }; } else if (sel != null) v = { o: sel }; if (!v) return;
    dtAns(q.id, v); const m = mine(curK || dKey(dtNow())); fi = fq.findIndex(x => m[x.id] == null); if (fi < 0) { fi = fq.length; showRes = true; } sel = null; txt = ''; otherOpen = false; drawFlow(); };
  function drawFlow() { const n = fq.length, k = curK || dKey(dtNow()); $('dtfBars').innerHTML = fq.map((q, i) => `<i class="${i <= Math.min(fi, n - 1) ? 'on' : ''}"></i>`).join(''); $('dtfN').textContent = Math.min(fi + 1, n) + '/' + n;
    if (showRes || fi >= n) { $('dtfBody').innerHTML = `<div class="dtf-theme">${talk.e} ${esc(talk.n)}</div><div class="dtf-chip">Resultado</div><div class="dtf-q">Veja o que cada um respondeu</div>${fq.map(q => `<div class="card col" style="gap:8px;margin-bottom:10px;box-shadow:none;border:2px solid var(--line)"><div style="font-weight:900;font-size:16px">${esc(q.t)}</div>${resHtml(q, k)}</div>`).join('')}`;
      $('dtfFoot').innerHTML = '<button class="dtf-go" onclick="dtClose()">Fechar</button>'; return; }
    const q = fq[fi], o = optsOf(q, 'me');
    let body = `<div class="dtf-theme">${talk.e} ${esc(talk.n)}</div><div class="dtf-chip">${q.g ? 'Adivinha' : LBL[q.k]}</div><div class="dtf-q">${esc(q.t)}</div>`;
    if (q.k === 'ou') body += `<div class="dtf-ou">${o.map((x, i) => `<button class="dtf-op${sel === i ? ' on' : ''}" onclick="dtSel(${i})">${esc(x)}</button>`).join('')}</div>`;
    else body += o.map((x, i) => `<button class="dtf-op${sel === i ? ' on' : ''}" onclick="dtSel(${i})"><span class="rd">${sel === i ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>' : ''}</span><span>${esc(x)}</span></button>`).join('');
    body += `<button class="dtf-other${otherOpen ? ' on' : ''}" onclick="dtOther()"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${q.k === 'ou' ? '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13 7l4 4"/>' : '<path d="M12 5v14M5 12h14"/>'}</svg><span>${q.k === 'ou' ? 'Nenhuma das duas, deixa eu dizer do meu jeito' : 'Outra coisa, nas minhas palavras'}</span></button>${otherOpen ? `<textarea class="dtf-txt" id="dtfTxt" maxlength="240" placeholder="Escreve aqui..." oninput="dtTxt(this.value)"></textarea>` : ''}`;
    $('dtfBody').innerHTML = body;
    $('dtfFoot').innerHTML = `<button class="dtf-go" id="dtfGo" onclick="dtSave()" ${sel == null || (sel === 'txt' && !txt.trim()) ? 'disabled' : ''}>Guardar</button><button class="dtf-skip" onclick="dtSave(1)">Hoje não</button>`; }

  function resHtml(q, k) { const a = mine(k)[q.id], b = theirs(k)[q.id], mt = match(q, a, b), them = esc(S.them || 'Teu amor');
    return `<div class="dtr"><b style="color:var(--pri2)">Você:</b><span>${esc(lab(q, a, 'me'))}</span></div>` +
      (b == null ? `<div class="mut" style="font-size:13px">Esperando ${them} responder.</div>` : `<div class="dtr"><b style="color:var(--lil2,#6A3FD0)">${them}:</b><span>${esc(lab(q, b, 'them'))}</span></div>`) +
      (mt === true ? '<div style="font-weight:900;color:#1C7A44;font-size:14px">Combinaram! 💞</div>' : mt === false ? '<div style="font-weight:900;color:#B4610E;font-size:14px">Pensam diferente, bora conversar sobre isso?</div>' : ''); }
  const stTxt = st => st.left === 0 ? 'Feito' : st.done ? 'Continuar' : 'Começar';
  function render2() { if (!$('dtToday')) return; const now = dtNow(), k = dKey(now), ts = dayTalks(now);
    $('dtToday').innerHTML = ts.map((t, i) => { const st = statusOf(t, k); return `<button class="dtt" onclick="dtOpen(${i})"><span class="em">${t.e}</span><span class="tx"><b>${esc(t.n)}</b><small>${t.qs.length} perguntas${st.done ? ' · ' + st.done + ' respondida' + (st.done > 1 ? 's' : '') : ''}</small></span><span class="go${st.left ? '' : ' ok'}">${stTxt(st)}</span></button>`; }).join('');
    const pend = []; for (let i = 1; i <= 2; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i), kk = dKey(d), th = theirs(kk); dayTalks(d).forEach((t, j) => { const st = statusOf(t, kk); if (st.left && t.qs.some(q => th[q.id] != null)) pend.push([d, i, j, t, st]); }); }
    let pb = $('dtPend'); if (!pb) { $('dtToday').insertAdjacentHTML('afterend', '<div id="dtPend"></div>'); pb = $('dtPend'); }
    pb.innerHTML = pend.length ? '<div class="mut" style="font-size:13px;font-weight:900;margin:12px 2px 6px">Ficou pendente (' + esc(S.them || 'teu amor') + ' já respondeu)</div>' + pend.map(([d, off, j, t, st]) => `<button class="dtt" onclick="dtOpen(${j},${off})"><span class="em">${t.e}</span><span class="tx"><b>${esc(t.n)}</b><small>${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} · ${t.qs.length} perguntas</small></span><span class="go">${stTxt(st)}</span></button>`).join('') : '';
    /* dias anteriores: um card por tema (igual aos de hoje); toca e vê as respostas. 3 dias + "Ver mais" */
    const days = []; for (let i = 1; i <= 30; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i), kk = dKey(d), mm = (S.dtMine || {})[kk]; if (!mm) continue;
      const it = []; dayTalks(d).forEach((t, j) => { const qs = t.qs.filter(q => mm[q.id] != null); if (!qs.length) return; const th = theirs(kk);
        const both = qs.filter(q => th[q.id] != null), comb = both.filter(q => match(q, mm[q.id], th[q.id]) === true).length, cmp = both.filter(q => match(q, mm[q.id], th[q.id]) != null).length;
        it.push({ t, j, off: i, sub: !both.length ? 'Esperando ' + (S.them || 'teu amor') + ' responder' : cmp ? comb + ' de ' + cmp + ' combinaram' + (comb === cmp ? ' 💞' : '') : 'Os dois responderam' }); });
      if (it.length) days.push([d, it]); }
    const dtLbl = (d, off) => off === 1 ? 'Ontem' : ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d.getDay()] + ' · ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
    const shown = dtMore ? days : days.slice(0, 3);
    $('dtHist').innerHTML = days.length ? shown.map(([d, it]) => `<div class="mut" style="font-size:13px;font-weight:900;margin:6px 2px 0">${dtLbl(d, it[0].off)}</div>` + it.map(x => `<button class="dtt" onclick="dtOpen(${x.j},${x.off})"><span class="em">${x.t.e}</span><span class="tx"><b>${esc(x.t.n)}</b><small>${esc(x.sub)}</small></span><span class="go see">Ver</span></button>`).join('')).join('')
      + (days.length > 3 ? `<button class="btn sec" style="justify-content:center;margin-top:4px" onclick="dtMoreT()">${dtMore ? 'Mostrar menos' : 'Ver mais dias (' + (days.length - 3) + ')'}</button>` : '')
      : '<div class="mut" style="font-size:13px">As respostas dos dias anteriores aparecem aqui.</div>'; }
  let dtMore = false; window.dtMoreT = () => { dtMore = !dtMore; render2(); };
  /* ---------- Jogos: card grande na primeira linha, +18 pela metade, sem o card "do dia" ---------- */
  const gJ = document.querySelector('#jogos .grid2');
  document.querySelectorAll('#jogos [onclick="go(\'perguntas\')"], #jogos [onclick="go(\'deep\')"]').forEach(b => { if (b.closest('.grid2')) b.remove(); });
  if (gJ && !$('dtBig')) gJ.insertAdjacentHTML('afterbegin', '<button id="dtBig" onclick="go(\'deep\')" aria-label="Abrir o Deep Talk"></button>');
  const ad = gJ && gJ.querySelector(`[onclick="go('adulto')"]`); if (ad) { ad.style.gridColumn = ''; ad.style.minHeight = ''; }
  { const qd = $('qDay'), card = qd && qd.closest('.card'); if (card) card.style.display = 'none'; }
  function renderBig() { const b = $('dtBig'); if (!b) return; const k = dKey(dtNow()), ts = dayTalks(dtNow()), sts = ts.map(t => statusOf(t, k)), pend = sts.filter(s => s.left).length;
    b.innerHTML = `<div class="h"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/></svg><b>Deep Talk</b><span>${pend ? pend + ' pra hoje' : 'Feito hoje'}</span></div>` +
      ts.map((t, i) => `<div class="r"><span class="e">${t.e}</span><span class="t">${esc(t.n)}<small>${t.qs.length} perguntas</small></span><span class="s${sts[i].left ? '' : ' ok'}">${sts[i].left ? (sts[i].done ? 'Continuar' : 'Começar') : 'Feito'}</span></div>`).join(''); }

  let seenT = null;
  function watch() { const k = dKey(dtNow()), n = Object.keys(theirs(k)).length; if (seenT === null) { seenT = n; return; } if (n > seenT) { toast(S.them + ' respondeu o Deep Talk! Vem ver'); P('notif'); } seenT = n; }
  const prev = window.renderExtra2;
  window.renderExtra2 = function () { try { prev && prev(); } catch (e) { window.logErr && logErr('extra8', e); }
    try { renderBig(); watch(); if (cur === 'deep') render2(); if ($('dtFlow').classList.contains('on') && showRes) drawFlow(); } catch (e) { window.logErr && logErr('deep', e); } };
  const oGo = window.go; window.go = function (id) { const r = oGo.apply(this, arguments); if (id === 'deep') try { render2(); } catch (e) {} if (id === 'jogos') try { renderBig(); } catch (e) {} return r; };
  try { renderBig(); } catch (e) {}
  /* virou 20h com o app aberto: atualiza as telas do Deep Talk */
  let dtK = dKey(dtNow()); setInterval(() => { const k = dKey(dtNow()); if (k === dtK) return; dtK = k; try { render2(); renderBig(); } catch (e) {} }, 30000);
})();
