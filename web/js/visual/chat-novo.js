/* ===== Chat novo (canvas 16/12)
   topo com a foto dela, nome, "online · a X km" e atalho de carinho; balões dela em branco e os meus em rosa,
   com horário e "visto"; carinhos aparecem como cartãozinho no meio da conversa;
   embaixo: chips de carinho rápido (Saudade, Beijo, Abraço, Boa noite) e a caixa com +, câmera e enviar. ===== */
(function () {
  const $ = id => document.getElementById(id);
  const SV = (d, w, sw) => `<svg aria-hidden="true" width="${w || 19}" height="${w || 19}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 2}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const P = { heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    cam: '<path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>', send: '<path d="M4 11.5 20 4l-7.5 16-1.8-6.7z"/>',
    pal: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2" fill="currentColor"/><circle cx="12" cy="7.5" r="1.2" fill="currentColor"/><circle cx="16" cy="10" r="1.2" fill="currentColor"/><path d="M12 21a2 2 0 0 1 0-4h1.5a2.5 2.5 0 0 0 0-5"/>',
    beat: '<path d="M3 12h4l2-4 3 8 2.5-6 1.5 2H21"/>', check: '<path d="M2.5 12.5l3.5 3.5 6-7M11 15.5l.5.5 7-8"/>' };
  const hm = at => new Date(at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const dayLbl = at => { const d = new Date(at), n = new Date(), y = new Date(); y.setDate(n.getDate() - 1); return d.toDateString() === n.toDateString() ? 'Hoje' : d.toDateString() === y.toDateString() ? 'Ontem' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); };
  const kmTxt = m => m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(m < 10000 ? 1 : 0).replace('.', ',') + ' km';

  function build() { const sc = $('chat'); if (!sc || $('ctChips')) return;
    const head = sc.children[0], bottom = sc.children[2];
    head.classList.add('ct-head'); bottom.classList.add('ct-bot');
    const pal = head.querySelector('.back'); if (pal) { pal.classList.add('ct-sq'); pal.innerHTML = SV(P.pal); }
    head.insertAdjacentHTML('beforeend', `<button class="ct-sq ct-love" aria-label="Mandar carinho" onclick="sendRx('💗 Carinho')">${SV(P.heart, 20, 2.2)}</button>`);
    const st = head.querySelector('#chatName') && head.querySelector('#chatName').nextElementSibling; if (st) st.id = 'ctSt';
    /* + (foto/GIF), campo com câmera dentro e enviar */
    const plus = bottom.querySelector('label.back'), inp = $('msgIn'), send = bottom.querySelector('button.back');
    if (plus) { plus.classList.add('ct-plus'); [...plus.childNodes].forEach(n => { if (n.nodeName.toLowerCase() === 'svg') n.remove(); }); plus.insertAdjacentHTML('beforeend', SV(P.plus, 20, 2.2)); }
    if (inp) { inp.placeholder = 'Escreve um recado...'; const w = document.createElement('div'); w.className = 'ct-in'; inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
      w.insertAdjacentHTML('beforeend', `<label class="ct-cam" aria-label="Tirar foto"><input type="file" accept="image/*" capture="environment" style="display:none" onchange="sendImg(this)">${SV(P.cam, 19)}</label>`); }
    if (send) { send.classList.add('ct-send'); send.innerHTML = SV(P.send, 20, 2.2); }
    bottom.insertAdjacentHTML('beforebegin', `<div id="ctChips"><button onclick="ctRx('saudade')">Saudade</button><button onclick="ctRx('beijo')">Beijo</button><button onclick="ctRx('abraco')">Abraço</button><button onclick="ctRx('bn')">Boa noite</button></div>`); }

  window.ctRx = k => { try { if (k === 'saudade') { missU(); toast('Saudade enviada'); } else if (k === 'beijo') sendRx('💋 Beijo'); else if (k === 'abraco') sendRx('🤗 Abraço'); else if (window.slGoodNight) slGoodNight(); else sendRx('🌙 Boa noite'); render(); } catch (e) { window.logErr && logErr('chatRx', e); } };

  /* horário + visto embaixo de cada balão, separador de dia e cartõezinhos de carinho no meio */
  function deco() { const ms = $('msgs'); if (!ms || ms.dataset.deco === String(S.msgs.length) + '|' + ((S.feed || []).length)) return;
    const els = [...ms.querySelectorAll(':scope > .msg')]; if (els.length !== (S.msgs || []).length) return;
    ms.dataset.deco = String(S.msgs.length) + '|' + ((S.feed || []).length);
    const L = S.msgs; let lastDay = '';
    const cards = (Array.isArray(S.feed) ? S.feed : []).filter(x => x.k !== 'online' && x.t && x.at && Date.now() - x.at < 3 * 864e5);
    let ci = 0;
    const cardHtml = x => `<div class="ct-card"><span>${x.k === 'beat' ? SV(P.beat, 18) : x.k === 'rx' || x.k === 'missu' ? SV(P.heart, 18) : '<i style="font-style:normal;font-size:16px;line-height:1">' + ((window.FEED_IC || {})[x.k] || '✨') + '</i>'}</span><span><b>${esc((x.t || '').replace(/\s*[\u{1F300}-\u{1FAFF}☀-➿]️?/gu, ''))}</b><small>${hm(x.at)}${x.who === 'them' ? '' : ' · você'}</small></span></div>`;
    els.forEach((el, i) => { const m = L[i] || {}; if (!m.at) return;
      while (ci < cards.length && cards[ci].at <= m.at) { el.insertAdjacentHTML('beforebegin', cardHtml(cards[ci])); ci++; }
      const d = dayLbl(m.at); if (d !== lastDay) { lastDay = d; el.insertAdjacentHTML('beforebegin', `<div class="ct-day">${d}</div>`); }
      el.insertAdjacentHTML('afterend', `<div class="ct-meta ${m.me ? 'me' : ''}">${hm(m.at)}${m.me ? ' <span class="ct-ck">' + SV(P.check, 14, 2.2) + '</span>' : ''}</div>`); });
    while (ci < cards.length) { ms.insertAdjacentHTML('beforeend', cardHtml(cards[ci])); ci++; } }

  function status() { const s = $('ctSt'); if (!s) return; const d = window.mtDist ? mtDist() : null; s.innerHTML = '<i></i>online' + (d != null ? ' · a ' + kmTxt(d) : ''); }

  const css = document.createElement('style');
  css.textContent = `
  #chat .ct-head{background:var(--card)!important;border-radius:0 0 26px 26px;box-shadow:0 6px 20px rgba(120,40,80,.10)!important;padding:calc(env(safe-area-inset-top) + 18px) 18px 16px!important;gap:12px!important;border:0!important;z-index:2;position:relative}
  #chat .ct-head #chatAv{width:48px!important;height:48px!important;border:3px solid var(--soft)!important;font-size:18px!important}
  #chat .ct-head #chatName{font-size:18px!important}
  #ctSt{display:flex;align-items:center;gap:6px;font-size:12.5px!important;font-weight:800!important;color:#25A35A!important}#ctSt i{width:7px;height:7px;border-radius:50%;background:#25A35A}
  .ct-sq{width:44px!important;height:44px!important;border-radius:14px!important;border:0;background:var(--soft)!important;color:var(--pri)!important;box-shadow:none!important;display:flex;align-items:center;justify-content:center;flex:none}
  #chat .ct-head .back.ct-sq:not(.ct-love){background:var(--bg)!important;color:var(--mut)!important}
  #msgs{padding:16px 16px 10px!important;gap:6px!important}
  #msgs .msg{border-radius:20px;padding:11px 15px;font-size:14.5px;font-weight:700;line-height:1.35;max-width:78%}
  #msgs .msg.ot{border-radius:20px 20px 20px 6px}#msgs .msg.ot:not([class*="bb-"]){background:var(--card);color:var(--fg);}#msgs .msg.ot{box-shadow:0 4px 12px rgba(120,40,80,.08)}
  #msgs .msg.me{border-radius:20px 20px 6px 20px;box-shadow:0 4px 12px rgba(194,24,91,.18)}
  .ct-meta{font-size:11px;font-weight:800;color:var(--mut2);margin:-2px 4px 6px;display:flex;align-items:center;gap:3px}.ct-meta.me{align-self:flex-end}.ct-ck{color:var(--pri);display:flex}
  .ct-day{align-self:center;background:var(--card);border-radius:999px;padding:4px 12px;font-size:12px;font-weight:900;color:var(--mut);box-shadow:0 2px 8px rgba(120,40,80,.08);margin:8px 0}
  .ct-card{align-self:center;display:flex;align-items:center;gap:12px;background:var(--card);border-radius:18px;padding:10px 16px 10px 10px;box-shadow:0 4px 14px rgba(120,40,80,.10);margin:6px 0;max-width:86%}
  .ct-card>span:first-child{width:36px;height:36px;border-radius:12px;background:var(--soft);color:var(--pri);display:flex;align-items:center;justify-content:center;flex:none}
  .ct-card b{display:block;font-size:13.5px;font-weight:900}.ct-card small{font-size:12px;font-weight:700;color:var(--mut)}
  #ctChips{display:flex;gap:8px;overflow-x:auto;padding:12px 16px 2px;background:var(--card);border-radius:26px 26px 0 0;box-shadow:0 -6px 20px rgba(120,40,80,.08);scrollbar-width:none}#ctChips::-webkit-scrollbar{display:none}
  #ctChips button{flex:none;height:36px;padding:0 15px;border:0;border-radius:999px;background:var(--soft);color:var(--pri2);font-family:inherit;font-size:13.5px;font-weight:900}#ctChips button:active{transform:scale(.95)}
  #chat .ct-bot{background:var(--card)!important;border:0!important;box-shadow:none!important;padding:10px 16px calc(96px + env(safe-area-inset-bottom))!important;margin:0!important;gap:10px!important;align-items:center}
  body.dark #msgs[style*="255, 233, 240"]{background:var(--bg)!important}
  .ct-plus{width:46px!important;height:46px!important;border-radius:15px!important;background:var(--soft)!important;color:var(--pri)!important;box-shadow:none!important}
  .ct-in{flex:1;min-width:0;position:relative;display:flex;align-items:center}
  .ct-in .field{border-radius:16px!important;height:48px!important;padding-right:44px;background:var(--bg)!important;border-color:transparent!important}
  .ct-cam{position:absolute;right:10px;top:50%;transform:translateY(-50%);color:var(--mut2);display:flex;padding:4px}
  .ct-send{width:46px!important;height:46px!important;border-radius:15px!important;background:var(--pri)!important;color:#fff!important;box-shadow:0 4px 0 var(--pri2)!important;margin-bottom:4px}
  .ct-send:active{transform:translateY(3px);box-shadow:0 1px 0 var(--pri2)!important}`;
  document.head.appendChild(css);

  const run = () => { try { build(); status(); deco(); } catch (e) { window.logErr && logErr('chat', e); } };
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; if (typeof cur === 'undefined' || cur === 'chat') { const ms = $('msgs'); if (ms) ms.dataset.deco = ''; run(); } return r; };
  setTimeout(run, 900);
  /* aplica já na abertura, pra não aparecer o visual antigo por um instante */
  try { build(); } catch (e) {}
})();
