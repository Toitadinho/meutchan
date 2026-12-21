/* ===== Deep Talk: gera as perguntas de cada tema e a agenda de 2 Deep Talks por dia ===== */
(function () {
  const FEEL = ['De boa, tranquilo(a)', 'Feliz', 'Com saudade', 'Inseguro(a)', 'Chateado(a), mas fico quieto(a)', 'Chateado(a), e falo na hora'];
  const NEED = ['Um abraço sem falar nada', 'Que você me escute', 'Espaço pra respirar', 'Ajuda prática', 'Que você me faça rir'];
  const SCALE = ['Nada a ver comigo', 'Um pouco', 'Mais ou menos', 'Bastante', 'Totalmente'];
  const AGREE = ['Concordo total', 'Concordo em parte', 'Depende muito', 'Discordo', 'Discordo total'];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function hsh(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function rng(seed) { let x = parseInt(hsh(seed), 36) || 1; return () => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return x / 4294967296; }; }
  function shuffled(arr, seed) { const a = arr.slice(), r = rng(seed); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const sp = s => (s || '').split('|').map(x => x.trim()).filter(Boolean);

  const USED = {};
  const THEMES = (window.DT2 || []).map((t, ti) => {
    const deep = [], light = [], add = (arr, q) => { q.id = 'x' + hsh(q.t); if (USED[q.id]) return; USED[q.id] = 1; q.theme = ti; arr.push(q); };
    sp(t.sit).forEach(s => { add(deep, { k: 'opc', t: `Como você se sente quando ${s}?`, o: FEEL }); add(deep, { k: 'opc', g: 1, t: `Como você acha que eu me sinto quando ${s}?`, o: FEEL }); });
    sp(t.need).forEach(s => { add(deep, { k: 'opc', t: `“${cap(s)}.” Quando é assim, do que você mais precisa de mim?`, o: NEED }); add(deep, { k: 'opc', g: 1, t: `“${cap(s)}.” Quando eu tô assim, do que você acha que eu mais preciso?`, o: NEED }); });
    sp(t.st).forEach(s => { add(deep, { k: 'opc', t: `Quanto essa frase combina com você hoje? “${s}”`, o: SCALE }); add(deep, { k: 'opc', g: 1, t: `Quanto você acha que essa frase combina comigo? “${s}”`, o: SCALE }); });
    sp(t.op).forEach(s => { add(deep, { k: 'opc', t: `“${s}.” Você concorda?`, o: AGREE }); add(deep, { k: 'opc', g: 1, t: `“${s}.” O que você acha que eu responderia?`, o: AGREE }); });
    sp(t.quem).forEach(s => add(light, { k: 'quem', t: `Quem de nós ${s}?` }));
    const it = sp(t.ou); for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) add(light, { k: 'ou', t: t.ouT.replace('{A}', it[i]).replace('{B}', it[j]), o: [it[i], it[j]] });
    return { n: t.n, e: t.e, deep, light };
  });
  const ALL = {}; THEMES.forEach(t => t.deep.concat(t.light).forEach(q => ALL[q.id] = q));

  /* agenda: sessão s usa o tema order[s % T]; cada sessão pega as próximas perguntas do tema, sem repetir até esgotar */
  const cache = {};
  function schedule(seed) {
    if (cache[seed]) return cache[seed];
    const T = THEMES.length, order = shuffled(THEMES.map((_, i) => i), seed + 'ord'), r = rng(seed + 'sz');
    const D = THEMES.map((t, i) => shuffled(t.deep, seed + 'd' + i)), L = THEMES.map((t, i) => shuffled(t.light, seed + 'l' + i)), dp = THEMES.map(() => 0), lp = THEMES.map(() => 0);
    const H = Math.ceil(2 * 740 / T) + 1, sessions = [];
    for (let s = 0; s < 2 * 800; s++) {
      const ti = order[s % T], x = r(), k0 = x < .52 ? 3 : x < .86 ? 4 : x < .97 ? 5 : 6, done = Math.floor(s / T), left = Math.max(0, H - done - 1);
      /* orçamento: garante que cada tema tenha perguntas novas pra H sessões (mais de 2 anos) */
      const nl = Math.max(1, Math.min(k0 >= 5 ? 2 : 1, L[ti].length - lp[ti] - left)), nd = Math.max(2, Math.min(k0 - nl, D[ti].length - dp[ti] - 2 * left)), qs = [];
      for (let i = 0; i < nd; i++) qs.push(D[ti][dp[ti]++ % D[ti].length]);
      const pos = Math.floor(r() * (nd + 1));
      for (let i = 0; i < nl; i++) qs.splice(Math.min(qs.length, pos + i * 2), 0, L[ti][lp[ti]++ % L[ti].length]);
      sessions.push({ id: 's' + s, theme: ti, qs });
    }
    return cache[seed] = { sessions, dp, lp };
  }
  const START = new Date(2026, 11, 14);
  const dayN = d => Math.max(0, Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - START) / 864e5));
  /* ---------- perguntas novas (21/12/2026 em diante): pra escrever, concorda?, quem de nós e desenhos ----------
     entram como extras nos papos, sem mexer na agenda antiga (os dias anteriores continuam iguais) */
  const NEW0 = dayN(new Date(2026, 11, 21)), X = window.DT2X || {};
  const XP = THEMES.map((t, ti) => { const x = X[t.n] || {}, es = [], ot = [], ad = (arr, q) => { q.id = 'x' + hsh(q.t); if (USED[q.id]) return; USED[q.id] = 1; q.theme = ti; ALL[q.id] = q; arr.push(q); };
    sp(x.esc).forEach(s => ad(es, { k: 'esc', t: s }));
    sp(x.op).forEach(s => { ad(ot, { k: 'opc', t: `“${s}.” Você concorda?`, o: AGREE }); ad(ot, { k: 'opc', g: 1, t: `“${s}.” O que você acha que eu responderia?`, o: AGREE }); });
    sp(x.quem).forEach(s => ad(ot, { k: 'quem', t: `Quem de nós ${s}?` }));
    const a = shuffled(es, 'xe' + ti), b = shuffled(ot, 'xo' + ti), out = []; /* alterna: escrever, outra, escrever... */
    for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (b[i]) out.push(b[i]); } return out; });
  const DES = sp(window.DT2DES).map(t => { const q = { k: 'des', t, id: 'w' + hsh(t) }; ALL[q.id] = q; return q; });
  const DUP = (window.DT2DUP || '').split(';').map(x => x.split('|').map(y => y.trim())).filter(x => x.length === 3).map(([w, a, b]) => { const q = { k: 'dup', t: `Desenho em dupla: ${w}!`, w, a, b, id: 'w' + hsh('dup' + w) }; ALL[q.id] = q; return q; });
  function talks(date, seed) { const sc = schedule(seed || 'meutchan'), n = dayN(date), L = sc.sessions.length, T = THEMES.length, si = [(2 * n) % L, (2 * n + 1) % L];
    return si.map((s, j) => { const x = sc.sessions[s], o = Object.assign({ e: THEMES[x.theme].e, n: THEMES[x.theme].n }, x);
      if (n >= NEW0) { const p = XP[x.theme], qs = x.qs.slice();
        if (p.length) qs.splice(Math.min(qs.length, 1 + (n + j) % 2), 0, p[Math.floor(s / T) % p.length]);
        /* um desenho por dia, alternando o papo: dia sim dia não é em dupla */
        if (j === n % 2) { const dd = (n - NEW0) % 2 ? DUP : DES, k = Math.floor((n - NEW0) / 2); if (dd.length) qs.push(shuffled(dd, 'dw' + (seed || 'meutchan') + Math.floor(k / dd.length))[k % dd.length]); }
        o.qs = qs; }
      return o; }); }
  window.DT2GEN = { THEMES, ALL, talks, schedule, dayN };
})();
