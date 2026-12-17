/* ===== Sono — visual novo, mais simples =====
   Tela "sono": Agora (os dois) → Última noite → Semana → Ajustes.
   Tela "dormir": lua, tempo juntinhos, os dois e o botão Acordei.
   Usa as funções que já existem (slpData, SLX, slTogether, slWake, slGoal, slGoodNight/Morning). */
(function () {
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const kOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const hm = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + 'h' + pad(m % 60); };
  const clock = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const DIA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const goal = () => S.sleepGoal || 7;
  const qCol = q => q >= 80 ? '#5BD6A0' : q >= 60 ? '#F5C26B' : '#FF7A93';
  const qTxt = q => q >= 80 ? 'Ótima' : q >= 60 ? 'Boa' : 'Ruim';
  const ME = '#A38BFF', TH = '#FF8FB3';

  /* noites: a minha pelo relatório do app, a do parceiro pelo que ele manda */
  const myN = k => { try { const v = window.SLX && SLX.sleepOf(k, 'me'); return v && v.h ? { h: v.h, f: v.from || 0, t: v.to || 0, w: v.w || 0 } : null; } catch (e) { return null; } };
  const thN = k => { const t = (S.themNights || {})[k]; if (t && t.h) return { h: t.h, f: t.f || 0, t: t.t || 0, w: t.w || 0 };
    if (!window.CLOUD) { try { const v = SLX.sleepOf(k, 'them'); return v && v.h ? { h: v.h, f: 0, t: 0, w: v.w || 0 } : null; } catch (e) {} } return null; };
  const lastK = () => { try { return SLX.lastNight(); } catch (e) { return kOf(new Date()); } };

  const av = (nm, ph, col) => `<span class="sn-av" style="background-color:${col};${ph ? `background-image:url(${ph})` : ''}">${ph ? '' : esc((nm || '?').charAt(0).toUpperCase())}</span>`;
  const I = {
    moon: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7 7 0 0 1 15.5 3.5z" fill="currentColor"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
    duo: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>'
  };

  const css = document.createElement('style');
  css.textContent = `
  #sono.snv{background:linear-gradient(180deg,#2A2160 0%,#1E1848 100%)!important;color:#fff}
  #sono.snv>*:not(#snNew){display:none!important}
  #snNew{display:flex;flex-direction:column;gap:14px;padding-bottom:20px}
  #snNew .sn-top{display:flex;align-items:center;gap:12px}#snNew .sn-top h1{flex:1;margin:0;color:#fff;font-size:28px}
  #snNew .sn-top .back{background:rgba(255,255,255,.12)!important;color:#fff!important;box-shadow:none!important}
  .sn-c{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:12px}
  .sn-h{font-size:12px;font-weight:900;letter-spacing:.6px;opacity:.7;text-transform:uppercase}
  .sn-now{background:linear-gradient(150deg,#5A46C8,#3B2E92)}
  .sn-ppl{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .sn-p{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.1);border-radius:16px;padding:10px;min-width:0}
  .sn-p b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sn-p small{display:block;font-size:12px;opacity:.85;line-height:1.3}
  .sn-av{width:38px;height:38px;flex:0 0 38px;border-radius:50%;border:2px solid rgba(255,255,255,.85);background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center;font-weight:900;color:#fff;font-size:15px}
  .sn-z{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;vertical-align:1px}
  .sn-btns{display:grid;grid-template-columns:1.25fr 1fr;gap:8px}
  .sn-b{height:46px;border:0;border-radius:23px;font-family:inherit;font-weight:900;font-size:14px;display:flex;align-items:center;justify-content:center;gap:7px;cursor:pointer}
  .sn-b.w{background:#fff;color:#3B2E92}.sn-b.g{background:rgba(255,255,255,.16);color:#fff}.sn-b:disabled{opacity:.55}
  .sn-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .sn-n{background:rgba(255,255,255,.06);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:4px}
  .sn-n .who{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;opacity:.85}
  .sn-n .big{font-size:26px;font-weight:900;line-height:1.1}.sn-n .sub{font-size:12px;opacity:.75}
  .sn-q{align-self:flex-start;font-size:11px;font-weight:900;border-radius:8px;padding:3px 8px;margin-top:2px}
  .sn-lg{display:flex;gap:14px;font-size:12px;font-weight:800;opacity:.9}.sn-lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
  .sn-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
  .sn-row label{font-size:13px;font-weight:800;opacity:.85}
  .sn-t{background:rgba(255,255,255,.12)!important;color:#fff!important;border:0!important;border-radius:12px!important;height:42px;padding:0 10px!important;font:inherit;font-weight:800;font-size:15px;color-scheme:dark;width:118px}
  .sn-pm{width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:20px;font-weight:900;font-family:inherit}
  .sn-note{font-size:12px;opacity:.7;line-height:1.45}
  /* dormir */
  #dormir.snv>*:not(#drNew){display:none!important}
  #drNew{flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding:18px 0 16px;color:#fff}
  #drNew .al{font-size:13px;font-weight:800;background:rgba(255,255,255,.12);border-radius:20px;padding:6px 14px;display:inline-flex;gap:6px;align-items:center}
  #drNew .moon{width:150px;height:150px;margin:18px 0 4px;animation:moonb 6s ease-in-out infinite;filter:drop-shadow(0 0 30px rgba(244,241,255,.35))}
  #drNew h1{font-size:26px;margin:0;color:#fff}
  #drNew .tm{font-size:46px;font-weight:900;letter-spacing:1px;font-variant-numeric:tabular-nums;line-height:1}
  #drNew .tl{font-size:13px;opacity:.75;margin-top:-4px}
  #drNew .ppl{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;margin-top:10px}
  #drNew .acc{width:100%;height:54px;border-radius:27px;border:0;background:#fff;color:#2B2266;font-size:17px;font-weight:900;font-family:inherit}
  #drNew .sim{border:0;background:none;color:#CFC6F5;font-size:12px;font-weight:800;height:30px;font-family:inherit}`;
  document.head.appendChild(css);

  /* ---------- tela Sono ---------- */
  function statusTxt(d) { if (!d) return 'acordado(a)'; return d.st === 'dorme' ? '<span class="sn-z" style="background:#9F8BFF"></span>' + esc(d.txt) : '<span class="sn-z" style="background:#FFC83D"></span>' + esc(d.txt); }
  function night(nm, col, ph, n) {
    if (!n) return `<div class="sn-n"><div class="who">${av(nm, ph, col).replace('sn-av', 'sn-av" style="width:22px;height:22px;flex:0 0 22px;font-size:10px;border-width:1.5px')}${esc(nm)}</div><div class="big" style="opacity:.4">—</div><div class="sub">sem dados dessa noite</div></div>`;
    const q = window.SLX ? SLX.qual(n.h, n.w) : 80;
    return `<div class="sn-n"><div class="who"><span class="sn-z" style="background:${col}"></span>${esc(nm)}</div><div class="big">${hm(n.h)}</div>
      <div class="sub">${n.f && n.t ? clock(n.f) + ' → ' + clock(n.t) : '&nbsp;'}</div><span class="sn-q" style="background:${qCol(q)}26;color:${qCol(q)}">${qTxt(q)}</span></div>`;
  }
  function week() {
    /* a semana termina na última noite (a de hoje só existe depois da hora de acordar) */
    const lk = lastK().split('-').map(Number), n = new Date(lk[0], lk[1] - 1, lk[2]), ks = []; for (let i = 6; i >= 0; i--) { const d = new Date(n); d.setDate(d.getDate() - i); ks.push(d); }
    const A = ks.map(d => myN(kOf(d))), B = ks.map(d => thN(kOf(d)));
    const W = 320, H = 120, cw = W / 7, Y = h => H - Math.max(0, Math.min(10, h)) / 10 * (H - 8);
    const bar = (x, h, col) => h ? `<rect x="${x}" y="${Y(h)}" width="12" height="${H - Y(h)}" rx="5" fill="${col}"/>` : `<rect x="${x}" y="${H - 4}" width="12" height="4" rx="2" fill="rgba(255,255,255,.15)"/>`;
    let g = ''; ks.forEach((d, i) => { const cx = i * cw + cw / 2; g += bar(cx - 13, A[i] && A[i].h, ME) + bar(cx + 1, B[i] && B[i].h, TH); });
    const gy = Y(goal());
    const avg = a => { const v = a.filter(Boolean); return v.length ? v.reduce((s, x) => s + x.h, 0) / v.length : null; }, am = avg(A), at = avg(B);
    return `<div class="sn-c sn-wk" onclick="snCal(0)" role="button" aria-label="Abrir calendário do sono"><div class="sn-row"><span class="sn-h">Semana <span style="opacity:.8;text-transform:none;letter-spacing:0">· ver calendário ›</span></span><span class="sn-lg"><span><i style="background:${ME}"></i>${esc(S.me || 'Você')}${am != null ? ' · ' + hm(am) : ''}</span><span><i style="background:${TH}"></i>${esc(S.them || 'Amor')}${at != null ? ' · ' + hm(at) : ''}</span></span></div>
      <svg viewBox="0 0 ${W} ${H + 4}" width="100%" height="128" preserveAspectRatio="none" aria-label="Horas dormidas na semana"><line x1="0" x2="${W}" y1="${gy}" y2="${gy}" stroke="#5BD6A0" stroke-width="1.2" stroke-dasharray="4 4" opacity=".8"/>${g}</svg>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:11px;font-weight:800;opacity:.65;margin-top:-6px">${ks.map((d, i) => `<span${i === 6 ? ' style="opacity:1;color:#fff"' : ''}>${i === 6 && kOf(d) === kOf(new Date()) ? 'Hoje' : DIA[d.getDay()]}</span>`).join('')}</div>
      <div class="sn-note" style="margin-top:-2px"><span style="color:#5BD6A0;font-weight:900">- - -</span> meta de ${String(goal()).replace('.', ',')}h por noite</div></div>`;
  }
  function renderSonoNew() {
    const sec = $('sono'); if (!sec) return;
    sec.classList.add('snv'); let box = $('snNew'); if (!box) { sec.insertAdjacentHTML('afterbegin', '<div id="snNew"></div>'); box = $('snNew'); }
    const me = S.me || 'Você', th = S.them || 'Teu amor', mS = window.slpData && slpData('me'), tS = window.slpData && slpData('them');
    const hr = new Date().getHours(), nightTime = hr >= 18 || hr < 4;
    const bn = S.bnAt && Date.now() - S.bnAt < 10 * 36e5, bd = S.bdAt && Date.now() - S.bdAt < 10 * 36e5;
    const tg = S.sleeping && !S.sleeping.meEnd, inv = S.sleepTg && S.sleepTg.st === 'convite';
    const tgBtn = tg ? `<button class="sn-b w" onclick="go('dormir')">${I.duo}Ver noite juntos</button>` : `<button class="sn-b w" onclick="slTogether()">${I.duo}${inv ? 'Convite enviado' : 'Dormir juntos'}</button>`;
    const rit = nightTime ? `<button class="sn-b g" onclick="slGoodNight()" ${bn ? 'disabled' : ''}>${I.moon}${bn ? 'Enviado' : 'Boa noite'}</button>` : `<button class="sn-b g" onclick="slGoodMorning()" ${bd ? 'disabled' : ''}>${I.sun}${bd ? 'Enviado' : 'Bom dia'}</button>`;
    const k = lastK(), a = myN(k), b = thN(k);
    const native = !!(window.Android && (Android.getNights || Android.getScreenEvents));
    box.innerHTML = `<div class="sn-top"><button class="back" onclick="back()" aria-label="Voltar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button><h1>Sono</h1></div>
      <div class="sn-c sn-now"><span class="sn-h" style="opacity:.85">Agora</span>
        <div class="sn-ppl"><div class="sn-p">${av(me, S.photoMe, ME)}<div style="min-width:0"><b>${esc(me)}</b><small>${statusTxt(mS)}</small></div></div><div class="sn-p">${av(th, S.photoThem, TH)}<div style="min-width:0"><b>${esc(th)}</b><small>${statusTxt(tS)}</small></div></div></div>
        <div class="sn-btns">${tgBtn}${rit}</div></div>
      <div class="sn-c"><span class="sn-h">Última noite</span><div class="sn-two">${night(me, ME, S.photoMe, a)}${night(th, TH, S.photoThem, b)}</div></div>
      ${week()}
      <div class="sn-c"><span class="sn-h">Ajustes</span>
        <div class="sn-row"><label for="snBed">Vou dormir às</label><input type="time" id="snBed" class="sn-t" value="${S.bed || '23:00'}" onchange="S.bed=this.value;save();render()"></div>
        <div class="sn-row"><label for="snWake">Acordo às</label><input type="time" id="snWake" class="sn-t" value="${S.wake || '07:00'}" onchange="S.wake=this.value;save();render()"></div>
        <div class="sn-row"><label>Meta por noite</label><span style="display:flex;align-items:center;gap:8px"><button class="sn-pm" onclick="slGoal(-0.5)" aria-label="Diminuir meta">−</button><b style="min-width:44px;text-align:center;font-size:16px">${String(goal()).replace('.', ',')}h</b><button class="sn-pm" onclick="slGoal(0.5)" aria-label="Aumentar meta">+</button></span></div>
        <div class="sn-note">${native ? 'O app só marca você como dormindo depois do horário de dormir (até o de acordar), ou quando vocês ativam o Dormir juntos.' : 'O monitoramento automático funciona só no app Android.'}</div></div>`;
  }


  /* ---------- calendário do sono do casal (abre tocando na Semana) ---------- */
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  let calM = null, calSel = null;
  window.snCal = d => { const n = new Date(); if (d === 0 || !calM) { calM = new Date(n.getFullYear(), n.getMonth(), 1); calSel = lastK(); } else calM = new Date(calM.getFullYear(), calM.getMonth() + d, 1); drawCal(); };
  window.snCalSel = k => { calSel = k; drawCal(); };
  window.snCalClose = () => { const o = $('snCalOv'); if (o) o.remove(); };
  function drawCal() {
    let o = $('snCalOv'); if (!o) { document.body.insertAdjacentHTML('beforeend', '<div id="snCalOv" onclick="if(event.target===this)snCalClose()"><div class="sk"></div></div>'); o = $('snCalOv'); }
    const m = calM, today = kOf(new Date()), dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), H = 10;
    let g = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<span class="hd">${x}</span>`).join('') + '<span></span>'.repeat(m.getDay());
    let sa = 0, na = 0, sb = 0, nb = 0, tg = 0;
    for (let i = 1; i <= dim; i++) { const k = kOf(new Date(m.getFullYear(), m.getMonth(), i)), a = myN(k), b = thN(k), j = S.together && S.together[k];
      if (a) { sa += a.h; na++; } if (b) { sb += b.h; nb++; } if (j) tg++;
      const bar = (n, col) => `<i style="height:${n ? Math.max(8, Math.min(100, n.h / H * 100)) : 0}%;background:${col}"></i>`;
      g += `<button class="d${k === today ? ' t' : ''}${k === calSel ? ' s' : ''}" ${k > today ? 'disabled' : `onclick="snCalSel('${k}')"`}><span class="n">${i}${j ? '<em>♥</em>' : ''}</span><span class="bars">${bar(a, ME)}${bar(b, TH)}</span></button>`; }
    const a = calSel && myN(calSel), b = calSel && thN(calSel), dd = calSel ? calSel.split('-') : null;
    const line = (nm, col, n) => `<div class="ln"><span class="sn-z" style="background:${col}"></span><b>${esc(nm)}</b><span>${n ? hm(n.h) + (n.f && n.t ? ' · ' + clock(n.f) + ' → ' + clock(n.t) : '') : 'sem dados'}</span></div>`;
    o.querySelector('.sk').innerHTML = `<div class="hdr"><b>Sono do casal</b><button class="x" onclick="snCalClose()" aria-label="Fechar">✕</button></div>
      <div class="nav"><button onclick="snCal(-1)" aria-label="Mês anterior">‹</button><b>${MES[m.getMonth()]} ${m.getFullYear()}</b><button onclick="snCal(1)" aria-label="Próximo mês" ${m.getFullYear() === new Date().getFullYear() && m.getMonth() === new Date().getMonth() ? 'disabled' : ''}>›</button></div>
      <div class="lg"><span><i style="background:${ME}"></i>${esc(S.me || 'Você')}${na ? ' · média ' + hm(sa / na) : ''}</span><span><i style="background:${TH}"></i>${esc(S.them || 'Amor')}${nb ? ' · média ' + hm(sb / nb) : ''}</span>${tg ? `<span>♥ ${tg} ${tg === 1 ? 'noite' : 'noites'} juntos</span>` : ''}</div>
      <div class="grid">${g}</div>
      ${calSel ? `<div class="det"><b>${+dd[2]} de ${MES[+dd[1] - 1]}${S.together && S.together[calSel] ? ' · dormiram juntos ♥' : ''}</b>${line(S.me || 'Você', ME, a)}${line(S.them || 'Amor', TH, b)}</div>` : ''}`;
  }
  const css2 = document.createElement('style');
  css2.textContent = `#snCalOv{position:fixed;inset:0;z-index:60;background:rgba(10,6,30,.55);display:flex;align-items:flex-end;animation:snfade .2s}
  #snCalOv .sk{width:100%;max-height:92vh;overflow:auto;background:#251D58;color:#fff;border-radius:26px 26px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px;animation:snup .25s ease}
  @keyframes snup{from{transform:translateY(40px);opacity:0}}@keyframes snfade{from{opacity:0}}
  #snCalOv .hdr{display:flex;align-items:center;justify-content:space-between}#snCalOv .hdr b{font-size:20px}
  #snCalOv .x,#snCalOv .nav button{width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font:900 16px inherit;font-family:inherit}
  #snCalOv .nav{display:flex;align-items:center;justify-content:space-between}#snCalOv .nav b{font-size:16px;text-transform:capitalize}#snCalOv .nav button:disabled{opacity:.3}
  #snCalOv .lg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;font-weight:800;opacity:.9}#snCalOv .lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
  #snCalOv .grid{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}#snCalOv .hd{text-align:center;font-size:11px;font-weight:900;opacity:.55}
  #snCalOv .d{border:0;border-radius:12px;background:rgba(255,255,255,.06);color:#fff;font-family:inherit;padding:5px 3px 4px;display:flex;flex-direction:column;align-items:center;gap:3px;height:62px}
  #snCalOv .d:disabled{opacity:.3}#snCalOv .d.t{box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.5)}#snCalOv .d.s{background:rgba(163,139,255,.3);box-shadow:inset 0 0 0 1.5px #A38BFF}
  #snCalOv .d .n{font-size:11px;font-weight:900;display:flex;gap:2px;align-items:center}#snCalOv .d em{font-style:normal;color:#FF8FB3;font-size:9px}
  #snCalOv .bars{flex:1;width:100%;display:flex;align-items:flex-end;justify-content:center;gap:3px}#snCalOv .bars i{width:7px;border-radius:3px}
  #snCalOv .det{background:rgba(255,255,255,.07);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:6px;font-size:13px}
  #snCalOv .det .ln{display:flex;align-items:center;gap:6px}#snCalOv .det .ln span:last-child{margin-left:auto;opacity:.85}
  .sn-wk{cursor:pointer}.sn-wk:active{transform:scale(.99)}`;
  document.head.appendChild(css2);

  /* ---------- tela Dormir ---------- */
  let drSig = '';
  function renderDormirNew() {
    const sec = $('dormir'); if (!sec) return; sec.classList.add('snv'); let box = $('drNew');
    if (!box) { sec.insertAdjacentHTML('afterbegin', '<div id="drNew"></div>'); box = $('drNew'); }
    const sp = S.sleeping; if (!sp) return;
    const st = (end) => end ? '<span class="sn-z" style="background:#FFC83D"></span>acordou ' + clock(end) : '<span class="sn-z" style="background:#9F8BFF"></span>dormindo';
    const sig = JSON.stringify([sp.start, sp.meEnd, sp.themEnd, S.wake, S.me, S.them, S.photoMe, S.photoThem]); if (sig === drSig && box.innerHTML) return; drSig = sig;
    box.innerHTML = `<span class="al">${I.sun.replace('width="18" height="18"', 'width="14" height="14"')}Despertador ${S.wake || '07:00'}</span>
      <svg class="moon" viewBox="0 0 100 100" aria-hidden="true"><path d="M62 8A44 44 0 1 0 92 72 36 36 0 1 1 62 8z" fill="#F4F1FF"/></svg>
      <h1>${sp.meEnd ? 'Bom dia!' : 'Boa noite, vocês dois'}</h1>
      <div class="tm" id="drNT">0:00</div><div class="tl">${sp.meEnd ? 'você dormiu' : 'dormindo juntinhos'}</div>
      <div class="ppl"><div class="sn-p">${av(S.me || 'Você', S.photoMe, ME)}<div style="min-width:0;text-align:left"><b>${esc(S.me || 'Você')}</b><small>${st(sp.meEnd)}</small></div></div><div class="sn-p">${av(S.them || 'Amor', S.photoThem, TH)}<div style="min-width:0;text-align:left"><b>${esc(S.them || 'Amor')}</b><small>${st(sp.themEnd)}</small></div></div></div>
      <div style="flex:1"></div><button class="acc" onclick="slWake()">${sp.meEnd ? 'Fechar' : 'Acordei'}</button>
      ${!window.CLOUD && !sp.themEnd ? `<button class="sim" onclick="slThemWake()">Simular: ${esc(S.them || 'Amor')} acordou</button>` : ''}`;
    tick();
  }
  function tick() { const sp = S.sleeping, el = $('drNT'); if (!sp || !el) return; const m = Math.max(0, Math.floor(((sp.meEnd || Date.now()) - sp.start) / 6e4)); el.textContent = Math.floor(m / 60) + ':' + pad(m % 60); }
  setInterval(() => { if (typeof cur !== 'undefined' && cur === 'dormir') tick(); }, 15000);

  const oH = window.renderSonoHook;
  window.renderSonoHook = function () { const r = oH ? oH.apply(this, arguments) : null;
    try { if (cur === 'sono' || !$('snNew')) renderSonoNew(); } catch (e) { window.logErr && logErr('sono-novo', e); }
    try { renderDormirNew(); } catch (e) { window.logErr && logErr('dormir-novo', e); }
    return r; };
  try { renderSonoNew(); renderDormirNew(); } catch (e) {}
})();
