/* ===== Meu Tchan na nuvem: login, pareamento e sincronização com o Firebase ===== */
(function () {
  const CFG = window.FBCONFIG;
  if (!CFG || !CFG.apiKey || !window.FB) { window.CLOUD = false; return; }
  window.CLOUD = true;
  const F = window.FB;
  const app = F.initializeApp(CFG);
  const auth = F.initializeAuth(app, { persistence: F.browserLocalPersistence });
  let db; try { db = F.persistentLocalCache && !window.FBEMU ? F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentSingleTabManager({ forceOwnership: true }) }) }) : F.initializeFirestore(app, {}); } catch (e) { db = F.initializeFirestore(app, {}); }
  if (window.FBEMU) { F.connectAuthEmulator(auth, 'http://' + FBEMU + ':9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, FBEMU, 8080); }
  const D = (...p) => F.doc(db, ...p); 
  window.CDB = { F, db, D: (...p) => F.doc(db, ...p), cid: () => cid, me: () => me, pu: () => pu };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const rnd = n => Array.from({ length: n }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

  /* ---------- estado limpo na primeira vez (sai o modo demonstração) ---------- */
  function cleanState(keepLogin) {
    const prefs = { dark: S.dark, theme: S.theme, gen: S.gen, notif: S.notif, bed: S.bed, wake: S.wake, wall: S.wall, bub: S.bub, wallImg: S.wallImg };
    S = Object.assign(JSON.parse(JSON.stringify(DEF)), prefs, {
      cloud: 1, logged: !!keepLogin, paired: false, me: '', them: '', pts: { me: 0, them: 0 }, mood: 1, rx: [], msgs: [], reqs: [], dates: [], stories: [], places: [],
      lists: [{ name: 'Mercado', items: [] }, { name: 'Filmes', items: [] }], moodLog: {}, missu: {}, sleepLog: {}, together: {}, coins: 30, nlog: [], photoThem: ''
    });
    S.start = today();
  }
  if (S.cloud !== 1) { cleanState(false); save(); }

  /* ---------- telas de login e pareamento ---------- */
  const lg = document.querySelector('#login .card');
  lg.innerHTML = `<h2 style="font-size:22px" id="lgTitle">Entrar</h2>
    <label class="lb" id="lgNameL" style="display:none">Teu nome<input class="field" id="lgName" placeholder="Como te chamam" maxlength="20"></label>
    <label class="lb">E-mail<input class="field" id="lgEmail" type="email" autocomplete="email" placeholder="voce@email.com"></label>
    <label class="lb">Senha<input class="field" id="lgPass" type="password" autocomplete="current-password" placeholder="Pelo menos 6 caracteres"></label>
    <button class="btn" id="lgGo" onclick="cloudAuth()">Entrar</button>
    <button class="btn sec" id="lgSwap" onclick="cloudSwap()">Criar conta nova</button>
    <button style="border:0;background:none;color:var(--pri2);font-weight:800;font-size:15px;padding:10px;text-decoration:underline" id="lgForgot" onclick="cloudForgot()">Esqueci a senha</button>
    <div id="lgMsg" role="status" style="display:none;background:var(--soft);border-radius:14px;padding:12px 14px;font-size:14px;font-weight:700;line-height:1.4;overflow-wrap:anywhere"></div>`;
  const note = document.querySelector('#login > p.mut'); if (note) note.textContent = 'Cada um cria a própria conta. Depois vocês se conectam com um código.';
  let signup = false;
  window.cloudSwap = () => { signup = !signup; $('lgTitle').textContent = signup ? 'Criar conta' : 'Entrar'; $('lgNameL').style.display = signup ? '' : 'none'; $('lgGo').textContent = signup ? 'Criar conta' : 'Entrar'; $('lgSwap').textContent = signup ? 'Já tenho conta' : 'Criar conta nova'; $('lgForgot').style.display = signup ? 'none' : ''; $('lgMsg').style.display = 'none'; $('lgPass').autocomplete = signup ? 'new-password' : 'current-password'; };
  const ERR = { 'auth/invalid-email': 'E-mail inválido', 'auth/email-already-in-use': 'Esse e-mail já tem conta. Toca em "Já tenho conta"', 'auth/weak-password': 'Senha fraca, usa pelo menos 6 caracteres', 'auth/invalid-credential': 'E-mail ou senha errados', 'auth/wrong-password': 'E-mail ou senha errados', 'auth/user-not-found': 'Não achei conta com esse e-mail', 'auth/too-many-requests': 'Muitas tentativas. Espera um pouco', 'auth/network-request-failed': 'Sem internet' };
  const err = e => toast(ERR[e && e.code] || 'Deu ruim: ' + ((e && e.code) || e));
  let busy = false;
  window.cloudAuth = async () => {
    if (busy) return; const em = $('lgEmail').value.trim(), pw = $('lgPass').value, nm = $('lgName').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(em)) return toast('Coloca um e-mail válido'); if (pw.length < 6) return toast('Senha com pelo menos 6 caracteres'); if (signup && !nm) return toast('Coloca teu nome');
    busy = true; $('lgGo').textContent = 'Aguarde...';
    try {
      if (signup) { const c = await F.createUserWithEmailAndPassword(auth, em, pw); await F.updateProfile(c.user, { displayName: nm }); await F.setDoc(D('users', c.user.uid), { name: nm, email: em, at: Date.now() }); }
      else await F.signInWithEmailAndPassword(auth, em, pw);
    } catch (e) { err(e); }
    busy = false; $('lgGo').textContent = signup ? 'Criar conta' : 'Entrar';
  };
  /* esqueci a senha: o Firebase não conta se o e-mail tem conta ou não, então o texto fala "se tiver conta" */
  let fgAt = 0;
  window.cloudForgot = async () => {
    const em = $('lgEmail').value.trim(); if (!/^\S+@\S+\.\S+$/.test(em)) { toast('Escreve teu e-mail primeiro'); return $('lgEmail').focus(); }
    const w = Math.ceil((fgAt + 60000 - Date.now()) / 1000); if (w > 0) return toast('Já mandei. Dá pra pedir de novo em ' + w + 's');
    fgAt = Date.now(); $('lgForgot').textContent = 'Mandando...';
    try { auth.languageCode = 'pt-BR'; await F.sendPasswordResetEmail(auth, em); $('lgMsg').textContent = 'Se ' + em + ' tiver conta aqui, o link pra criar a senha nova chega em alguns minutos. Olha o spam também. Depois é só voltar e entrar.'; $('lgMsg').style.display = ''; }
    catch (e) { fgAt = 0; err(e); }
    $('lgForgot').textContent = 'Esqueci a senha';
  };
  window.doLogin = () => cloudAuth();

  const pr = $('pair');
  pr.innerHTML = `<div><div style="font-size:13px;font-weight:900;color:var(--pri2)">PASSO 2 DE 2</div><h1 style="margin-top:6px">Conecte com seu amor</h1><p class="mut" style="margin:8px 0 0;font-size:14px">Manda teu código pro teu amor digitar no app dele(a). Ou digita o código que ele(a) te mandou.</p></div>
    <div class="card col" style="align-items:center"><div class="mut" style="font-size:13px">Teu código</div><div id="myCode" style="font-size:34px;font-weight:900;letter-spacing:8px;color:var(--pri2)">...</div>
      <div class="row" style="width:100%"><button class="btn sec" onclick="copyCode()">Copiar</button><button class="btn sec" onclick="shareCode()">Compartilhar</button></div>
      <div class="mut" style="font-size:12px" id="pairWait">Esperando teu amor digitar...</div></div>
    <div class="card col"><label class="lb">Código do teu amor<input class="field" id="pCode" placeholder="Ex.: A3F9KZ" maxlength="6" style="letter-spacing:6px;text-transform:uppercase"></label>
      <label class="lb">Desde quando vocês estão juntos?<input class="field" id="pStart" type="date"></label>
      <button class="btn" id="pGo" onclick="doPair()">Conectar</button></div>
    <button style="border:0;background:none;color:var(--mut);font-weight:800;font-size:13px" onclick="cloudOut()">Sair dessa conta</button>`;
  $('pStart').value = S.start || today();
  window.copyCode = () => { try { navigator.clipboard.writeText(myCode).catch(() => {}); } catch (e) {} toast('Código copiado: ' + myCode); };
  window.shareCode = () => { const t = 'Baixa o Meu Tchan e digita meu código pra gente se conectar: ' + myCode; if (navigator.share) navigator.share({ text: t }).catch(() => {}); else copyCode(); };


  /* ---------- sessão ---------- */
  let me = null, cid = null, pu = null, myCode = '', unsub = [], codeUnsub = null;
  const stopAll = () => { unsub.forEach(f => { try { f(); } catch (e) {} }); unsub = []; if (codeUnsub) { codeUnsub(); codeUnsub = null; } };
  window.cloudOut = () => ask('Sair da conta neste celular?', false, async () => { stopAll(); try { if (window.Android && Android.stopLocService) Android.stopLocService(); } catch (e) {} await F.signOut(auth); cleanState(false); save(); Native.clear(); stack = []; show('login'); });
  window.logout = window.cloudOut;

  F.onAuthStateChanged(auth, async u => {
    stopAll();
    if (!u) { if (S.logged) { cleanState(false); save(); } stack = []; show('login'); return; }
    if (S.uid && S.uid !== u.uid) cleanState(true);
    me = u.uid; S.uid = me; S.logged = true; save();
    let ud; try { ud = (await F.getDoc(D('users', me))).data(); } catch (e) { ud = null; }
    if (!ud) { ud = { name: u.displayName || (u.email || '').split('@')[0], email: u.email, at: Date.now() }; await F.setDoc(D('users', me), ud); }
    S.me = ud.name;
    if (ud.coupleId) startCouple(ud.coupleId); else showPair(ud);
  });

  async function showPair(ud) {
    stack = []; show('pair');
    myCode = ud.code || '';
    if (myCode) { const c = await F.getDoc(D('codes', myCode)).catch(() => null); if (!c || !c.exists() || c.data().uid !== me) myCode = ''; }
    if (!myCode) { for (let i = 0; i < 5; i++) { const c = rnd(6); const ex = await F.getDoc(D('codes', c)).catch(() => null); if (ex && ex.exists()) continue; myCode = c; break; }
      await F.setDoc(D('codes', myCode), { uid: me, name: S.me, at: Date.now() }); await F.setDoc(D('users', me), { code: myCode }, { merge: true }); }
    $('myCode').textContent = myCode;
    codeUnsub = F.onSnapshot(D('codes', myCode), async s => { const d = s.data(); if (d && d.coupleId) { codeUnsub(); codeUnsub = null; await F.setDoc(D('users', me), { coupleId: d.coupleId, code: '' }, { merge: true }); F.deleteDoc(D('codes', myCode)).catch(() => {}); toast('Conectados!'); startCouple(d.coupleId); } });
  }
  window.doPair = async () => {
    const c = $('pCode').value.trim().toUpperCase(); if (c.length !== 6) return toast('O código tem 6 caracteres');
    if (c === myCode) return toast('Esse é o teu código. Digita o do teu amor');
    $('pGo').textContent = 'Conectando...';
    try {
      const s = await F.getDoc(D('codes', c)); const d = s.exists() ? s.data() : null;
      if (!d) { toast('Não achei esse código'); return; } if (d.partner) { toast('Esse código já foi usado'); return; }
      const ref = F.doc(F.collection(db, 'couples'));
      await F.setDoc(ref, { members: [d.uid, me], names: { [d.uid]: d.name, [me]: S.me }, at: Date.now(), start: $('pStart').value || today(), coins: 30 });
      await F.updateDoc(D('codes', c), { partner: me, coupleId: ref.id });
      await F.setDoc(D('users', me), { coupleId: ref.id, code: '' }, { merge: true });
      if (codeUnsub) { codeUnsub(); codeUnsub = null; } if (myCode) F.deleteDoc(D('codes', myCode)).catch(() => {});
      toast('Conectados com ' + d.name + '!'); startCouple(ref.id);
    } catch (e) { err(e); } finally { $('pGo').textContent = 'Conectar'; }
  };

  /* ---------- tradução eu/parceiro ---------- */
  const SHARED = ['reqs', 'lists', 'dates', 'places', 'dateIdeas', 'couple', 'start', 'pts', 'together', 'pet', 'missions', 'diceA', 'diceB', 'gscore', 'sleepTg', 'adLast', 'forca', 'caps', 'cds', 'qd', 'lontra', 'gym', 'farm', 'ciclo', 'sem', 'mt', 'pote', 'enc', 'metas', 'wakeV', 'tch', 'fotoRx', 'petD', 'duel', 'vir', 'petAv'];
  const out = {
    reqs: () => (S.reqs || []).map(r => Object.assign({}, r, { from: r.from === 'me' ? me : r.from === 'them' ? pu : r.from })),
    pts: () => ({ [me]: (S.pts || {}).me || 0, [pu]: (S.pts || {}).them || 0 }),
    pet: () => S.petFull || null,
    missions: () => ({ [me]: S.mission || null, [pu]: S.themMission || null }),
    gscore: () => { const g = (S.gartic || {}).score || {}; return { [me]: g.me || 0, [pu]: g.them || 0 }; },
    sleepTg: () => S.sleepTg || null,
    adLast: () => S.adLast || null,
    qd: () => { const o = {}; Object.keys(S.qd || {}).forEach(k => { const d = S.qd[k] || {}; o[k] = {}; if (d.me) o[k][me] = d.me; if (d.them) o[k][pu] = d.them; }); return o; }
  };
  const inn = {
    reqs: v => S.reqs = (v || []).map(r => Object.assign({}, r, { from: r.from === me ? 'me' : 'them' })),
    pts: v => S.pts = { me: (v || {})[me] || 0, them: (v || {})[pu] || 0 },
    pet: v => { if (v && JSON.stringify(v) !== JSON.stringify(S.petFull || null)) { const loc = (S.petFull || {}).owned || [], ow = [...new Set([...(v.owned || []), ...loc])], more = ow.length > (v.owned || []).length; S.petFull = Object.assign({}, v, { owned: ow }); petLoad(S.petFull); if (more) setTimeout(() => { try { lastC.pet = '__'; save(); } catch (e) {} }, 500); } },
    missions: v => { v = v || {}; const m = v[me], t = v[pu]; if (m && S.mission && S.mission.k === m.k && S.mission.st === 'aguardando' && m.st === 'ok') setTimeout(() => toast(S.them + ' confirmou tua missão! +' + 10 * m.lv + ' moedas'), 300);
      if (t && t.st === 'aguardando' && (!S.themMission || S.themMission.st !== 'aguardando')) setTimeout(() => toast(S.them + ' cumpriu a missão secreta. Confirma lá!'), 300); S.mission = m || null; S.themMission = t || null; },
    gscore: v => { S.gartic = S.gartic || { sent: [], inbox: [], score: { me: 0, them: 0 }, seeded: true }; S.gartic.score = { me: (v || {})[me] || 0, them: (v || {})[pu] || 0 }; },
    sleepTg: v => { const old = S.sleepTg; S.sleepTg = v || null; setTimeout(() => sleepSync(old), 0); },
    adLast: v => { const old = S.adLast; S.adLast = v || null; if (v && v.by === pu && (!old || old.at !== v.at)) setTimeout(() => adShow(v, true), 0); }
  };
  inn.qd = v => { const tk = typeof todayKey === 'function' ? todayKey() : '', old = ((S.qd || {})[tk] || {}).them || {}; S.qd = {};
    Object.keys(v || {}).forEach(k => { const d = v[k] || {}; S.qd[k] = {}; if (d[me]) S.qd[k].me = d[me]; if (d[pu]) S.qd[k].them = d[pu]; });
    const nw = ((S.qd[tk] || {}).them) || {}; if (Object.keys(nw).length > Object.keys(old).length && !applying0) setTimeout(() => toast(S.them + ' respondeu a pergunta do dia 💬'), 400); };
  inn.farm = v => { S.farm = v || null; if (window.fzPush) setTimeout(() => fzPush(true), 0); };
  /* aventura já recebida não volta, mesmo que o outro celular tenha mexido nela na mesma hora */
  const semAv = v => v && v.cur && ((v.ult && v.cur.ini === v.ult.ini) || v.cur.ini <= (v.canc || 0)) ? Object.assign({}, v, { cur: null }) : v; window.mtSemAv = semAv;
  /* os dois tocaram em Guardar na mesma hora: o par já recebeu esse prêmio, então o meu não soma outra vez */
  const avRepete = (b, m, v) => { const x = m && m.ult, y = v && v.ult, z = b && b.ult; return x && y && x.ini === y.ini && !(z && z.ini === x.ini) ? x.c || 0 : 0; };
  inn.petAv = v => { S.petAv = semAv(v) || null; if (window.avPush) setTimeout(() => avPush(true), 0); };
  inn.lontra = v => { S.lontra = v || null; if (window.loPush) setTimeout(() => loPush(true), 0); };
  let applying0 = true; setTimeout(() => { applying0 = false; }, 8000);
  const ser = f => JSON.stringify(out[f] ? out[f]() : (S[f] === undefined ? null : S[f]));
  const lastC = {}; let lastCoins = null, lastMine = '', applying = false;
  /* mesclagem a três (o que tinha antes, o meu e o da nuvem): ninguém perde item quando os dois mexem juntos */
  const MERGE = ['reqs', 'lists', 'dates', 'places', 'dateIdeas', 'caps', 'cds', 'together', 'qd', 'lontra', 'gym', 'farm', 'ciclo', 'sem', 'mt', 'pote', 'enc', 'metas', 'wakeV', 'tch', 'fotoRx', 'petD', 'duel', 'vir', 'petAv'];
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const idList = a => Array.isArray(a) && a.length > 0 && a.every(x => x && typeof x === 'object' && x.id != null);
  function m3(base, mine, srv) {
    if (eq(mine, base)) return srv; if (eq(srv, base) || eq(srv, mine)) return mine;
    if (Array.isArray(mine) && Array.isArray(srv) && (idList(mine) || idList(srv) || idList(base))) {
      const B = new Map((Array.isArray(base) ? base : []).filter(x => x && x.id != null).map(x => [String(x.id), x])), M = new Map(mine.filter(x => x && x.id != null).map(x => [String(x.id), x])), Sv = new Map(srv.filter(x => x && x.id != null).map(x => [String(x.id), x]));
      const out = [], seen = new Set();
      const take = (id) => { if (seen.has(id)) return; seen.add(id); const b = B.get(id), m = M.get(id), v = Sv.get(id);
        if (m && v) out.push(b ? m3(b, m, v) : m); else if (m && !v) { if (!b || !eq(b, m)) out.push(m); } else if (v && !m) { if (!b || !eq(b, v)) out.push(v); } };
      srv.forEach(x => x && x.id != null && take(String(x.id))); mine.forEach(x => x && x.id != null && take(String(x.id)));
      return out; }
    if (mine && srv && typeof mine === 'object' && typeof srv === 'object' && !Array.isArray(mine) && !Array.isArray(srv)) {
      const b = base && typeof base === 'object' && !Array.isArray(base) ? base : {}, o = {}, keys = new Set([...Object.keys(srv), ...Object.keys(mine)]);
      keys.forEach(k => { const hm = k in mine, hs = k in srv, hb = k in b; if (hm && hs) o[k] = m3(b[k], mine[k], srv[k]); else if (hm) { if (!hb || !eq(b[k], mine[k])) o[k] = mine[k]; } else if (hs) { if (!hb || !eq(b[k], srv[k])) o[k] = srv[k]; } });
      return o; }
    return mine; }
  /* fazenda: experiência, mochila e contadores que os dois mexeram ao mesmo tempo somam, em vez de um apagar o outro (igual ao somaFz de js/sitio/ponte.js) */
  const somaFz = (b, m, v, o) => { if (!o || !m || !v || typeof o !== 'object') return o; b = b || {}; const n = x => typeof x === 'number' ? x : 0, z = (B, M, V, O, k) => { if (n(M[k]) !== n(B[k]) && n(V[k]) !== n(B[k])) { O[k] = Math.max(0, n(V[k]) + n(M[k]) - n(B[k])); if (!O[k] && O === o.inv) delete O[k]; } };
    ['xp', 'sin'].forEach(k => z(b, m, v, o, k)); [['inv'], ['viz'], ['st', ['col', 'gig', 'tchan']]].forEach(([c, L]) => { if (o[c] && m[c] && v[c]) (L || Object.keys(Object.assign({}, m[c], v[c]))).forEach(k => z(b[c] || {}, m[c], v[c], o[c], k)); }); return o; };
  const junta = (b, m, v, f) => f === 'petAv' ? semAv(m3(b, m, v)) : f === 'farm' ? (eq(m, b) || eq(v, b) ? m3(b, m, v) : somaFz(b, m, v, JSON.parse(JSON.stringify(m3(b, m, v))))) : m3(b, m, v);
  window.mtM3 = m3;
  window.mtJunta = (b, m, v) => junta(b, m, v, 'farm');
  const parse = j => { try { return j == null || j === '__' ? null : JSON.parse(j); } catch (e) { return null; } };
  const applyF = (f, v) => { if (inn[f]) inn[f](v); else if (v !== null) S[f] = v; };
  const mine = () => { const ml = {}, mu = {}, sl = {}, cut = (() => { const d = new Date(); d.setDate(d.getDate() - 60); return d.toISOString().slice(0, 10); })();
    Object.entries(S.moodLog || {}).forEach(([k, v]) => { if (k >= cut && v && v.me != null) ml[k] = { m: v.me, n: v.meNote || '' }; });
    Object.entries(S.missu || {}).forEach(([k, v]) => { if (k >= cut && v && v.me) mu[k] = v.me; });
    Object.entries(S.sleepLog || {}).forEach(([k, v]) => { if (k >= cut && v && v.me && !v.me.demo) sl[k] = v.me; });
    const tg = S.sleepTg, ms = S.mission;
    return { ...(S.gen ? { gen: S.gen } : {}), name: S.me, photo: S.photoMe || '', mood: S.mood == null ? null : S.mood, moodLog: JSON.stringify(ml), missu: JSON.stringify(mu), sleep: JSON.stringify(sl), nights: JSON.stringify(window.myNights ? myNights() : {}),
      fzpos: JSON.stringify(S.fzPos || null), rx: JSON.stringify(S.myRx || null), ...(S.gx ? { gacha: JSON.stringify(S.gx) } : {}), dt: JSON.stringify(Object.fromEntries(Object.entries(S.dtMine || {}).filter(([k]) => k >= cut))),
      ping: JSON.stringify({ sleepInv: tg && tg.st === 'convite' && tg.by === me ? tg.at : 0, msDone: ms && ms.st === 'aguardando' ? ms.doneAt || 0 : 0, gNew: S.gNewAt || 0, ev: S.pingEv || [] }) }; };

  /* web 109: o que é dos dois (MERGE) e as moedas sobem JUNTOS, na mesma gravação. Cada gravação leva um número (rv.{eu}):
     - cópia da nuvem com número menor que o da minha última gravação é velha: não entra (antes devolvia pra mochila o que já tinha sido vendido, e o dinheiro ficava);
     - gravação que "falhou" mas na verdade entrou é reconhecida pelo número e não conta duas vezes.
     voo = gravação no caminho; vC = moedas dela até a nuvem mostrar; tent = tentativas sem resposta; mt_falta = o que não subiu, pra não perder se o app fechar */
  let rvN = 0, rvOk = 0, voo = null, vC = [], tent = [], mant = {}; const meusN = new Set(), rvDe = c => ((c || {}).rv || {})[me] || 0, semSubir = () => lastCoins === null ? 0 : (S.coins || 0) - lastCoins;
  /* chegou o documento inteiro: acerta as moedas e diz se é cópia velha */
  function confere(c, falta) { const rs = rvDe(c); if (voo && voo.n <= rs && !voo.fim) voo.visto = true; vC = vC.filter(v => v.n > rs);
    const t = tent.find(t => t.n === rs); if (t && !t.ok) { t.ok = true; if (voo && !voo.visto) { voo.d -= t.d; Object.assign(voo.b, t.js); } else if (!voo) { falta -= t.d; Object.keys(t.js).forEach(f => { lastC[f] = t.js[f]; }); tent = []; } }
    lastCoins = (c.coins == null ? 30 : c.coins) + vC.reduce((a, v) => a + v.d, 0); S.coins = Math.max(0, lastCoins + falta); return rs < rvOk; }
  const guardaFalta = () => { try { if (!cid || lastCoins === null) return; const o = {}; MERGE.forEach(f => { const j = ser(f), b = voo && voo.b[f] !== undefined ? voo.b[f] : lastC[f]; if (b !== undefined && b !== '__' && j !== b) o[f] = { b, m: j }; });
    if (Object.keys(o).length) localStorage.setItem('mt_falta', JSON.stringify({ cid, me, at: Date.now(), f: o, t: voo ? tent.concat({ n: voo.n, js: voo.js, d: voo.d }) : tent, dc: semSubir() + (voo ? voo.d : 0) })); else localStorage.removeItem('mt_falta'); } catch (e) {} };
  const leFalta = () => { try { const x = JSON.parse(localStorage.getItem('mt_falta') || 'null'); return x && x.cid === cid && x.me === me && x.f && Date.now() - x.at < 3 * 864e5 ? x : null; } catch (e) { return null; } };
  window.addEventListener('online', () => { clearTimeout(pushT); pushT = setTimeout(push, 800); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) guardaFalta(); }); window.addEventListener('pagehide', guardaFalta);
  let pushT = 0, deNovo = false, pulou = false, relT = 0, falhas = 0; const pend = {};
  /* o que chega da nuvem entra por aqui. Campo com gravação minha no meio do caminho espera (pulou) e é relido quando ela termina: sem isso a mudança do par ficava perdida só neste celular */
  function recebeD(d, prim, velho) { let falta = false; SHARED.forEach(f => { if (d[f] == null) return; if (d[f] === lastC[f]) return; if (velho && MERGE.includes(f)) return; if (pend[f]) { pulou = true; return; } const loc = ser(f);
      if (MERGE.includes(f) && (!prim || mant[f]) && lastC[f] !== undefined && lastC[f] !== '__' && loc !== lastC[f]) { const merged = junta(parse(lastC[f]), parse(loc), parse(d[f]), f); applyF(f, merged); lastC[f] = d[f]; if (ser(f) !== d[f]) falta = true; return; }
      const v = JSON.parse(d[f]); applyF(f, v); lastC[f] = ser(f); });
    if (falta) { clearTimeout(pushT); pushT = setTimeout(push, 400); } }
  /* confere com o servidor: depois de gravação que segurou alguma coisa e quando o app volta pra tela */
  function rele(ms) { clearTimeout(relT); relT = setTimeout(() => { if (!cid || !navigator.onLine) return; pulou = false; F.getDoc(D('couples', cid)).then(s => { const c = s.data() || {}, d = c.d; if (!d || lastCoins === null || (s.metadata && s.metadata.fromCache)) return; okAt = Date.now(); if (rvDe(c) < rvOk) return rele(4000); const muda = SHARED.some(f => d[f] != null && d[f] !== lastC[f] && !pend[f]); if (muda) applyNow(() => recebeD(d, false, confere(c, semSubir()))); }).catch(() => {}); }, ms); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) rele(2500); });
  const origSave = window.save;
  window.save = save = function () { origSave(); if (cid && !applying) { clearTimeout(pushT); pushT = setTimeout(push, 400); } };
  /* pro guardião (guardiao.js): tem coisa que ainda não subiu? quando foi a última confirmação da nuvem? */
  let okAt = 0, sujoAt = 0; window.mtSync = () => { if (!cid || lastCoins === null) return null; const f = !!voo || !!semSubir() || SHARED.some(k => lastC[k] !== undefined && lastC[k] !== '__' && ser(k) !== lastC[k]); if (!f) sujoAt = 0; else if (!sujoAt) sujoAt = Date.now(); return { falta: f, desde: sujoAt, ok: okAt }; };
  const histOk = () => !window.mtHist || mtHist.ok(); /* celular novo só manda a ficha dele depois de ler o que já tinha na nuvem (historico.js) */
  async function push() {
    if (!cid || !pu) return;
    const up = {};
    const mf = []; let segura = !!voo;
    SHARED.forEach(f => { const j = ser(f); if (j === lastC[f]) return; if (!MERGE.includes(f)) { lastC[f] = j; up['d.' + f] = j; } else if (voo) deNovo = true; /* uma gravação por vez */ else if (navigator.onLine) mf.push([f, lastC[f], j]); else segura = true; /* sem internet: espera voltar, senão subia por cima do que o par fez */ });
    if (mf.length) { const dc = semSubir(), v = voo = { n: Math.max(Date.now(), rvN + 1), d: dc, dc0: dc, js: Object.fromEntries(mf.map(([f, , j]) => [f, j])), b: Object.fromEntries(mf.map(([f, b]) => [f, b])) }, cam = tent.slice(); rvN = v.n; meusN.add(v.n); vC.push(v); if (lastCoins !== null) lastCoins = S.coins; segura = true;
      mf.forEach(([f, , j]) => { lastC[f] = j; pend[f] = 1; }); guardaFalta();
      const acaba = () => { mf.forEach(([f]) => { pend[f] = 0; }); v.fim = true; voo = null; }, segue = () => { guardaFalta(); if (pulou) rele(250); if (deNovo) { deNovo = false; clearTimeout(pushT); pushT = setTimeout(push, 50); } };
      /* internet travada: depois de 15 s desiste e tenta de novo, senão o campo ficava preso sem receber nada do par */
      const prazo = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('demorou')), 15000))]);
      prazo(F.runTransaction(db, async tx => { const sn = await tx.get(D('couples', cid)); const c = sn.data() || {}, d = c.d || {}, w = {}, res = [], rs = rvDe(c);
        if (rs === v.n) return { d: v.dr, n: v.n, res: mf.map(([f, , j]) => [f, d[f], d[f] !== j, j]) }; /* já tinha entrado: só a resposta se perdeu */
        if (rs > v.n && meusN.has(rs) || v.fim) throw new Error('velha'); /* sobrou de uma tentativa antiga */
        const n = rs > v.n ? rs + 1 : v.n, ja = cam.find(t => t.n === rs); let dr = v.dc0 - (ja ? ja.d : 0); if (n !== v.n) { v.n = n; rvN = Math.max(rvN, n); meusN.add(n); }
        mf.forEach(([f, b0, j]) => { const b = ja && ja.js[f] !== undefined ? ja.js[f] : b0, srv = d[f]; if (f === 'petAv') dr -= avRepete(parse(b), parse(j), parse(srv)); const merged = srv == null || srv === b ? parse(j) : junta(parse(b), parse(j), parse(srv), f); const mj = JSON.stringify(merged); w['d.' + f] = mj; res.push([f, mj, mj !== j, j]); });
        v.dr = dr; if (dr) w.coins = F.increment(dr); w['rv.' + me] = n; tx.update(D('couples', cid), w); return { res, d: dr, n }; }))
      .then(r => { falhas = 0; okAt = Date.now(); acaba(); v.d = r.d; rvOk = Math.max(rvOk, r.n); tent = []; let ch = false; applyNow(() => r.res.forEach(([f, mj, diff, j]) => { if (ser(f) !== j) { if (diff) { applyF(f, junta(parse(j), parse(ser(f)), parse(mj), f)); ch = true; } lastC[f] = mj; return; } /* mexeram de novo enquanto gravava: junta já aqui, senão a próxima gravação apagaria o que o par mandou */ if (diff) { applyF(f, parse(mj)); ch = true; } lastC[f] = ser(f); })); if (ch) render(); segue(); })
      .catch(e => { acaba(); console.warn('merge', e); if (v.visto) { falhas = 0; tent = []; pulou = true; return segue(); } /* a nuvem já mostrou que entrou */
        falhas++; vC = vC.filter(x => x !== v); if (lastCoins !== null) lastCoins -= v.d; mf.forEach(([f]) => { lastC[f] = v.b[f]; }); tent = tent.filter(t => !t.ok).concat({ n: v.n, js: v.js, d: v.d }).slice(-12); /* tenta de novo juntando, a partir da base de antes */
        guardaFalta(); clearTimeout(pushT); pushT = setTimeout(push, Math.min(20000, 1500 * falhas)); if (pulou) rele(1000); }); }
    if (up['d.places'] && window.Android && Android.placesChanged) { setTimeout(() => { try { Android.placesChanged(); } catch (e) {} }, 1500); }
    if (segura && semSubir()) { if (voo) deNovo = true; } else if (lastCoins !== null && S.coins !== lastCoins) { up.coins = F.increment(S.coins - lastCoins); lastCoins = S.coins; }
    if (S.me && S.me !== lastName) { up['names.' + me] = S.me; lastName = S.me; }
    if (Object.keys(up).length) F.updateDoc(D('couples', cid), up).catch(e => console.warn('sync', e));
    const m = mine(), mj = JSON.stringify(m); if (mj !== lastMine && histOk()) { lastMine = mj; F.setDoc(D('couples', cid, 'people', me), m, { merge: true }).catch(() => {}); }
    (S.msgs || []).forEach(x => { if (x._id || !x.me) return; x._id = 'm' + Date.now() + rnd(4); const at = x.at || Date.now();
      F.setDoc(D('couples', cid, 'msgs', x._id), { from: me, t: x.t || '', img: x.img || '', surprise: !!x.surprise, at, ...(x.aud ? { aud: x.aud, dur: x.dur || 0, t: '🎤 Áudio (atualiza o app pra ouvir)' } : {}) }).catch(() => {});
      F.setDoc(D('couples', cid, 'people', me), { lastMsg: JSON.stringify({ t: x.aud ? '🎤 Mensagem de voz' : x.img ? (x.surprise ? 'Foto surpresa' : 'Foto') : x.t, at }) }, { merge: true }).catch(() => {}); });
    const G = S.gartic || {};
    /* só sobe desenho feito agora (id = hora em que foi feito). Reenviar os antigos ao abrir apagava o "acertou" que já tava na nuvem */
    (G.sent || []).forEach(g => { const id = String(g.id); if (lastG[id] || +g.id < T0) return; lastG[id] = 1; S.gNewAt = g.ts;
      F.setDoc(D('couples', cid, 'gartic', id), { from: me, word: g.word, theme: g.theme, img: g.img, limit: g.limit, ts: g.ts, st: 'aberta', tries: 0 }).catch(() => {});
      if (histOk()) F.setDoc(D('couples', cid, 'people', me), mine(), { merge: true }).catch(() => {}); });
    (G.inbox || []).forEach(g => { const id = String(g.id), st = g.st === 'acertei' ? 'acertou' : g.st, j = st + '|' + (g.tries || 0); if (lastGi[id] === undefined || lastGi[id] === j) return; lastGi[id] = j;
      F.setDoc(D('couples', cid, 'gartic', id), { st, tries: g.tries || 0 }, { merge: true }).catch(() => {}); });
    const ids = new Set();
    (S.stories || []).forEach(st => { const id = String(st.id); ids.add(id); if (!stOk && !(+st.id >= T0)) return; const j = JSON.stringify(st); if (lastStory[id] !== j) { lastStory[id] = j; F.setDoc(D('couples', cid, 'stories', id), { j, at: Date.now() }).catch(() => {}); } });
    Object.keys(lastStory).forEach(id => { if (!ids.has(id)) { delete lastStory[id]; F.deleteDoc(D('couples', cid, 'stories', id)).catch(() => {}); } });
  }
  let lastName = '', lastStory = {}, lastG = {}, lastGi = {}, stOk = false; const T0 = Date.now() - 2000;
  const applyNow = fn => { applying = true; try { fn(); } finally { origSave(); applying = false; } if (typeof render === 'function' && S.paired) render(); };

  function startCouple(id) {
    cid = id; S.cid = cid; let first = true;
    unsub.push(F.onSnapshot(D('couples', cid), s => { const c = s.data(); if (!c) return; if (!s.metadata.fromCache && !s.metadata.hasPendingWrites) okAt = Date.now();
      pu = c.members.find(x => x !== me); S.puid = pu;
      applyNow(() => {
        S.me = (c.names || {})[me] || S.me; lastName = S.me; S.them = (c.names || {})[pu] || 'Amor';
        if (c.start && !(c.d && c.d.start)) S.start = c.start;
        const d = c.d || {};
        if (d.places != null && d.places !== lastC.places && window.Android && Android.placesChanged) setTimeout(() => { try { Android.placesChanged(); } catch (e) {} }, 500);
        let falta = lastCoins === null || first ? 0 : semSubir(); /* moedas que ainda não subiram não podem sumir quando chega coisa da nuvem */
        const fal = first ? leFalta() : null; if (fal) { Object.entries(fal.f).forEach(([f, x]) => { if (!MERGE.includes(f)) return; applyF(f, parse(x.m)); lastC[f] = x.b; mant[f] = 1; }); tent = Array.isArray(fal.t) ? fal.t : []; tent.forEach(t => meusN.add(t.n)); falta = fal.dc || 0; }
        recebeD(d, first, confere(c, falta)); mant = {};
        /* presente único: +2000 moedas do pet (recuperando as que se perderam entre versões). Uma vez por casal, marcado na nuvem. */
        if (!c.bonusPet2000 && !window.__bp2000) { window.__bp2000 = 1; F.runTransaction(db, async tx => { const sn = await tx.get(D('couples', cid)); if ((sn.data() || {}).bonusPet2000) return false; tx.update(D('couples', cid), { coins: F.increment(2000), bonusPet2000: Date.now() }); return true; })
          .then(ok => { if (ok) setTimeout(() => toast('Presente: +2000 moedas do pet 🐾'), 1200); }).catch(() => { window.__bp2000 = 0; }); }
        /* zerar pedidos e pontos do casal (pedido do Rapha, 16/12/2026): uma vez por casal, marcado na nuvem */
        if (!c.zeraPedidos1 && !window.__zp1) { window.__zp1 = 1; const zp = JSON.stringify({ [me]: 0, [pu]: 0 });
          F.runTransaction(db, async tx => { const sn = await tx.get(D('couples', cid)); if ((sn.data() || {}).zeraPedidos1) return false; tx.update(D('couples', cid), { 'd.reqs': '[]', 'd.pts': zp, zeraPedidos1: Date.now() }); return true; })
            .then(ok => { if (ok) setTimeout(() => toast('Pedidos e pontos zerados. Começando do zero 💕'), 1400); }).catch(() => { window.__zp1 = 0; }); }
        /* web 112: ponto do casal virou moeda, 1 por 1. Roda sempre que sobrar ponto (o par pode estar numa versão antiga) */
        { const soma = v => Object.values(parse(v) || {}).reduce((a, x) => a + (+x || 0), 0); if (c.zeraPedidos1 && soma(d.pts) > 0 && !window.__pm) { window.__pm = 1; let n = 0;
          F.runTransaction(db, async tx => { const sn = await tx.get(D('couples', cid)), x = sn.data() || {}; n = Math.round(soma((x.d || {}).pts)); if (n <= 0) return false; tx.update(D('couples', cid), { coins: F.increment(n), 'd.pts': JSON.stringify({ [me]: 0, [pu]: 0 }) }); return true; })
            .then(ok => { window.__pm = 0; if (ok) setTimeout(() => toast('Os pontos de vocês viraram moedas: +' + n.toLocaleString('pt-BR')), 1600); }).catch(() => { setTimeout(() => { window.__pm = 0; }, 20000); }); } }
        S.paired = true;
      });
      if (window.syncPet) syncPet();
      if (S.me && $('pfNameIn') && document.activeElement !== $('pfNameIn')) $('pfNameIn').value = S.me;
      if (first) { first = false; SHARED.forEach(f => { if (lastC[f] === undefined) lastC[f] = '__'; }); stack = []; show('home'); render(); startPartner(); startLoc(); setTimeout(push, 500);
        window.__gxReady = false; let gxUn = null;
        gxUn = F.onSnapshot(D('couples', cid, 'people', me), { includeMetadataChanges: true }, sn => { if (sn.metadata.fromCache || sn.metadata.hasPendingWrites) return; try { gxUn && gxUn(); } catch (e) {} gxUn = () => {};
          const p = sn.data() || {}; try { const g = p.gacha ? JSON.parse(p.gacha) : null; if (g) { S.gx = g; S.rxN = Math.max(S.rxN || 0, g.rxN || 0); lastMine = ''; save(); render(); } } catch (e) { window.logErr && logErr('perfil-nuvem', e); }
          window.__gxReady = true; window.dispatchEvent(new Event('gxready')); }, () => { window.__gxReady = true; window.dispatchEvent(new Event('gxready')); }); }
    }, e => console.warn('couple', e)));
  }
  function startPartner() {
    unsub.push(F.onSnapshot(D('couples', cid, 'people', pu), s => { const p = s.data() || {};
      applyNow(() => {
        if (p.name) S.them = p.name; if (p.gen && p.gen !== S.themGen) { S.themGen = p.gen; setTimeout(() => window.mtGpassa && mtGpassa(), 300); } S.photoThem = p.photo || ''; S.themMood = p.mood == null ? null : p.mood;
        const ml = p.moodLog ? JSON.parse(p.moodLog) : {}; S.moodLog = S.moodLog || {}; Object.entries(ml).forEach(([k, v]) => { S.moodLog[k] = S.moodLog[k] || {}; S.moodLog[k].them = v.m; S.moodLog[k].themNote = v.n; });
        const mu = p.missu ? JSON.parse(p.missu) : {}; S.missu = S.missu || {}; Object.entries(mu).forEach(([k, v]) => { S.missu[k] = S.missu[k] || { me: 0, them: 0 }; S.missu[k].them = v; });
        const sl = p.sleep ? JSON.parse(p.sleep) : {}; S.sleepLog = S.sleepLog || {}; Object.entries(sl).forEach(([k, v]) => { S.sleepLog[k] = S.sleepLog[k] || {}; S.sleepLog[k].them = v; });
        try { S.themNights = mtHist.noites(S.themNights, p.nights ? JSON.parse(p.nights) : {}); } catch (e) { S.themNights = {}; } try { S.themEta = p.eta ? JSON.parse(p.eta) : null; } catch (e) { S.themEta = null; } try { S.themAppV = p.appv ? JSON.parse(p.appv) : null; } catch (e) { S.themAppV = null; } try { S.themFoto = p.foto ? JSON.parse(p.foto) : null; } catch (e) { S.themFoto = null; } try { S.themFzPos = p.fzpos ? JSON.parse(p.fzpos) : null; } catch (e) { S.themFzPos = null; } try { const pg = p.ping ? JSON.parse(p.ping) : null; S.themEv = (pg && pg.ev || []).map(e => e.rk ? Object.assign({}, e, { k: e.rk }) : e); } catch (e) { S.themEv = []; } try { S.themMus = p.music ? JSON.parse(p.music) : null; } catch (e) { S.themMus = null; } try { S.themSlp = p.slp ? JSON.parse(p.slp) : null; } catch (e) { S.themSlp = null; } const L = p.loc ? JSON.parse(p.loc) : null; S.themPos = L; S.themLoc = !(L && L.paused); S.themLiveAt = +p.liveAt || 0; try { S.themGx = p.gacha ? JSON.parse(p.gacha) : null; } catch (e) { S.themGx = null; } try { S.themDt = mtHist.junta(S.themDt, p.dt ? JSON.parse(p.dt) : {}); } catch (e) { S.themDt = S.themDt || {}; }
        const rx = p.rx ? JSON.parse(p.rx) : null; if (rx && rx.at > (S.rxSeen || 0)) { if (S.rxSeen != null) { S.rx = S.rx || []; S.rx.push({ t: rx.t + ' de ' + S.them, h: new Date(rx.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), in: 1 }); S.rx = S.rx.slice(-20); setTimeout(() => toast(S.them + ' te mandou ' + rx.t), 200); } S.rxSeen = rx.at; } else if (S.rxSeen == null) S.rxSeen = 0;
        if (p.mood != null && S.themMoodSeen !== undefined && S.themMoodSeen !== null && p.mood !== S.themMoodSeen) { const M = (window.MOODS || [])[p.mood]; if (M) setTimeout(() => toast(S.them + ' tá ' + M[1].toLowerCase() + ' ' + M[0]), 200); } S.themMoodSeen = p.mood == null ? null : p.mood;
        const pe = p.placeEv ? JSON.parse(p.placeEv) : []; const peMax = pe.reduce((m, e) => Math.max(m, e.at || 0), 0);
        if (peMax > (S.peSeen || 0)) { if (S.peSeen != null && S.notif.lugares !== false) pe.filter(e => e.at > S.peSeen && Date.now() - e.at < 30 * 6e4).forEach((e, n) => setTimeout(() => toast(S.them + (e.t === 'chegou' ? ' chegou em ' : ' saiu de ') + e.n), 300 + n * 2600)); S.peSeen = peMax; } else if (S.peSeen == null) S.peSeen = 0;
      });
      if (window.mapUpdate) mapUpdate(); if (window.musMudou) musMudou();
    }));
    startDraw();
    unsub.push(F.onSnapshot(D('couples', cid, 'people', me), s => { const p = s.data() || {}; try { if (p.slp) S.mySlp = JSON.parse(p.slp); } catch (e) {} if (p.loc) { S.myPos = JSON.parse(p.loc); if (window.mapUpdate) mapUpdate(); } try { S.myMus = p.music ? JSON.parse(p.music) : null; } catch (e) { S.myMus = null; } if (window.musMudou) musMudou(); }));
    unsub.push(F.onSnapshot(F.query(F.collection(db, 'couples', cid, 'msgs'), F.orderBy('at'), F.limitToLast(100)), s => {
      applyNow(() => { S.msgs = s.docs.map(d => { const x = d.data(); return { _id: d.id, me: x.from === me, t: x.aud ? '' : x.t, img: x.img || undefined, aud: x.aud || undefined, dur: x.dur || undefined, surprise: x.surprise || undefined, at: x.at || undefined }; }); });
      if (cur === 'chat' && $('msgs')) $('msgs').scrollTop = 1e9; }));
    unsub.push(F.onSnapshot(F.query(F.collection(db, 'couples', cid, 'gartic'), F.orderBy('ts'), F.limitToLast(40)), s => {
      applyNow(() => { const sc = (S.gartic || {}).score || { me: 0, them: 0 }; const sent = [], inbox = []; lastG = {}; lastGi = {}; const velho = new Map(((S.gartic || {}).inbox || []).map(g => [String(g.id), g])), novos = ((S.gartic || {}).sent || []).filter(g => +g.id >= T0); let conserta = false;
          /* palavras que eu acertei e foram avisadas ao par: servem pra devolver o "acertou" que o bug antigo apagou */
          const acertei = x => x.st === 'expirou' && (S.pingEv || []).some(e => e.k === 'gRes' && String(e.b).endsWith(' acertou teu desenho: ' + x.word) && e.at >= x.ts && e.at <= x.ts + (x.limit + 1) * 6e4);
        s.docs.forEach(d => { const x = d.data(), id = Number(d.id);
          if (x.from === me) { lastG[d.id] = 1; sent.unshift({ id, word: x.word, theme: x.theme, img: x.img, limit: x.limit, ts: x.ts, st: x.st === 'aberta' ? 'aguardando' : x.st === 'expirou' ? 'errou' : x.st, tries: x.tries }); }
          else { const v = velho.get(d.id); let st = x.st === 'acertou' ? 'acertei' : x.st; /* resultado que já saiu aqui não volta atrás */ if ((v && v.st === 'acertei' && st !== 'acertei') || acertei(x)) { st = 'acertei'; conserta = true; } else if (st === 'aberta' && v && v.st === 'expirou') { st = 'expirou'; conserta = true; } lastGi[d.id] = (x.st) + '|' + (x.tries || 0); inbox.unshift({ id, word: x.word, theme: x.theme, img: x.img, limit: x.limit, ts: x.ts, st, tries: x.tries || 0 }); } });
        novos.forEach(g => { if (!lastG[String(g.id)]) sent.unshift(g); }); if (conserta) setTimeout(push, 200);
        S.gartic = { sent: sent.slice(0, 20), inbox: inbox.slice(0, 20), score: sc, seeded: true }; });
      s.docChanges().forEach(c => { const x = c.doc.data(); if (c.type === 'added' && x.from === pu && x.st === 'aberta' && Date.now() - x.ts < 6e4) toast(S.them + ' te mandou um desenho pra adivinhar!');
        if (c.type === 'modified' && x.from === me && x.st === 'acertou') toast(S.them + ' acertou "' + x.word + '"!'); }); }));
    unsub.push(F.onSnapshot(F.collection(db, 'couples', cid, 'stories'), s => {
      applyNow(() => { const novas = stOk ? [] : (S.stories || []).filter(x => +x.id >= T0); lastStory = {}; stOk = true; S.stories = s.docs.map(d => { lastStory[d.id] = d.data().j; return JSON.parse(d.data().j); }); novas.forEach(x => { if (!lastStory[String(x.id)]) S.stories.push(x); }); }); }));
  }

  /* ---------- dormir juntos ---------- */
  let sleepAsked = 0;
  window.cloudSleep = () => { const t = S.sleepTg;
    if (t && t.st === 'convite' && t.by === pu && Date.now() - t.at < 30 * 6e4) return sleepAccept();
    if (t && t.st === 'convite' && t.by === me && Date.now() - t.at < 30 * 6e4) return toast('Convite já enviado. Esperando ' + S.them + ' topar');
    S.sleepTg = { st: 'convite', by: me, at: Date.now() }; save(); toast('Convite pra dormir juntos enviado pro(a) ' + S.them); };
  function sleepAccept() { S.sleepTg = { st: 'ativo', start: Date.now(), ends: {} }; save(); sleepSync(null); }
  function sleepSync(old) { const t = S.sleepTg;
    if (t && t.st === 'convite' && t.by === pu && Date.now() - t.at < 30 * 6e4 && sleepAsked !== t.at) { sleepAsked = t.at; ask(S.them + ' quer dormir juntos agora. Bora?', false, sleepAccept); return; }
    if (t && t.st === 'ativo') {
      /* "dormir juntos" que já acabou (os dois já acordaram) ou ficou velho: só limpa, sem abrir a tela de sono */
      const te = t.ends || {}; if (!S.sleeping && ((te[me] && te[pu]) || Date.now() - (t.start || 0) > 16 * 36e5)) { S.sleepTg = null; save(); return; }
      if (!S.sleeping && te[me]) return; /* eu já acordei dessa noite: não abre a tela de novo */
      /* só abre a tela de dormir no momento em que o convite é aceito, nunca ao abrir o app */
      if (!S.sleeping) { S.sleeping = { start: t.start, together: true, wakes: 0 }; origSave(); if (old && old.st === 'convite') { if (old.by === me) toast(S.them + ' topou! Boa noite'); go('dormir'); } }
      const e = t.ends || {}; if (e[me]) S.sleeping.meEnd = e[me]; if (e[pu]) S.sleeping.themEnd = e[pu];
      if (S.sleeping.meEnd && S.sleeping.themEnd) { if (S.sleepTg === t) S.sleepTg = null; window.slFinishX(); save(); } else origSave();
      render(); return; }
    if (!t && old && old.st === 'ativo' && S.sleeping) { S.sleeping.themEnd = S.sleeping.themEnd || (old.ends || {})[pu] || Date.now(); if (S.sleeping.meEnd) window.slFinishX(); else { origSave(); render(); } } }
  const oWake = window.slWake;
  window.slWake = function () { const t = S.sleepTg; if (t && t.st === 'ativo' && S.sleeping && !S.sleeping.meEnd) { const ends = Object.assign({}, t.ends, { [me]: Date.now() }); S.sleepTg = ends[pu] ? null : Object.assign({}, t, { ends }); } return oWake.apply(this, arguments); };

  /* ---------- área +18: sorteios aparecem nos dois celulares ---------- */
  const AD = { dice: ['d1', 'd2', 'dTxt', 'dWho'], vd: ['vdWho', 'vdTxt'], pos: ['posCard', 'posHist'] };
  function adShow(v, remote) { const ids = AD[v.k]; if (!ids) return; ids.forEach((id, i) => { const el = $(id); if (el && v.h[i] != null) el.innerHTML = v.h[i]; });
    if (remote) toast(S.them + (v.k === 'dice' ? ' rolou os dados' : v.k === 'vd' ? ' tirou uma carta' : ' sorteou a posição') + '! Abre aí'); }
  [['rollDice', 'dice', 420], ['vdPlay', 'vd', 30], ['drawPos', 'pos', 30]].forEach(([fn, k, wait]) => { const o = window[fn]; if (typeof o !== 'function') return;
    window[fn] = function () { const r = o.apply(this, arguments); setTimeout(() => { S.adLast = { k, by: me, at: Date.now(), h: AD[k].map(id => $(id) ? $(id).innerHTML : '') }; save(); }, wait); return r; }; });

  /* reações */
  const oRx = window.sendRx; window.sendRx = function (r) { S.myRx = { t: r, at: Date.now() }; try { oRx.apply(this, arguments); } catch (e) { window.logErr && logErr('reacao', e); try { toast(r + ' enviado'); } catch (x) {} } save(); };

  /* ---------- desenho do casal ao vivo ---------- */
  let drawClearAt = 0;
  window.cloudDraw = {
    put: (id, st) => { if (cid) F.setDoc(D('couples', cid, 'draw', id), { c: st.c, w: st.w, p: JSON.stringify(st.p), by: me, at: st.at }).catch(() => {}); },
    clear: async () => { if (!cid) return; const t = Date.now(); await F.setDoc(D('couples', cid, 'live', 'draw'), { clearAt: t, by: me }).catch(() => {});
      try { const q = await F.getDocs(F.collection(db, 'couples', cid, 'draw')); const b = F.writeBatch(db); let n = 0; q.forEach(d => { if (d.data().at < t && n < 450) { b.delete(d.ref); n++; } }); if (n) await b.commit(); } catch (e) {} }
  };
  function startDraw() {
    let strokes = [];
    const emit = () => { if (window.onDrawSync) window.onDrawSync(strokes.filter(s => s.at >= drawClearAt)); };
    unsub.push(F.onSnapshot(D('couples', cid, 'live', 'draw'), s => { drawClearAt = (s.data() || {}).clearAt || 0; emit(); }));
    unsub.push(F.onSnapshot(F.query(F.collection(db, 'couples', cid, 'draw'), F.orderBy('at')), s => {
      strokes = s.docs.map(d => { const x = d.data(); let p = []; try { p = JSON.parse(x.p); } catch (e) {} return { id: d.id, c: x.c, w: x.w, p, by: x.by === me ? 'me' : 'them', at: x.at }; }); emit(); }));
  }

  /* ---------- pet compartilhado ---------- */
  function petLoad(v) { const fr = $('petFrame'); try { fr && fr.contentWindow.postMessage({ t: 'petLoad', s: v }, '*'); } catch (e) {} }
  window.addEventListener('message', e => { const d = e.data || {}; if (d.t === 'petFull' && (cid || S.cid)) { const ow = [...new Set([...((S.petFull || {}).owned || []), ...((d.s || {}).owned || [])])]; S.petFull = Object.assign({}, d.s, { owned: ow }); save(); } if (d.t === 'petHello' && S.petFull) setTimeout(() => petLoad(S.petFull), 50); });

  /* ---------- localização ---------- */
  let watch = null, lastGeo = null, lastPub = 0;
  const dist = (a, b) => { const R = 6371e3, t = Math.PI / 180, dl = (b.lat - a.lat) * t, dn = (b.lng - a.lng) * t, x = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  window.geoDist = dist;
  function startLoc() {
    if (window.Android && Android.startLocService) {
      try { if (Android.setPref) { Android.setPref('lugares', S.notif.lugares !== false); Android.setPref('humor', S.notif.humor !== false); } } catch (e) {}
      try { Android.startLocService(JSON.stringify({ apiKey: CFG.apiKey, projectId: CFG.projectId, uid: me, cid, pu, refresh: auth.currentUser.refreshToken, emu: window.FBEMU || '', paused: !S.loc, fixa: !!(S.notif && S.notif.fixa) })); } catch (e) { console.warn(e); }
      /* plano B: com o app aberto, se o serviço não mandou nada recente, o próprio app manda */
      const fb = () => { if (document.hidden || !S.loc || !navigator.geolocation) return; let st = {}; try { st = JSON.parse(Android.locStatus ? Android.locStatus() : '{}'); } catch (e) {}
        if (st.fine === false) return; if (st.pubAt && Date.now() - st.pubAt < 4 * 6e4) return;
        navigator.geolocation.getCurrentPosition(p => publishLoc({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy), spd: p.coords.speed }, true), () => {}, { enableHighAccuracy: true, maximumAge: 60000, timeout: 20000 }); };
      setTimeout(fb, 8000); setInterval(fb, 6e4); document.addEventListener('visibilitychange', () => { if (!document.hidden) { setTimeout(fb, 2500); try { Android.restartLoc && S.loc && Android.restartLoc(); } catch (e) {} } });
      return;
    }
    if (!navigator.geolocation) return;
    if (!S.loc) { publishLoc(null); return; }
    watch = navigator.geolocation.watchPosition(p => publishLoc({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy), spd: p.coords.speed }), () => {}, { enableHighAccuracy: true, maximumAge: 60000, timeout: 30000 });
  }
  /* ===== modo ao vivo: com o mapa aberto, posição a cada poucos segundos ===== */
  let liveW = null, liveT = 0, liveLast = 0, geoP = null;
  window.liveMap = on => {
    if (!cid || !S.loc) on = false;
    if (on && Date.now() - liveT > 30000) { liveT = Date.now(); try { F.setDoc(D('couples', cid, 'people', me), { liveAt: Date.now() }, { merge: true }); } catch (e) {} }
    if (window.Android && Android.setLive) { try { Android.setLive(!!on); } catch (e) {} return; }
    if (on && liveW == null && navigator.geolocation) liveW = navigator.geolocation.watchPosition(p => liveFix({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy), spd: p.coords.speed }), () => {}, { enableHighAccuracy: true, maximumAge: 3000, timeout: 20000 });
    if (!on && liveW != null) { navigator.geolocation.clearWatch(liveW); liveW = null; }
  };
  function liveFix(pos) { const prev = S.myPos;
    if (!prev || prev.paused || prev.lat == null || !geoP || dist(geoP, pos) > 150) { geoP = pos; if (prev) prev.addr = ''; liveLast = Date.now(); return publishLoc(pos, true); }
    const d = dist(prev, pos), el = Date.now() - liveLast; if (el < 4000 || (d < 6 && el < 30000)) return; liveLast = Date.now();
    const sp = kmh(pos, prev); delete pos.spd; const L = Object.assign({}, prev, pos, { ts: Date.now(), spd: sp }); S.myPos = L; F.setDoc(D('couples', cid, 'people', me), { loc: JSON.stringify(L) }, { merge: true }); if (window.mapUpdate) mapUpdate(); }
  /* velocidade em km/h: a do GPS quando vem, senão distância/tempo desde a última posição */
  const kmh = (pos, prev) => { if (pos.spd != null && pos.spd >= 0) return Math.round(pos.spd * 3.6); if (prev && prev.lat != null && prev.ts && Date.now() - prev.ts < 5 * 6e4 && Date.now() - prev.ts > 3000) { const v = dist(prev, pos) / ((Date.now() - prev.ts) / 1000) * 3.6; return v > 250 ? 0 : Math.round(v); } return 0; };
  async function publishLoc(pos, force) {
    if (!cid) return;
    if (!S.loc || !pos) { F.setDoc(D('couples', cid, 'people', me), { loc: JSON.stringify({ paused: true, ts: Date.now() }) }, { merge: true }); return; }
    const prev = S.myPos && !S.myPos.paused ? S.myPos : null, moved = !prev || dist(prev, pos) > 120;
    const spChg = Math.abs(kmh(pos, S.myPos) - ((S.myPos && S.myPos.spd) || 0)) > 12;
    if (!moved && !force && !spChg && Date.now() - lastPub < 5 * 6e4) return; lastPub = Date.now();
    const sp = kmh(pos, S.myPos); delete pos.spd; const L = Object.assign({}, prev || {}, pos, { ts: Date.now(), paused: false, spd: sp, since: moved ? Date.now() : (prev.since || Date.now()) });
    if (moved || !L.addr) { try { const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=pt-BR&lat=${pos.lat}&lon=${pos.lng}`); const j = await r.json(); const a = j.address || {}; L.addr = [[a.road, a.house_number].filter(Boolean).join(', '), a.suburb || a.neighbourhood, a.city || a.town].filter(Boolean).join(' · ') || j.display_name || ''; } catch (e) {} }
    let nb = null; try { if (window.Android && Android.battery) nb = JSON.parse(Android.battery()); } catch (e) {}
    if (nb && nb.bat != null) { L.bat = nb.bat + '%'; L.chg = !!nb.chg; } else { try { const b = await navigator.getBattery(); L.bat = Math.round(b.level * 100) + '%'; L.chg = b.charging; } catch (e) {} }
    L.net = navigator.connection && navigator.connection.type === 'wifi' ? 'Wi-Fi' : 'Dados móveis';
    if (S.priv && S.priv.bat === false) { delete L.bat; delete L.chg; delete L.net; delete L.wifi; } if (S.priv && S.priv.spd === false) L.spd = 0;
    const extra = { loc: JSON.stringify(L) };
    if (window.placeAt) { const curP = S.curPlace, here = (() => { if (curP) { const p = (S.places || []).find(x => x.n === curP && x.lat != null); if (p && dist(p, L) < 260) return curP; } let b = null, bd = 140; (S.places || []).forEach(p => { if (p.lat == null) return; const d = dist(p, L); if (d < bd) { bd = d; b = p.n; } }); return b || ''; })();
      if (here !== (curP || '')) { if (curP !== undefined) { const ev = []; if (curP) ev.push({ t: 'saiu', n: curP, at: Date.now() - 1 }); if (here) ev.push({ t: 'chegou', n: here, at: Date.now() }); extra.placeEv = JSON.stringify(ev); } S.curPlace = here; } else if (curP === undefined) S.curPlace = here; }
    S.myPos = L; F.setDoc(D('couples', cid, 'people', me), extra, { merge: true }); if (window.mapUpdate) mapUpdate();
  }
  const oT = window.toggleLoc;
  window.toggleLoc = function () { oT.apply(this, arguments);
    if (window.Android && Android.setLocPaused) { try { Android.setLocPaused(!S.loc); } catch (e) {} }
    else if (!S.loc) { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; publishLoc(null); } else startLoc(); };

  window.askBgLoc = () => ask('Pra ' + (S.them || 'teu amor') + ' te ver no mapa mesmo com o app fechado, na próxima tela escolhe "Permitir o tempo todo".', false, () => { try { Android.askBgLocation(); } catch (e) {} });
  const oN = window.toggleN; window.toggleN = function (k) { if (k === 'lugares' && S.notif.lugares === undefined) S.notif.lugares = true; oN.apply(this, arguments); if (k === 'fixa' && window.Android && Android.setFixa) { try { Android.setFixa(!!S.notif.fixa); } catch (e) {} }
    if ((k === 'lugares' || k === 'humor') && window.Android && Android.setPref) { try { Android.setPref(k, S.notif[k] !== false); } catch (e) {} } };
  /* diagnóstico da localização (Menu) */
  const agoS = t => { if (!t) return 'nunca'; const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'agora' : m < 60 ? 'há ' + m + ' min' : m < 1440 ? 'há ' + Math.floor(m / 60) + 'h' : 'há ' + Math.floor(m / 1440) + ' dias'; };
  function locDiag() { const row = $('swLoc') && $('swLoc').closest('.li'); if (!row) return; let el = $('locDiag'); if (!el) { row.insertAdjacentHTML('afterend', '<div id="locDiag" style="padding:4px 0 12px"></div>'); el = $('locDiag'); }
    let st = {}; try { st = window.Android && Android.locStatus ? JSON.parse(Android.locStatus()) : {}; } catch (e) {}
    const my = S.myPos && S.myPos.ts, th = S.themPos && S.themPos.ts, issues = [];
    if (!S.loc) issues.push(['Tu pausou a localização', '']);
    if (window.Android) { if (st.fine === false) issues.push(['Sem permissão de localização', 'set']); else if (st.bg === false) issues.push(['Falta "Permitir o tempo todo" na localização', 'set']);
      if (st.gps === false) issues.push(['A localização do celular tá desligada', '']); if (st.battOpt) issues.push(['O Android pode pausar o app pra economizar bateria', 'bat']);
      if (st.err && Date.now() - st.errAt < 36e5) issues.push(['Último erro: ' + st.err, '']); }
    const ok = !issues.length && my && Date.now() - my < 20 * 6e4;
    el.innerHTML = `<div style="background:var(--field,var(--soft));border-radius:16px;padding:12px;font-size:13px;display:flex;flex-direction:column;gap:6px">
      <div style="font-weight:900;color:${ok ? '#25A35A' : '#E65100'}">${ok ? 'Localização funcionando' : 'Localização precisa de atenção'}</div>
      <div>Tua localização foi enviada <b>${agoS(my)}</b>${window.Android && st.svcAt ? ` · serviço ${Date.now() - (st.tickAt || 0) < 5 * 6e4 ? 'ativo' : 'parado (' + agoS(st.tickAt) + ')'}` : ''}</div>
      <div>${esc(S.them || 'Teu amor')} atualizou <b>${agoS(th)}</b></div>
      ${issues.map(([t, a]) => `<div style="color:#E65100;font-weight:800">• ${esc(t)}${a === 'set' ? ' <button class="chip" style="border:0;background:var(--pri);color:#fff;padding:4px 10px;border-radius:10px;font-weight:900" onclick="Android.openAppSettings()">Abrir permissões</button>' : a === 'bat' ? ' <button class="chip" style="border:0;background:var(--pri);color:#fff;padding:4px 10px;border-radius:10px;font-weight:900" onclick="Android.askBattery()">Liberar</button>' : ''}</div>`).join('')}
      ${(() => { let L = []; try { L = JSON.parse(localStorage.getItem('mt_errs') || '[]').filter(x => Date.now() - x.t < 3 * 864e5); } catch (e) {} return L.length ? `<details style="margin-top:4px"><summary style="font-weight:900;cursor:pointer">Erros recentes do app (${L.length})</summary><div style="font:600 11px ui-monospace,monospace;white-space:pre-wrap;margin-top:6px">${L.map(x => esc(new Date(x.t).toLocaleString('pt-BR') + (x.n > 1 ? ' (x' + x.n + ')' : '') + ' · ' + x.m)).join('\n')}</div><button class="chip" style="border:0;margin-top:6px;padding:4px 10px;border-radius:10px" onclick="localStorage.removeItem('mt_errs');locDiag()">Limpar</button></details>` : ''; })()}
      ${window.Android ? '<button class="btn sec" style="height:40px;margin-top:4px" onclick="try{Android.restartLoc()}catch(e){};toast(\'Reiniciando o compartilhamento\');setTimeout(locDiag,4000)">Reiniciar compartilhamento</button>' : ''}</div>`; }
  window.locDiag = locDiag;
  const prevLD = window.renderExtra2; window.renderExtra2 = function () { try { prevLD && prevLD(); } catch (e) { window.logErr && logErr('mapa2', e); } if (cur === 'perfil') try { locDiag(); } catch (e) { window.logErr && logErr('diag', e); } };
  setInterval(() => { if (cur === 'perfil') locDiag(); }, 15000);

  /* notificação fixa com dados reais */
  window.nfData = () => { const L = S.themPos || {}, on = S.themLoc !== false && L.lat != null;
    const ago = L.since ? Math.max(1, Math.round((Date.now() - L.since) / 6e4)) : 0, agoT = ago < 60 ? ago + ' min' : Math.floor(ago / 60) + 'h' + (ago % 60 ? ' ' + (ago % 60) + 'min' : '');
    const pl = window.placeAt && on ? placeAt(L) : null;
    return { where: !on ? (L.paused ? 'localização pausada' : 'sem localização ainda') : (pl ? 'em ' + pl.n : 'fora dos lugares marcados') + (ago ? ' há ' + agoT : ''), addr: on ? (L.addr || 'Endereço indisponível') : 'Endereço oculto', bat: L.bat || '—', net: L.net || '—', wt: L.wt || '—', photo: S.photoThem || '' }; };
})();
