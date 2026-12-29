/* ===== Histórico que não se perde (web 112) =====
   Antes: respostas do Deep Talk, humor, Miss U, sono e foto do dia só iam pra nuvem com os últimos 60 dias, e celular novo (ou reinstalado) subia vazio por cima.
   Agora:
   - couples/<casal>/hist/<uid>_<ano-mês> = { u, m, d: { dia: { dt, mo, mu, sl, fo, n } } }: guarda pra sempre, dia a dia, só somando (merge).
   - Ao entrar, lê a nuvem ANTES de mandar qualquer coisa minha (mtHist.ok) e completa o que falta neste celular, meu e do par.
   - Dia do par que falta na nuvem dele e eu ainda tenho aqui: eu devolvo. */
(function () {
  if (!window.CLOUD) { window.mtHist = { ok: () => true }; return; }
  const DIA = /^\d{4}-\d\d-\d\d$/, chave = () => (CDB.cid() || '') + '|' + (CDB.me() || ''), J = JSON.stringify, P = s => { try { return s == null ? null : JSON.parse(s); } catch (e) { return null; } };
  let pronto = '', lendo = '', nuvem = {}, t = 0;
  const jaLeu = () => { try { return localStorage.getItem('mt_hist') === chave(); } catch (e) { return false; } };
  const ok = () => !!CDB.cid() && (pronto === chave() || jaLeu());
  const junta = (a, b) => Object.assign({}, a || {}, b || {});

  /* o que este celular sabe de cada dia: w = 'me' ou 'them' */
  function dias(w) { const D = {}, poe = (k, c, v) => { if (DIA.test(k) && v != null && v !== '') (D[k] = D[k] || {})[c] = v; };
    Object.entries((w === 'me' ? S.dtMine : S.themDt) || {}).forEach(([k, v]) => { if (v && Object.keys(v).length) poe(k, 'dt', J(v)); });
    Object.entries(S.moodLog || {}).forEach(([k, v]) => { if (v && v[w] != null) poe(k, 'mo', J({ m: v[w], n: v[w + 'Note'] || '' })); });
    Object.entries(S.missu || {}).forEach(([k, v]) => { if (v && v[w]) poe(k, 'mu', v[w]); });
    Object.entries(S.sleepLog || {}).forEach(([k, v]) => { if (v && v[w] && !v[w].demo) poe(k, 'sl', J(v[w])); });
    Object.entries(S.fotoDia || {}).forEach(([k, v]) => { if (v && typeof v[w] === 'string' && v[w].startsWith('mt:')) poe(k, 'fo', v[w]); });
    if (w === 'me' && window.myNights) try { Object.entries(myNights()).forEach(([k, v]) => { if (v && v.h) poe(k, 'n', J(v)); }); } catch (e) {}
    return D; }

  /* completa só o que falta aqui */
  function completa(w, D) { let n = 0; const DT = w === 'me' ? 'dtMine' : 'themDt';
    Object.entries(D).forEach(([k, v]) => { if (!DIA.test(k) || !v) return;
      const dt = P(v.dt); if (dt) { S[DT] = S[DT] || {}; const a = S[DT][k], b = junta(dt, a); if (J(a) !== J(b)) { S[DT][k] = b; n++; } }
      const mo = P(v.mo); if (mo) { S.moodLog = S.moodLog || {}; const x = S.moodLog[k] = S.moodLog[k] || {}; if (x[w] == null) { x[w] = mo.m; x[w + 'Note'] = mo.n || ''; n++; } }
      if (v.mu) { S.missu = S.missu || {}; const x = S.missu[k] = S.missu[k] || { me: 0, them: 0 }; if ((x[w] || 0) < v.mu) { x[w] = v.mu; n++; } }
      const sl = P(v.sl) || (w === 'me' && P(v.n) && (q => ({ h: q.h, from: q.f || 0, to: q.t || 0, ct: q.ct || 0 }))(P(v.n))); if (sl) { S.sleepLog = S.sleepLog || {}; const x = S.sleepLog[k] = S.sleepLog[k] || {}; if (!x[w] || x[w].demo) { x[w] = sl; n++; } }
      if (v.fo) { S.fotoDia = S.fotoDia || {}; const x = S.fotoDia[k] = S.fotoDia[k] || {}; if (!x[w]) { x[w] = v.fo; n++; } } });
    return n; }
  /* a ficha antiga (60 dias) no mesmo formato */
  function daFicha(p) { const D = {}, poe = (k, c, v) => { if (v != null) (D[k] = D[k] || {})[c] = v; }, cada = (j, f) => Object.entries(P(j) || {}).forEach(([k, v]) => DIA.test(k) && f(k, v));
    cada(p.dt, (k, v) => poe(k, 'dt', J(v))); cada(p.moodLog, (k, v) => poe(k, 'mo', J(v))); cada(p.missu, (k, v) => poe(k, 'mu', v)); cada(p.sleep, (k, v) => poe(k, 'sl', J(v))); cada(p.nights, (k, v) => poe(k, 'n', J(v)));
    const f = P(p.foto); if (f && f.k && f.ph) poe(f.k, 'fo', f.ph); return D; }

  async function le() { const q = chave(); if (!CDB.cid() || !CDB.pu() || lendo === q || pronto === q) return; lendo = q; const { F, db, D } = CDB, cid = CDB.cid(), eu = CDB.me(), par = CDB.pu();
    try { const [ps, hs] = await Promise.all([F.runTransaction(db, tx => tx.get(D('couples', cid, 'people', eu))), F.getDocs(F.collection(db, 'couples', cid, 'hist'))]);
      if (chave() !== q) return; /* a ficha vem por transação: é o único jeito de garantir que é a do servidor, e não só o pedacinho que este celular acabou de escrever */ if (hs.metadata.fromCache) throw new Error('sem servidor');
      const M = {}, T = {}; hs.docs.forEach(d => { const x = d.data() || {}, A = x.u === eu ? M : x.u === par ? T : null; if (A) Object.entries(x.d || {}).forEach(([k, v]) => { A[k] = v; }); });
      nuvem = { [eu]: M, [par]: T }; const p = ps.data() || {}, novo = !jaLeu();
      let n = completa('me', M) + completa('them', T) + completa('me', daFicha(p));
      if (novo) { if (p.mood != null) S.mood = p.mood; if (!S.photoMe && p.photo) S.photoMe = p.photo; if (!S.gen && p.gen) S.gen = p.gen; const tn = P(p.nights); if (tn) { if (tn.bed) S.bed = S.bed || tn.bed; if (tn.wake) S.wake = S.wake || tn.wake; } }
      pronto = q; try { localStorage.setItem('mt_hist', q); } catch (e) {} save(); if (n || novo) try { render(); } catch (e) {} setTimeout(sobe, 1500);
    } catch (e) { console.warn('hist', e && e.message); setTimeout(le, 8000); } finally { lendo = ''; } }

  /* manda os dias que mudaram, meus e os que faltam do par */
  async function sobe() { const q = chave(); if (pronto !== q || !navigator.onLine) return; const eu = CDB.me(), par = CDB.pu(), antes = (() => { const d = new Date(); d.setDate(d.getDate() - 2); return d.toISOString().slice(0, 10); })();
    for (const [w, u] of [['me', eu], ['them', par]]) { const D = dias(w), N = nuvem[u] = nuvem[u] || {}, W = {};
      Object.entries(D).forEach(([k, v]) => Object.entries(v).forEach(([c, x]) => { const y = (N[k] || {})[c]; if (w === 'them' ? k > antes || y != null : y === x) return; ((W[k.slice(0, 7)] = W[k.slice(0, 7)] || {})[k] = W[k.slice(0, 7)][k] || {})[c] = x; }));
      for (const [m, d] of Object.entries(W)) try { await CDB.F.setDoc(CDB.D('couples', CDB.cid(), 'hist', u + '_' + m), { u, m, d }, { merge: true }); if (chave() !== q) return; Object.entries(d).forEach(([k, v]) => { N[k] = junta(N[k], v); }); } catch (e) { console.warn('hist sobe', e && e.message); return; } } }
  const o = window.save; window.save = save = function () { const r = o.apply(this, arguments); if (!t) t = setTimeout(() => { t = 0; sobe(); }, 4000); return r; };
  const vai = () => { if (CDB.cid() && CDB.pu() && pronto !== chave()) le(); }; setInterval(vai, 1500); addEventListener('online', vai); document.addEventListener('visibilitychange', () => { if (document.hidden) sobe(); });
  window.mtHist = { ok, sobe, le, junta: (a, b) => { const r = Object.assign({}, a || {}); Object.entries(b || {}).forEach(([k, v]) => { r[k] = junta(r[k], v); }); return r; },
    /* noites do par: guarda as antigas, mas se ele desligou o sono na privacidade some tudo na hora */
    noites: (a, b) => { b = b || {}; const K = Object.keys(b).filter(k => DIA.test(k)); if (!K.length) return b; const r = Object.assign({}, a || {}, b); if (!K.some(k => b[k] && b[k].ct != null)) Object.keys(r).forEach(k => { if (DIA.test(k) && r[k] && r[k].ct != null) { r[k] = Object.assign({}, r[k]); delete r[k].ct; } }); return r; } };
})();
