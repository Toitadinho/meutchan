/* ===== Reações nas fotos: chat, Foto do dia, Nossa História, Gym Tchan, Álbum, Há 1 ano e cápsulas =====
   S.fotoRx[chave] = { uid: { e: emoji, at } }  (vai pra nuvem, mesclado; cada um só mexe na sua)
   A chave é a própria foto, então a reação aparece em todo lugar que ela aparece. Foto de perfil, pins e desenhos ficam de fora. */
(function () {
  const $ = id => document.getElementById(id), RAP = ['❤️', '😍', '😂', '🥹', '🔥', '👏'], MAX = 600;
  const my = () => (window.CLOUD ? S.uid : 'me') || 'me', par = () => S.them || 'Teu amor', st = () => S.fotoRx && typeof S.fotoRx === 'object' ? S.fotoRx : {};
  /* chave: o código da foto guardada ("mt:...") ou, nas fotos que vão dentro da mensagem, um resumo do conteúdo */
  const CH = new Map();
  function chave(u) { if (!u || typeof u !== 'string') return ''; if (u.startsWith('mt:')) return u.slice(3).replace(/[.~*/[\]`]/g, '_'); if (!u.startsWith('data:') && !u.startsWith('http')) return ''; if (CH.has(u)) return CH.get(u);
    let a = 0xdeadbeef, b = 0x41c6ce57; const n = u.length, p = Math.max(1, Math.floor(n / 900)); for (let i = 0; i < n; i += p) { const c = u.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } for (let i = Math.max(0, n - 60); i < n; i++) b = Math.imul(b ^ u.charCodeAt(i), 2654435761);
    const k = 'h' + n.toString(36) + (a >>> 0).toString(36) + (b >>> 0).toString(36); if (CH.size > 800) CH.clear(); CH.set(u, k); return k; }
  const src = im => im.getAttribute('data-mt') || im.getAttribute('src') || '';
  const quem = k => { const r = st()[k] || {}, m = my(); let eu = '', ela = ''; for (const u in r) if (r[u] && r[u].e) { if (u === m) eu = r[u].e; else ela = r[u].e; } return { eu, ela }; };
  /* de quem é a foto e de onde veio (pro aviso). Se não é uma dessas, não tem reação */
  function dono(k) { const e = u => typeof u === 'string' && chave(u) === k;
    for (const m of S.msgs || []) if (m.img && e(m.img)) return { meu: !!m.me, t: 'no chat' };
    for (const [d, f] of Object.entries(S.fotoDia || {})) for (const w of ['me', 'them']) if (f && e(f[w])) return { meu: w === 'me', t: 'do dia' };
    for (const p of (S.gym && S.gym.posts) || []) if (e(p.ph)) return { meu: p.by === S.me, t: 'do treino' };
    for (const s of S.stories || []) if ((s.ph || []).some(e)) return { nosso: 1, t: 'de "' + s.t + '"' };
    for (const c of S.caps || []) if (e(c.ph)) return { meu: c.byN ? c.byN === S.me : c.by === 'me', t: 'da cápsula' };
    return null; }

  /* ---------- barra embaixo da foto aberta ---------- */
  const barra = (id) => `<div class="fr-b" id="${id}" onclick="event.stopPropagation()"></div>`;
  $('mtZoom').insertAdjacentHTML('beforeend', barra('frZ')); $('phImg').insertAdjacentHTML('afterend', barra('frH'));
  let K = '', B = null, dig = false;
  function abre(b, u, fora) { K = chave(u); B = b; dig = false; const ok = K && (fora || st()[K] || dono(K)); b.style.display = ok ? '' : 'none'; if (ok) pinta(); }
  function pinta() { if (!B || !K) return; const q = quem(K), L = q.eu && !RAP.includes(q.eu) ? [q.eu, ...RAP.slice(0, 5)] : RAP;
    B.innerHTML = `${q.eu || q.ela ? `<div class="fr-q">${q.ela ? `<span>${esc(par())} <i>${esc(q.ela)}</i></span>` : ''}${q.eu ? `<span>Você <i>${esc(q.eu)}</i></span>` : ''}</div>` : ''}
      <div class="fr-l">${L.map(e => `<button class="${q.eu === e ? 'on' : ''}" aria-pressed="${q.eu === e}" aria-label="Reagir ${e}" data-e="${e}">${e}</button>`).join('')}<button class="mais" aria-label="Escolher outro emoji no teclado">+</button></div>
      <input class="fr-i" ${dig ? '' : 'hidden'} placeholder="Abre os emojis do teclado" aria-label="Emoji do teclado" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">`;
    B.querySelectorAll('[data-e]').forEach(b => b.onclick = () => reage(b.dataset.e));
    const i = B.querySelector('.fr-i'); B.querySelector('.mais').onclick = () => { dig = !dig; i.hidden = !dig; if (dig) i.focus(); };
    i.oninput = () => { const e = emoji(i.value); if (e) { i.blur(); dig = false; reage(e, true); } else if (i.value.trim().length > 2) { i.value = ''; toast('Só emoji aqui 😉'); } }; }
  /* o último emoji inteiro do que foi digitado (família, bandeira e tom de pele contam como um só) */
  function emoji(t) { const L = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('pt', { granularity: 'grapheme' }).segment(t)].map(x => x.segment) : t.match(/(?:\p{Extended_Pictographic}|\p{RI})(?:\uFE0F|\p{EMod}|\u200D\p{Extended_Pictographic}|\p{RI})*/gu) || [];
    return L.filter(x => /\p{Extended_Pictographic}|\p{RI}|\u20E3/u.test(x)).pop() || ''; }
  let tP = 0;
  function reage(e, so) { if (!K) return; const R = S.fotoRx = st(), k = K, r = R[k] = Object.assign({}, R[k]), m = my(), tira = !so && r[m] && r[m].e === e;
    if (tira) delete r[m]; else r[m] = { e, at: Date.now() }; if (!Object.keys(r).length) delete R[k];
    const T = Object.keys(R); if (T.length > MAX) { const q = x => Math.max(...Object.values(R[x]).map(v => v.at || 0)); T.sort((a, b) => q(a) - q(b)).slice(0, T.length - MAX).forEach(x => delete R[x]); }
    save(); pinta(); marca(); window.SFX && SFX.play(tira ? 'tap' : 'pop'); if (!tira && navigator.vibrate) try { navigator.vibrate(12); } catch (x) {}
    if (!tira && B) { const f = document.createElement('div'); f.className = 'fr-v'; f.textContent = e; B.parentElement.appendChild(f); setTimeout(() => f.remove(), 900); }
    /* avisa só depois que parou de escolher, e nunca na própria foto */
    clearTimeout(tP); const d = dono(k); if (d && !d.meu) tP = setTimeout(() => { const v = quem(k).eu; if (v && window.pingEv) pingEv('fotoRx', 'Reação na foto', (S.me || 'Teu amor') + ' reagiu ' + v + (d.nosso ? ' a uma foto ' : ' à tua foto ') + d.t); }, 2500); }

  const oZ = window.mtZoom; window.mtZoom = function (u) { const r = oZ.apply(this, arguments); abre($('frZ'), u); return r; };
  const oC = window.mtZoomClose; window.mtZoomClose = function () { const r = oC.apply(this, arguments); if (B === $('frZ')) { B = null; K = ''; } return r; };
  ['phOpen', 'phNav'].forEach(n => { const o = window[n]; window[n] = function () { const r = o.apply(this, arguments); abre($('frH'), src($('phImg')), true); return r; }; });

  /* ---------- fotos que ainda não abriam ao tocar ---------- */
  document.addEventListener('click', e => { const im = e.target.closest && e.target.closest('#msgs .msg img, .cb-x img, #mHa .ha-s img, .cp-letter img'); if (!im) return; const s = im.closest('.surp'); if (s && !s.classList.contains('open')) return;
    const u = src(im); if (!dono(chave(u))) return; e.stopPropagation(); const c = im.closest('#msgs'), m = c && (S.msgs || []).find(x => x.img === u); mtZoom(u, m ? (m.me ? 'Você' : par()) + (m.at ? ' · ' + new Date(m.at).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '') : '') : ''); }, true);

  /* ---------- selinho em cima das miniaturas ---------- */
  const ONDE = '#msgs .msg img, #fotodia .fd-ph img, .gy-ph img, .hs-f img, .al-g img, .ha-s img, .cp-letter img, .cb-x img';
  function marca() { const R = st(), tem = Object.keys(R).length; document.querySelectorAll(ONDE).forEach(im => { const p = im.closest('.msg') || im.parentElement; let b = p.querySelector(':scope > .fr-s'); const k = tem ? chave(src(im)) : '', q = k && R[k] ? quem(k) : null, t = q ? (q.ela === q.eu ? q.eu + (q.eu ? '2' : '') : q.ela + q.eu) : '';
      if (!t) { b && b.remove(); return; } if (!b) { b = document.createElement('span'); b.className = 'fr-s'; p.appendChild(b); p.classList.add('fr-p'); } if (b.dataset.t !== t) { b.dataset.t = t; b.textContent = q.ela === q.eu ? q.eu + ' 2' : q.ela + q.eu; } }); }
  let raf = 0; new MutationObserver(ms => { if (raf || !ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !/fr-/.test(n.className || '') && (n.tagName === 'IMG' || n.querySelector && n.querySelector('img'))))) return; raf = requestAnimationFrame(() => { raf = 0; try { marca(); } catch (e) { window.logErr && logErr('fotoRx', e); } }); }).observe(document.body, { childList: true, subtree: true });

  const oR = window.renderExtra2; let ult = null; window.renderExtra2 = function () { const r = oR ? oR.apply(this, arguments) : null; try { marca(); const j = JSON.stringify(st()); if (j !== ult) { ult = j; if (B && !dig) pinta(); } } catch (e) { window.logErr && logErr('fotoRx', e); } return r; };

  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `
  #mtZoom{gap:12px}#mtZoomImgW{min-height:0}#msgs .msg img,.cb-x img,.ha-s img,.cp-letter img{cursor:zoom-in}
  .fr-b{flex:none;display:flex;flex-direction:column;align-items:center;gap:9px;max-width:100%;z-index:2}.fr-l{display:flex;gap:3px;background:rgba(255,255,255,.14);border-radius:99px;padding:5px}
  .fr-l button{width:44px;height:44px;border:0;border-radius:50%;background:none;font-size:25px;line-height:1;padding:0;color:#fff;display:grid;place-items:center;transition:transform .15s}.fr-l button:active{transform:scale(1.25)}.fr-l .on{background:rgba(255,255,255,.3);box-shadow:inset 0 0 0 2px #fff}.fr-l .mais{font-size:27px;font-weight:700;background:rgba(255,255,255,.14)}
  .fr-q{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;color:#fff;font-size:14px;font-weight:800}.fr-q span{background:rgba(255,255,255,.14);border-radius:99px;padding:5px 12px}.fr-q i{font-style:normal;font-size:17px;margin-left:3px}
  .fr-i{width:min(290px,80vw);height:48px;border:0;border-radius:16px;text-align:center;font:800 16px Nunito,sans-serif;background:#fff;color:#2B1B2E}.fr-i[hidden]{display:none}
  .fr-v{position:absolute;left:50%;top:45%;font-size:96px;transform:translate(-50%,-50%);pointer-events:none;z-index:3;animation:frV .9s ease-out both}@keyframes frV{0%{opacity:0;transform:translate(-50%,-30%) scale(.3)}25%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}100%{opacity:0;transform:translate(-50%,-95%) scale(1)}}
  .fr-p{position:relative}.fr-s{position:absolute;right:7px;bottom:7px;z-index:2;background:var(--card);color:var(--fg);border-radius:99px;padding:3px 8px;font-size:15px;font-weight:900;line-height:1.25;box-shadow:0 2px 8px rgba(30,10,30,.28);pointer-events:none;white-space:nowrap}
  .al-g .fr-s,.fd-grid .fr-s{font-size:12.5px;padding:2px 6px;right:5px;bottom:5px}#msgs .msg .fr-s{right:10px;bottom:-9px}#msgs .msg.fr-p{margin-bottom:9px}
  .hs-f{position:relative;display:block;min-width:0}.hs-f img{display:block}
  @media(prefers-reduced-motion:reduce){.fr-v{display:none}}` }));
})();
