/* ===== Velha e pedra, papel e tesoura um contra o outro (telas dentro do pet.html) =====
   S.duel = { velha: { id, by, inv, at, m: { casa: uid }, pg: { uid: 1 } }, jokenpo: { id, by, at, r: { rodada: { uid: 0 a 2 } }, pg }, pl: { velha: { uid: vitórias }, jokenpo: {…} } }
   Tudo em mapas por pessoa, pra mesclagem não perder jogada quando os dois mexem juntos. inv = 1: quem começa é o outro. */
(function () {
  const fr = document.getElementById('petFrame'); if (!fr) return;
  const my = () => (window.CLOUD ? S.uid : 'me') || 'me', eu = () => S.me || 'Teu amor';
  const D = () => { const d = S.duel && typeof S.duel === 'object' ? S.duel : (S.duel = {}); d.pl = d.pl || {}; return d; };
  const LN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  /* resumo de cada jogo visto por mim */
  function ver(k) { const g = D()[k], m = my(); if (!g || !g.id) return { st: 'novo' };
    if (k === 'velha') { const M = g.m || {}, n = Object.keys(M).length, b = Array.from({ length: 9 }, (_, i) => M[i] ? (M[i] === m ? 1 : 2) : 0), w = LN.find(l => b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]), eu0 = (g.by === m) !== !!g.inv; return { id: g.id, b, linha: w || null, fim: w ? (b[w[0]] === 1 ? 'eu' : 'par') : n === 9 ? 'empate' : '', vez: n % 2 === 0 ? eu0 : !eu0, at: g.at, st: 'jogo', pg: !!(g.pg || {})[m] }; }
    const R = []; let a = 0, b = 0, i = 0, meu = -1, dele = false; for (; i < 60; i++) { const r = (g.r || {})[i] || {}, o = Object.keys(r).find(x => x !== m); if (r[m] == null || !o) { meu = r[m] == null ? -1 : r[m]; dele = !!o; break; } const d = (r[m] - r[o] + 3) % 3; R.push([r[m], r[o], d]); if (d === 1) a++; if (d === 2) b++; if (a === 2 || b === 2) { i++; break; } }
    return { id: g.id, R, a, b, meu, dele, fim: a === 2 ? 'eu' : b === 2 ? 'par' : '', vez: a < 2 && b < 2 && meu < 0, at: g.at, st: 'jogo', pg: !!(g.pg || {})[m] }; }
  const placar = k => { const p = D().pl[k] || {}, m = my(); return [p[m] || 0, Object.entries(p).filter(([u]) => u !== m).reduce((s, x) => s + x[1], 0)]; };
  let ult = '';
  function manda(ja) { const c = { velha: ver('velha'), jokenpo: ver('jokenpo'), pv: placar('velha'), pj: placar('jokenpo'), me: S.me || 'Você', them: S.them || 'Amor' }, j = JSON.stringify(c); if (!ja && j === ult) return; ult = j; try { fr.contentWindow.postMessage({ t: 'duelo', c }, '*'); } catch (e) {} }
  const NM = { velha: 'na velha', jokenpo: 'no pedra, papel e tesoura' };
  function novo(k) { const d = D(), g = d[k], m = my(); d[k] = k === 'velha' ? { id: Date.now(), by: m, inv: g && (g.by === m) !== !!g.inv ? 1 : 0, at: Date.now(), m: {}, pg: {} } : { id: Date.now(), by: m, at: Date.now(), r: {}, pg: {} }; }
  window.addEventListener('message', e => { if (e.source !== fr.contentWindow) return; const d = e.data || {}, k = d.k === 'velha' ? 'velha' : 'jokenpo', m = my();
    if (d.t === 'petHello') setTimeout(() => manda(true), 700);
    else if (d.t === 'dueloNovo') { const v = ver(k); if (v.st === 'novo' || v.fim || Date.now() - (v.at || 0) > 36 * 36e5) { novo(k); save(); if (k === 'velha' && !ver(k).vez && window.pingEv) pingEv('duVez', eu() + ' te chamou pra velha', 'Tu começa! Abre o Tchamagotchi.', 0); } manda(true); }
    else if (d.t === 'dueloVai') { const g = D()[k], v = ver(k), i = Math.floor(+d.i); if (!g || v.fim || !v.vez) return manda(true);
      if (k === 'velha') { if (!(i >= 0 && i < 9) || g.m[i]) return manda(true); g.m[i] = m; } else { if (!(i >= 0 && i < 3)) return; const n = v.R.length; g.r[n] = Object.assign({}, g.r[n], { [m]: i }); }
      g.at = Date.now(); save(); const w = ver(k); if (window.pingEv && !(window.petJunto && petJunto())) { if (!w.fim) { if (k === 'velha' || !v.dele) pingEv('duVez', eu() + ' jogou ' + NM[k], 'Tua vez! Abre o Tchamagotchi.', k === 'velha' ? 0 : 1); } else pingEv('duFim', w.fim === 'empate' ? 'Deu velha!' : eu() + (w.fim === 'eu' ? ' ganhou de ti ' : ' perdeu pra ti ') + NM[k], 'Bora outra?', 0); }
      manda(true); if (!window.CLOUD) setTimeout(() => demo(k), 1300); }
    else if (d.t === 'dueloPago') { const g = D()[k], v = ver(k); if (!g || !v.fim || v.pg) return; g.pg = Object.assign({}, g.pg, { [m]: 1 }); if (v.fim === 'eu') { const p = D().pl[k] = Object.assign({}, D().pl[k]); p[m] = (p[m] || 0) + 1; } window.msInc && msInc('tama'); save(); manda(true); } });
  /* na demonstração, o outro lado é de mentirinha */
  function demo(k) { const g = D()[k], v = ver(k); if (!g || v.fim) return; if (k === 'velha') { if (v.vez) return; const L = v.b.map((x, i) => x ? -1 : i).filter(i => i >= 0); g.m[L[Math.random() * L.length | 0]] = 'par'; } else { const n = v.R.length; if ((g.r[n] || {}).par != null) return; g.r[n] = Object.assign({}, g.r[n], { par: Math.random() * 3 | 0 }); } g.at = Date.now(); save(); manda(true); }
  window.dueloDemo = demo; setInterval(() => manda(), 900);
})();
