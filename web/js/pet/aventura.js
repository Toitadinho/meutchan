/* ===== Aventura do Tchamagotchi, lado do app: guarda na nuvem, paga o prêmio, avisa os dois e leva as cócegas ao vivo =====
   S.petAv (mesclado, igual à Lontrinha). As regras e as telas ficam no bloco AVENTURA do pet.html; textos e desenhos em aventura-arte.js.
   Ao vivo: couples/<casal>/live/pet = { <uid>: { a: { i: id da aventura, p: pontos de cócega, at } } } (gravado por vida-do-casal.js)   */
(function () {
  const fr = document.getElementById('petFrame'); if (!fr) return;
  const eu = () => (window.CLOUD ? S.uid : 'me') || 'me', nm = s => String(s || '').trim().split(' ')[0], cl = (v, m) => Math.max(0, Math.min(m, Math.round(Number(v) || 0)));
  const LUG = [['a', 'Floresta'], ['a', 'Gruta'], ['as', 'Ruínas'], ['a', 'Geleira'], ['o', 'Castelo']], bicho = () => ((S.petFull && S.petFull.name) || (S.petSnap && S.petSnap.name) || 'O Tchamagotchi');
  let ult = '';
  function push(ja) { const m = { t: 'petAv', d: S.petAv || {}, id: eu() }, j = JSON.stringify(m); if (!ja && j === ult) return; ult = j; try { fr.contentWindow.postMessage(m, '*'); } catch (e) {} }
  window.avPush = push; setInterval(push, 1500);

  window.addEventListener('message', e => { if (e.source !== fr.contentWindow) return; const d = e.data || {};
    if (d.t === 'petHello') setTimeout(() => push(true), 60);
    else if (d.t === 'avSave' && d.d && typeof d.d === 'object') {
      /* o par mexeu depois que a telinha leu (d.b)? junta em vez de passar por cima */
      const pago = d.dc > 0 && S.petAv && S.petAv.ult && d.d.ult && S.petAv.ult.ini === d.d.ult.ini; /* o par guardou esse mesmo prêmio antes: não paga duas vezes */
      S.petAv = d.b && S.petAv && window.mtM3 && JSON.stringify(d.b) !== JSON.stringify(S.petAv) ? mtM3(d.b, d.d, S.petAv) : d.d; if (window.mtSemAv) S.petAv = mtSemAv(S.petAv);
      if (!pago) { const dc = cl(d.dc, 400), gx = cl(d.gx, 8); if (dc) S.coins = (S.coins || 0) + dc; if (gx) { if (S.gx) { S.gx.tok = (S.gx.tok || 0) + gx; S.gx.at = Date.now(); } else S.gxPend = (S.gxPend || 0) + gx; } }
      save(); push(true); window.syncPet && syncPet(); try { window.renderPetBits && renderPetBits(); } catch (x) {} }
    else if (d.t === 'avEv') { const n = String(d.n || bicho()).slice(0, 14), x = String(d.x || '').slice(0, 40), q = nm(S.me) || 'Teu amor';
      if (['saiu', 'voltou', 'passou', 'lanche', 'escolheu'].includes(d.k)) { window.semInc && semInc('pet'); window.msInc && msInc('tama'); }
      const M = { saiu: ['petAv', n + ' saiu pra aventura', q + ' mandou ' + n + ' ' + x + '. Fica de olho na trilha!'], escolheu: ['petAv', n + ' na trilha', q + ' escolheu: ' + x + (d.ok ? '. Deu certo!' : '. Não foi das melhores, mas ele tá bem')], lanche: ['petAv', n + ' na trilha', q + ' mandou um lanche pra ' + n], passou: ['petAv', 'O guardião riu!', n + ' passou pelo ' + x], voltou: ['petAv', n + ' voltou!', q + ' recebeu ' + n + ' d' + x + (d.r ? ' e veio relíquia nova: ' + String(d.r).slice(0, 40) : ' com moedas e fichas')], chama: ['petCabo', 'Vem fazer cócegas!', q + ' tá com o guardião agora. Abre o Tchamagotchi, os dois juntos vale o dobro'] }[d.k];
      if (M && window.pingEv) pingEv(M[0], M[1], M[2], d.k === 'chama' ? 1 : 0); } });

  /* avisos do caminho: quem notar primeiro avisa os dois, uma vez por parada */
  function alerta() { const D = S.petAv, c = D && D.cur; if (!c || !S.paired || (S.notif && S.notif.pet === false)) return; if (window.CLOUD && window.__gxReady !== true) return; const n = Date.now(), f = (n - c.ini) / Math.max(1, c.fim - c.ini), al = c.al || {}, b = bicho(), L = LUG[c.l] || LUG[0]; let k = '', t = '', meu = '', dele = '';
    if (n >= c.fim) { if (!al.fim && !c.ant) { k = 'fim'; t = b + ' voltou da aventura!'; meu = dele = 'Chegou d' + L[0] + ' ' + L[1] + ' com tesouro. Vem ver o que ele trouxe'; } }
    else if (f >= .55 && !c.gd && !al.gd) { k = 'gd'; t = 'Tem um guardião no caminho'; meu = dele = b + ' precisa de vocês: façam cócegas até ele rir'; }
    else if (f >= .25 && f < .55 && !c.es && !al.es) { k = 'es'; const minha = D.vez !== eu() && (D.vez || c.by !== eu()); t = b + ' chegou numa encruzilhada'; const v = 'É tua vez de escolher o caminho', o = 'Hoje quem escolhe é '; meu = minha ? v : o + (nm(S.them) || 'teu amor'); dele = minha ? o + (nm(S.me) || 'teu amor') : v; }
    if (!k) return; S.petAv = Object.assign({}, D, { cur: Object.assign({}, c, { al: Object.assign({}, al, { [k]: n }) }) }); save(); push(true);
    try { if (window.Android && Android.notifySimple) Android[k !== 'es' || meu.startsWith('É') ? 'notifySimple' : Android.notifyCalm ? 'notifyCalm' : 'notifySimple'](t, meu); else if (cur !== 'pet') toast(t); } catch (e) {} try { window.pingEv && pingEv('petCabo', t, dele, 0); } catch (e) {} }
  window.avAlerta = alerta; setTimeout(alerta, 9000); setInterval(alerta, 30000);
  /* só em 31/12/2026: zera a aventura que saiu antes da web 120, porque a sincronização tava com defeito (uma vez por casal, S.petAv.rz).
     Em andamento: cancela. Já voltou e ninguém guardou: o prêmio fica lá. Nos dois casos dá pra sair de novo hoje. Só depois de falar com a nuvem */
  const LIM = Date.parse('2026-12-31T11:19:00-03:00');
  function zera() { const D = S.petAv, d = new Date(), k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); if (k !== '2026-12-31' || !D || D.rz || D.dia !== '2026-12-31') return; if (window.CLOUD && !((window.mtSync && mtSync()) || {}).ok) return;
    const c = D.cur, u = c || D.ult; if (!u || u.ini > LIM) return; const corta = c && Date.now() < c.fim; S.petAv = Object.assign({}, D, { rz: 1, dia: '' }, corta ? { cur: null, canc: c.ini } : {}); save(); push(true); toast('Aventura de hoje liberada de novo pra ' + bicho()); }
  window.avZera = zera; setTimeout(zera, 6000); setInterval(zera, 15000);
  /* pra tela de hoje */
  window.avHoje = () => { const c = S.petAv && S.petAv.cur; if (!c) return null; const n = Date.now(), f = (n - c.ini) / Math.max(1, c.fim - c.ini); if (n >= c.fim) return ['Receber ' + bicho(), 'Voltou da aventura com tesouro']; if (f >= .55 && !c.gd) return ['Fazer o guardião rir', bicho() + ' tá parado no caminho']; if (f >= .25 && !c.es && S.petAv.vez !== eu() && (S.petAv.vez || c.by !== eu())) return ['Escolher o caminho', bicho() + ' tá na encruzilhada']; return null; };
})();
