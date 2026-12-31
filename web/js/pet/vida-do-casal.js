/* ===== O que o Tchamagotchi sabe de vocês: sono, clima, falas do dia, diário de quem cuidou e o "ao vivo" (carinho em dupla e cabo de guerra) =====
   S.petD = { d: { dia: { id: { u, k, f, t, n } } }, b: { dia: 1 } }   (nuvem, mesclado)
   couples/<casal>/live/pet = { <uid>: { o: visto às, t: último carinho, g: partida } }   (só ouve com a tela do pet aberta)   */
(function () {
  const fr = document.getElementById('petFrame'); if (!fr) return;
  const pad = n => String(n).padStart(2, '0'), kOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), hoje = () => kOf(new Date());
  const my = () => (window.CLOUD ? S.uid : 'me') || 'me', nm = s => String(s || '').trim().split(' ')[0];
  const manda = o => { try { fr.contentWindow.postMessage(o, '*'); } catch (e) {} };
  const aberto = () => typeof cur !== 'undefined' && cur === 'pet' && document.visibilityState === 'visible';

  /* ---------- clima (Open-Meteo, a mesma conta da fazendinha: só chuva que molha) ---------- */
  let WX = null, wxAt = 0;
  async function clima() { const f = window.fzWeather && fzWeather(); if (f && Date.now() - f.at < 30 * 6e4) { WX = f; return; } if (Date.now() - wxAt < 15 * 6e4) return;
    const ok = p => p && p.lat != null && p.lng != null, p = !window.CLOUD ? { lat: -23.55, lng: -46.63 } : ok(S.myPos) ? S.myPos : ok(S.themPos) ? S.themPos : null; if (!p) return; wxAt = Date.now();
    try { const j = await (await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + (+p.lat).toFixed(2) + '&longitude=' + (+p.lng).toFixed(2) + '&current=precipitation,rain,showers,weather_code,temperature_2m&timezone=auto')).json(), c = j.current || {};
      WX = { rain: Math.max(c.precipitation || 0, (c.rain || 0) + (c.showers || 0)) >= .2, code: c.weather_code | 0, temp: c.temperature_2m, at: Date.now() }; ctx(true); } catch (e) { wxAt = Date.now() - 12 * 6e4; } }

  /* ---------- falas com o que rolou no dia ---------- */
  function falas() { const L = [], k = hoje(), eu = nm(S.me), o = nm(S.them) || 'teu amor', h = new Date().getHours(), t = f => { try { const x = f(); if (x) L.push(...[].concat(x)); } catch (e) {} };
    t(() => { const P = ((S.gym || {}).posts || []).filter(p => p.k === k), a = P.some(p => p.by === S.me), b = P.some(p => p.by !== S.me); return a && b ? 'Os dois treinaram hoje! Tô orgulhoso' : b ? o + ' treinou hoje. E você, ' + eu + '?' : a ? 'Vi que você treinou. Que bração!' : h > 17 ? 'Ninguém treinou hoje? Eu também não' : ''; });
    t(() => { const f = (S.fotoDia || {})[k] || {}; return f.me && f.them ? 'As fotos do dia ficaram lindas' : f.them ? o + ' mandou a foto do dia. Falta a tua!' : ''; });
    t(() => { const m = (S.missu || {})[k] || {}; return m.them >= 3 ? o + ' tá com saudade: ' + m.them + ' Miss U hoje' : m.me >= 3 ? 'Você tá com saudade, né?' : ''; });
    t(() => { const n = window.tcHoje && tcHoje(); return n && typeof n === 'string' ? '' : S.tch && S.tch.d ? 'Já ouviu a música do Tchantarola hoje?' : ''; });
    t(() => { const q = ((S.qd || {})[k] || {}), a = Object.keys(q.me || {}).length, b = Object.keys(q.them || {}).length; return b > a ? o + ' já respondeu a pergunta do dia' : ''; });
    t(() => { const M = (window.MOODS || [])[S.themMood], ml = ((S.moodLog || {})[k] || {}); return M && ml.them != null ? (window.mtG || (x => x))(o + ' tá ' + String(M[1]).toLowerCase() + ' hoje', { me: 'par' }) : ''; });
    t(() => { const now = new Date(); now.setHours(0, 0, 0, 0); let best = null; (S.dates || []).forEach(d => { const x = new Date(d.d + 'T00:00'); if (d.r) { x.setFullYear(now.getFullYear()); if (x < now) x.setFullYear(now.getFullYear() + 1); } const n = Math.round((x - now) / 864e5); if (n >= 0 && n <= 30 && (!best || n < best.n)) best = { n, t: d.n }; }); return best ? (best.n === 0 ? 'Hoje é ' + best.t + '!' : best.n === 1 ? 'Amanhã é ' + best.t + '!' : 'Faltam ' + best.n + ' dias pra ' + best.t) : ''; });
    t(() => { const n = Math.floor((new Date(k + 'T12:00') - new Date(S.start + 'T12:00')) / 864e5); return n > 0 ? [n + ' dias juntos. Eu amo vocês dois'] : ''; });
    t(() => WX && WX.temp != null ? (WX.rain ? 'Chovendo aí? Bora ver filme' : WX.temp >= 30 ? Math.round(WX.temp) + ' graus?! Quero sorvete' : WX.temp <= 15 ? 'Que frio! Me cobre' : '') : '');
    return L.map(x => String(x).slice(0, 90)); }

  /* ---------- diário ---------- */
  const DD = () => { const p = S.petD && typeof S.petD === 'object' ? S.petD : (S.petD = {}); p.d = p.d || {}; p.b = p.b || {}; return p; };
  function anota(k, f) { const D = DD(), d = hoje(), L = D.d[d] = D.d[d] || {}, m = my(), hr = new Date().getHours(), id = m.slice(0, 6) + '_' + hr + '_' + k + (f ? '_' + f : ''), a = L[id]; if (!a && Object.keys(L).length > 60) return;
    L[id] = { u: m, k, f: f || '', t: Date.now(), n: ((a && a.n) || 0) + 1 }; Object.keys(D.d).sort().slice(0, -14).forEach(x => { delete D.d[x]; delete D.b[x]; });
    if (!D.b[d] && Object.values(L).some(x => x.u !== m)) { D.b[d] = 1; S.coins = (S.coins || 0) + 30; toast('Os dois cuidaram hoje: +30 moedas!'); window.syncPet && syncPet(); window.renderPetBits && renderPetBits(); }
    save(); ctx(true); }
  const doDia = () => Object.values((DD().d || {})[hoje()] || {}).sort((a, b) => b.t - a.t).map(x => ({ eu: x.u === my(), k: x.k, f: x.f, n: x.n, h: new Date(x.t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }));
  const antes = () => Object.keys(DD().d).filter(k => k < hoje()).sort().reverse().slice(0, 7).map(k => { const L = Object.values(DD().d[k]), s = q => L.filter(q).reduce((a, x) => a + (x.n || 1), 0); return { d: k.slice(8) + '/' + k.slice(5, 7), a: s(x => x.u === my()), b: s(x => x.u !== my()) }; });

  /* ---------- noite que os dois dormiram ---------- */
  function noite() { try { const k = hoje(), a = ((window.myNights && myNights()) || {})[k], b = (S.themNights || {})[k]; if (!a || !b || !a.f || !b.f || !a.t || !b.t) return null; const ini = Math.max(a.f, b.f), fim = Math.min(a.t, b.t), ac = Math.max(a.t, b.t); if (ac > Date.now() || fim - ini < 3 * 36e5) return null; return { k, h: (fim - ini) / 36e5, ac }; } catch (e) { return null; } }

  /* ---------- manda tudo pro bicho ---------- */
  let ult = '', live = {}, un = null, cidL = '';
  const dorme = q => { try { const s = window.slpData && slpData(q); return !!(s && s.st === 'dorme'); } catch (e) { return false; } };
  function ctx(ja) { const c = { me: S.me || '', them: S.them || '', sm: dorme('me'), st: dorme('them'), wx: WX ? { rain: !!WX.rain } : null, falas: aberto() ? falas() : [], dia: doDia(), dias: antes(), noite: noite(), on: !!(live.o && Date.now() - live.o < 75000), aberto: aberto(), nv: window.CLOUD ? ((window.mtSync && mtSync()) || {}).ok || 1 : 0 };
    const j = JSON.stringify(c); if (!ja && j === ult) return; ult = j; manda({ t: 'petCtx', c }); }

  /* ---------- ao vivo ---------- */
  const ref = () => CDB.D('couples', CDB.cid(), 'live', 'pet'), pode = () => window.CLOUD && window.CDB && CDB.cid() && CDB.pu();
  const grava = o => { if (pode()) CDB.F.setDoc(ref(), { [CDB.me()]: o }, { merge: true }).catch(() => {}); };
  let vT = 0, meuT = 0, delaT = 0, primeiro = true;
  function liga() { if (!aberto()) { if (un) { un(); un = null; live = {}; primeiro = true; grava({ o: 0 }); ctx(); } return; } if (!pode()) return; if (un && cidL === CDB.cid()) return; if (un) un(); cidL = CDB.cid(); primeiro = true;
    un = CDB.F.onSnapshot(ref(), s => { const p = ((s.data() || {})[CDB.pu()]) || {}; recebe(p); }, () => {}); }
  function recebe(p) { const novo = !primeiro && p.t && p.t !== live.t; primeiro = false; live = p; if (novo) { delaT = Date.now(); manda({ t: 'petMao' }); junta(); } if (p.a) manda({ t: 'avLive', a: p.a }); manda({ t: 'live', p: { g: p.g || null, on: !!(p.o && Date.now() - p.o < 75000) } }); ctx(); }
  const junta = () => { if (meuT && delaT && Math.abs(meuT - delaT) < 6000 && Date.now() - Math.min(meuT, delaT) < 6000) manda({ t: 'petDupla' }); };

  window.addEventListener('message', e => { if (e.source !== fr.contentWindow) return; const d = e.data || {};
    if (d.t === 'petHello') { ult = ''; setTimeout(() => ctx(true), 900); }
    else if (d.t === 'petLog') anota(String(d.k || '').slice(0, 12), String(d.f || '').slice(0, 12));
    else if (d.t === 'petToque') { meuT = Date.now(); grava({ t: meuT, o: meuT }); junta(); if (!window.CLOUD) setTimeout(() => recebe(Object.assign({}, live, { t: Date.now(), o: Date.now() })), 1800); }
    else if (d.t === 'avTok') { grava({ a: { i: String(d.i || '').slice(0, 20), p: Math.max(0, Math.min(100, +d.p || 0)), at: Date.now() }, o: Date.now() }); if (!window.CLOUD) avDemo(String(d.i || '')); }
    else if (d.t === 'liveSet' && d.g) { const g = { id: String(d.g.id || '').slice(0, 20), st: String(d.g.st || '').slice(0, 6), at: +d.g.at || 0, n: +d.g.n || 0 }; grava({ g, o: Date.now() });
      if (g.st === 'conv' && window.pingEv && !(live.o && Date.now() - live.o < 60000)) pingEv('petCabo', 'Cabo de guerra', nm(S.me) + ' te chamou pro cabo de guerra. Abre o Tchamagotchi!', 1); if (!window.CLOUD) demo(g); } });
  window.petJunto = () => !!(live.o && Date.now() - live.o < 60000 && aberto()); /* os dois com o Tchamagotchi aberto agora */
  /* na demonstração, o outro lado é de mentirinha */
  let aT = 0, aP = 0, aI = ''; function avDemo(i) { if (i !== aI) { aI = i; aP = 0; } if (aT) return; aT = setTimeout(() => { aT = 0; aP = Math.min(100, aP + 4); recebe(Object.assign({}, live, { a: { i, p: aP, at: Date.now() }, o: Date.now() })); }, 900); }
  let dT = 0; function demo(g) { if (g.st !== 'conv') return; clearInterval(dT); let n = 0, i = 0; setTimeout(() => { recebe({ o: Date.now(), g: { id: g.id, st: 'sim', at: Date.now(), n: 0 } }); dT = setInterval(() => { i++; if (i > 4) n += 3 + Math.floor(Math.random() * 2); const fim = i > 26; recebe({ o: Date.now(), g: { id: g.id, st: fim ? 'fim' : 'vai', at: Date.now(), n } }); if (fim) clearInterval(dT); }, 700); }, 1500); }

  let era = false; setInterval(() => { const a = aberto(); if (a !== era) { era = a; liga(); clima(); ctx(true); } if (a) { liga(); clima(); if (Date.now() - vT > 40000) { vT = Date.now(); grava({ o: vT }); } } ctx(); }, 2000);
  document.addEventListener('visibilitychange', () => liga());
})();
