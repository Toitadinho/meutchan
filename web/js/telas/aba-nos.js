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
    star: O('#B07A00', MTI.star),
    heart: O('#C2185B', MTI.heart, 26),
    cal: O('#fff', ''+MTI.cal+'<path d="M12 17s-2.5-1.5-2.5-3a1.25 1.25 0 0 1 2.5-.4 1.25 1.25 0 0 1 2.5.4c0 1.5-2.5 3-2.5 3z"/>', 22),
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
    if (window.rvAno && rvAno()) r.push(memRow(IC.star, '#FFF3D6', 'Retrospectiva de ' + rvAno(), 'O ano de vocês em números', 'rvOpen()'));
    return r.join(''); }
  function carinho() { const k = kOf(new Date()), m = (S.missu || {})[k] || {}, me = m.me || 0, th = m.them || 0;
    return `<div class="n2-mu"><button class="n2-mu-l" onclick="go('missu')"><span class="n2-th" style="background:rgba(255,255,255,.75)">${IC.heart}</span><span class="n2-tx"><b>Miss U</b><small>Hoje: você ${me} · ${esc(S.them || 'teu amor')} ${th} ${me + th === 1 ? 'coração' : 'corações'}</small></span></button>
      <button class="n2-sd" onclick="event.stopPropagation();if(typeof missU==='function'){missU();render();}">Saudade</button></div>`; }

  /* ===== layout novo (canvas 16/12): marca + sino, "Oi, nome!", card em degradê com as fotos, Um toque de carinho ===== */
  const SV = (d, w, ex) => `<svg aria-hidden="true" width="${w || 21}" height="${w || 21}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${(ex && ex.sw) || 2}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const P = { heart: MTI.heart, bell: MTI.bell,
    book: MTI.book,
    cam: MTI.cam, gym: MTI.gym, caps: MTI.caps,
    list: MTI.list, check: MTI.check, moon: MTI.moon,
    cal: MTI.cal, star: MTI.star, chev: '<path d="M9 6l6 6-6 6"/>' };
  const ph = (src, cls, nm, bg) => { const u = src && window.mtSrc ? mtSrc(src) : src; return `<div class="n3-ph ${cls}" style="background-color:${bg}${u ? `;background-image:url('${u}')` : ''}">${u ? '' : esc(((nm || '?').trim()[0] || '?').toUpperCase())}</div>`; };
  /* Miss U do card: tocar abre a tela; segurar manda sem parar (igual à tela do Miss U) e conta na hora */
  let muT = 0, muOn = false, muN = 0;
  const muCount = () => { const m = (S.missu || {})[kOf(new Date())] || {}, el = document.querySelector('.n3-mus'); if (el) el.textContent = 'hoje ' + (m.me || 0) + ' × ' + (m.them || 0); };
  const muFly = () => { const b = document.querySelector('.n3-mu'); if (!b) return; const h = document.createElement('i'); h.className = 'n3-fly'; h.style.left = (20 + Math.random() * 60) + '%'; h.innerHTML = SV(MTI.heart2, 18); b.appendChild(h); setTimeout(() => h.remove(), 800); };
  const muEnd = () => { clearTimeout(muT); muT = 0; muOn = false; const b = document.querySelector('.n3-mu'); if (b) b.classList.remove('on'); };
  function muTick() { try { missU(); } catch (er) { window.logErr && logErr('missuCard', er); } muN++; muCount(); muFly(); muT = setTimeout(muTick, Math.max(55, 180 - muN * 12)); }
  window.n3MuDown = e => { if (e.button) return; muEnd(); muN = 0; muOn = true; e.currentTarget.classList.add('on'); muT = setTimeout(muTick, 380); };
  window.n3MuUp = e => { if (!muOn) return; const n = muN; muEnd(); if (n) { toast(n === 1 ? 'Saudade enviada 💗' : n + ' saudades enviadas 💗'); render(); } else if (e && e.type === 'pointerup') go('missu'); };
  /* soltou fora do botão, saiu do app ou o sistema cortou o toque: para de mandar */
  ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'blur'].forEach(t => window.addEventListener(t, () => setTimeout(() => n3MuUp(), 0))); document.addEventListener('visibilitychange', () => { if (document.hidden) n3MuUp(); });
  function draw() { const sec = $('nos'); if (!sec) return; if (muOn && $('nos2')) return; /* não troca o botão embaixo do dedo */ let box = $('nos2');
    if (!box) { sec.insertAdjacentHTML('beforeend', '<div id="nos2" class="col" style="gap:20px"></div>'); box = $('nos2'); }
    [...sec.children].forEach(e => { if (e.id !== 'nos2') e.style.display = 'none'; });
    const st = S.start ? new Date(S.start + 'T00:00') : null, days = st ? Math.max(0, Math.floor((Date.now() - st) / 864e5)) : 0, nd = nextDates();
    const today = kOf(new Date()), f = (S.fotoDia || {})[today] || {}, fdDot = !!(f.them && !f.me);
    const caps = S.caps || [], cpDot = caps.some(c => daysTo(c.d) <= 0 && !(S.capsSeen || {})[c.id] && !(c.byN ? c.byN === S.me : c.by === 'me'));
    const feedN = (Array.isArray(S.feed) ? S.feed : []).filter(x => x.who === 'them' && x.at > (S.feedSeenAt || 0)).length;
    const k = kOf(new Date()), mu = (S.missu || {})[k] || {}, rq = (S.reqs || []).filter(r => r.from === 'them' && r.st === 'pendente' || r.from === 'me' && r.st === 'feito').length;
    const sl = (($('sleepLine') && $('sleepLine').textContent) || '').match(/(\d+h\s*\d*m?)/), slp = sl ? 'Teu sono: ' + sl[1] : 'Como vocês dormiram';
    /* card grande, colorido como os de Jogos: ícone, nome e uma informação curta. A última fila sempre fecha certinho */
    const C = { ros: ['--soft', '--pri2'], lil: ['--lilsoft', '--n3lil2'], lar: ['--n3peach', '--n3or2'], azu: ['--n3blue', '--n3blue2'], our: ['--n3gold', '--n3gold2'] };
    const card = ([to, c, ic, t, sub, dot]) => `<button class="nd-b" style="background:var(${C[c][0]})" onclick="${to.includes('(') ? to : `go('${to}')`}"><span class="nd-i" style="color:var(${C[c][1]})">${SV(MTI[ic], 30, { sw: 1.8 })}</span><span class="nd-t"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</span>${dot ? '<i class="n3-dot"></i>' : ''}</button>`;
    const grade = L => { L = L.filter(Boolean); return `<div class="nd-g r${L.length % 3}">${L.map(card).join('')}</div>`; };
    const quem = nd[0] ? (nd[0].n === 0 ? 'é hoje!' : nd[0].n === 1 ? 'falta 1 dia' : 'faltam ' + nd[0].n + ' dias') : 'marcar';
    const nosL = [['historia', 'ros', 'book', 'Nossa História'], ['datas', 'azu', 'cal', 'Datas', quem], ['fotodia', 'lil', 'cam', 'Foto do dia', '', fdDot], ['potinho', 'lar', 'pote', 'Potinho', window.ptN ? ptN() : '', window.ptDot && ptDot()], ['capsulas', 'azu', 'caps', 'Cápsula do tempo', '', cpDot], ['encontro', 'lil', 'pista', 'Encontro surpresa', '', window.enDot && enDot()], ['metas', 'lar', 'trophy', 'Metas a dois', window.mtSub ? mtSub() : ''], ['match', 'ros', 'hearts', 'Match', window.mcSub ? mcSub() : '']];
    const diaL = [['pedidos', 'ros', 'check', 'Pedidos', rq ? rq + (rq === 1 ? ' te espera' : ' te esperam') : '', rq > 0], ['listas', 'lar', 'list', 'Listas', (S.lists || []).length + ((S.lists || []).length === 1 ? ' lista' : ' listas')], ['gym', 'azu', 'gym', 'Gym Tchan', '', window.gyDot && gyDot()], ['sono', 'lil', 'moon', 'Sono', sl ? sl[1] : 'ver'], ['ciclo', 'ros', 'drop', 'Ciclo', window.cyWho && cyWho() ? 'da ' + esc(cyWho()) : 'do mês'], ['humor', 'lar', 'smile', 'Humor', 'do dia'], window.mesOpen && ['mesOpen()', 'lil', 'bars', 'Resumo', 'do mês'], window.rvAno && rvAno() && ['rvOpen()', 'our', 'star', 'Retrô', String(rvAno())]];
    const dia = $('dia'); if (dia) dia.innerHTML = `<div class="n3-hd"><div class="n3-hi"><h1>Dia a dia</h1><p>A rotina de vocês dois.</p></div></div>${window.hojeHtml ? hojeHtml() : ''}${grade(diaL)}`;
    box.innerHTML = `<div class="n3-hd"><div class="n3-hi"><h1>Oi, ${esc(S.me || 'você')}!</h1><p>Um espaço só de vocês dois.</p></div>
        <div class="n3-hb"><button class="n3-bell" aria-label="Buscar no app" onclick="bgOpen()">${SV(MTI.busca, 20)}</button><button class="n3-bell" aria-label="Avisos" onclick="mtAvisos()">${SV(P.bell, 19)}${feedN ? '<i></i>' : ''}</button></div></div>
      <div class="n3-card"><svg aria-hidden="true" class="n3-orb" width="230" height="230" viewBox="0 0 230 230"><ellipse cx="115" cy="115" rx="105" ry="60" fill="none" stroke="#fff" stroke-width="1.2" transform="rotate(-20 115 115)"/><ellipse cx="115" cy="115" rx="80" ry="100" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="3 5"/></svg>
        <div class="n3-cl"><span class="n3-pill">${SV(P.heart, 12, { sw: 2.4 })}${esc((S.me || '').toUpperCase())} + ${esc((S.them || '').toUpperCase())}</span>
          <span class="n3-lab">JUNTOS HÁ</span><div class="n3-big"><b>${days.toLocaleString('pt-BR')}</b><span>${days === 1 ? 'dia' : 'dias'}</span></div>
          ${st && days >= 1 ? `<span class="n3-ymd">${ymd(st)}</span><span class="n3-since">Juntos desde ${st.toLocaleDateString('pt-BR')}</span>` : '<span class="n3-since">Marca a data de início no Menu</span>'}</div>
        <div class="n3-side"><div class="n3-phs">${ph(S.photoMe, 'me', S.me, '#B98AE0')}${ph(S.photoThem, 'th', S.them, '#F28AAE')}<span class="n3-hrt"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="#E6336E" stroke="#E6336E" stroke-width="2" stroke-linejoin="round">${P.heart}</svg></span></div>
          <button class="n3-mu" aria-label="Miss U: segura pra mandar saudade, toca pra ver" onpointerdown="n3MuDown(event)" onpointerup="n3MuUp(event)" onpointerleave="n3MuUp()" onpointercancel="n3MuUp()" oncontextmenu="return false">${SV(MTI.hearts, 22, { sw: 2.2 })}<b>Miss U</b></button><small class="n3-mus">${mu.me || mu.them ? 'hoje ' + (mu.me || 0) + ' × ' + (mu.them || 0) : 'segura pra mandar'}</small></div></div>
      ${window.gnCard ? gnCard() : ''}${window.vrCard ? vrCard() : ''}${window.vzCard ? vzCard() : ''}${window.enCard ? enCard() : ''}
      <div class="col" style="gap:12px"><h2 class="n3-h2">Um toque de carinho</h2>
        ${grade(nosL)}</div>${window.haHtml ? haHtml() : ''}</div>`; }

  /* contagens dentro da tela de datas (Contagem e Nossas datas viram uma coisa só) */
  function datasCd() { const sc = $('datas'); if (!sc) return; let b = $('dtCdBox');
    if (!b) { sc.insertAdjacentHTML('beforeend', '<div class="row" style="justify-content:space-between;margin-top:8px"><h2>Contagens</h2><button class="chip" style="border:0;background:var(--card);color:var(--pri2);box-shadow:var(--shadow);padding:8px 12px" onclick="cdForm()">+ Nova contagem</button></div><div class="card col" id="cdFm" hidden style="gap:10px"><input class="field" id="cdT" maxlength="40" placeholder="Ex.: Viagem pra Floripa" aria-label="Nome da contagem"><input class="field" type="date" id="cdD" aria-label="Data"><div class="row" id="cdE" style="gap:6px;flex-wrap:wrap"></div><button class="btn" onclick="cdAdd()">Começar contagem</button></div><div class="col" id="dtCdBox" style="gap:10px"></div>'); b = $('dtCdBox'); }
    const L = (S.cds || []).filter(c => daysTo(c.d) >= -1).sort((a, z) => a.d.localeCompare(z.d));
    b.innerHTML = L.length ? L.map(c => { const n = daysTo(c.d); return `<div class="card row" style="gap:12px;align-items:center"><div class="n2-cdn"><b>${n <= 0 ? '🎉' : n}</b>${n > 0 ? `<small>${n === 1 ? 'dia' : 'dias'}</small>` : ''}</div><div style="flex:1;min-width:0"><b>${c.e || ''} ${esc(c.t)}</b><div class="mut" style="font-size:13px">${dmy(c.d)}${n === 0 ? ' · é hoje!' : ''}</div></div><button class="hx-x" onclick="cdDel(${c.id})" aria-label="Apagar ${esc(c.t)}">✕</button></div>`; }).join('')
      : '<div class="mut" style="font-size:13px;padding:4px 2px">Contagem pra viagem, próximo encontro ou qualquer evento. Aparece no topo da aba Nós e no widget.</div>'; }

  /* tela de widgets: o widget novo + botão de adicionar direto */
  window.wgPin = w => { try { if (window.Android && Android.pinWidget && Android.pinWidget(w)) { toast('Confirma no aviso do Android'); return; } } catch (e) {} toast('Segura o dedo na tela inicial → Widgets → Meu Tchan'); };
  function widgetsScreen() { return; /* a tela de widgets agora é js/ajustes/widgets.js */ const sc = $('widgets'); if (!sc || $('wgStat')) return; const g = sc.querySelector('.grid2'); if (!g) return;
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
  css.textContent += `
  #nos,#dia{--n3gold:#FFF1CC;--n3gold2:#8A5D00;--n3peach:#FFE9D6;--n3blue:#E3EEFF;--n3blue2:#1F5FB5;--n3or2:#B4560B;--n3lil2:#6A3FD0;--n3glass:rgba(255,255,255,.75)}
  body.dark #nos,body.dark #dia{--n3gold:#4A3E1E;--n3gold2:#FFD97A;--n3peach:#4A3428;--n3blue:#26355A;--n3blue2:#8DB8FF;--n3or2:#FFB27A;--n3lil2:#B79CFF;--n3glass:rgba(255,255,255,.10)}
  #dia{gap:20px}.nd-g{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}.nd-b{position:relative;grid-column:span 2;min-height:112px;border:0;border-radius:20px;color:var(--fg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:12px 6px;font-family:inherit}.nd-b:active{transform:scale(.96)}.nd-i{flex:none;width:50px;height:50px;border-radius:16px;background:var(--n3glass);display:flex;align-items:center;justify-content:center}.nd-t{display:block;text-align:center;line-height:1.2}.nd-t b{display:block;font-size:13.5px;font-weight:800}.nd-t small{display:block;font-size:12px;font-weight:700;color:var(--mut);margin-top:1px}.nd-g.r2 .nd-b:nth-last-child(-n+2){grid-column:span 3}.nd-g.r1 .nd-b:last-child{grid-column:span 6}.nd-g.r2 .nd-b:nth-last-child(-n+2),.nd-g.r1 .nd-b:last-child{min-height:78px;flex-direction:row;gap:12px;padding:12px}.nd-g.r2 .nd-b:nth-last-child(-n+2) .nd-t,.nd-g.r1 .nd-b:last-child .nd-t{text-align:left}
  #tabs{grid-template-columns:repeat(6,minmax(0,1fr))!important}#tabbar .tab{white-space:nowrap}#nos,#dia{padding-top:calc(22px + env(safe-area-inset-top))}
  .n3-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.n3-hd .n3-bell{flex:none;margin-top:2px}.n3-brand{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:900;letter-spacing:.08em;color:var(--pri2)}
  .n3-logo{width:32px;height:32px;border-radius:10px;background:var(--pri);color:#fff;display:flex;align-items:center;justify-content:center}
  .n3-bell{width:44px;height:44px;border-radius:14px;border:0;background:var(--card);color:var(--fg);box-shadow:0 4px 14px rgba(120,40,80,.15);display:flex;align-items:center;justify-content:center;position:relative}
  .n3-bell i{position:absolute;top:10px;right:11px;width:8px;height:8px;border-radius:50%;background:var(--pri);border:2px solid var(--card)}
  .n3-hi{display:flex;flex-direction:column;gap:4px}.n3-hi h1{margin:0;font-size:34px;font-weight:900;line-height:1.1}.n3-hi p{margin:0;font-size:14px;font-weight:700;color:var(--mut)}
  .n3-card{position:relative;overflow:hidden;border-radius:26px;padding:20px;background:linear-gradient(135deg,#3A1F5C 0%,#7A2A6E 55%,#E6336E 100%);color:#fff;box-shadow:0 12px 28px rgba(122,42,110,.30);display:flex;align-items:center;gap:14px}
  .n3-orb{position:absolute;right:-50px;top:-30px;opacity:.35}.n3-cl{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:8px;position:relative}
  .n3-pill{align-self:flex-start;display:flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.18);font-size:11px;font-weight:900;letter-spacing:.06em;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
  .n3-lab{font-size:11px;font-weight:900;letter-spacing:.1em;color:#FFD3E1}.n3-big{display:flex;align-items:baseline;gap:6px}.n3-big b{font-size:46px;font-weight:900;line-height:1}.n3-big span{font-size:17px;font-weight:800}
  .n3-ymd{font-size:14px;font-weight:800}.n3-since{font-size:12.5px;font-weight:700;color:#FFD3E1}
  .n3-side{width:128px;flex:none;align-self:stretch;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:8px;position:relative}.n3-phs{width:112px;height:62px;flex:none;position:relative}.n3-ph{position:absolute;width:62px;height:62px;border-radius:50%;border:3px solid var(--card);box-sizing:border-box;background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center;font-size:21px;font-weight:900;color:#fff;box-shadow:0 6px 14px rgba(43,27,46,.25)}
  .n3-ph.me{left:0;top:0}.n3-ph.th{right:0;top:0}.n3-hrt{position:absolute;left:43px;bottom:-8px;width:26px;height:26px;border-radius:50%;background:var(--card);box-shadow:0 3px 9px rgba(194,24,91,.35);display:flex;align-items:center;justify-content:center}
  .n3-h2{margin:0;font-size:20px;font-weight:900}.n3-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  .n3-b{position:relative;height:92px;border:0;border-radius:20px;color:var(--fg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:8px;font-family:inherit}
  .n3-b.pk{background:var(--soft)}.n3-b.lc{background:var(--lilsoft)}.n3-b.pc{background:var(--n3peach)}
  .n3-bi{width:40px;height:40px;border-radius:13px;background:var(--n3glass);display:flex;align-items:center;justify-content:center}.n3-bt{font-size:13px;font-weight:800;line-height:1.15;text-align:center}
  .n3-dot{position:absolute;top:10px;right:10px;width:10px;height:10px;border-radius:50%;background:var(--pri);border:2px solid var(--card)}
  .n3-mu{width:100%;height:48px;margin-top:8px;border:0;border-radius:16px;background:#fff;color:#C2185B;box-shadow:0 4px 0 rgba(43,10,46,.35);display:flex;align-items:center;justify-content:center;gap:8px;font-family:inherit;user-select:none;-webkit-user-select:none;touch-action:manipulation}
  .n3-mu:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(43,10,46,.35)}.n3-mu b{font-size:16px;font-weight:900}.n3-mus{font-size:12px;font-weight:800;color:#FFE3EC}
  .n3-mu{position:relative}.n3-mu.on{transform:translateY(3px);box-shadow:0 1px 0 rgba(43,10,46,.35)}.n3-fly{position:absolute;top:0;color:#fff;pointer-events:none;animation:n3fly .8s ease-out forwards}@keyframes n3fly{from{opacity:1;transform:translate(-50%,0) scale(.8)}to{opacity:0;transform:translate(-50%,-64px) scale(1.3)}}
  .n3-g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.n3-m{position:relative;border:0;border-radius:18px;background:var(--card);color:var(--fg);box-shadow:0 4px 14px rgba(120,40,80,.08);font-family:inherit;padding:10px 4px 9px;min-height:92px;display:flex;flex-direction:column;align-items:center;gap:3px}.n3-m:active{transform:scale(.96)}
  .n3-mi{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;margin-bottom:4px;flex:none}.n3-m b{font-size:12.5px;font-weight:900;line-height:1.15;text-align:center}.n3-m small{font-size:12px;font-weight:700;color:var(--mut);line-height:1.15;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  .n3-g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .n3-t{border:0;border-radius:20px;padding:14px;text-align:left;font-family:inherit;color:var(--fg);display:flex;flex-direction:column;gap:3px;min-height:112px}
  .n3-t:active{transform:scale(.97)}.n3-ti{width:38px;height:38px;border-radius:12px;background:var(--n3glass);display:flex;align-items:center;justify-content:center;margin-bottom:6px}
  .n3-t b{font-size:15px;font-weight:900}.n3-t small{font-size:12px;font-weight:700;color:var(--mut);line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .n3-retro{background:linear-gradient(120deg,#FFF3D6,#FFE3EC)!important}body.dark .n3-retro{background:linear-gradient(120deg,#4A3428,#4A2A4A)!important}.n3-retro .n3-ri{background:rgba(255,255,255,.6);color:#B07A00}
  .n3-row{display:flex;align-items:center;gap:12px;background:var(--card);border:0;border-radius:20px;padding:12px;text-align:left;font-family:inherit;color:var(--fg);width:100%;box-shadow:0 4px 14px rgba(120,40,80,.08)}
  .n3-ri{width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;flex:0 0 44px}.n3-rt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.n3-rt b{font-size:15px}.n3-rt small{font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.n3-rc{color:var(--mut2)}`;
  document.head.appendChild(css);

  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null;
    try { if (typeof cur === 'undefined' || cur === 'nos' || cur === 'dia') draw(); if (typeof cur !== 'undefined' && cur === 'datas') datasCd(); } catch (e) { window.logErr && logErr('nos2', e); } return r; };
  const oGo = window.go; window.go = function (id) { const r = oGo.apply(this, arguments); try { if (id === 'nos' || id === 'dia') draw(); if (id === 'datas') datasCd(); if (id === 'widgets') widgetsScreen(); } catch (e) {} return r; };
  setTimeout(() => { try { draw(); } catch (e) {} }, 700);
})();
