/* ===== Barra de abas nova (canvas 16/12): Mapa · Nós · Dia a dia · Jogos · Chat · Menu
   A aba ativa ganha uma bolinha rosa com o ícone branco.  O Pet fica dentro de Jogos. ===== */
(function () {
  const IC = {
    home: MTI.pin,
    nos: MTI.heart,
    dia: MTI.sun,
    jogos: MTI.game,
    chat: MTI.chat,
    perfil: MTI.user
  };
  const NEW = [['home', 'Mapa'], ['nos', 'Nós'], ['dia', 'Dia a dia'], ['jogos', 'Jogos'], ['chat', 'Chat'], ['perfil', 'Menu']];
  TABS.splice(0, TABS.length, ...NEW.map(([id, l]) => [id, l, '']));
  const tabs = document.getElementById('tabs');
  tabs.innerHTML = NEW.map(([id, l], i) => `<button class="tab" data-i="${i}" onclick="tab(${i})" aria-label="${l}"><span class="tb-i"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[id]}</svg></span><span>${l}</span></button>`).join('');
  const css = document.createElement('style');
  css.textContent = `#bubble{display:none!important}
  #tabbar{height:calc(84px + env(safe-area-inset-bottom))}#tabs{height:84px;padding:10px 8px 16px;box-sizing:border-box}
  #tabbar .tab{gap:3px;font-size:11px;font-weight:800;color:var(--mut2);font-family:inherit}
  #tabbar .tab svg{transform:none!important;stroke:currentColor!important;transition:none}
  #tabbar .tb-i{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;transition:background .25s,transform .25s}
  #tabbar .tab.on{color:var(--pri2);font-weight:900}#tabbar .tab.on .tb-i{background:var(--pri);color:#fff;box-shadow:0 6px 14px rgba(194,24,91,.35)}
  #tabbar .tab.on .tb-i svg{stroke-width:2.2}#tabbar .tab.pend .tb-i{position:relative}#tabbar .tab.pend:not(.on) .tb-i::after{content:'';position:absolute;top:5px;right:5px;width:9px;height:9px;border-radius:50%;background:var(--pri);border:2px solid var(--card)}#tabbar .tab:active .tb-i{transform:scale(.92)}
  #tbLuz{position:absolute;left:0;top:-26px;width:100%;height:110px;pointer-events:none;display:none}
  #tabbar.corre .tab.on .tb-i{background:transparent;box-shadow:none;color:inherit;transition:none}
  #tabbar .tb-i.chega{animation:tbChega .5s cubic-bezier(.3,1.5,.5,1)}@keyframes tbChega{0%{transform:scale(.5);background:transparent;box-shadow:0 0 0 0 transparent}45%{box-shadow:0 0 22px 7px var(--pri)}100%{transform:scale(1)}}`;
  document.head.appendChild(css);
  /* marca a aba da tela atual (inclusive telas abertas por cima, que não são abas) */
  const mark = () => { const i = TABS.findIndex(t => t[0] === cur); document.querySelectorAll('#tabbar .tab').forEach((b, j) => b.classList.toggle('on', j === i)); if (i >= 0) { if (ant >= 0 && i !== ant) corre(ant, i); ant = i; } };
  /* ---- rastro de luz: a bolinha vira um cometa que corre até a aba nova e deixa uma cauda que se apaga ----
     O desenho só existe durante a corrida (menos de 1 s); parado não gasta nada. Cores saem do tema. */
  let ant = -1, cv = null, raf = 0;
  const bar = document.getElementById('tabbar'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const rgb = (v, d) => { const t = document.createElement('i'); t.style.cssText = 'display:none;color:' + d; t.style.color = v; document.body.appendChild(t); const m = getComputedStyle(t).color.match(/[\d.]+/g); t.remove(); return m ? m.slice(0, 3).map(Number) : [236, 64, 122]; }, mist = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), cor = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, a)})`;
  const fim = () => { cancelAnimationFrame(raf); raf = 0; bar.classList.remove('corre'); bar.querySelectorAll('.tb-i.chega').forEach(e => e.classList.remove('chega')); if (cv) { cv.width = cv.height = 0; cv.style.display = 'none'; } };
  function corre(de, pra) {
    fim(); if (quieto.matches || document.hidden || !bar.offsetWidth) return;
    const B = bar.querySelectorAll('.tb-i'), a = B[de], b = B[pra]; if (!a || !b) return;
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'tbLuz'; cv.setAttribute('aria-hidden', 'true'); bar.insertBefore(cv, bar.firstChild); }
    const R = bar.getBoundingClientRect(), A = a.getBoundingClientRect(), Z = b.getBoundingClientRect(), SOB = 26, D = Math.min(2, devicePixelRatio || 1), w = R.width, h = 84 + SOB;
    cv.style.display = 'block'; cv.width = Math.round(w * D); cv.height = Math.round(h * D); const x = cv.getContext('2d');
    const x0 = A.left + A.width / 2 - R.left, x1 = Z.left + Z.width / 2 - R.left, y = Z.top + Z.height / 2 - R.top + SOB, s = Math.sign(x1 - x0), esc = document.body.classList.contains('dark');
    const P1 = rgb('var(--pri)', '#ec407a'), LI = mist(rgb('var(--lil,#a06ee8)', '#a06ee8'), [150, 90, 255], .35), NU = esc ? [255, 250, 255] : [255, 236, 244], dur = 300 + Math.min(260, Math.abs(x1 - x0) * .75), atr = .3, F = [];
    const passo = t => { t = Math.max(0, Math.min(1, t)); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, em = t => x0 + (x1 - x0) * passo(t);
    bar.classList.add('corre'); let t0 = 0, u = 0, ms = 0, chegou = 0;
    const q = ts => {
      if (!t0) { t0 = u = ts; } /* tela pesada abrindo (Mapa): não pula pedaço, só demora um tico mais */ ms += Math.min(45, ts - u); const dt = Math.min(.04, (ts - u) / 1000), t = ms / dur; u = ts; const hx = em(t), tx = em(t - atr), L = Math.abs(hx - tx);
      x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, w, h); x.globalCompositeOperation = esc ? 'lighter' : 'source-over';
      /* cauda: três camadas afinando, da cor do tema pro lilás */
      if (L > 1.5) [[15, .2], [8.5, .5], [3.4, 1]].forEach(([g, al], n) => { const G = x.createLinearGradient(tx, 0, hx, 0); G.addColorStop(0, cor(LI, 0)); G.addColorStop(.45, cor(n === 2 ? mist(LI, NU, .35) : LI, al * .55)); G.addColorStop(1, cor(n === 2 ? NU : P1, al)); x.fillStyle = G; x.beginPath(); x.moveTo(tx, y); x.quadraticCurveTo(tx + (hx - tx) * .6, y - g * .35, hx, y - g); x.arc(hx, y, g, s > 0 ? -Math.PI / 2 : Math.PI * 1.5, Math.PI / 2, s < 0); x.quadraticCurveTo(tx + (hx - tx) * .6, y + g * .35, tx, y); x.fill(); });
      /* cabeça: clarão e estrelinha de quatro pontas */
      const c = t < 1 ? Math.min(1, t * 6) : Math.max(0, 1 - (t - 1) * 2.4), r = t < 1 ? 30 : 30 + (t - 1) * 46;
      if (c > 0) { const G = x.createRadialGradient(hx, y, 0, hx, y, r); G.addColorStop(0, cor(NU, .95 * c)); G.addColorStop(.2, cor(P1, .75 * c)); G.addColorStop(.55, cor(LI, .28 * c)); G.addColorStop(1, cor(LI, 0)); x.fillStyle = G; x.fillRect(hx - r, y - r, r * 2, r * 2); if (t < 1.02) { const e = Math.min(1, L / 46); x.fillStyle = cor(NU, .95 * e); x.beginPath(); [[22, 1.5], [1.5, 15]].forEach(([a1, b1]) => { x.moveTo(hx - a1 * e, y); x.lineTo(hx, y - b1 * e); x.lineTo(hx + a1 * e, y); x.lineTo(hx, y + b1 * e); x.closePath(); }); x.fill(); } }
      /* faíscas que ficam pra trás */
      if (t < 1 && L > 10) for (let k = 0; k < 2; k++) F.push({ x: hx - s * Math.random() * 14, y: y + (Math.random() - .5) * 15, vx: -s * (10 + Math.random() * 46), vy: (Math.random() - .5) * 34 + 8, v: 1, r: .7 + Math.random() * 1.3, c: Math.random() < .5 ? P1 : LI });
      for (let k = F.length; k--;) { const f = F[k]; f.v -= dt * 2; if (f.v <= 0) { F.splice(k, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; x.fillStyle = cor(esc ? mist(f.c, NU, .45) : f.c, f.v); x.beginPath(); x.arc(f.x, f.y, f.r * (.4 + f.v * .6), 0, 7); x.fill(); }
      if (!chegou && t > .9) { chegou = 1; bar.classList.remove('corre'); b.classList.add('chega'); }
      if (t < 1 + Math.max(.55, 420 / dur)) raf = requestAnimationFrame(q); else fim();
    };
    raf = requestAnimationFrame(q);
  }
  /* registra quais telas abrem nos primeiros 10 s (vai no "Copiar diagnóstico") */
  const T0 = Date.now(), boot = [];
  /* bolinha no Dia a dia enquanto faltar alguma coisa hoje */
  const dot = () => { const b = document.querySelectorAll('#tabbar .tab')[TABS.findIndex(t => t[0] === 'dia')]; if (!b || !S.paired) return; let p = false; try { p = !!(window.hojePend && hojePend()); } catch (e) {} b.classList.toggle('pend', p); b.setAttribute('aria-label', p ? 'Dia a dia, tem coisa pra fazer hoje' : 'Dia a dia'); };
  const oRen = window.render; window.render = function () { const r = oRen.apply(this, arguments); dot(); return r; }; setInterval(dot, 60000); setTimeout(dot, 1500);
  const oShow = window.show; window.show = function (id) { if (Date.now() - T0 < 10000) { let w = ''; try { w = ((new Error().stack || '').split('\n')[2] || '').trim().replace(/^at\s+/, '').slice(0, 60); } catch (e) {} boot.push(((Date.now() - T0) / 1000).toFixed(1) + 's ' + id + ' ← ' + w); try { localStorage.setItem('mt_boot', JSON.stringify(boot)); } catch (e) {} } const r = oShow.apply(this, arguments); try { mark(); } catch (e) {} return r; };
  setTimeout(mark, 300);
})();
