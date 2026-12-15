/* ===== Aba Nós nova: card do topo com a próxima data, Memórias e Carinho (sem atalhos repetidos da tela inicial) ===== */
(function () {
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const kOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const daysTo = k => { const [y, m, d] = k.split('-').map(Number); const a = new Date(y, m - 1, d), n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((a - n) / 864e5); };
  const dmy = k => { const [y, m, d] = (k || '').split('-'); return d + '/' + m; };
  const O = (col, d, s) => `<svg width="${s || 24}" height="${s || 24}" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    book: O('#1E6FC0', '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 7h6"/>'),
    cam: O('#1F8F84', '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.5-2h5L16 6h1.5A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/>'),
    caps: O('#7A52D6', '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M6 12h12"/><path d="M11 10h2v4h-2z"/>'),
    star: O('#B07A00', '<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z"/>'),
    heart: O('#C2185B', '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', 26),
    cal: O('#fff', '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M12 17s-2.5-1.5-2.5-3a1.25 1.25 0 0 1 2.5-.4 1.25 1.25 0 0 1 2.5.4c0 1.5-2.5 3-2.5 3z"/>', 22),
    chev: O('currentColor', '<path d="M9 6l6 6-6 6"/>', 18)
  };

  /* próximas datas: datas especiais (texto mantido pela tela de datas) + contagens */
  function nextDates() { const out = [];
    const sub = $('tileDatasSub'); const t = sub ? sub.textContent.trim() : ''; const m = t.match(/Próxima:\s*(.+?)\s*·\s*(.+)$/);
    if (m) { const n = /hoje/i.test(m[2]) ? 0 : parseInt((m[2].match(/\d+/) || [0])[0], 10); out.push({ t: m[1], n, txt: m[1] + ' ' + (/hoje/i.test(m[2]) ? 'é hoje!' : m[2].replace(/^em\s*/, 'em ')) }); }
    (S.cds || []).filter(c => daysTo(c.d) >= 0).forEach(c => { const n = daysTo(c.d); out.push({ t: c.t, n, txt: (c.e ? c.e + ' ' : '') + c.t + (n === 0 ? ' é hoje!' : ' em ' + n + (n === 1 ? ' dia' : ' dias')) }); });
    return out.sort((a, b) => a.n - b.n); }

  /* anos, meses e dias desde o começo (vai virando sozinho quando completa mês e ano) */
  function ymd(st) { const n = new Date(); n.setHours(0, 0, 0, 0); let y = n.getFullYear() - st.getFullYear(), m = n.getMonth() - st.getMonth(), d = n.getDate() - st.getDate();
    if (d < 0) { m--; d += new Date(n.getFullYear(), n.getMonth(), 0).getDate(); } if (m < 0) { y--; m += 12; }
    const p = []; if (y > 0) p.push(y + (y === 1 ? ' ano' : ' anos')); if (m > 0) p.push(m + (m === 1 ? ' mês' : ' meses')); if (d > 0 || !p.length) p.push(d + (d === 1 ? ' dia' : ' dias'));
    return p.length > 1 ? p.slice(0, -1).join(', ') + ' e ' + p[p.length - 1] : p[0]; }
  function top() { const st = S.start ? new Date(S.start + 'T00:00') : null, days = st ? Math.max(0, Math.floor((Date.now() - st) / 864e5)) : 0, nd = nextDates();
    const since = st ? st.toLocaleDateString('pt-BR') : '';
    return `<div class="n2-top"><div class="n2-days"><b>${days.toLocaleString('pt-BR')}</b><span>dias juntos</span></div>${st && days >= 1 ? `<div class="n2-ymd">${ymd(st)} · desde ${since}</div>` : ''}
      <button class="n2-next" onclick="go('datas')">${IC.cal}<span class="n2-nx"><b>${nd[0] ? esc(nd[0].txt) : 'Nenhuma data marcada'}</b><small>${nd[1] ? 'depois: ' + esc(nd[1].txt) : nd[0] ? 'toca pra ver todas as datas' : 'marca aniversários, viagens e encontros'}</small></span>${IC.chev}</button></div>`; }

  function memRow(ic, bg, title, sub, fn) { return `<button class="n2-mem" onclick="${fn}"><span class="n2-th" style="background:${bg}">${ic}</span><span class="n2-tx"><b>${title}</b><small>${sub}</small></span><span class="n2-chev">${IC.chev}</span></button>`; }
  function memories() { const today = kOf(new Date()), r = [];
    const L = (S.stories || []).slice().sort((a, b) => (b.d || '').localeCompare(a.d || ''));
    r.push(memRow(IC.book, '#E0F0FF', 'Nossa História', L.length ? L.length + (L.length === 1 ? ' momento' : ' momentos') + ' · último: ' + esc(L[0].t) : 'Guarde o primeiro momento de vocês', "go('historia')"));
    const f = (S.fotoDia || {})[today] || {}; let fs; const n = new Date(), fm = (() => { let h = 0; for (const c of String(S.cid || S.start || 'meutchan') + today) h = (h * 31 + c.charCodeAt(0)) % 1000003; return 600 + h % 660; })();
    if (n.getHours() * 60 + n.getMinutes() < fm) fs = 'A foto de hoje chega numa hora surpresa'; else if (f.me && f.them) fs = 'Os dois já mandaram a de hoje ✓'; else if (f.me) fs = 'Hoje: esperando a de ' + esc(S.them || 'teu amor'); else if (f.them) fs = esc(S.them || 'Teu amor') + ' já mandou. Falta a tua'; else fs = 'Hora da foto de hoje! 📸';
    r.push(memRow(IC.cam, '#DDF6F3', 'Foto do dia', fs, "go('fotodia')"));
    const caps = S.caps || [], lk = caps.filter(c => daysTo(c.d) > 0).sort((a, b) => a.d.localeCompare(b.d)), rd = caps.filter(c => daysTo(c.d) <= 0 && !(S.capsSeen || {})[c.id] && !(c.byN ? c.byN === S.me : c.by === 'me'));
    r.push(memRow(IC.caps, '#EFE6FF', 'Cápsula do tempo', rd.length ? 'Tem cápsula pra abrir hoje! 💌' : lk.length ? 'Próxima abre em ' + dmy(lk[0].d) + ' · ' + lk.length + (lk.length === 1 ? ' lacrada' : ' lacradas') : 'Escreva uma carta pro futuro', "go('capsulas')"));
    if (new Date().getMonth() === 11) r.push(memRow(IC.star, '#FFF3D6', 'Retrospectiva de ' + new Date().getFullYear(), 'O ano de vocês em números', 'rtOpen()'));
    return r.join(''); }
  function carinho() { const k = kOf(new Date()), m = (S.missu || {})[k] || {}, me = m.me || 0, th = m.them || 0;
    return `<div class="n2-mu"><button class="n2-mu-l" onclick="go('missu')"><span class="n2-th" style="background:rgba(255,255,255,.75)">${IC.heart}</span><span class="n2-tx"><b>Miss U</b><small>Hoje: você ${me} · ${esc(S.them || 'teu amor')} ${th} ${me + th === 1 ? 'coração' : 'corações'}</small></span></button>
      <button class="n2-sd" onclick="event.stopPropagation();if(typeof missU==='function'){missU();render();}">Saudade</button></div>`; }

  function draw() { const sec = $('nos'); if (!sec) return; let box = $('nos2');
    if (!box) { sec.insertAdjacentHTML('beforeend', '<div id="nos2" class="col" style="gap:12px"></div>'); box = $('nos2'); }
    [...sec.children].forEach(e => { if (e.tagName !== 'H1' && e.id !== 'nos2') e.style.display = 'none'; });
    box.innerHTML = top() + '<div class="n2-sec">Memórias</div><div class="n2-list">' + memories() + '</div><div class="n2-sec">Carinho</div>' + carinho(); }

  /* contagens dentro da tela de datas (Contagem e Nossas datas viram uma coisa só) */
  function datasCd() { const sc = $('datas'); if (!sc) return; let b = $('dtCdBox');
    if (!b) { sc.insertAdjacentHTML('beforeend', '<div class="row" style="justify-content:space-between;margin-top:8px"><h2>Contagens</h2><button class="chip" style="border:0;background:var(--card);color:var(--pri2);box-shadow:var(--shadow);padding:8px 12px" onclick="go(\'contagem\')">+ Nova contagem</button></div><div class="col" id="dtCdBox" style="gap:10px"></div>'); b = $('dtCdBox'); }
    const L = (S.cds || []).filter(c => daysTo(c.d) >= -1).sort((a, z) => a.d.localeCompare(z.d));
    b.innerHTML = L.length ? L.map(c => { const n = daysTo(c.d); return `<div class="card row" style="gap:12px;align-items:center" onclick="go('contagem')"><div class="n2-cdn"><b>${n <= 0 ? '🎉' : n}</b>${n > 0 ? `<small>${n === 1 ? 'dia' : 'dias'}</small>` : ''}</div><div style="flex:1;min-width:0"><b>${c.e || ''} ${esc(c.t)}</b><div class="mut" style="font-size:13px">${dmy(c.d)}${n === 0 ? ' · é hoje!' : ''}</div></div></div>`; }).join('')
      : '<div class="mut" style="font-size:13px;padding:4px 2px">Contagem pra viagem, próximo encontro ou qualquer evento. Aparece no topo da aba Nós e no widget.</div>'; }

  /* tela de widgets: o widget novo + botão de adicionar direto */
  window.wgPin = w => { try { if (window.Android && Android.pinWidget && Android.pinWidget(w)) { toast('Confirma no aviso do Android'); return; } } catch (e) {} toast('Segura o dedo na tela inicial → Widgets → Meu Tchan'); };
  function widgetsScreen() { const sc = $('widgets'); if (!sc || $('wgStat')) return; const g = sc.querySelector('.grid2'); if (!g) return;
    const mut = sc.querySelector('.mut'); if (mut) mut.textContent = 'No Android: segura o dedo na tela inicial, toca em Widgets e procura "Meu Tchan". Ou usa os botões de adicionar. Tem três:';
    [...g.children].forEach((c, i) => c.insertAdjacentHTML('beforeend', `<button class="chip" style="border:0;margin-top:8px;background:var(--card);color:var(--pri2);box-shadow:var(--shadow);padding:8px 12px" onclick="wgPin('${i === 0 ? 'draw' : 'days'}')">+ Adicionar</button>`));
    g.insertAdjacentHTML('afterend', `<div id="wgStat" class="card col" style="gap:10px"><div class="wg-st"><div class="wg-ph">${esc((S.them || '?')[0])}</div><div style="flex:1;min-width:0"><b>${esc(S.them || 'Teu amor')}</b><small>😴 dormindo há 1h20</small></div><span style="font-size:22px">🥹</span></div>
      <div class="row" style="gap:6px;align-items:center"><span class="wg-pill">🔋 78%</span><span class="wg-pill">📍 2,6 km</span><span style="flex:1"></span><span class="wg-btn" style="padding:0 12px;height:32px">💗 Carinho</span></div></div>
      <div><div style="font-size:13px;font-weight:900">Status do amor</div><div class="mut" style="font-size:12px">Onde tá, bateria, humor, sono, próxima data e um botão de carinho que funciona sem abrir o app</div><button class="chip" style="border:0;margin-top:8px;background:var(--card);color:var(--pri2);box-shadow:var(--shadow);padding:8px 12px" onclick="wgPin('status')">+ Adicionar</button></div>`); }
  const css = document.createElement('style');
  css.textContent = `.n2-top{background:var(--pri);color:#fff;border-radius:24px;padding:16px;display:flex;flex-direction:column;gap:12px}.n2-days{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.n2-days b{font-size:40px;font-weight:900;line-height:1}.n2-days span{font-size:13px;font-weight:800;opacity:.92}
  .n2-next{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.18);border:0;border-radius:16px;padding:10px 12px;color:#fff;text-align:left;font-family:inherit;width:100%}.n2-nx{flex:1;min-width:0}.n2-nx b{display:block;font-size:14px}.n2-nx small{display:block;font-size:12px;opacity:.88;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .n2-ymd{font-size:13px;font-weight:800;opacity:.92;margin-top:-6px}.n2-sec{font-size:12px;font-weight:900;letter-spacing:.4px;color:var(--pri2);text-transform:uppercase;margin:6px 4px -2px}
  .n2-list{display:flex;flex-direction:column;gap:8px}.n2-mem{display:flex;align-items:center;gap:12px;background:var(--card);border:0;border-radius:18px;padding:12px;text-align:left;font-family:inherit;color:var(--fg);width:100%;box-shadow:0 2px 10px rgba(120,40,80,.06)}
  .n2-th{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;flex:0 0 48px}.n2-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.n2-tx b{font-size:15px}.n2-tx small{font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.n2-chev{color:var(--mut);opacity:.6;display:grid}
  .n2-mu{display:flex;align-items:center;gap:10px;background:#FFD6E4;border-radius:18px;padding:12px}.n2-mu-l{flex:1;min-width:0;display:flex;align-items:center;gap:12px;border:0;background:none;text-align:left;font-family:inherit;padding:0}.n2-mu .n2-tx b{color:#72243E}.n2-mu .n2-tx small{color:#993556}
  .n2-sd{border:0;border-radius:14px;background:#C2185B;color:#fff;font-weight:900;font-size:13px;height:38px;padding:0 14px;font-family:inherit;flex:0 0 auto}
  .n2-cdn{min-width:54px;height:54px;border-radius:16px;background:linear-gradient(160deg,#FF8A65,#FF4D7A);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}.n2-cdn b{font-size:21px}.n2-cdn small{font-size:10.5px;font-weight:800}
  .wg-st{display:flex;align-items:center;gap:10px}.wg-st b{display:block;color:#fff;font-size:15px}.wg-st small{color:rgba(255,255,255,.8);font-size:12px}#wgStat{background:linear-gradient(315deg,#4A2350,#2B1B3A)}.wg-ph{width:42px;height:42px;border-radius:50%;background:#8E6BEF;color:#fff;display:grid;place-items:center;font-weight:900}.wg-pill{background:rgba(255,255,255,.16);color:#fff;border-radius:11px;padding:3px 9px;font-size:11px;font-weight:900}.wg-btn{background:linear-gradient(315deg,#E6336E,#FF7AA0);color:#fff;border-radius:16px;height:38px;display:grid;place-items:center;font-weight:900;font-size:14px}body.dark .n2-mu{background:color-mix(in srgb,#FF8FB3 22%,var(--card))}body.dark .n2-mu .n2-tx b,body.dark .n2-mu .n2-tx small{color:inherit}`;
  document.head.appendChild(css);

  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null;
    try { if (typeof cur === 'undefined' || cur === 'nos') draw(); if (typeof cur !== 'undefined' && cur === 'datas') datasCd(); } catch (e) { window.logErr && logErr('nos2', e); } return r; };
  const oGo = window.go; window.go = function (id) { const r = oGo.apply(this, arguments); try { if (id === 'nos') draw(); if (id === 'datas') datasCd(); if (id === 'widgets') widgetsScreen(); } catch (e) {} return r; };
  setTimeout(() => { try { draw(); } catch (e) {} }, 700);
})();
