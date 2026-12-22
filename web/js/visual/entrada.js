/* ===== Tela de entrada: some quando os dados de vocês chegaram e a primeira tela já tá montada =====
   O desenho e o começo ficam no topo do index.html, pra aparecer antes do resto carregar. */
(function () {
  const el = document.getElementById('intro'); if (!el) return; const T0 = window.__intro; if (!T0) { el.remove(); return; }
  const MIN = 1600, MAX = 7000; let ok = 0, done = false;
  const sair = () => { if (done) return; done = true; clearInterval(iv); el.classList.add('fim'); setTimeout(() => el.remove(), 480); };
  const pronto = () => { if (!document.documentElement.classList.contains('mtReady')) return false; if (!window.CLOUD) return true; if (cur === 'pair' || (cur === 'login' && !S.logged)) return true; return window.__gxReady !== undefined && cur !== 'login'; };
  const iv = setInterval(() => { const t = Date.now(); if (t - T0 > MAX) return sair(); if (!pronto()) { ok = 0; return; } if (!ok) ok = t; /* um respiro pra parceira, mapa e fotos entrarem por baixo */ if (t - ok > 550 && t - T0 > MIN) sair(); }, 100);
})();
