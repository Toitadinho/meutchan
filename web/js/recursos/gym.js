/* ===== Gym Tchan: uma foto de treino por dia = 1 ponto (no estilo do Gym Rats) + visualizador de foto ===== */
(function () {
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const kOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => kOf(new Date());
  const hm = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const SVG = (p, s, w) => `<svg aria-hidden="true" width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 2.2}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const IC = { gym: MTI.gym, cam: MTI.cam, check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', crown: MTI.crown, fire: MTI.flame, x: '<path d="M6 6l12 12M18 6L6 18"/>', gal: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 4"/>', chev: '<path d="M6 9l6 6 6-6"/>' };

  /* ---------- visualizador de foto (serve pro app todo) ---------- */
  document.body.insertAdjacentHTML('beforeend', `<div id="mtZoom" role="dialog" aria-modal="true" aria-label="Foto ampliada" onclick="if(event.target===this||event.target.id==='mtZoomImgW')mtZoomClose()"><button class="mz-x" onclick="mtZoomClose()" aria-label="Fechar">${SVG(IC.x, 22, 2.6)}</button><div id="mtZoomImgW"><img id="mtZoomImg" alt=""></div><div class="mz-cap" id="mtZoomCap"></div></div>`);
  window.mtZoom = (src, title, text) => { if (!src) return; const im = $('mtZoomImg');
    if (String(src).startsWith('mt:')) { im.setAttribute('data-mt', src); im.src = window.mtSrc ? mtSrc(src) : ''; } else { im.removeAttribute('data-mt'); im.src = src; }
    $('mtZoomCap').innerHTML = title || text ? `${title ? `<b>${esc(title)}</b>` : ''}${text ? `<span>${esc(text)}</span>` : ''}` : ''; $('mtZoomCap').style.display = title || text ? '' : 'none';
    $('mtZoom').classList.add('on'); };
  window.mtZoomClose = () => $('mtZoom').classList.remove('on');
  document.addEventListener('keydown', e => { if (e.key === 'Escape') mtZoomClose(); });
  /* o botão voltar do Android fecha a foto primeiro */
  const oBack = window.back; if (typeof oBack === 'function') window.back = function () { if ($('mtZoom').classList.contains('on')) { mtZoomClose(); return; } return oBack.apply(this, arguments); };

  /* ---------- foto do dia: tocar amplia ---------- */
  document.addEventListener('click', e => { const im = e.target.closest && e.target.closest('#fotodia .fd-ph img'); if (!im) return; const ph = im.closest('.fd-ph'); if (ph.classList.contains('blur')) return;
    const day = (im.closest('[data-k]') || {}).dataset; mtZoom(im.getAttribute('data-mt') || im.src, im.alt || 'Foto do dia', day && day.k ? 'Foto do dia · ' + day.k.split('-').reverse().slice(0, 2).join('/') : 'Foto do dia de hoje'); });

  /* ---------- dados ---------- */
  const BASE = n => /grid/i.test(String(n || '')) ? 11 : 0; /* Grid começa com 11 pontos, Rapha com 0 */
  const G = () => { if (!S.gym || typeof S.gym !== 'object') S.gym = { posts: [] }; if (!Array.isArray(S.gym.posts)) S.gym.posts = []; return S.gym; };
  const posts = () => G().posts.filter(p => p && p.id && p.ph);
  const isMe = p => p.by === S.me;
  const days = who => new Set(posts().filter(p => p.by === who).map(p => p.k));
  const pts = who => BASE(who) + days(who).size;
  const streak = who => { const d = days(who); let n = 0; const x = new Date(); if (!d.has(kOf(x))) x.setDate(x.getDate() - 1); while (d.has(kOf(x))) { n++; x.setDate(x.getDate() - 1); } return n; };
  const postedToday = who => posts().some(p => p.by === who && p.k === today());
  window.gyDot = () => { try { return !postedToday(S.me) && postedToday(S.them); } catch (e) { return false; } };

  /* ---------- tela ---------- */
  const BB = (document.querySelector('#desenho .top') || {}).firstElementChild ? document.querySelector('#desenho .top').firstElementChild.outerHTML : '';
  document.querySelector('#jogos').insertAdjacentHTML('afterend', `<section class="screen" id="gym" style="gap:16px"><div class="top" style="margin:0">${BB}<h1>Gym Tchan</h1></div><div id="gyBox" class="col" style="gap:16px"></div></section>`);
  let draft = null, more = false, busy = false;
  /* cam: com capture o app abre a câmera direto (igual à Foto do dia); sem capture abre a galeria */
  const src = (cam, l, ic) => `<label class="btn${cam && !draft ? '' : ' sec'}">${SVG(ic, 18, 2.2)}<span>${l}</span><input type="file" accept="image/*"${cam ? ' capture="environment"' : ''} onchange="gyPick(this)" style="display:none"></label>`;
  const av = (who, ph, cls) => `<span class="gy-av ${cls}" ${ph ? `style="background-image:url(${ph})"` : ''}>${ph ? '' : esc((who || '?').charAt(0).toUpperCase())}</span>`;
  const dayLbl = k => { const t = today(), y = new Date(); y.setDate(y.getDate() - 1); if (k === t) return 'Hoje'; if (k === kOf(y)) return 'Ontem'; const [Y, M, D] = k.split('-').map(Number); return new Date(Y, M - 1, D).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }); };
  function draw() { const box = $('gyBox'); if (!box) return;
    const me = S.me || 'Você', th = S.them || 'Amor', a = pts(me), b = pts(th), lead = a === b ? null : a > b ? 'me' : 'th';
    const mine = posts().find(p => isMe(p) && p.k === today());
    const L = posts().slice().sort((x, y) => y.at - x.at), cut = (() => { const d = new Date(); d.setDate(d.getDate() - 2); return kOf(d); })();
    const recent = L.filter(p => p.k >= cut), old = L.filter(p => p.k < cut), vis = more ? L : recent;
    const groups = []; vis.forEach(p => { const g = groups[groups.length - 1]; if (g && g.k === p.k) g.L.push(p); else groups.push({ k: p.k, L: [p] }); });
    const side = (who, ph, n, st, cls, crown) => `<div class="gy-sd"><div class="gy-avw">${av(who, ph, cls)}${crown ? `<span class="gy-cr">${SVG(IC.crown, 18, 2)}</span>` : ''}</div><b class="gy-nm">${esc(who)}</b><div class="gy-pt"><b>${n}</b><small>${n === 1 ? 'ponto' : 'pontos'}</small></div><span class="gy-st">${SVG(IC.fire, 13, 2)}${st} ${st === 1 ? 'dia seguido' : 'dias seguidos'}</span></div>`;
    box.innerHTML = `<div class="gy-score"><div class="gy-sh"><span>${SVG(IC.gym, 16, 2.4)} PLACAR DO CASAL</span><small>1 foto de treino por dia = 1 ponto</small></div>
        <div class="gy-sides">${side(me, S.photoMe, a, streak(me), 'me', lead === 'me')}<span class="gy-vs">×</span>${side(th, S.photoThem, b, streak(th), 'th', lead === 'th')}</div>
        <div class="gy-lead">${lead ? (lead === 'me' ? 'Você tá' : esc(th) + ' tá') + ' na frente por ' + Math.abs(a - b) + (Math.abs(a - b) === 1 ? ' ponto' : ' pontos') : 'Empatados! Bora desempatar 💪'}</div></div>
      ${mine ? `<div class="gy-done" onclick="gyZoom('${mine.id}')"><img src="${mine.ph}" alt="Teu treino de hoje"><div><b>${SVG(IC.check, 16, 2.8)} Treino de hoje postado</b><small>+1 ponto pra você${postedToday(th) ? ' · ' + esc(th) + ' também treinou 💪' : ' · agora é com ' + esc(th)}</small></div></div>`
        : `<div class="gy-new"><b class="gy-h">Postar o treino de hoje</b>
          <div class="gy-pick${draft ? ' has' : ''}">${draft ? `<img src="${draft}" alt="Prévia da foto">` : `<span class="gy-pi">${SVG(IC.cam, 28, 2)}</span><b>Foto do treino</b><small>Obrigatória pra valer o ponto</small>`}</div>
          <div class="gy-src">${src(1, draft ? 'Tirar outra' : 'Tirar foto', IC.cam)}${src(0, 'Galeria', IC.gal)}</div>
          <textarea id="gyTxt" class="gy-tx" maxlength="280" rows="2" oninput="gyTx(this.value)" placeholder="Conta como foi: treino de perna, 5 km de corrida…"></textarea>
          <button class="btn gy-go" ${draft && !busy ? '' : 'disabled'} onclick="gyPost()">${busy ? 'Postando…' : SVG(IC.gym, 18, 2.4) + ' Postar treino'}</button>
          ${draft ? '' : '<small class="gy-need">Tira ou escolhe uma foto pra liberar o botão</small>'}</div>`}
      <div class="gy-fh"><h2>Últimos 3 dias</h2></div>
      ${groups.length ? groups.map(g => `<div class="gy-day">${dayLbl(g.k)}</div>` + g.L.map(p => { const m = isMe(p); return `<div class="gy-post"><div class="gy-ph" onclick="gyZoom('${p.id}')"><img src="${p.ph}" alt="Treino de ${esc(p.by)}" loading="lazy"></div><div class="gy-pb">${av(p.by, m ? S.photoMe : S.photoThem, m ? 'me' : 'th')}<div class="gy-pi2"><b>${m ? 'Você' : esc(p.by)} <small>· ${hm(p.at)}</small></b>${p.t ? `<span>${esc(p.t)}</span>` : ''}</div><span class="gy-plus">+1</span></div></div>`; }).join('')).join('')
        : '<div class="gy-empty">Ninguém postou treino nos últimos 3 dias.<br>Que tal começar hoje?</div>'}
      ${old.length ? `<button class="gmore gy-more" onclick="gyMore()">${more ? 'Mostrar só os últimos 3 dias' : 'Ver mais (' + old.length + (old.length === 1 ? ' treino antigo)' : ' treinos antigos)')}${SVG(IC.chev, 16, 2.6).replace('<svg', `<svg style="transform:rotate(${more ? 180 : 0}deg)"`)}</button>` : ''}`;
    const tx = $('gyTxt'); if (tx && draw._t) tx.value = draw._t; }
  window.gyTx = v => { draw._t = v; };
  window.gyMore = () => { more = !more; draw(); };
  window.gyZoom = id => { const p = posts().find(x => x.id === id); if (!p) return; mtZoom(p.ph, (isMe(p) ? 'Você' : p.by) + ' · ' + dayLbl(p.k) + ' às ' + hm(p.at), p.t || ''); };
  window.gyPick = async inp => { const f = inp.files && inp.files[0]; if (!f) return; inp.value = ''; draw._t = ($('gyTxt') || {}).value || '';
    draft = await new Promise(ok => shrink(f, 1000, ok)); draw(); };
  window.gyPost = async () => { if (!draft || busy) return; if (postedToday(S.me)) { toast('Teu treino de hoje já tá postado'); draft = null; draw(); return; }
    busy = true; const t = (($('gyTxt') || {}).value || '').trim().slice(0, 280); draw._t = t; draw();
    try { const ref = window.mtStore ? await mtStore(draft) : draft, now = Date.now();
      G().posts = posts().concat([{ id: now.toString(36) + Math.random().toString(36).slice(2, 6), by: S.me, k: today(), at: now, ph: ref, t }]).slice(-400);
      save(); draft = null; draw._t = '';
      try { window.pingEv && pingEv('gym', (S.me || 'Teu amor') + ' treinou hoje 💪', t ? '"' + t.slice(0, 100) + '"' : 'Postou a foto do treino no Gym Tchan'); } catch (e) {}
      toast('Treino postado! +1 ponto 💪'); try { window.SFX && SFX.play('coin'); } catch (e) {}
    } catch (e) { window.logErr && logErr('gym', e); toast('Não deu pra postar. Tenta de novo'); }
    busy = false; draw(); try { render(); } catch (e) {} };

  /* desenha quando abre e quando chega coisa nova do outro */
  let sig = ''; const oR = window.renderExtra2;
  window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { if (typeof cur !== 'undefined' && cur === 'gym') { const s = JSON.stringify([posts().length, S.photoMe && S.photoMe.length, S.photoThem && S.photoThem.length, today(), more, !!draft, busy, S.me, S.them]); if (s !== sig || !$('gyBox').children.length) { sig = s; draw(); } } } catch (e) { window.logErr && logErr('gym', e); } return r; };
  const oGo = window.go; window.go = function (id) { const r = oGo.apply(this, arguments); if (id === 'gym') { sig = ''; draw(); } return r; };
  setInterval(() => { if (typeof cur !== 'undefined' && cur === 'gym') window.renderExtra2(); }, 4000);

  const css = document.createElement('style');
  css.textContent = `
  #mtZoom{position:fixed;inset:0;z-index:9999;background:rgba(12,6,16,.94);display:none;flex-direction:column;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 56px) 12px calc(env(safe-area-inset-bottom) + 16px)}
  #mtZoom.on{display:flex;animation:mzIn .18s ease}@keyframes mzIn{from{opacity:0}}
  #mtZoomImgW{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}#mtZoomImg{max-width:100%;max-height:100%;border-radius:16px;object-fit:contain;touch-action:pinch-zoom}
  #mtZoom .mz-x{position:absolute;top:calc(env(safe-area-inset-top) + 10px);right:12px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;display:flex;align-items:center;justify-content:center}
  #mtZoom .mz-cap{width:100%;max-width:520px;margin-top:12px;color:#fff;display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.1)}#mtZoom .mz-cap b{font-size:13px;color:#FFB8CF}#mtZoom .mz-cap span{font-size:15px;line-height:1.4;white-space:pre-wrap}
  #fotodia .fd-ph img{cursor:zoom-in}
  .gy-score{border-radius:26px;padding:16px;color:#fff;background:linear-gradient(135deg,#FF8A3D 0%,#E6336E 60%,#B0267A 100%);box-shadow:0 12px 28px rgba(230,51,110,.28);display:flex;flex-direction:column;gap:12px}
  .gy-sh{display:flex;flex-direction:column;gap:2px}.gy-sh span{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:900;letter-spacing:.1em}.gy-sh small{font-size:12px;font-weight:800;opacity:.85}
  .gy-sides{display:flex;align-items:flex-start;justify-content:space-around;gap:6px}.gy-vs{font-size:22px;font-weight:900;opacity:.6;margin-top:22px}
  .gy-sd{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}.gy-avw{position:relative}.gy-cr{position:absolute;top:-14px;left:50%;transform:translateX(-50%);color:#FFD34D}
  .gy-av{width:58px;height:58px;border-radius:50%;background:rgba(255,255,255,.25) center/cover;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:22px;color:#fff}
  .gy-nm{font-size:14px}.gy-pt{display:flex;align-items:baseline;gap:4px}.gy-pt b{font-size:38px;line-height:1}.gy-pt small{font-size:12px;font-weight:800;opacity:.9}
  .gy-st{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:800;background:rgba(255,255,255,.18);padding:3px 9px;border-radius:999px}
  .gy-lead{text-align:center;font-weight:900;font-size:14px;background:rgba(255,255,255,.16);border-radius:14px;padding:8px}
  .gy-new{background:var(--card);border-radius:24px;padding:16px;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:12px}.gy-h{font-size:16px}
  .gy-pick{position:relative;border:2px dashed color-mix(in srgb,var(--pri) 45%,transparent);border-radius:20px;min-height:170px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;padding:16px;background:var(--soft);color:var(--fg);overflow:hidden}
  .gy-pick small{font-size:12px;color:var(--mut);font-weight:700}.gy-pi{width:56px;height:56px;border-radius:18px;background:var(--card);color:var(--pri);display:flex;align-items:center;justify-content:center;margin-bottom:4px}
  .gy-pick.has{border-style:solid;padding:0;min-height:0}.gy-pick.has img{width:100%;max-height:340px;object-fit:cover;display:block}
  .gy-src{display:flex;gap:10px}.gy-src .btn{flex:1 1 0;min-width:0;justify-content:center;gap:8px;cursor:pointer;white-space:nowrap;padding-left:10px;padding-right:10px}
  .gy-tx{width:100%;border:2px solid color-mix(in srgb,var(--pri) 14%,transparent);border-radius:16px;background:var(--bg);color:var(--fg);font:inherit;font-weight:700;font-size:15px;padding:12px 14px;resize:none}.gy-tx:focus{outline:none;border-color:var(--pri)}
  .gy-go{justify-content:center;width:100%;gap:8px}.gy-go:disabled{opacity:.45}.gy-need{text-align:center;font-size:12px;color:var(--mut);font-weight:700;margin-top:-4px}
  .gy-done{display:flex;align-items:center;gap:12px;background:var(--card);border-radius:22px;padding:10px;box-shadow:var(--shadow)}.gy-done img{width:64px;height:64px;border-radius:16px;object-fit:cover;flex:none}
  .gy-done b{display:flex;align-items:center;gap:6px;font-size:15px;color:#2E9E62}.gy-done small{display:block;font-size:12.5px;color:var(--mut);font-weight:700;margin-top:2px}
  .gy-fh h2{margin:0;font-size:19px}.gy-day{font-size:12px;font-weight:900;color:var(--pri2);text-transform:uppercase;letter-spacing:.4px;margin:2px 4px -6px}
  .gy-post{background:var(--card);border-radius:24px;overflow:hidden;box-shadow:var(--shadow)}.gy-ph{aspect-ratio:4/5;max-height:440px;width:100%;background:var(--soft);cursor:zoom-in}.gy-ph img{width:100%;height:100%;object-fit:cover;display:block}
  .gy-pb{display:flex;align-items:flex-start;gap:10px;padding:12px 14px}.gy-pb .gy-av{width:38px;height:38px;font-size:15px;border-width:2px;flex:none}.gy-pb .gy-av.me{background-color:var(--pri);border-color:var(--pri)}.gy-pb .gy-av.th{background-color:#8E6BEF;border-color:#8E6BEF}
  .gy-pi2{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.gy-pi2 b{font-size:14px}.gy-pi2 b small{font-weight:700;color:var(--mut);font-size:12px}.gy-pi2 span{font-size:14px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}
  .gy-plus{flex:none;font-weight:900;font-size:13px;color:#2E9E62;background:color-mix(in srgb,#2E9E62 14%,transparent);padding:4px 9px;border-radius:999px}
  .gy-empty{text-align:center;color:var(--mut);font-weight:700;font-size:14px;line-height:1.5;padding:18px 8px}.gy-more{width:100%;justify-content:center;gap:6px}`;
  document.head.appendChild(css);
})();
