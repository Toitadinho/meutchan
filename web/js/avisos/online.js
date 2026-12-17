/* ===== "Fulano ficou online" =====
   Quando você abre o app (ou volta pra ele), vai um evento pro celular do teu amor, que vira notificação
   pelo serviço do Android dele (mesmo caminho dos outros avisos). No máximo 1 aviso a cada 30 min.
   Dá pra desligar em Menu → Notificações ("Avisar quando eu abrir o app"). Com os dois no app, aparece um aviso dentro dele. */
(function () {
  const GAP = 30 * 6e4;
  function ping() {
    if (!window.CLOUD || !S.paired || !window.pingEv || document.hidden) return;
    if (S.notif && S.notif.online === false) return;
    let last = 0; try { last = +localStorage.getItem('mt_onl') || 0; } catch (e) {}
    if (Date.now() - last < GAP) return;
    try { localStorage.setItem('mt_onl', Date.now()); } catch (e) {}
    pingEv('online', (S.me || 'Teu amor') + ' ficou online', 'Abriu o Meu Tchan agora 💚');
  }
  /* abriu o app: espera a nuvem conectar */
  let tries = 0; const boot = setInterval(() => { tries++; if (window.CLOUD && S.paired) { clearInterval(boot); ping(); } else if (tries > 20) clearInterval(boot); }, 3000);
  /* voltou pro app */
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(ping, 1500); });
  window.addEventListener('focus', () => setTimeout(ping, 1500));

  /* os dois no app: aviso dentro dele */
  let seen = Date.now();
  setInterval(() => { const ev = (S.themEv || []).filter(e => e.k === 'online' && e.at > seen); if (!ev.length) return;
    seen = Math.max.apply(null, ev.map(e => e.at)); if (!document.hidden && Date.now() - seen < 5 * 6e4) toast((S.them || 'Teu amor') + ' tá online agora 💚'); }, 5000);

  /* chave em Notificações */
  function row() { const ref = document.getElementById('swN3'); if (!ref || document.getElementById('swNOn')) return;
    ref.closest('.li').insertAdjacentHTML('afterend', '<div class="li"><span style="flex:1">Avisar quando eu abrir o app<br><span class="mut" style="font-size:12px" id="nOnTxt">Teu amor recebe "ficou online" (no máx. 1 a cada 30 min)</span></span><button class="sw" id="swNOn" onclick="toggleN(\'online\')"></button></div>'); }
  const oN = window.toggleN; if (typeof oN === 'function') window.toggleN = function (k) { if (k === 'online' && S.notif.online === undefined) S.notif.online = true; return oN.apply(this, arguments); };
  const oR = window.renderExtra2;
  window.renderExtra2 = function () { const r = oR ? oR.apply(this, arguments) : null; try { row(); const sw = document.getElementById('swNOn'); if (sw) sw.classList.toggle('on', S.notif.online !== false);
    const t = document.getElementById('nOnTxt'); if (t) t.textContent = (S.them || 'Teu amor') + ' recebe "ficou online" (no máx. 1 a cada 30 min)'; } catch (e) {} return r; };
  row();
})();
