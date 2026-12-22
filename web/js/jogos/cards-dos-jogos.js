/* ===== Cards dos jogos (mesmo visual pra todos, status ao vivo, selo "Tua vez", recompensa)
   + atalho do "O que rolou" no Início ===== */
(function () {
  const $ = id => document.getElementById(id);
  const th = () => S.them || 'Teu amor';
  const myId = () => (window.CLOUD ? S.uid : 'me') || 'me';
  const n = (x, um, varios) => x + ' ' + (x === 1 ? um : varios);

  /* cor de cada jogo: [fundo do card, cor forte] */
  const COR = { desenho: ['#EDE4FF', '#6A3FD0'], pet: ['#E4EBD6', '#4E7A2A'], gacha: ['#F3E6FF', '#8E3FD0'], roleta: ['#FFE3EC', '#D81B60'],
    forca: ['#E3EEFF', '#2D6BD8'], gartic: ['#DDF4E6', '#1E8A4C'], perguntas: ['#FFF0D9', '#B4610E'], adulto: ['#2B1B2E', '#FF6B9A'] };
  /* o que cada jogo rende */
  const PREMIO = { desenho: '+pts', gartic: '+moedas', forca: '+moedas', roleta: '+pts', gacha: '', pet: '', perguntas: '+pts', adulto: '' };

  /* status ao vivo de cada jogo: { t: texto, vez: é a tua vez? } */
  const STATUS = {
    gartic() { const g = S.gartic || {}, inb = (g.inbox || []).filter(x => x.st === 'aberta').length, esp = (g.sent || []).filter(x => x.st === 'aguardando').length, sc = g.score || { me: 0, them: 0 };
      if (inb) return { t: n(inb, 'desenho pra adivinhar', 'desenhos pra adivinhar'), vez: true };
      if (esp) return { t: 'Esperando ' + th() + ' adivinhar' };
      return { t: sc.me + sc.them ? 'Placar: você ' + sc.me + ' × ' + sc.them + ' ' + th() : 'Desenha e manda pra adivinhar' }; },
    forca() { const ch = (S.forca || {}).ch || [], meu = myId();
      const pra = ch.filter(c => c.st === 'jogando' && c.by !== meu).length, esp = ch.filter(c => c.st === 'jogando' && c.by === meu).length, st = S.forcaStats || { w: 0, l: 0 };
      if (pra) return { t: n(pra, 'desafio novo pra você', 'desafios novos pra você'), vez: true };
      if (esp) return { t: th() + ' tá tentando teu desafio' };
      return { t: st.w + st.l ? n(st.w, 'vitória', 'vitórias') + ' · ' + n(st.l, 'derrota', 'derrotas') : 'Sozinho ou desafiando ' + th() }; },
    gacha() { const t = (S.gx && S.gx.tok) || 0; return t > 0 ? { t: n(t, 'ficha pra girar', 'fichas pra girar') } : { t: 'Ganhe fichas brincando' }; },
    roleta() { return { t: 'Sem ideia de date? Gira!' }; },
    desenho() { const ev = (S.themEv || []).filter(e => e.k === 'draw').slice(-1)[0];
      if (ev && Date.now() - ev.at < 30 * 6e4) return { t: th() + ' tá desenhando agora', vez: true };
      return { t: 'Quadro de vocês, ao vivo' }; },
    adulto() { return { t: 'Protegida por PIN' }; },
    pet: null /* o pet escreve o próprio status */
  };
  /* ícone próprio pro Desenha & Adivinha (antes era o mesmo lápis do Desenho do casal) */
  const ICONE = { gartic: '<svg viewBox="0 0 24 24" fill="none" stroke="#1E8A4C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M10 9a2 2 0 1 1 2.8 1.8c-.5.2-.8.7-.8 1.2M12 14h.01"/></svg>' };
  const idOf = b => { const o = b.getAttribute('onclick') || ''; const m = o.match(/go\('([^']+)'\)/); return m ? m[1] : null; };
  window.jgTurn = id => { try { const f = STATUS[id]; return !!(f && f().vez); } catch (e) { return false; } };

  function card(t) { const id = idOf(t); if (!id || t.id === 'dtBig' || !(id in COR)) return; const [bg, cor] = COR[id];
    if (!t.dataset.jc) { t.dataset.jc = 1; t.classList.add('jc'); t.style.background = bg; t.style.border = '0'; t.style.color = id === 'adulto' ? '#fff' : '';
      let ic = t.querySelector(':scope > svg'); if (!ic) { const w = [...t.children].find(c => c.tagName === 'SPAN' && !c.querySelector('b') && c.querySelector('svg')); if (w) { ic = w.querySelector('svg'); w.replaceWith(ic); } }
      if (ic && ICONE[id]) { ic.outerHTML = ICONE[id]; ic = t.querySelector(':scope > svg'); }
      if (ic) { const box = document.createElement('i'); box.className = 'jc-ic'; box.style.background = id === 'adulto' ? 'rgba(255,255,255,.12)' : '#fff';
        ic.setAttribute('width', '26'); ic.setAttribute('height', '26'); ic.removeAttribute('style'); ic.querySelectorAll('[stroke]:not([stroke="none"])').forEach(p => p.setAttribute('stroke', cor));
        if (ic.getAttribute('stroke') && ic.getAttribute('stroke') !== 'none') ic.setAttribute('stroke', cor); ic.querySelectorAll('[fill]:not([fill="none"])').forEach(p => p.setAttribute('fill', cor));
        t.insertBefore(box, ic); box.appendChild(ic); }
      t.insertAdjacentHTML('beforeend', '<em class="jc-vez">Tua vez</em><small class="jc-pr"></small>'); }
    const f = STATUS[id], s = f ? f() : null, tx = [...t.children].find(c => c.tagName === 'SPAN' && c.querySelector('b')), sub = tx && tx.querySelector('span');
    if (s && sub) { if (sub.textContent !== s.t) sub.textContent = s.t; sub.style.color = id === 'adulto' ? '#FFB3CB' : cor; }
    if (tx) { const b = tx.querySelector('b'); if (b) b.style.color = id === 'adulto' ? '#fff' : '#3A2140'; }
    t.classList.toggle('jc-on', !!(s && s.vez));
    const pr = t.querySelector('.jc-pr'); if (pr) { pr.textContent = PREMIO[id] || ''; pr.style.display = PREMIO[id] ? '' : 'none'; pr.style.color = cor; } }
  function cards() { document.querySelectorAll('#jogos .tile').forEach(t => { try { card(t); } catch (e) { window.logErr && logErr('cards', e); } }); }

  /* atalho "O que rolou" no Início */
  function feedBtn() { const w = $('hxWrap'); if (!w) return; let b = $('hxFeed');
    if (!b) { w.insertAdjacentHTML('afterend', '<button id="hxFeed" class="hx-feed" onclick="S.feedSeenAt=Date.now();save();go(\'notifs\')"><i class="hx-ic" style="width:36px;height:36px;flex-basis:36px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--pri2)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/></svg></i><span><b>O que rolou</b><small id="hxFeedS"></small></span><em id="hxFeedN"></em><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="opacity:.45"><path d="M9 6l6 6-6 6"/></svg></button>'); b = $('hxFeed'); }
    const L = Array.isArray(S.feed) ? S.feed : [], d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const hoje = L.filter(x => x.at >= d0.getTime()), novos = L.filter(x => x.who === 'them' && x.at > (S.feedSeenAt || 0)).length, ult = L.slice(-1)[0];
    $('hxFeedS').textContent = ult ? (hoje.length ? n(hoje.length, 'coisa hoje', 'coisas hoje') + ' · ' : '') + ult.t : 'Tudo que vocês fizerem aparece aqui';
    const e = $('hxFeedN'); e.textContent = novos > 9 ? '9+' : novos; e.style.display = novos ? '' : 'none'; }

  const css = document.createElement('style'); css.textContent = `
  #jogos .tile.jc{position:relative;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:10px;padding:14px;min-height:132px!important;border-radius:22px;text-align:left;box-shadow:0 2px 10px rgba(120,40,80,.07);overflow:hidden}
  #jogos .tile.jc[style*="1/-1"]{min-height:96px!important;flex-direction:row;align-items:center;justify-content:flex-start;gap:12px}
  .jc-ic{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;flex:0 0 46px;box-shadow:0 2px 6px rgba(0,0,0,.06)}
  #jogos .tile.jc>span{line-height:1.25}#jogos .tile.jc>span b{font-size:15.5px!important}#jogos .tile.jc>span span{font-size:12.5px;font-weight:800}
  .jc-vez{display:none;position:absolute;top:10px;right:10px;background:#FF3B6B;color:#fff;font-style:normal;font-size:10.5px;font-weight:900;letter-spacing:.3px;text-transform:uppercase;border-radius:10px;padding:4px 8px;box-shadow:0 3px 8px rgba(255,59,107,.35);animation:jcp 1.6s ease-in-out infinite}
  .jc-on .jc-vez{display:block}.jc-on{outline:2.5px solid #FF3B6B;outline-offset:-2.5px}
  @keyframes jcp{50%{transform:scale(1.08)}}
  .jc-pr{position:absolute;right:12px;top:12px;background:rgba(255,255,255,.75);border-radius:9px;padding:2px 7px;font-size:11px;font-weight:900}
  .jc-on .jc-pr{display:none!important}
  .hx-feed{display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;border:0;border-radius:18px;background:var(--card);padding:10px 12px;text-align:left;font-family:inherit;color:var(--fg);box-shadow:0 2px 10px rgba(120,40,80,.08)}
  .hx-feed span{flex:1;min-width:0}.hx-feed b{display:block;font-size:14px}.hx-feed small{display:block;font-size:12px;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .hx-feed em{font-style:normal;background:#FF3B6B;color:#fff;font-size:11px;font-weight:900;min-width:20px;height:20px;border-radius:10px;display:grid;place-items:center;padding:0 5px}`;
  document.head.appendChild(css);

  const oGo = window.go; if (typeof oGo === 'function') window.go = function (id) { if (id === 'notifs') { mtAvisos(); return; } if (id === '__n') { S.feedSeenAt = Date.now(); try { save(); } catch (e) {} } return oGo.apply(this, arguments); };
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { cards(); feedBtn(); } catch (e) { window.logErr && logErr('cards', e); } return r; };
  setTimeout(() => { try { cards(); feedBtn(); } catch (e) {} }, 700);
  setInterval(() => { try { if (typeof cur === 'undefined' || cur === 'jogos') cards(); if (typeof cur === 'undefined' || cur === 'home') feedBtn(); } catch (e) {} }, 3000);
})();
