/* ===== Avisos pro celular do parceiro: cada ação vira um evento que o serviço do Android dele mostra ===== */
(function () {
  const me = () => S.me || 'Teu amor';
  /* guarda os últimos eventos; vão no campo "ping" do teu perfil na nuvem */
  const last = {};
  window.pingEv = (k, t, b, gapMin) => { const now = Date.now(); if (gapMin && last[k] && now - last[k] < gapMin * 6e4) return; last[k] = now; if (window.mtG) { t = mtG(t, { par: 'me' }); b = mtG(String(b), { par: 'me' }); } /* quem lê é o par: "dele(a)" sou eu */
    S.pingEv = (S.pingEv || []).concat([{ at: now, k, t, b: String(b).slice(0, 140) }]).slice(-20); save(); };
  const wrap = (name, f) => { const o = window[name]; if (typeof o === 'function') window[name] = f(o); };
  const cnt = a => (a || []).length;

  /* pedidos */
  wrap('addReq', o => function () { const n = cnt(S.reqs); const r = o.apply(this, arguments); if (cnt(S.reqs) > n) { const q = S.reqs[S.reqs.length - 1]; pingEv('req', 'Pedido novo', me() + ' pediu: ' + q.txt); } return r; });
  wrap('doneReq', o => function (id) { const q = (S.reqs || []).find(x => x.id === id), was = q && q.st; const r = o.apply(this, arguments); if (q && was !== 'feito' && q.st === 'feito') pingEv('reqDone', 'Pedido feito', me() + ' fez: ' + q.txt + '. Confirma?'); return r; });
  wrap('confirmReq', o => function (id) { const q = (S.reqs || []).find(x => x.id === id), was = q && q.st; const r = o.apply(this, arguments); if (q && was !== 'ok' && q.st === 'ok') pingEv('reqOk', 'Pedido confirmado', me() + ' confirmou: ' + q.txt + ' (+' + Math.min(100, q.pts || 0) + ' moedas)'); return r; });
  /* datas e listas */
  wrap('addDate', o => function () { const n = cnt(S.dates); const r = o.apply(this, arguments); if (cnt(S.dates) > n) { const d = S.dates[S.dates.length - 1], [y, m, dd] = d.d.split('-'); pingEv('date', 'Data nova', me() + ' adicionou "' + d.n + '" em ' + dd + '/' + m); } return r; });
  wrap('addItem', o => function () { const L = S.lists && S.lists[S.curList], n = L ? cnt(L.items) : 0; const r = o.apply(this, arguments); if (L && cnt(L.items) > n) pingEv('list' + S.curList, 'Lista ' + L.name, me() + ' adicionou ' + L.items[L.items.length - 1].t, 3); return r; });
  wrap('newList', o => function () { const r = o.apply(this, arguments); return r; });
  /* Nossa História */
  wrap('hsSave', o => function () { const n = cnt(S.stories); const r = o.apply(this, arguments); if (cnt(S.stories) > n) { const s = S.stories[S.stories.length - 1] || S.stories[0]; pingEv('hist', 'Nossa História', me() + ' guardou um momento novo: ' + (s && s.t || '')); } return r; });
  /* lugares no mapa */
  wrap('plSave', o => function () { const n = cnt(S.places); const r = o.apply(this, arguments); if (cnt(S.places) > n) pingEv('place', 'Lugar novo', me() + ' marcou ' + S.places[S.places.length - 1].n + ' no mapa'); return r; });
  /* roleta: avisa o resultado */
  wrap('spin', o => function () { const w = $('wheel'), t0 = w && w.style.transform; const r = o.apply(this, arguments); if (w && w.style.transform !== t0) setTimeout(() => { const v = $('rlRes') && $('rlRes').textContent; if (v) pingEv('roleta', 'Roleta do date', me() + ' girou a roleta e deu: ' + v); }, 4500); return r; });
  /* Desenha & Adivinha: acertou o desenho */
  wrap('gTry', o => function () { const inb = () => ((S.gartic || {}).inbox || []), before = new Set(inb().filter(g => g.st === 'acertei').map(g => g.id)); const r = o.apply(this, arguments);
    inb().filter(g => g.st === 'acertei' && !before.has(g.id)).forEach(g => pingEv('gRes', 'Desenha & Adivinha', me() + ' acertou teu desenho: ' + g.word)); return r; });
  /* Deep Talk: uma vez por dia */
  wrap('dtAns', o => function () { const k = (window.DEEP && DEEP.now ? DEEP.now() : new Date()).toDateString(); const r = o.apply(this, arguments); if (S.dtPinged !== k) { S.dtPinged = k; pingEv('deep', 'Deep Talk', me() + ' respondeu o Deep Talk de hoje. Bora ver se combinaram?'); } return r; });
  /* forca: desafio novo e resultado */
  wrap('fcSend', o => function () { const n = cnt((S.forca || {}).ch); const r = o.apply(this, arguments); if (cnt((S.forca || {}).ch) > n) pingEv('fcNew', 'Jogo da forca', me() + ' te mandou um desafio na forca'); return r; });
  wrap('fcGuess', o => function () { const st0 = JSON.stringify(((S.forca || {}).ch || []).map(c => c.id + c.st)); const r = o.apply(this, arguments);
    ((S.forca || {}).ch || []).forEach(c => { if (c.st !== 'jogando' && !st0.includes(c.id + c.st) && c.by !== ((window.CLOUD ? S.uid : 'me') || 'me')) pingEv('fcRes', 'Jogo da forca', me() + (c.st === 'ganhou' ? ' acertou teu desafio "' : ' não acertou teu desafio "') + c.word + '"'); }); return r; });
  /* desenho do casal ao vivo: no máximo um aviso a cada 15 min */
  const hookDraw = () => { const cd = window.cloudDraw; if (!cd || cd._pinged) return; cd._pinged = 1; const op = cd.put; cd.put = function () { pingEv('draw', 'Desenho do casal', me() + ' tá desenhando no quadro de vocês', 15); return op.apply(this, arguments); }; };
  hookDraw(); setInterval(hookDraw, 5000);
  /* reação num momento da Nossa História */
  wrap('hsReact', o => function () { const r = o.apply(this, arguments); pingEv('histRx', 'Nossa História', me() + ' reagiu a um momento de vocês', 5); return r; });
})();
