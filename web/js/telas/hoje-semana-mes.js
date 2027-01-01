/* ===== "Hoje" (só o que falta fazer), missão da semana do casal e resumo do mês. Aparecem na aba Dia a dia =====
   S.sem (compartilhado): { w: { 'segunda': { c: { Nome: { farm: 3 } }, cl: { Nome: 1 }, coin: 1 } }, m: { '2026-12': { Nome: { farm: 10 } } } } */
(function () {
  const pad = n => String(n).padStart(2, '0');
  const kOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const wk = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return kOf(d); };
  const me = () => S.me || 'Eu', them = () => S.them || 'Teu amor';

  /* ---------- contadores ---------- */
  const W = () => { S.sem = S.sem && typeof S.sem === 'object' ? S.sem : {}; S.sem.w = S.sem.w || {}; S.sem.m = S.sem.m || {}; const k = wk(); S.sem.w[k] = S.sem.w[k] || { c: {}, cl: {} }; const w = S.sem.w[k]; w.c = w.c || {}; w.cl = w.cl || {};
    Object.keys(S.sem.w).sort().slice(0, -2).forEach(x => delete S.sem.w[x]); Object.keys(S.sem.m).sort().slice(0, -13).forEach(x => delete S.sem.m[x]); return w; };
  const TRACK = ['farm', 'pet', 'dtq', 'duo', 'foto', 'draw', 'hist', 'beat', 'tcOk', 'gym', 'golfe', 'pote', 'voz', 'missu'];
  window.semInc = (k, n) => { if (!TRACK.includes(k)) return; n = n || 1; const w = W(), was = done(); const a = w.c[me()] = w.c[me()] || {}; a[k] = (a[k] || 0) + n; const mk = kOf(new Date()).slice(0, 7), m = S.sem.m[mk] = S.sem.m[mk] || {}, b = m[me()] = m[me()] || {}; b[k] = (b[k] || 0) + n; save();
    if (!was && done()) { window.pingEv && pingEv('semana', 'Missão da semana completa! 🏆', 'Vocês fecharam juntos. Pega tua recompensa em Missões'); setTimeout(() => toast('Missão da semana completa! 🏆 Recompensa em Missões'), 900); } };
  const EX = [['duo', 1, 'Cozinhar um prato a dois', "go('fazenda')"], ['foto', 4, 'Mandar 4 fotos do dia', "go('fotodia')"], ['draw', 3, 'Mandar 3 desenhos', "go('gartic')"], ['hist', 2, 'Guardar 2 momentos na história', "go('historia')"], ['beat', 6, 'Mandar 6 batimentos', "go('home')"]];
  const goals = () => { let h = 0; for (const c of wk()) h = (h * 31 + c.charCodeAt(0)) >>> 0; const X = wk() >= '2026-12-28' ? EX.concat([['tcOk', 8, 'Acertar 8 músicas no Tchantarola', "go('tchan')"], ['gym', 5, 'Postar 5 treinos somando os dois', "go('gym')"], ['golfe', 6, 'Terminar 6 campos de mini-golfe', "go('lontra')"], ['pote', 4, 'Deixar 4 bilhetes no potinho', "go('potinho')"], ['voz', 6, 'Mandar 6 áudios no chat', "tabTo('chat')"], ['missu', 60, 'Mandar 60 Miss U', "go('missu')"]]) : EX; return [['farm', 25, 'Colher 25 plantas na Cozy Farm', "go('fazenda')"], ['pet', 20, 'Cuidar dos pets 20 vezes', 'mtPets()'], ['dtq', 20, 'Responder 20 do Deep Talk', "go('deep')"], X[h % X.length]]; };
  const val = (k, who) => { const c = W().c; return who ? (c[who] || {})[k] || 0 : Object.values(c).reduce((a, x) => a + ((x || {})[k] || 0), 0); };
  const done = () => goals().every(([k, n]) => val(k) >= n);
  window.semClaim = () => { const w = W(); if (!done() || w.cl[me()]) return; w.cl[me()] = 1; if (S.gx) { S.gx.tok = (S.gx.tok || 0) + 10; S.gx.at = Date.now(); } else S.gxPend = (S.gxPend || 0) + 10; let t = '+10 fichas'; if (!w.coin) { w.coin = 1; S.coins = (S.coins || 0) + 500; t += ' e +500 moedas do casal'; } save(); render(); toast(t + ' 🏆'); try { sfx && sfx('win'); } catch (e) {} };

  /* ---------- o que falta hoje ---------- */
  const SV = d => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const I = { cam: MTI.cam, talk: MTI.talk, smile: MTI.smile,
    paw: MTI.paw, leaf: MTI.leaf, cake: MTI.cake, tchan: MTI.tchan,
    check: MTI.check, caps: MTI.caps, star: MTI.star };
  const MIN = { trigo: 60, cenoura: 120, batata: 180, tomate: 240, repolho: 240, morango: 360, milho: 480, abobora: 1440, melancia: 600, uva: 480, beterraba: 300, nabo: 300, cebola: 180, alho: 360, pimenta: 300, pepino: 240, mandioquinha: 720, alhoporo: 600, pimentao_v: 360, pimentao_a: 420, pimentao: 480, brocolis: 420, berinjela: 480, mirtilo: 540, arroz: 600, abacaxi: 1080, cafe: 720, pitaya: 1200, baunilha: 1440 };
  function farmNow() { const f = S.farm, n = Date.now(); let r = 0, d = 0; if (!f || !f.plots) return { r, d }; Object.values(f.plots).forEach(p => { if (!p || !MIN[p.c]) return; const g = (p.g || 0) + Math.max(0, Math.min(n, p.wu || 0) - p.t); if (g >= MIN[p.c] * 6e4) r++; else if ((p.wu || 0) <= n) d++; }); return { r, d }; }
  function items() { const L = [], t = kOf(new Date()), a = (i, tx, fn, sub) => L.push({ i, tx, fn, sub });
    const f = (S.fotoDia || {})[t] || {}; if (window.fdIsOpen && fdIsOpen() && !f.me) a('cam', 'Foto do dia', "go('fotodia')", f.them ? them() + ' já mandou' : 'Mostra o que tá fazendo agora');
    const now = Date.now(); (S.caps || []).some(c => c.d <= t && !(S.capsSeen || {})[c.id] && !(c.byN ? c.byN === S.me : c.by === 'me')) && a('caps', 'Abrir a cápsula do tempo', "go('capsulas')", 'Ela abre hoje');
    const dq = window.dtLeftN ? dtLeftN() : 0; if (dq) a('talk', 'Deep Talk', "go('deep')", dq === 1 ? 'Falta 1 pergunta' : 'Faltam ' + dq + ' perguntas');
    if (S.farm && S.farm.duo && S.farm.duo.by !== me()) a('cake', 'Decorar o bolo', "go('fazenda')", S.farm.duo.by + ' já fez a massa');
    const tc = window.tcHoje ? tcHoje() : null; if (tc) a('tchan', 'Tchantarola', "go('tchan')", tc);
    const av = window.avHoje ? avHoje() : null; if (av) a('paw', av[0], "go('pet')", av[1]);
    const l = S.lontra; if (l && l.v === 2 && window.loNow && !l.trip && !l.sleep) { const s = loNow(l).st, nm = l.name || 'Lontrinha'; const w = s.saude < 40 ? 'Tá doentinha' : s.fome < 35 ? 'Tá com fome' : s.higiene < 30 ? 'Precisa de banho' : s.feliz < 30 ? 'Quer brincar' : s.energia < 20 ? 'Tá cansadinha' : ''; if (w) a('paw', 'Cuidar da ' + nm, "go('lontra')", w); } else if (l && l.trip && now >= l.trip.end) a('paw', 'Buscar a ' + (l.name || 'Lontrinha'), "go('lontra')", 'Voltou de viagem com presente');
    const fm = farmNow(); if (fm.r || fm.d) a('leaf', fm.r ? 'Colher na Cozy Farm' : 'Regar a horta da Cozy Farm', "go('fazenda')", fm.r ? fm.r + (fm.r === 1 ? ' planta pronta' : ' plantas prontas') : fm.d + (fm.d === 1 ? ' canteiro seco' : ' canteiros secos'));
    const rq = (S.reqs || []).filter(r => r.from === 'them' && r.st === 'pendente').length, rc = (S.reqs || []).filter(r => r.from === 'me' && r.st === 'feito').length; if (rq || rc) a('check', rq ? 'Pedido pra fazer' : 'Confirmar pedido', "go('pedidos')", rq ? rq + ' de ' + them() : rc + (rc === 1 ? ' feito' : ' feitos') + ' por ' + them());
    const ml = (S.moodLog || {})[t]; if (!ml || ml.me == null) a('smile', 'Humor do dia', "go('humor')", 'Conta como você tá');
    return L; }
  /* bolinha da aba Dia a dia: falta alguma coisa hoje ou tem prêmio de missão pra pegar */
  window.hojePend = () => items().length > 0 || !!(window.miReady && miReady());
  let more = false; window.hjMore = () => { more = !more; render(); };
  /* missão da semana do casal, usada pela tela Missões */
  window.semInfo = () => ({ G: goals().map(([k, n, t, fn]) => ({ n, t, fn, v: val(k), me: val(k, me()), th: val(k, them()) })), ok: done(), got: !!W().cl[me()] });
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  window.hojeHtml = () => { const L = items(), V = more ? L : L.slice(0, 3), G = goals(), n = G.filter(([k, x]) => val(k) >= x).length, w = W(), ok = done(), got = w.cl[me()];
    const d = new Date(), pm = new Date(d.getFullYear(), d.getMonth() - 1, 1), pk = kOf(pm).slice(0, 7), showM = d.getDate() <= 7 && S.rmSeen !== pk && hasMonth(pm.getFullYear(), pm.getMonth());
    return `<div class="col hj" style="gap:10px"><div class="hj-h"><h2 class="n3-h2">Hoje</h2>${L.length ? `<span class="hj-n">${L.length === 1 ? 'falta 1 coisa' : 'faltam ' + L.length + ' coisas'}</span>` : ''}</div>
      ${showM ? `<button class="n3-row n3-retro" onclick="rtMonth(${pm.getFullYear()},${pm.getMonth()})"><span class="n3-ri">${SV(I.star)}</span><span class="n3-rt"><b>O resumo de ${MES[pm.getMonth()]} tá pronto</b><small>Toca pra ver o mês de vocês</small></span></button>` : ''}
      <div class="hj-c">${L.length ? V.map(x => `<button class="hj-r" onclick="${x.fn}"><span class="hj-i">${SV(I[x.i])}</span><span class="hj-t"><b>${esc(x.tx)}</b><small>${esc(x.sub)}</small></span>${SV('<path d="M9 6l6 6-6 6"/>')}</button>`).join('') + (L.length > 3 ? `<button class="hj-m" onclick="hjMore()">${more ? 'Mostrar menos' : 'Ver mais ' + (L.length - 3)}</button>` : '') : '<div class="hj-z">Tudo feito por hoje. Aproveita o teu amor 💗</div>'}</div>
      <div class="hj-c hj-w"><button class="hj-r" onclick="go('missoesdia')"><span class="hj-i tr">${SV(MTI.medal)}</span><span class="hj-t"><b>Missões</b><small>${window.miSub ? miSub() : ''}</small></span>${window.miReady && miReady() ? '<span class="hj-rd">Pegar</span>' : ''}${SV('<path d="M9 6l6 6-6 6"/>')}</button>
        <div class="hj-seg">${G.map(([k, x]) => `<i><b style="width:${Math.min(100, val(k) / x * 100)}%"></b></i>`).join('')}</div></div></div>`; };

  /* ---------- resumo do mês ---------- */
  const hasMonth = (y, m) => { const p = y + '-' + pad(m + 1), h = o => Object.keys(o || {}).some(k => k.startsWith(p)); return h(S.moodLog) || h(S.dtMine) || h(S.fotoDia) || h(S.missu) || h(S.together) || !!((S.sem || {}).m || {})[p] || (S.stories || []).some(x => (x.d || '').startsWith(p)); };
  document.body.insertAdjacentHTML('beforeend', '<div class="modal" id="mMes" onclick="if(event.target===this)closeModal()"><div class="box col"><h2 style="margin:0">Resumo do mês</h2><div class="mut" style="font-size:13px;margin-top:2px">Escolhe o mês pra ver o de vocês.</div><div class="col" id="mMesL" style="gap:8px;margin-top:8px"></div></div></div>');
  window.mesOpen = () => { const d = new Date(), L = []; for (let i = 0; i < 12; i++) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); if (i === 0 || hasMonth(x.getFullYear(), x.getMonth())) L.push(x); }
    $('mMesL').innerHTML = L.map((x, i) => `<button class="n3-row" style="background:var(--soft)" onclick="closeModal();rtMonth(${x.getFullYear()},${x.getMonth()})"><span class="n3-rt"><b style="text-transform:capitalize">${MES[x.getMonth()]}${x.getFullYear() !== d.getFullYear() ? ' de ' + x.getFullYear() : ''}</b><small>${i === 0 && x.getMonth() === d.getMonth() ? 'até agora' : 'mês completo'}</small></span>${SV('<path d="M9 6l6 6-6 6"/>')}</button>`).join(''); openModal('mMes'); };
  window.mesHtml = () => `<button class="n3-row" onclick="mesOpen()"><span class="n3-ri" style="background:var(--lilsoft);color:var(--n3lil2)">${SV(MTI.bars)}</span><span class="n3-rt"><b>Resumo do mês</b><small>${MES[new Date().getMonth()]} até agora e os meses passados</small></span><span class="n3-rc">${SV('<path d="M9 6l6 6-6 6"/>')}</span></button>`;
  /* números da fazenda, pets e cozinha pro resumo */
  window.mesExtra = p => { const o = {}; Object.entries((S.sem || {}).m || {}).forEach(([k, v]) => { const [y, m] = k.split('-').map(Number); if (y !== p.y || (p.m != null && m - 1 !== p.m)) return; Object.values(v || {}).forEach(c => Object.entries(c || {}).forEach(([q, n]) => { o[q] = (o[q] || 0) + n; })); }); return o; };

  const css = document.createElement('style'); css.textContent = `.hj-h{display:flex;align-items:baseline;justify-content:space-between}.hj-n{font-size:13px;font-weight:800;color:var(--mut)}
  .hj-c{background:var(--card);border-radius:20px;padding:4px 12px;box-shadow:0 4px 14px rgba(120,40,80,.08);display:flex;flex-direction:column}.hj-c .hj-r+.hj-r{border-top:1px solid var(--line)}
  .hj-r{display:flex;align-items:center;gap:12px;min-height:58px;border:0;background:none;text-align:left;font-family:inherit;color:var(--fg);padding:8px 0;width:100%}.hj-r>svg{color:var(--mut2,var(--mut));width:17px}
  .hj-i{width:38px;height:38px;border-radius:12px;background:var(--soft);color:var(--pri2);display:grid;place-items:center;flex:0 0 38px}.hj-i.tr{background:#FFF0C9;color:#9A6400}body.dark .hj-i.tr{background:#4A3A1C;color:#FFD27A}
  .hj-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.hj-t b{font-size:15px;font-weight:900}.hj-t small{font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hj-m{border:0;border-top:1px solid var(--line);background:none;color:var(--pri2);font:900 13px inherit;font-family:inherit;font-weight:900;font-size:13px;height:44px}.hj-z{padding:16px 4px;text-align:center;font-weight:800;font-size:14px}
  .hj-w{padding-bottom:12px}.hj-rd{background:var(--pri);color:#fff;font-size:13px;font-weight:900;border-radius:11px;padding:6px 11px}.hj-seg{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}.hj-seg i,.hj-g i{display:block;height:7px;border-radius:5px;background:color-mix(in srgb,var(--pri) 14%,transparent);overflow:hidden}.hj-seg b,.hj-g i b{display:block;height:100%;border-radius:5px;background:var(--pri)}
  .hj-g{border:0;background:none;font-family:inherit;color:var(--fg);text-align:left;padding:8px 0;display:flex;flex-direction:column;gap:5px;width:100%}.hj-g span{display:flex;justify-content:space-between;gap:8px}.hj-g span b{font-size:14px}.hj-g em{font-style:normal;font-weight:900;font-size:13px;color:var(--mut)}.hj-g small{font-size:12px;color:var(--mut);font-weight:700}.hj-g.ok i b{background:#2BB57E}.hj-g.ok em{color:#1C8A5C}.hj-p{font-size:12.5px;font-weight:800;color:var(--mut);padding-top:4px}`; document.head.appendChild(css);
})();
