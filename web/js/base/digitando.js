/* ===== Não apagar o que a pessoa tá escrevendo =====
   As telas são redesenhadas (innerHTML) quando chega algo da nuvem. Se o pedaço redesenhado tem um campo em uso, ele espera a pessoa
   terminar; se o campo já perdeu o foco mas tem texto não enviado, redesenha e devolve o texto.
   Redesenho causado por um toque num botão ou pelo Enter passa direto (é o que limpa o campo depois de enviar). */
(function () {
  const P = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML'); if (!P || !P.set || window.__digitando) return; window.__digitando = 1;
  const isTxt = e => !!e && (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && !/^(checkbox|radio|range|color|file|button|submit|hidden|image)$/i.test(e.type)));
  const typed = new Map(), wait = new Map(); let act = 0;
  document.addEventListener('input', e => { if (isTxt(e.target)) typed.set(e.target, e.target.value); }, true);
  const tap = e => { if (!isTxt(e.target)) act = Date.now(); };
  ['pointerdown', 'click'].forEach(k => document.addEventListener(k, tap, true));
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') act = Date.now(); }, true);
  const byUser = () => Date.now() - act < 700;
  const tag = f => f.tagName + '|' + f.id + '|' + (f.id ? '' : f.placeholder);
  const drafts = el => { const L = []; typed.forEach((v, f) => { if (!f.isConnected) { typed.delete(f); return; } if (v && f.value === v && el.contains(f)) L.push([tag(f), v]); }); return L; };
  function put(el, html) { const D = drafts(el); P.set.call(el, html); if (!D.length) return; el.querySelectorAll('input,textarea').forEach(f => { const i = D.findIndex(d => d[0] === tag(f)); if (i < 0) return; const v = D.splice(i, 1)[0][1]; if (f.value !== v) f.value = v; typed.set(f, v); }); }
  Object.defineProperty(Element.prototype, 'innerHTML', { configurable: true, enumerable: P.enumerable, get: P.get, set(html) {
    if (byUser()) { wait.delete(this); P.set.call(this, html); return; }
    const a = document.activeElement; if (isTxt(a) && a !== this && this.contains(a)) { wait.set(this, html); return; }
    wait.delete(this); if (typed.size) put(this, html); else P.set.call(this, html); } });
  /* tem texto digitado e ainda não enviado nesse campo? */
  window.mtDraft = f => !!f && !!f.value && typed.get(f) === f.value;
  /* terminou de escrever: aplica o que ficou esperando */
  const flush = () => { const a = document.activeElement; wait.forEach((h, el) => { if (!el.isConnected) { wait.delete(el); return; } if (isTxt(a) && el.contains(a)) return; wait.delete(el); put(el, h); }); };
  document.addEventListener('focusout', () => setTimeout(flush, 900), true);
})();
