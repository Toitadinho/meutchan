/* ===== Ciclo: calendário menstrual do casal (registro, previsão, fase e mimos) =====
   S.ciclo (compartilhado): { cfg:{owner, share:'tudo'|'fase', avisa, len, per}, d:{ 'AAAA-MM-DD': {f:0-3, s:{sintoma:1}, m:humor, n:nota} }, mimo:[{id,by,at,t,k}] }
   share 'fase': sintomas, humor e notas ficam só no celular dela (S.cicloPriv), não vão pra nuvem. */
(function () {
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const kOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const dOf = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const add = (k, n) => { const d = dOf(k); d.setDate(d.getDate() + n); return kOf(d); };
  const diff = (a, b) => Math.round((dOf(b) - dOf(a)) / 864e5); /* b - a em dias */
  const today = () => kOf(new Date());
  const ddmm = k => k.split('-').reverse().slice(0, 2).join('/');
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const SVG = (p, s, w) => `<svg aria-hidden="true" width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 2.2}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const IC = { drop: MTI.drop, l: '<path d="M15 6l-6 6 6 6"/>', r: '<path d="M9 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', heart: MTI.heart };

  const FLOW = ['Nada', 'Leve', 'Médio', 'Intenso'];
  const SYM = ['Cólica', 'Dor de cabeça', 'Inchaço', 'Seios sensíveis', 'Acne', 'Cansaço', 'Desejo de doce', 'Dor nas costas', 'Enjoo', 'Insônia'];
  const MOOD = ['😊 Feliz', '😌 Calma', '🥺 Sensível', '😤 Irritada', '😰 Ansiosa', '😴 Sem energia'];
  const MIMOS = [['choc', '🍫', 'Chocolate'], ['bolsa', '♨️', 'Bolsa quente'], ['colo', '🫂', 'Colo'], ['cha', '🍵', 'Um chazinho'], ['massa', '💆', 'Massagem'], ['filme', '🎬', 'Filminho']];
  const PH = {
    men: { n: 'Menstruação', c: '#E6336E', e: '🩸', tip: 'Pode vir com cólica e cansaço. Bolsa de água quente, chocolate e colo costumam fazer sucesso.' },
    fol: { n: 'Fase folicular', c: '#2F9E8F', e: '🌱', tip: 'A energia costuma subir nesses dias. Bom momento pra programar um date.' },
    fer: { n: 'Janela fértil', c: '#7B4FE0', e: '🌸', tip: 'Janela fértil estimada pelo calendário. É só uma estimativa, não serve como método pra evitar gravidez.' },
    ovu: { n: 'Ovulação (estimada)', c: '#7B4FE0', e: '🌸', tip: 'Dia estimado da ovulação. É só uma estimativa, não serve como método pra evitar gravidez.' },
    lut: { n: 'Fase lútea', c: '#E8892B', e: '🍂', tip: 'Pra algumas pessoas é uma fase mais sensível. Paciência e carinho em dobro.' },
    tpm: { n: 'Menstruação chegando', c: '#E8892B', e: '🍫', tip: 'A menstruação deve vir em breve e a TPM pode aparecer. Capricha no carinho.' },
    atr: { n: 'Menstruação atrasada', c: '#C0392B', e: '⏳', tip: 'Ciclos variam, atrasos de alguns dias acontecem. Se ficar muito fora do normal, vale falar com um médico.' }
  };

  /* ---------- dados ---------- */
  const C = () => { if (!S.ciclo || typeof S.ciclo !== 'object') S.ciclo = {}; const c = S.ciclo; c.cfg = c.cfg || {}; c.d = c.d || {}; if (!Array.isArray(c.mimo)) c.mimo = []; return c; };
  const P = () => { if (!S.cicloPriv || typeof S.cicloPriv !== 'object') S.cicloPriv = {}; return S.cicloPriv; };
  const owner = () => { const o = C().cfg.owner; if (o) return o; return [S.me, S.them].find(n => /grid/i.test(n || '')) || null; };
  const iAmOwner = () => owner() && owner() === S.me;
  const share = () => C().cfg.share || 'fase';
  const day = k => { const a = C().d[k] || {}, b = P()[k] || {}; return Object.assign({}, b, a); };
  const flowOf = k => +((C().d[k] || {}).f || 0);
  const bleedDays = () => Object.keys(C().d).filter(k => flowOf(k) > 0).sort();
  /* menstruações = sequências de dias com fluxo (aceita 1 dia de folga no meio) */
  function periods() { const ds = bleedDays(), out = []; ds.forEach(k => { const l = out[out.length - 1]; if (l && diff(l.e, k) <= 2) l.e = k; else out.push({ s: k, e: k }); }); return out; }
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  const med = a => { const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  /* duração do ciclo: mediana dos últimos 6 (um mês fora do comum não puxa a conta). Intervalo de quase dois ciclos = mês que ficou sem registro: divide em vez de virar um ciclo gigante */
  function stats() { const ps = periods(), cfg = C().cfg, cyc = [], bruto = []; let pulos = 0;
    for (let i = 1; i < ps.length; i++) { const n = diff(ps[i - 1].s, ps[i].s); if (n >= 15 && n <= 130) bruto.push(n); }
    const curtos = bruto.filter(n => n <= 45), ref = curtos.length ? med(curtos) : (+cfg.len || 28);
    bruto.forEach(n => { const k = n >= 1.75 * ref ? Math.round(n / ref) : 1; if (k > 1) pulos += k - 1; if (n / k >= 15 && n / k <= 60) for (let i = 0; i < k; i++) cyc.push(n / k); });
    const lc = cyc.slice(-6), lp = ps.slice(-6).filter((p, i, a) => i < a.length - 1 || diff(p.e, today()) > 1).map(p => diff(p.s, p.e) + 1).filter(n => n <= 12);
    const fixo = !!cfg.fixo, len = !fixo && lc.length ? Math.round(med(lc)) : (+cfg.len || 28), per = lp.length ? Math.round(avg(lp)) : (+cfg.per || 5);
    const sd = lc.length >= 3 ? Math.sqrt(avg(lc.map(x => (x - avg(lc)) ** 2))) : 0;
    return { ps, cyc, fixo, pulos, len, per, sd, irr: !fixo && sd > 4, last: ps[ps.length - 1] || null }; }
  /* previsão: menstruações futuras, ovulação ~14 dias antes de cada uma, janela fértil 5 dias antes até 1 depois */
  function model() { const st = stats(), t = today(); if (!st.last) return Object.assign(st, { next: null, marks: {} });
    let next = add(st.last.s, st.len); const inPer = diff(st.last.e, t) <= 1 && diff(st.last.s, t) < st.per + 3 && flowOf(st.last.e) > 0 && diff(st.last.s, t) >= 0;
    const late = !inPer && diff(next, t) > 0 ? diff(next, t) : 0; if (late) next = add(t, 1);
    const marks = {}, put = (k, v) => { if (!marks[k]) marks[k] = v; };
    /* ciclo atual (a partir da última) e os 4 próximos */
    const starts = [st.last.s]; let s = next; for (let i = 0; i < 4; i++) { starts.push(s); s = add(s, st.len); }
    starts.forEach((s0, i) => { if (i > 0) for (let j = 0; j < st.per; j++) put(add(s0, j), 'pp'); if (i > 0) { const ov = add(s0, -14); put(ov, 'ov'); for (let j = -5; j <= 1; j++) put(add(ov, j), 'fe'); } });
    return Object.assign(st, { next, late, inPer, marks, starts }); }
  function phaseOf(k, M) { M = M || model(); if (!M.last) return null; if (flowOf(k) > 0) return 'men';
    const t = today(), ps = M.ps; const p = ps.slice().reverse().find(x => diff(x.s, k) >= 0); if (!p) return null;
    if (k === t && M.late) return 'atr';
    if (M.marks[k] === 'pp') return 'men'; if (M.marks[k] === 'ov') return 'ovu'; if (M.marks[k] === 'fe') return 'fer';
    const nx = M.starts.find(s => diff(k, s) > 0); if (!nx) return null;
    const ov = add(nx, -14); if (diff(k, ov) > 0) return diff(p.s, k) < M.per && diff(today(), k) > 0 && diff(p.e, today()) <= 1 ? 'men' : 'fol';
    return diff(k, nx) <= 4 ? 'tpm' : 'lut'; }
  window.cyPhase = () => { try { const M = model(); if (!M.last) return null; const k = today(), ph = phaseOf(k, M), cd = diff(M.ps.slice().reverse().find(x => diff(x.s, k) >= 0).s, k) + 1; return { ph, cd, M, info: PH[ph] }; } catch (e) { return null; } };

  /* ---------- salvar dia ---------- */
  function setDay(k, v) { const c = C(), pv = P(), base = Object.assign({}, c.d[k] || {}, pv[k] || {}, v);
    Object.keys(base).forEach(x => { if (base[x] === '' || base[x] == null || (typeof base[x] === 'object' && !Object.keys(base[x]).length)) delete base[x]; });
    const pub = {}, priv = {}; Object.keys(base).forEach(x => { if (x === 'f' || share() === 'tudo') pub[x] = base[x]; else priv[x] = base[x]; });
    if (!pub.f) pub.f = 0; c.d[k] = pub; if (Object.keys(priv).length) pv[k] = priv; else delete pv[k];
    save(); }
  /* troca de privacidade: move os detalhes entre a nuvem e o celular */
  window.cyShare = v => { const c = C(); c.cfg.share = v; const all = new Set([...Object.keys(c.d), ...Object.keys(P())]); all.forEach(k => { const x = day(k); delete P()[k]; c.d[k] = { f: +(x.f || 0) }; setDay(k, x); }); save(); toast(v === 'tudo' ? S.them + ' vai ver sintomas e humor também' : 'Sintomas, humor e notas ficam só no teu celular'); draw(); };

  /* ---------- tela ---------- */
  const BB = (document.querySelector('#desenho .top') || {}).firstElementChild ? document.querySelector('#desenho .top').firstElementChild.outerHTML : '';
  document.querySelector('#jogos').insertAdjacentHTML('afterend', `<section class="screen" id="ciclo" style="gap:16px"><div class="top" style="margin:0">${BB}<h1>Ciclo</h1><button class="cy-gear" onclick="cyCfg()" aria-label="Ajustes do ciclo">${SVG(IC.gear, 20)}</button></div><div id="cyBox" class="col" style="gap:16px"></div></section>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="cySh" role="dialog" aria-modal="true" aria-label="Registro do dia" onclick="if(event.target===this)cyClose()"><div class="cy-sheet" id="cyShIn"></div></div>`);
  let mon = null;
  const nm = n => esc(n || '');
  function ring(info, big, small) { return `<div class="cy-ring" style="--c:${info ? info.c : '#E6336E'}"><b>${big}</b><small>${small}</small></div>`; }
  function hero(M) { const own = iAmOwner(), on = nm(owner()), cp = cyPhase();
    if (!M.last) return own ? `<div class="cy-hero"><div class="cy-ht">Vamos começar 🌸</div><p>Marca quando começou tua última menstruação e eu já calculo a próxima, a fase e a janela fértil.</p>
        <label class="cy-lab">Começou em<input type="date" id="cyFirst" value="${add(today(), -7)}" max="${today()}"></label>
        <div class="cy-two"><label class="cy-lab">Ciclo costuma durar<select id="cyLen">${Array.from({ length: 21 }, (_, i) => 21 + i).map(n => `<option ${n === 28 ? 'selected' : ''}>${n}</option>`).join('')}</select><small>dias</small></label>
        <label class="cy-lab">Menstruação dura<select id="cyPer">${Array.from({ length: 8 }, (_, i) => 2 + i).map(n => `<option ${n === 5 ? 'selected' : ''}>${n}</option>`).join('')}</select><small>dias</small></label></div>
        <button class="btn cy-go" onclick="cyStart()">Começar</button><small class="cy-mini">Não sabe certinho? Coloca o que lembrar, a previsão vai se ajustando com o tempo.</small></div>`
      : `<div class="cy-hero"><div class="cy-ht">Ciclo da ${on}</div><p>Assim que a ${on} registrar a menstruação no celular dela, a fase e as previsões aparecem aqui pra você.</p></div>`;
    const ph = cp.ph, info = cp.info, nx = M.next, dn = nx ? diff(today(), nx) : 0;
    const big = ph === 'men' ? 'Dia ' + (diff(M.last.s, today()) + 1) : M.late ? M.late + (M.late === 1 ? ' dia' : ' dias') : dn, small = ph === 'men' ? 'de menstruação' : M.late ? 'de atraso' : dn === 1 ? 'dia pra menstruação' : 'dias pra menstruação';
    const sub = ph === 'men' ? 'Próxima prevista pra ' + ddmm(M.starts[1]) : M.late ? 'Era pra ter vindo ' + ddmm(add(M.last.s, M.len)) : 'Próxima menstruação: ' + ddmm(nx) + (M.irr ? ' (±' + Math.round(M.sd) + ' dias)' : '');
    const bleedT = flowOf(today()) > 0;
    return `<div class="cy-hero">${ring(info, big, small)}<div class="cy-hi"><span class="cy-chip" style="background:${info.c}">${info.e} ${info.n}</span><b>Dia ${cp.cd} do ciclo${own ? '' : ' da ' + on}</b><small>${sub}</small></div></div>
      ${own ? `<div class="cy-acts"><button class="btn cy-go${bleedT ? ' sec' : ''}" onclick="cyBleed()">${SVG(IC.drop, 18, 2.4)} ${bleedT ? 'Menstruação de hoje registrada' : ph === 'men' || M.inPer ? 'Ainda menstruada hoje' : 'Menstruei hoje'}</button><button class="btn sec cy-go" onclick="cyDay('${today()}')">Registrar como tô hoje</button></div>` : ''}
      <div class="cy-tip"><b>${info.e} ${own ? 'Sobre essa fase' : 'Dica pra você'}</b><span>${esc(info.tip)}</span></div>`; }
  function cal(M) { const t = today(), base = mon || t.slice(0, 7), [Y, Mo] = base.split('-').map(Number), f = new Date(Y, Mo - 1, 1, 12), dim = new Date(Y, Mo, 0).getDate(), own = iAmOwner(), see = own || share() === 'tudo';
    let h = `<div class="cy-cal"><div class="cy-ch"><button onclick="cyMon(-1)" aria-label="Mês anterior">${SVG(IC.l, 20, 2.6)}</button><b>${MES[Mo - 1]} ${Y}</b><button onclick="cyMon(1)" aria-label="Próximo mês">${SVG(IC.r, 20, 2.6)}</button></div><div class="cy-wk">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<span>${x}</span>`).join('')}</div><div class="cy-gr">`;
    for (let i = 0; i < f.getDay(); i++) h += '<span></span>';
    for (let d = 1; d <= dim; d++) { const k = Y + '-' + pad(Mo) + '-' + pad(d), fl = flowOf(k), mk = M.marks ? M.marks[k] : null, dt = see ? day(k) : {}, has = see && ((dt.s && Object.keys(dt.s).length) || dt.m || dt.n);
      const cls = fl ? 'bl f' + fl : diff(t, k) > 0 && mk === 'pp' ? 'pp' : mk === 'ov' ? 'ov' : mk === 'fe' ? 'fe' : '';
      h += `<button class="cy-d ${cls}${k === t ? ' td' : ''}${diff(t, k) > 0 ? ' fu' : ''}" ${own && diff(t, k) <= 0 ? `onclick="cyDay('${k}')"` : see && (fl || has) ? `onclick="cyDay('${k}')"` : 'tabindex="-1"'} aria-label="${d} de ${MES[Mo - 1]}${fl ? ', menstruação' : ''}">${d}${has ? '<i></i>' : ''}</button>`; }
    h += `</div><div class="cy-leg"><span><i class="bl"></i>Menstruação</span><span><i class="pp"></i>Prevista</span><span><i class="fe"></i>Fértil</span><span><i class="ov"></i>Ovulação</span></div></div>`; return h; }
  function mimo() { const own = iAmOwner(), on = nm(owner()), L = C().mimo.filter(x => x && diff(kOf(new Date(x.at)), today()) <= 2).slice(-4).reverse();
    return `<div class="cy-mimo"><b class="cy-mh">${own ? 'Pedir mimo pro ' + nm(S.them) : 'Mandar mimo pra ' + on}</b><div class="cy-mg">${MIMOS.map(([k, e, t]) => `<button onclick="cyMimo('${k}')"><span>${mtEmo(e, 28)}</span>${t}</button>`).join('')}</div>
      ${L.length ? `<div class="cy-ml">${L.map(x => { const m = MIMOS.find(y => y[0] === x.k) || ['', '💗', x.t]; return `<span>${m[1]} ${x.by === S.me ? 'Você' : nm(x.by)} ${x.t === 'pede' ? 'pediu' : 'mandou'} ${esc(m[2].toLowerCase())} · ${new Date(x.at).toLocaleDateString('pt-BR', { weekday: 'short' })} ${new Date(x.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>`; }).join('')}</div>` : ''}</div>`; }
  /* mostra a conta aberta, pra dar pra conferir */
  function conta(M) { const px = M.late ? M.starts[2] : M.starts[1], ov = add(px, -14);
    return `<div class="cy-hist"><b>Como essa conta é feita</b><span>Última menstruação <em>${ddmm(M.last.s)}</em> + ciclo de <em>${M.len} dias</em></span><span>${M.late ? 'Como atrasou, conto a próxima a partir de amanhã. A seguinte' : 'Próxima menstruação'}: <em>${ddmm(px)}</em></span><span>Ovulação, 14 dias antes: <em>${ddmm(ov)}</em></span><span>Janela fértil: <em>${ddmm(add(ov, -5))} a ${ddmm(add(ov, 1))}</em></span>${M.pulos ? `<span>${M.pulos === 1 ? 'Um mês parece ter ficado' : M.pulos + ' meses parecem ter ficado'} sem registro, então não conto o intervalo inteiro como um ciclo só.</span>` : ''}<span class="mut">Data ou duração errada? ${iAmOwner() ? 'Corrige o dia no calendário ou fixa a duração na engrenagem.' : nm(owner()) + ' corrige no celular dela, no calendário ou na engrenagem.'}</span></div>`; }
  function info(M) { if (!M.last) return ''; const own = iAmOwner();
    return `<div class="cy-st"><div><b>${M.len}</b><small>dias de ciclo${M.fixo ? ' (fixado)' : M.cyc.length ? ' (típico)' : ''}</small></div><div><b>${M.per}</b><small>dias de menstruação</small></div><div><b>${M.ps.length}</b><small>${M.ps.length === 1 ? 'ciclo registrado' : 'ciclos registrados'}</small></div></div>
      ${conta(M)}
      ${M.irr ? '<div class="cy-warn">Os ciclos têm variado bastante, então a previsão é uma faixa aproximada.</div>' : ''}
      ${M.ps.length > 1 ? `<div class="cy-hist"><b>Últimas menstruações</b>${M.ps.slice(-5).reverse().map((p, i, a) => `<span><em>${ddmm(p.s)}</em> ${diff(p.s, p.e) + 1} dias${a[i + 1] ? ' · ciclo de ' + diff(a[i + 1].s, p.s) + ' dias' : ''}</span>`).join('')}</div>` : ''}
      <small class="cy-mini">${own ? (share() === 'tudo' ? nm(S.them) + ' vê a fase, as previsões, teus sintomas e humor.' : nm(S.them) + ' vê a fase e as previsões. Teus sintomas, humor e notas ficam só no teu celular.') + ' Dá pra mudar na engrenagem.' : 'É uma estimativa pelo calendário: não serve como método pra evitar gravidez.'}</small>`; }
  function draw() { const box = $('cyBox'); if (!box) return; const M = model(); box.innerHTML = hero(M) + (iAmOwner() && window.pilCard ? '<div id="pilBox" class="pl">' + pilCard() + '</div>' : '') + (M.last || iAmOwner() ? cal(M) : '') + (owner() ? mimo() : '') + info(M); }
  window.cyMon = n => { const b = mon || today().slice(0, 7), [y, m] = b.split('-').map(Number), d = new Date(y, m - 1 + n, 1); mon = d.getFullYear() + '-' + pad(d.getMonth() + 1); draw(); };
  window.cyStart = () => { const s = ($('cyFirst') || {}).value; if (!s || diff(s, today()) < 0) { toast('Escolhe a data em que começou'); return; } const c = C(); c.cfg.owner = c.cfg.owner || S.me; c.cfg.len = +$('cyLen').value; c.cfg.per = +$('cyPer').value; if (c.cfg.avisa == null) c.cfg.avisa = true; if (!c.cfg.share) c.cfg.share = 'fase';
    const n = Math.min(c.cfg.per, diff(s, today()) + 1); for (let i = 0; i < n; i++) setDay(add(s, i), { f: 2 }); toast('Pronto! Calculei teu ciclo 🌸'); draw(); try { render(); } catch (e) {} };
  window.cyBleed = () => { const k = today(); if (flowOf(k) > 0) { cyDay(k); return; } const M = model(), novo = !M.last || diff(M.last.e, k) > 2; setDay(k, { f: 2 });
    if (novo && C().cfg.avisa !== false) try { pingEv('ciclo', (S.me || 'Ela') + ' menstruou hoje 🩸', 'Capricha no carinho hoje 💗 Que tal mandar um mimo?'); } catch (e) {}
    toast('Registrado 🩸 Toca no dia pra ajustar o fluxo'); try { window.SFX && SFX.play('pop'); } catch (e) {} draw(); try { render(); } catch (e) {} };
  /* ---------- registro do dia ---------- */
  let ed = null;
  window.cyDay = k => { const own = iAmOwner(), x = day(k); ed = { k, f: +(x.f || 0), s: Object.assign({}, x.s || {}), m: x.m || '', n: x.n || '' }; drawSh(!own); $('cySh').classList.add('on'); };
  window.cyClose = () => { $('cySh').classList.remove('on'); ed = null; };
  function drawSh(ro) { const k = ed.k, t = today(), lbl = k === t ? 'Hoje' : dOf(k).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
    if (ro) { const sy = Object.keys(ed.s); $('cyShIn').innerHTML = `<div class="cy-shh"><b>${lbl}</b><button onclick="cyClose()" aria-label="Fechar">${SVG(IC.x, 20, 2.6)}</button></div>${ed.f ? `<div class="cy-ro">🩸 Fluxo ${FLOW[ed.f].toLowerCase()}</div>` : ''}${sy.length ? `<div class="cy-ro">${sy.map(esc).join(' · ')}</div>` : ''}${ed.m ? `<div class="cy-ro">${esc(ed.m)}</div>` : ''}${ed.n ? `<div class="cy-ro">“${esc(ed.n)}”</div>` : ''}${!ed.f && !sy.length && !ed.m && !ed.n ? '<div class="cy-ro">Nada registrado nesse dia.</div>' : ''}`; return; }
    $('cyShIn').innerHTML = `<div class="cy-shh"><b>${lbl}</b><button onclick="cyClose()" aria-label="Fechar">${SVG(IC.x, 20, 2.6)}</button></div>
      <div class="cy-sl">Menstruação</div><div class="cy-fl">${FLOW.map((n, i) => `<button class="${ed.f === i ? 'on' : ''}" onclick="cyF(${i})"><span>${i ? '💧'.repeat(i) : '–'}</span>${n}</button>`).join('')}</div>
      <div class="cy-sl">Sintomas</div><div class="cy-chs">${SYM.map(s => `<button class="${ed.s[s] ? 'on' : ''}" onclick="cyS('${s}')">${s}</button>`).join('')}</div>
      <div class="cy-sl">Humor</div><div class="cy-chs">${MOOD.map(s => `<button class="${ed.m === s ? 'on' : ''}" onclick="cyM('${s}')">${s}</button>`).join('')}</div>
      <div class="cy-sl">Anotação</div><textarea id="cyN" maxlength="200" rows="2" placeholder="Algo que queira lembrar desse dia" oninput="cyN(this.value)">${esc(ed.n)}</textarea>
      <small class="cy-mini" style="margin-top:6px">${share() === 'tudo' ? 'Sintomas e humor aparecem pro ' + nm(S.them) + ' também.' : 'Sintomas, humor e anotação ficam só no teu celular.'}</small>
      <button class="btn cy-go" style="margin-top:12px" onclick="cySave()">Salvar</button>`; }
  window.cyF = i => { ed.f = i; drawSh(); };
  window.cyS = s => { if (ed.s[s]) delete ed.s[s]; else ed.s[s] = 1; drawSh(); };
  window.cyM = s => { ed.m = ed.m === s ? '' : s; drawSh(); };
  window.cyN = v => { ed.n = v; };
  window.cySave = () => { if (!ed) return; const M = model(), novo = ed.f > 0 && flowOf(ed.k) === 0 && ed.k === today() && (!M.last || diff(M.last.e, ed.k) > 2);
    setDay(ed.k, { f: ed.f, s: ed.s, m: ed.m, n: (ed.n || '').trim() });
    if (novo && C().cfg.avisa !== false) try { pingEv('ciclo', (S.me || 'Ela') + ' menstruou hoje 🩸', 'Capricha no carinho hoje 💗 Que tal mandar um mimo?'); } catch (e) {}
    cyClose(); toast('Salvo 🌸'); draw(); try { render(); } catch (e) {} };
  /* ---------- mimos ---------- */
  window.cyMimo = k => { const m = MIMOS.find(x => x[0] === k); if (!m) return; const own = iAmOwner(), c = C(), now = Date.now();
    c.mimo = c.mimo.concat([{ id: now.toString(36) + Math.random().toString(36).slice(2, 5), by: S.me, at: now, k, t: own ? 'pede' : 'manda' }]).slice(-30); save();
    try { pingEv('mimo', own ? (S.me + ' pediu um mimo ' + m[1]) : (S.me + ' tá te mandando um mimo ' + m[1]), own ? 'Pedido: ' + m[2].toLowerCase() + '. Bora caprichar? 💗' : m[2] + ' a caminho 💗', 1); } catch (e) {}
    toast(own ? 'Pedido enviado pro ' + S.them + ' 💗' : 'Mimo avisado pra ' + owner() + ' 💗'); try { window.SFX && SFX.play('pop'); } catch (e) {} draw(); };
  /* ---------- ajustes ---------- */
  window.cyCfg = () => { const c = C(), own = iAmOwner(), cf = c.cfg;
    $('cyShIn').innerHTML = `<div class="cy-shh"><b>Ajustes do ciclo</b><button onclick="cyClose()" aria-label="Fechar">${SVG(IC.x, 20, 2.6)}</button></div>
      <div class="cy-sl">De quem é o ciclo</div><div class="cy-fl cy-2">${[S.me, S.them].map(n => `<button class="${owner() === n ? 'on' : ''}" onclick="cyOwner('${esc(n)}')">${esc(n)}</button>`).join('')}</div>
      ${own ? `<div class="cy-sl">O que o ${nm(S.them)} vê</div><div class="cy-fl cy-2"><button class="${share() === 'fase' ? 'on' : ''}" onclick="cyShare('fase');cyCfg()">Só fase e previsões</button><button class="${share() === 'tudo' ? 'on' : ''}" onclick="cyShare('tudo');cyCfg()">Tudo, com sintomas e humor</button></div>
      <div class="cy-sl">Avisos pro ${nm(S.them)}</div><div class="cy-fl cy-2"><button class="${cf.avisa !== false ? 'on' : ''}" onclick="cyAvisa(true)">Avisar</button><button class="${cf.avisa === false ? 'on' : ''}" onclick="cyAvisa(false)">Não avisar</button></div><small class="cy-mini">Quando a menstruação começa, 2 dias antes da próxima e quando atrasar.</small>
      <div class="cy-sl">Duração do ciclo</div><div class="cy-fl cy-2"><button class="${!cf.fixo ? 'on' : ''}" onclick="cyFixo(false)">Calcular pelos registros</button><button class="${cf.fixo ? 'on' : ''}" onclick="cyFixo(true)">Usar sempre o número abaixo</button></div><small class="cy-mini" style="margin:6px 0 10px">${cf.fixo ? 'A previsão usa os dias que você escolher aqui.' : 'Antes de ter 2 menstruações registradas, uso os números abaixo.'}</small><div class="cy-two"><label class="cy-lab">Ciclo<select onchange="cyNum('len',this.value)">${Array.from({ length: 21 }, (_, i) => 21 + i).map(n => `<option ${n === (+cf.len || 28) ? 'selected' : ''}>${n}</option>`).join('')}</select><small>dias</small></label><label class="cy-lab">Menstruação<select onchange="cyNum('per',this.value)">${Array.from({ length: 8 }, (_, i) => 2 + i).map(n => `<option ${n === (+cf.per || 5) ? 'selected' : ''}>${n}</option>`).join('')}</select><small>dias</small></label></div>` : ''}`;
    $('cySh').classList.add('on'); };
  window.cyOwner = n => { C().cfg.owner = n; save(); cyCfg(); draw(); };
  window.cyAvisa = v => { C().cfg.avisa = v; save(); cyCfg(); draw(); };
  window.cyFixo = v => { const c = C().cfg; if (v && !c.fixo) c.len = Math.max(21, Math.min(41, stats().len)); c.fixo = v ? 1 : 0; save(); cyCfg(); draw(); };
  window.cyNum = (k, v) => { C().cfg[k] = +v; save(); draw(); };

  /* aviso pro parceiro 2 dias antes da próxima (sai do celular dela, uma vez por ciclo) */
  function remind() { if (!iAmOwner() || C().cfg.avisa === false) return; const M = model(); if (!M.last || !M.next) return;
    /* atraso: avisa no 1º dia e depois a cada 2 dias */
    if (M.late) { const L = M.late, k = M.last.s + ':' + L; if ((L === 1 || L % 2 === 1) && S.cyLate !== k) { S.cyLate = k; save(); try { pingEv('cicloAtr', 'Menstruação atrasada ⏳', 'A da ' + (S.me || 'Grid') + ' tá ' + L + (L === 1 ? ' dia' : ' dias') + ' atrasada. Um carinho e paciência ajudam 💗'); } catch (e) {} } return; }
    const dn = diff(today(), M.next);
    if (dn >= 1 && dn <= 2 && S.cyRem !== M.next) { S.cyRem = M.next; save(); try { pingEv('cicloPrev', 'Menstruação chegando 🍫', 'A da ' + (S.me || 'Grid') + ' deve vir em ' + dn + (dn === 1 ? ' dia' : ' dias') + '. Capricha no carinho 💗'); } catch (e) {} } }
  setTimeout(() => { try { remind(); } catch (e) {} }, 4000); setInterval(() => { try { remind(); } catch (e) {} }, 30 * 6e4);

  /* previsão dia a dia pros widgets: texto curto, sem nomes */
  window.cyForecast = N => { const M = model(), o = owner(); if (!o) return null; if (!M.last) return { o, d: {} }; const d = {}, t = today();
    for (let i = 0; i < (N || 40); i++) { const k = add(t, i), ph = i === 0 ? phaseOf(k, M) : (M.marks[k] === 'pp' ? 'men' : phaseOf(k, M)), inf = PH[ph]; if (!inf) continue;
      const st = [M.last.s].concat(M.starts || []).filter(s => diff(s, k) >= 0).pop(), nx = (M.starts || []).find(s => diff(k, s) > 0), dn = nx ? diff(k, nx) : 0;
      let tx; if (ph === 'men') tx = 'Dia ' + (diff(st, k) + 1) + ' de menstruação'; else if (ph === 'atr') tx = 'Atrasada ' + M.late + (M.late === 1 ? ' dia' : ' dias'); else tx = 'Menstruação em ' + dn + (dn === 1 ? ' dia' : ' dias');
      d[k] = { e: inf.e, n: inf.n, t: tx, c: inf.c }; }
    return { o, d }; };
  window.cyWho = owner;
  window.cySub = () => { const o = owner(), cp = cyPhase(); if (!cp) return iAmOwner() || !o ? 'Calendário menstrual do casal' : 'Ciclo da ' + o; const M = cp.M, dn = M.next ? diff(today(), M.next) : 0;
    return cp.info.e + ' ' + (cp.ph === 'men' ? 'Dia ' + (diff(M.last.s, today()) + 1) + ' de menstruação' : M.late ? 'Atrasada ' + M.late + (M.late === 1 ? ' dia' : ' dias') : (cp.ph === 'tpm' ? 'Menstruação em ' + dn + (dn === 1 ? ' dia' : ' dias') : cp.info.n + ' · próxima em ' + dn + (dn === 1 ? ' dia' : ' dias'))); };

  if (window.FEED_IC) Object.assign(window.FEED_IC, { ciclo: '🩸', cicloPrev: '🍫', cicloAtr: '⏳', mimo: '💗' });
  let sig = ''; const oR = window.renderExtra2;
  window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { if (typeof cur !== 'undefined' && cur === 'ciclo' && !$('cySh').classList.contains('on')) { const s = JSON.stringify([S.ciclo, today(), mon, S.me]); if (s !== sig || !$('cyBox').children.length) { sig = s; draw(); } } } catch (e) { window.logErr && logErr('ciclo', e); } return r; };
  const oGo = window.go; window.go = function (id) { const r = oGo.apply(this, arguments); if (id === 'ciclo') { mon = null; sig = ''; draw(); } return r; };
  const oBack = window.back; if (typeof oBack === 'function') window.back = function () { if ($('cySh').classList.contains('on')) { cyClose(); return; } return oBack.apply(this, arguments); };

  const css = document.createElement('style');
  css.textContent = `
  #ciclo .top{display:flex;align-items:center}.cy-gear{margin-left:auto;width:42px;height:42px;border-radius:50%;border:0;background:var(--card);color:var(--fg);display:flex;align-items:center;justify-content:center;box-shadow:var(--shadow)}
  .cy-hero{background:var(--card);border-radius:26px;padding:16px;box-shadow:var(--shadow);display:flex;gap:14px;align-items:center;flex-wrap:wrap}.cy-hero p{margin:0;font-size:14px;color:var(--mut);font-weight:700;line-height:1.45;width:100%}.cy-ht{font-weight:900;font-size:18px;width:100%}
  .cy-ring{width:104px;height:104px;border-radius:50%;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:color-mix(in srgb,var(--c) 14%,var(--card));border:6px solid var(--c);padding:6px}.cy-ring b{font-size:26px;line-height:1;color:var(--c)}.cy-ring small{font-size:calc(11px*var(--lz,1));font-weight:800;color:var(--mut);line-height:1.15;margin-top:3px}
  .cy-hi{flex:1;min-width:150px;display:flex;flex-direction:column;gap:6px;align-items:flex-start}.cy-hi b{font-size:17px}.cy-hi small{font-size:13px;color:var(--mut);font-weight:700}
  .cy-chip{color:#fff;font-weight:900;font-size:12.5px;padding:5px 10px;border-radius:999px}
  .cy-acts{display:flex;flex-direction:column;gap:10px}.cy-go{width:100%;justify-content:center;gap:8px}
  .cy-tip{background:var(--soft);border-radius:20px;padding:12px 14px;display:flex;flex-direction:column;gap:4px}.cy-tip b{font-size:14px;color:var(--pri2)}.cy-tip span{font-size:14px;line-height:1.45;font-weight:600}
  .cy-lab{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:800;color:var(--mut);width:100%}.cy-lab input,.cy-lab select{height:46px;border-radius:14px;border:2px solid var(--line);background:var(--field);color:var(--fg);font:inherit;font-size:16px;font-weight:700;padding:0 12px}.cy-lab small{font-weight:700}
  .cy-two{display:flex;gap:10px;width:100%}.cy-mini{display:block;font-size:12px;color:var(--mut);font-weight:700;line-height:1.4}
  .cy-cal{background:var(--card);border-radius:24px;padding:14px;box-shadow:var(--shadow)}.cy-ch{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.cy-ch b{font-size:16px;text-transform:capitalize}.cy-ch button{width:38px;height:38px;border-radius:12px;border:0;background:var(--field);color:var(--fg);display:flex;align-items:center;justify-content:center}
  .cy-wk,.cy-gr{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}.cy-wk span{font-size:11px;font-weight:900;color:var(--mut);padding:4px 0}
  .cy-d{position:relative;aspect-ratio:1;border-radius:50%;border:0;background:transparent;color:var(--fg);font:inherit;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center;padding:0}
  .cy-d.fu{color:var(--mut)}.cy-d.td{box-shadow:inset 0 0 0 2.5px var(--fg)}.cy-d.bl{background:#E6336E;color:#fff}.cy-d.bl.f1{background:#F48BAE}.cy-d.bl.f3{background:#B81E52}
  .cy-d.pp{box-shadow:inset 0 0 0 2px #E6336E;color:#E6336E;background:color-mix(in srgb,#E6336E 8%,transparent)}.cy-d.pp.td{box-shadow:inset 0 0 0 2.5px var(--fg)}.cy-d.fe{background:color-mix(in srgb,#7B4FE0 15%,transparent);color:#6A3FD0}.cy-d.ov{background:#7B4FE0;color:#fff}
  .cy-d i{position:absolute;bottom:3px;left:50%;transform:translateX(-50%);width:5px;height:5px;border-radius:50%;background:#E8892B}
  .cy-leg{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:10px;font-size:11.5px;font-weight:800;color:var(--mut)}.cy-leg span{display:flex;align-items:center;gap:5px}.cy-leg i{width:12px;height:12px;border-radius:50%}.cy-leg i.bl{background:#E6336E}.cy-leg i.pp{box-shadow:inset 0 0 0 2px #E6336E}.cy-leg i.fe{background:color-mix(in srgb,#7B4FE0 22%,transparent)}.cy-leg i.ov{background:#7B4FE0}
  .cy-mimo{background:var(--card);border-radius:24px;padding:14px;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:10px}.cy-mh{font-size:16px}
  .cy-mg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.cy-mg button{border:2px solid var(--line);background:var(--card);color:var(--fg);border-radius:16px;padding:10px 4px;font:inherit;font-weight:800;font-size:12.5px;display:flex;flex-direction:column;align-items:center;gap:3px}.cy-mg button span{font-size:24px}.cy-mg button:active{transform:scale(.96)}
  .cy-ml{display:flex;flex-direction:column;gap:4px;font-size:12.5px;font-weight:700;color:var(--mut)}
  .cy-st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.cy-st div{background:var(--card);border-radius:18px;padding:12px 8px;text-align:center;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:2px}.cy-st b{font-size:24px;color:var(--pri2)}.cy-st small{font-size:11.5px;font-weight:800;color:var(--mut);line-height:1.2}
  .cy-warn{background:color-mix(in srgb,#E8892B 14%,var(--card));border-radius:16px;padding:10px 12px;font-size:13px;font-weight:700}
  .cy-hist{background:var(--card);border-radius:20px;padding:12px 14px;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:6px;font-size:13.5px;font-weight:700}.cy-hist b{font-size:14px}.cy-hist em{font-style:normal;color:#E6336E;font-weight:900}
  #cySh{position:fixed;inset:0;z-index:8600;background:rgba(20,8,20,.45);display:none;align-items:flex-end}#cySh.on{display:flex}
  .cy-sheet{width:100%;max-height:88vh;overflow-y:auto;background:var(--card);color:var(--fg);border-radius:26px 26px 0 0;padding:16px 18px calc(env(safe-area-inset-bottom) + 18px);animation:cyUp .2s ease}@keyframes cyUp{from{transform:translateY(40px);opacity:.4}}
  .cy-shh{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}.cy-shh b{font-size:18px}.cy-shh b::first-letter{text-transform:uppercase}.cy-shh button{width:40px;height:40px;border-radius:50%;border:0;background:var(--field);color:var(--fg);display:flex;align-items:center;justify-content:center}
  .cy-sl{font-size:12px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin:14px 0 8px}
  .cy-fl{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.cy-fl.cy-2{grid-template-columns:1fr 1fr}.cy-fl button{border:2px solid var(--line);background:var(--card);color:var(--fg);border-radius:16px;padding:10px 4px;font:inherit;font-weight:800;font-size:13px;display:flex;flex-direction:column;align-items:center;gap:2px}.cy-fl button span{font-size:13px;min-height:18px}.cy-fl button.on{border-color:#E6336E;background:color-mix(in srgb,#E6336E 14%,var(--card))}
  .cy-chs{display:flex;flex-wrap:wrap;gap:8px}.cy-chs button{border:2px solid var(--line);background:var(--card);color:var(--fg);border-radius:999px;padding:8px 13px;font:inherit;font-weight:800;font-size:13.5px}.cy-chs button.on{border-color:var(--pri);background:color-mix(in srgb,var(--pri) 16%,var(--card))}
  #cyN{width:100%;border:2px solid var(--line);border-radius:16px;background:var(--field);color:var(--fg);font:inherit;font-size:15px;padding:10px 12px;resize:none}
  .cy-ro{background:var(--field);border-radius:14px;padding:10px 12px;font-weight:700;font-size:14.5px;margin-top:8px}`;
  document.head.appendChild(css);
})();
