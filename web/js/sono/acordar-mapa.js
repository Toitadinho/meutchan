/* ===== Botão "Acordei" no mapa: aparece enquanto o sono tá ligado, pra ninguém esquecer de acordar ===== */
(function () {
  const $ = id => document.getElementById(id);
  const home = $('home'); if (!home || $('wkPill')) return;
  home.insertAdjacentHTML('beforeend', `<div id="wkPill" role="status"><button class="wk-info" onclick="go('dormir')" aria-label="Abrir a tela de sono"><span class="wk-moon"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/></svg></span><span class="wk-tx"><b>Sono ligado</b><small id="wkT">dormindo</small></span></button><button class="wk-go" onclick="mtWakeNow()"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>Acordei</button></div>`);
  const on = () => { const s = S.sleeping; return !!(s && s.start && !s.meEnd); };
  const dur = t => { const m = Math.max(0, Math.floor((Date.now() - t) / 6e4)); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0'); };
  function paint() { const p = $('wkPill'); if (!p) return; const v = on(); document.documentElement.classList.toggle('wkOn', v); if (!v) return;
    const s = S.sleeping, th = S.them || 'Amor'; $('wkT').textContent = 'dormindo há ' + dur(s.start) + (s.themEnd ? ' · ' + th + ' já acordou' : ''); }
  /* acorda sem sair do mapa */
  window.mtWakeNow = () => { if (!on()) { paint(); return; } const ob = window.back; window.back = () => {}; try { slWake(); } catch (e) { window.logErr && logErr('acordar', e); } finally { window.back = ob; }
    paint(); try { render(); } catch (e) {} };
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { paint(); } catch (e) {} return r; };
  setInterval(paint, 30000); setTimeout(paint, 800);
  const css = document.createElement('style');
  css.textContent = `#wkPill{position:absolute;left:16px;top:calc(env(safe-area-inset-top) + 84px);z-index:450;display:none;align-items:center;gap:4px;padding:5px;border-radius:22px;background:#2B2260;color:#fff;box-shadow:0 8px 22px rgba(43,34,96,.38);max-width:calc(100% - 100px)}
  html.mtOn.wkOn #home.on #wkPill{display:flex}
  #wkPill button{border:0;font-family:inherit;color:inherit;background:none}
  #wkPill .wk-info{display:flex;align-items:center;gap:8px;padding:0 6px 0 0;min-width:0;text-align:left}
  #wkPill .wk-moon{width:36px;height:36px;border-radius:14px;background:rgba(159,139,255,.3);color:#D9D0FF;display:flex;align-items:center;justify-content:center;flex:none}
  #wkPill .wk-tx{display:flex;flex-direction:column;min-width:0}#wkPill .wk-tx b{font-size:13px;font-weight:900}#wkPill .wk-tx small{font-size:11.5px;font-weight:700;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #wkPill .wk-go{display:flex;align-items:center;gap:6px;height:36px;padding:0 13px;border-radius:15px;background:linear-gradient(135deg,#FFC83D,#FF9A3D);color:#4A2A00;font-weight:900;font-size:13.5px;flex:none;box-shadow:0 3px 10px rgba(255,154,61,.35)}
  #wkPill .wk-go:active{transform:scale(.95)}`;
  document.head.appendChild(css);
})();
