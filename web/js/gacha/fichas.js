/* ===== Aba Fichas do gacha: presença diária, missões do dia, desafios da semana e conquistas =====
   As contagens vêm do app (d.ms no gData). O que já foi resgatado fica em S.fm, que vai pra nuvem junto com o gacha. */
(function () {
  const pad = n => String(n).padStart(2, '0');
  const dk = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => dk(new Date());
  const yest = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dk(d); };
  const wkKey = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dk(d); };
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const pickN = (arr, n, seed) => { const a = arr.slice(); let h = hash(seed); for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1103515245) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };

  /* ícones desenhados (sem emoji) */
  const I = {
    rx: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="#FF6B8B"/><path d="M8.5 8.2a2 2 0 0 1 2-1.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".8"/>',
    chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.5V16h0.5A2.5 2.5 0 0 1 4 13.5z" fill="#5BB0FF"/><circle cx="9" cy="10" r="1.3" fill="#fff"/><circle cx="12" cy="10" r="1.3" fill="#fff"/><circle cx="15" cy="10" r="1.3" fill="#fff"/>',
    humor: '<circle cx="12" cy="12" r="8.5" fill="#FFD54A"/><circle cx="9.2" cy="10.2" r="1.2" fill="#6B4500"/><circle cx="14.8" cy="10.2" r="1.2" fill="#6B4500"/><path d="M8.5 13.5c1.8 2.4 5.2 2.4 7 0" stroke="#6B4500" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    dtq: '<path d="M5 5h14v10H9l-4 4z" fill="#B48CFF"/><path d="M10 8.3a2 2 0 1 1 2.6 1.9c-.6.2-.6.7-.6 1.1" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="12" cy="13.3" r=".9" fill="#fff"/>',
    draw: '<path d="M5 19l1.2-4.2L15.5 5.5a2 2 0 0 1 2.9 2.9L9.1 17.7z" fill="#FF9A3D"/><path d="M15.5 5.5l2.9 2.9" stroke="#fff" stroke-width="1.4"/><path d="M5 19l1.2-4.2 3 3z" fill="#5A3A1E"/>',
    guess: '<circle cx="11" cy="11" r="6" fill="none" stroke="#2BB57E" stroke-width="2.6"/><path d="M15.5 15.5L20 20" stroke="#2BB57E" stroke-width="3" stroke-linecap="round"/><circle cx="9.3" cy="9.3" r="1.6" fill="#BFF2DC"/>',
    forca: '<path d="M5 20h9M7 20V4h8v3" stroke="#8C7A6B" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="15" cy="10" r="2.2" fill="#FF7AB8"/><path d="M15 12.5v4M13 14h4" stroke="#FF7AB8" stroke-width="1.8" stroke-linecap="round"/>',
    roleta: '<circle cx="12" cy="12" r="8.5" fill="#FF5A5A"/><path d="M12 3.5V12L18 6M12 12l8.5 0M12 12l-6 6M12 12L3.5 12" stroke="#fff" stroke-width="1.4"/><path d="M12 12L18 6A8.5 8.5 0 0 1 20.5 12z" fill="#FFD54A"/><path d="M12 12l-6 6A8.5 8.5 0 0 1 3.5 12z" fill="#5BB0FF"/><circle cx="12" cy="12" r="1.8" fill="#fff"/>',
    hist: '<rect x="4" y="5" width="16" height="14" rx="2.5" fill="#4DD2C6"/><path d="M4 15l4.5-4 3.5 3 3-2.5L20 16" stroke="#fff" stroke-width="1.6" fill="none" stroke-linejoin="round"/><circle cx="15.5" cy="9" r="1.6" fill="#FFF3B0"/>',
    list: '<rect x="5" y="4" width="14" height="16" rx="2.5" fill="#7FC4FF"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
    req: '<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z" fill="#FFC83D"/><path d="M10 9l.8-1.6" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>',
    days: '<rect x="4" y="5.5" width="16" height="14" rx="3" fill="#FF8A65"/><rect x="4" y="5.5" width="16" height="4.5" rx="2" fill="#E8603C"/><path d="M8 4v3.5M16 4v3.5" stroke="#8A3A20" stroke-width="1.8" stroke-linecap="round"/><path d="M8.5 14.5l2.3 2.2 4.7-4.7" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    fire: '<path d="M12 3c1 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0C6.5 10 9 8.5 9.5 6c1.3 1.3 1.8 2.6 1.6 4C12.6 8.5 12.7 5.7 12 3z" fill="#FF7A2E"/><path d="M12 11c.6 1.8 2.8 2.8 2.8 5a2.8 2.8 0 0 1-5.6 0c0-1.5 1.2-2.3 1.5-3.6.6.6.9 1.3.8 2 .8-.8 1-2 .5-3.4z" fill="#FFD54A"/>',
    gem: '<path d="M7 4h10l4 5-9 11L3 9z" fill="#5BB0FF"/><path d="M3 9h18M7 4l5 16M17 4l-5 16M9.5 9L12 4l2.5 5" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/>',
    cake: '<rect x="5" y="11" width="14" height="8" rx="2" fill="#FF8FC7"/><path d="M5 14c1.5 1 3 1 4.5 0s3-1 4.5 0 3.5 1 5 0" stroke="#fff" stroke-width="1.4" fill="none"/><path d="M12 6.5V11" stroke="#7FC4FF" stroke-width="2"/><path d="M12 3.2c.9 1 1 1.9 0 2.8-1-.9-.9-1.8 0-2.8z" fill="#FFB13B"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z" fill="#FFC83D"/><path d="M8 5.5H5.5a2.5 2.5 0 0 0 2.6 3.4M16 5.5h2.5a2.5 2.5 0 0 1-2.6 3.4" stroke="#FFC83D" stroke-width="1.6" fill="none"/><path d="M12 13v3" stroke="#E0A21B" stroke-width="2"/><rect x="8.5" y="16" width="7" height="3.5" rx="1" fill="#B9790F"/><path d="M10 6v2.5" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>',
    pet: '<ellipse cx="12" cy="14" rx="7" ry="6" fill="#FFE08A"/><circle cx="9.6" cy="13" r="1.1" fill="#4A3300"/><circle cx="14.4" cy="13" r="1.1" fill="#4A3300"/><path d="M11 15.4h2l-1 1.1z" fill="#FF8F00"/><path d="M8 8.5l1.5 2.2M16 8.5l-1.5 2.2" stroke="#FFE08A" stroke-width="2.4" stroke-linecap="round"/>',
    moon: '<path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7 7 0 0 1 15.5 3.5z" fill="#B9A6FF"/><circle cx="18" cy="6" r="1" fill="#FFF3B0"/>',
    sun: '<circle cx="12" cy="12" r="4.6" fill="#FFC83D"/><g stroke="#FFC83D" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g>',
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.8" fill="#8E7BEF"/><rect x="8.3" y="5" width="7.4" height="12.5" rx="1" fill="#2B2266"/><circle cx="12" cy="19.3" r=".9" fill="#fff"/><path d="M10 9.5l4 3M14 9.5l-4 3" stroke="#FF8FB3" stroke-width="1.4" stroke-linecap="round"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="2" fill="#FF6B8B"/><rect x="3" y="7" width="18" height="4" rx="1.5" fill="#FF8FA6"/><path d="M12 7v13" stroke="#FFD54A" stroke-width="2.4"/><path d="M12 7c-1.5-3-5-3.5-5-1.5S10 7 12 7zm0 0c1.5-3 5-3.5 5-1.5S14 7 12 7z" fill="#FFD54A"/>'
  };
  const ic = (k, bg) => `<span class="fz-ic" style="background:${bg || 'color-mix(in srgb,var(--pri) 14%,var(--card))'}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${I[k] || I.gift}</svg></span>`;

  /* missões */
  const DAY = [
    { id: 'rx', k: 'rx', n: 3, r: 2, t: 'Mande 3 reações', ic: 'rx' },
    { id: 'chat', k: 'chat', n: 10, r: 2, t: 'Mande 10 mensagens no chat', ic: 'chat' },
    { id: 'humor', k: 'humor', n: 1, r: 1, t: 'Registre teu humor do dia', ic: 'humor' },
    { id: 'dtq', k: 'dtq', n: 3, r: 3, t: 'Responda 3 perguntas do Deep Talk', ic: 'dtq' },
    { id: 'draw', k: 'draw', n: 1, r: 2, t: 'Mande um desenho no Desenha e Adivinha', ic: 'draw' },
    { id: 'guess', k: 'guess', n: 1, r: 1, t: 'Tente adivinhar um desenho', ic: 'guess' },
    { id: 'forca', k: 'forca', n: 1, r: 2, t: 'Jogue a forca', ic: 'forca' },
    { id: 'roleta', k: 'roleta', n: 1, r: 1, t: 'Gire a roleta do casal', ic: 'roleta' },
    { id: 'hist', k: 'hist', n: 1, r: 2, t: 'Guarde um momento na Nossa História', ic: 'hist' },
    { id: 'list', k: 'list', n: 2, r: 1, t: 'Adicione 2 itens nas listas', ic: 'list' },
    { id: 'req', k: 'req', n: 1, r: 1, t: 'Faça um pedido pro teu amor', ic: 'req' },
    { id: 'sono7', k: 'sono7', n: 1, r: 2, t: 'Durma 7h ou mais', ic: 'moon' },
    { id: 'bn', k: 'bn', n: 1, r: 1, t: 'Dê boa noite pro teu amor', ic: 'moon' },
    { id: 'bd', k: 'bd', n: 1, r: 1, t: 'Mande um bom dia', ic: 'sun' },
    { id: 'cama', k: 'cama', n: 1, r: 2, t: 'Até 15 min de celular depois de deitar', ic: 'phone' },
    { id: 'sinc', k: 'sinc', n: 1, r: 2, t: 'Peguem no sono com até 30 min de diferença', ic: 'moon' },
    { id: 'foto', k: 'foto', n: 1, r: 2, t: 'Mande a foto do dia', ic: 'hist' },
    { id: 'beat', k: 'beat', n: 1, r: 1, t: 'Mande um batimento', ic: 'rx' }
  ];
  const WEEK = [
    { id: 'w-days', k: 'days', n: 5, r: 8, t: 'Abra o app em 5 dias da semana', ic: 'days' },
    { id: 'w-dtq', k: 'dtq', n: 15, r: 8, t: 'Responda 15 perguntas do Deep Talk', ic: 'dtq' },
    { id: 'w-rx', k: 'rx', n: 25, r: 6, t: 'Mande 25 reações', ic: 'rx' },
    { id: 'w-draw', k: 'draw', n: 4, r: 6, t: 'Mande 4 desenhos', ic: 'draw' },
    { id: 'w-chat', k: 'chat', n: 80, r: 6, t: 'Mande 80 mensagens no chat', ic: 'chat' },
    { id: 'w-hist', k: 'hist', n: 3, r: 6, t: 'Guarde 3 momentos na Nossa História', ic: 'hist' },
    { id: 'w-meta', k: 'sonoMeta', n: 4, r: 8, t: 'Bata a meta de sono em 4 noites', ic: 'moon' },
    { id: 'w-cama', k: 'camaDuo', n: 3, r: 8, t: 'Os dois com até 15 min de celular na cama em 3 noites', ic: 'phone' }
  ];
  const ACH = [
    { id: 'seq7', t: 'Uma semana seguida', s: 'Pegar a presença 7 dias seguidos', n: 7, r: 5, v: () => FM().ck.best || 0, ic: 'fire' },
    { id: 'seq30', t: 'Um mês seguido', s: 'Pegar a presença 30 dias seguidos', n: 30, r: 20, v: () => FM().ck.best || 0, ic: 'fire' },
    { id: 'rx100', t: 'Coração mole', s: 'Mandar 100 reações', n: 100, r: 10, v: () => tot('rx'), ic: 'rx' },
    { id: 'rx500', t: 'Grudento oficial', s: 'Mandar 500 reações', n: 500, r: 25, v: () => tot('rx'), ic: 'rx' },
    { id: 'dt50', t: 'Papo profundo', s: 'Responder 50 perguntas do Deep Talk', n: 50, r: 10, v: () => tot('dtq'), ic: 'dtq' },
    { id: 'dt300', t: 'Livro aberto', s: 'Responder 300 perguntas do Deep Talk', n: 300, r: 30, v: () => tot('dtq'), ic: 'dtq' },
    { id: 'dr10', t: 'Artista da casa', s: 'Mandar 10 desenhos', n: 10, r: 8, v: () => tot('draw'), ic: 'draw' },
    { id: 'msg500', t: 'Tagarelas', s: 'Mandar 500 mensagens no chat', n: 500, r: 15, v: () => tot('chat'), ic: 'chat' },
    { id: 'col50', t: 'Colecionador', s: 'Ter 50 itens na coleção', n: 50, r: 10, v: () => Object.keys(S.own || {}).length, ic: 'gem' },
    { id: 'col120', t: 'Museu do casal', s: 'Ter 120 itens na coleção', n: 120, r: 25, v: () => Object.keys(S.own || {}).length, ic: 'gem' }
  ];
  const AUTO = [['Giro grátis', '1 por dia na máquina'], ['Missão secreta', '2 quando o outro confirma'], ['Dormir juntos', '1 por noite'], ['Nossa História', '1 por momento novo'], ['Desafio da forca', '1 ao acertar'], ['Repetidos', 'viram brilhos ✦']];

  let MS = null;
  const FM = () => { S.fm = S.fm || {}; const f = S.fm; f.ck = f.ck || { last: '', n: 0, best: 0 }; f.cl = f.cl || {}; f.wk = f.wk || {}; f.ach = f.ach || {}; f.mo = f.mo || {}; f.tot = f.tot || {}; return f; };
  const cnt = k => MS && MS.d === today() ? (MS.c[k] || 0) : 0;
  const wcnt = k => { if (k === 'days') { const f = FM(), w = wkKey(); return Math.max(MS && MS.wk === w ? MS.wd || 0 : 0, (f.wdays && f.wdays.w === w) ? f.wdays.n : 0); } return MS && MS.wk === wkKey() ? (MS.w[k] || 0) : 0; };
  const tot = k => Math.max(FM().tot[k] || 0, MS && MS.tot ? MS.tot[k] || 0 : 0);
  const dayMissions = () => pickN(DAY, 3, 'd' + today());
  const weekMissions = () => pickN(WEEK, 2, 'w' + wkKey());

  /* limpa resgates velhos pra não crescer pra sempre */
  function prune() { const f = FM(), t = today(), w = wkKey(); Object.keys(f.cl).forEach(k => { if (k !== t) delete f.cl[k]; }); Object.keys(f.wk).forEach(k => { if (k !== w) delete f.wk[k]; }); }

  function grant(n, why) { S.tok += n; save(); upd(); try { confetti && confetti(); } catch (e) {} toast('+' + n + (n === 1 ? ' ficha' : ' fichas') + (why ? ' · ' + why : '')); render(); }

  window.fzCheck = () => { const f = FM(), t = today(); if (f.ck.last === t) return; f.ck.n = f.ck.last === yest() ? f.ck.n + 1 : 1; f.ck.last = t; f.ck.best = Math.max(f.ck.best || 0, f.ck.n); const r = f.ck.n % 7 === 0 ? 5 : 1; grant(r, f.ck.n % 7 === 0 ? 'semana completa!' : 'presença do dia'); };
  window.fzDay = id => { const m = DAY.find(x => x.id === id), f = FM(), t = today(); if (!m || cnt(m.k) < m.n) return; f.cl[t] = f.cl[t] || {}; if (f.cl[t][id]) return; f.cl[t][id] = 1; prune(); grant(m.r, 'missão do dia'); };
  window.fzWeek = id => { const m = WEEK.find(x => x.id === id), f = FM(), w = wkKey(); if (!m || wcnt(m.k) < m.n) return; f.wk[w] = f.wk[w] || {}; if (f.wk[w][id]) return; f.wk[w][id] = 1; prune(); grant(m.r, 'desafio da semana'); };
  window.fzAch = id => { const a = ACH.find(x => x.id === id), f = FM(); if (!a || f.ach[id] || a.v() < a.n) return; f.ach[id] = 1; grant(a.r, 'conquista'); };
  window.fzMonth = () => { const m = monthBonus(), f = FM(); if (!m || f.mo[m.key]) return; f.mo[m.key] = 1; grant(m.r, m.t.toLowerCase()); };

  function monthBonus() { const st = S.start; if (!st) return null; const [y, mo, d] = st.split('-').map(Number), n = new Date(); if (!y || n.getDate() !== d) return null;
    const months = (n.getFullYear() - y) * 12 + (n.getMonth() + 1 - mo); if (months <= 0) return null;
    const yr = months % 12 === 0; return { key: n.getFullYear() + '-' + pad(n.getMonth() + 1), r: yr ? 15 : 5, t: yr ? 'Aniversário de namoro' : 'Mêsversário', s: yr ? (months / 12) + (months === 12 ? ' ano' : ' anos') + ' juntos hoje' : months + (months === 1 ? ' mês' : ' meses') + ' juntos hoje' }; }

  const chip = r => `<span class="fz-r"><span class="tok"></span>+${r}</span>`;
  const bar = (v, n) => `<div class="fz-bar"><i style="width:${Math.min(100, v / n * 100).toFixed(1)}%"></i></div>`;
  function row(m, v, done, fn) { const ok = v >= m.n;
    return `<div class="fz-row${done ? ' done' : ''}">${ic(m.ic)}<div class="fz-tx"><b>${m.t}</b>${m.s ? `<small class="mut">${m.s}</small>` : ''}<div class="fz-pr">${bar(v, m.n)}<small class="mut">${Math.min(v, m.n)}/${m.n}</small></div></div>
      ${done ? '<span class="fz-ok"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' : ok ? `<button class="fz-go" onclick="${fn}('${m.id}')">Pegar ${chip(m.r)}</button>` : chip(m.r)}</div>`; }
  const left = () => { const n = new Date(), e = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); const h = Math.floor((e - n) / 36e5), mi = Math.floor((e - n) % 36e5 / 6e4); return h ? h + 'h ' + mi + 'min' : mi + ' min'; };

  function draw() { const box = document.getElementById('s-fichas'); if (!box) return; const f = FM(), t = today();
    if (MS && MS.tot) Object.keys(MS.tot).forEach(k => { f.tot[k] = Math.max(f.tot[k] || 0, MS.tot[k] || 0); });
    const got = f.ck.last === t, nx = got ? f.ck.n : (f.ck.last === yest() ? f.ck.n + 1 : 1), pos = ((nx - 1) % 7) + 1;
    const dots = [1, 2, 3, 4, 5, 6, 7].map(i => { const st = i < pos || (i === pos && got) ? 'on' : i === pos ? 'now' : ''; return `<div class="fz-d ${st}"><span>${i === 7 ? '<svg viewBox="0 0 24 24" width="22" height="22">' + I.gift + '</svg>' : '<span class="tok"></span>'}</span><small>${i === 7 ? '+5' : '+1'}</small></div>`; }).join('');
    const mb = monthBonus();
    const dm = dayMissions(), cl = f.cl[t] || {}, wm = weekMissions(), wc = f.wk[wkKey()] || {};
    const achs = ACH.slice().sort((a, b) => (f.ach[a.id] ? 1 : 0) - (f.ach[b.id] ? 1 : 0) || (b.v() >= b.n) - (a.v() >= a.n));
    box.innerHTML = `
      <div class="card fz-hero"><div class="fz-hd">${ic('fire', 'linear-gradient(135deg,#FFB13B,#FF5A5A)')}<div><b>Presença diária</b><small class="mut">${f.ck.n && (got || f.ck.last === yest()) ? (got ? f.ck.n : f.ck.n) + (f.ck.n === 1 ? ' dia seguido' : ' dias seguidos') : 'Comece uma sequência hoje'}</small></div></div>
        <div class="fz-dots">${dots}</div>
        ${got ? '<div class="fz-wait">Pegou hoje. Volta amanhã pra não perder a sequência</div>' : `<button class="btn fz-big" onclick="fzCheck()">Pegar presença · <span class="tok"></span>+${pos === 7 ? 5 : 1}</button>`}</div>
      ${mb ? `<div class="card fz-month${f.mo[mb.key] ? ' done' : ''}">${ic('cake', 'linear-gradient(135deg,#FF8FC7,#FF5A8A)')}<div class="fz-tx"><b>${mb.t}!</b><small class="mut">${mb.s}</small></div>${f.mo[mb.key] ? '<span class="fz-ok">✓</span>' : `<button class="fz-go" onclick="fzMonth()">Pegar ${chip(mb.r)}</button>`}</div>` : ''}
      <div class="fz-sec"><b>Missões de hoje</b><small class="mut">renovam em ${left()}</small></div>
      <div class="card fz-list">${dm.map(m => row(m, cnt(m.k), !!cl[m.id], 'fzDay')).join('')}</div>
      <div class="fz-sec"><b>Desafios da semana</b><small class="mut">renovam na segunda</small></div>
      <div class="card fz-list">${wm.map(m => row(m, wcnt(m.k), !!wc[m.id], 'fzWeek')).join('')}</div>
      <div class="fz-sec"><b>Conquistas</b><small class="mut">${Object.keys(f.ach).length}/${ACH.length}</small></div>
      <div class="card fz-list">${achs.map(a => row(a, a.v(), !!f.ach[a.id], 'fzAch')).join('')}</div>
      <div class="fz-sec"><b>Também rendem fichas sozinhos</b></div>
      <div class="card fz-auto">${AUTO.map(([a, b]) => `<div><b>${a}</b><small class="mut">${b}</small></div>`).join('')}</div>
      ${MS ? '' : '<p class="mut" style="font-size:12px;text-align:center;margin:10px 0 0">Abra pelo app pra contar o progresso das missões.</p>'}`;
    badge(); }

  /* bolinha na aba quando tem coisa pra pegar */
  function ready() { const f = FM(), t = today(); if (f.ck.last !== t) return true; const cl = f.cl[t] || {}, wc = f.wk[wkKey()] || {}, mb = monthBonus();
    return dayMissions().some(m => !cl[m.id] && cnt(m.k) >= m.n) || weekMissions().some(m => !wc[m.id] && wcnt(m.k) >= m.n) || ACH.some(a => !f.ach[a.id] && a.v() >= a.n) || (mb && !f.mo[mb.key]); }
  function badge() { const b = document.querySelector('.tabs [data-t="fichas"]'); if (b) b.classList.toggle('fz-dot', !!ready()); }

  const css = document.createElement('style');
  css.textContent = `#s-fichas{display:none}#s-fichas.on{display:block}
  .fz-ic{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;flex:0 0 42px;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 3px 8px rgba(0,0,0,.08)}
  .fz-ic svg{filter:drop-shadow(0 1px 1px rgba(0,0,0,.18))}
  .fz-hero{padding:16px}.fz-hd{display:flex;gap:12px;align-items:center}.fz-hd b,.fz-tx b{display:block;font-size:15px}.fz-hd small,.fz-tx small{display:block;font-size:12.5px;margin-top:2px}
  .fz-dots{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin:14px 0 12px}
  .fz-d{display:flex;flex-direction:column;align-items:center;gap:4px}.fz-d>span{width:100%;aspect-ratio:1;max-width:44px;border-radius:13px;display:grid;place-items:center;background:color-mix(in srgb,var(--pri) 8%,var(--card));border:2px solid color-mix(in srgb,var(--pri) 18%,transparent);opacity:.55}
  .fz-d.on>span{opacity:1;background:linear-gradient(160deg,#FFE27A,#FFB13B);border-color:#F59E0B;box-shadow:0 3px 8px rgba(245,158,11,.35)}
  .fz-d.now>span{opacity:1;border-color:var(--pri);animation:fzp 1.4s ease-in-out infinite}.fz-d small{font-size:11px;font-weight:900;opacity:.7}
  @keyframes fzp{50%{transform:scale(1.08);box-shadow:0 0 0 5px color-mix(in srgb,var(--pri) 20%,transparent)}}
  .fz-big{width:100%;justify-content:center}.fz-wait{text-align:center;font-size:13px;font-weight:800;opacity:.7;padding:10px 0 2px}
  .fz-sec{display:flex;justify-content:space-between;align-items:baseline;margin:18px 4px 8px}.fz-sec b{font-size:16px}.fz-sec small{font-size:12px}
  .fz-list{padding:6px 12px}.fz-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid color-mix(in srgb,var(--pri) 10%,transparent)}.fz-row:last-child{border-bottom:0}
  .fz-row.done{opacity:.55}.fz-tx{flex:1;min-width:0}.fz-pr{display:flex;align-items:center;gap:8px;margin-top:6px}.fz-pr small{font-size:11px;font-weight:800;margin:0}
  .fz-bar{flex:1;height:7px;border-radius:9px;background:color-mix(in srgb,var(--pri) 12%,transparent);overflow:hidden}.fz-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--pri),color-mix(in srgb,var(--pri) 60%,#FFD54A))}
  .fz-r{display:inline-flex;align-items:center;gap:3px;font-weight:900;font-size:13px;white-space:nowrap}.fz-r .tok{transform:scale(.85)}
  .fz-go{border:0;border-radius:12px;background:var(--pri);color:#fff;font-weight:900;font-size:13px;height:36px;padding:0 10px;display:inline-flex;align-items:center;gap:6px;font-family:inherit;animation:fzp 1.6s ease-in-out infinite;white-space:nowrap}
  .fz-go .fz-r{color:#fff}.fz-ok{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#2BB57E;color:#fff;font-weight:900}
  .fz-month{display:flex;align-items:center;gap:12px;margin-top:12px;background:linear-gradient(135deg,color-mix(in srgb,#FF8FC7 22%,var(--card)),var(--card))}.fz-month.done{opacity:.6}
  .fz-auto{display:grid;grid-template-columns:1fr 1fr;gap:10px}.fz-auto b{display:block;font-size:13px}.fz-auto small{font-size:12px}
  .tabs button.fz-dot{position:relative}.tabs button.fz-dot:after{content:'';position:absolute;top:6px;right:2px;width:8px;height:8px;border-radius:50%;background:#FF4D6D;box-shadow:0 0 0 2px var(--bg,#fff)}`;
  document.head.appendChild(css);

  /* liga no render do gacha */
  const oR = window.render; window.render = function () { const r = oR.apply(this, arguments); try { if (curT === 'fichas') draw(); else badge(); } catch (e) { console.error(e); } return r; };
  window.addEventListener('message', e => { const d = e.data || {}; if (d.t === 'gData') { if (d.ms) MS = d.ms; setTimeout(() => { try { if (curT === 'fichas') draw(); else badge(); } catch (x) {} }, 30); } });
  const tb = document.querySelector('.tabs [data-t="fichas"]'); if (tb) tb.textContent = 'Ganhar fichas';
  setTimeout(() => { try { badge(); } catch (e) {} }, 300);
})();
