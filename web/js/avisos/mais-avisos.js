/* ===== Mais avisos: o que ainda não virava aviso pro outro nem aparecia no "O que rolou" ===== */
(function () {
  const me = () => S.me || 'Teu amor';
  const ping = (k, t, b, gap) => { try { window.pingEv && pingEv(k, t, b || '', gap); } catch (e) {} };
  const wrap = (name, f) => { const o = window[name]; if (typeof o === 'function') window[name] = f(o); };
  const dk = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  /* Miss U: avisa no máximo a cada 10 min */
  wrap('missU', o => function () { const r = o.apply(this, arguments); ping('missu', me() + ' tá com saudade 💗', 'Mandou um Miss U pra você', 10); return r; });
  /* Pergunta do dia: uma vez por dia */
  wrap('ansDay', o => function () { const r = o.apply(this, arguments); if (S.qdPinged !== dk()) { S.qdPinged = dk(); ping('qd', me() + ' respondeu a pergunta do dia', 'Responde a tua pra ver a dele(a)'); } return r; });
  /* chat: foto surpresa */
  wrap('fsSend', o => function () { const r = o.apply(this, arguments); ping('fs', me() + ' te mandou uma foto surpresa 📷', 'Abre o chat pra ver', 2); return r; });

  /* o meu sono também entra no "O que rolou" (o do outro já entrava) */
  let mySlp = null;
  setInterval(() => { try { const s = window.slpData && slpData('me'); const k = s ? s.st + s.since : ''; if (mySlp === null) { mySlp = k; return; }
    if (k && k !== mySlp) { mySlp = k; window.feedAdd && feedAdd('me', 'sono', s.st === 'dorme' ? me() + ' foi dormir 😴' : me() + ' acordou ☀️', s.since); } } catch (e) {} }, 15000);
})();
