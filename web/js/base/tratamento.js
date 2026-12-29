/* ===== Tratamento (web 112): cada um escolhe "ela", "ele" ou "tanto faz", e o app para de falar "pro(a)", "cansada(o)" =====
   S.gen = o meu, S.themGen = o do par (vem na ficha dele). 'f', 'm' ou 'n' (deixa como tá escrito).
   mtG(texto, {me, par}) troca as palavras. Na tela, um observador passa em tudo que aparece: não precisa mexer em cada texto novo. */
(function () {
  const RE = /([A-Za-zÀ-ÿ\u00AD]+)\((a|o)\)/g, TEM = /[A-Za-zÀ-ÿ]\((a|o)\)|Pai\/mãe/, PAR = /^((pr|d|n)?o|(d|n)?ele|parceiro|querido|teu)$/i;
  const troca = (w, l, g) => { if (g !== 'f' && g !== 'm') return w + '(' + l + ')'; if (l === 'o') return g === 'f' ? w : w.replace(/a$/, 'o'); if (g === 'm') return w; return /[oe]$/i.test(w) ? w.slice(0, -1) + (/[OE]$/.test(w) ? 'A' : 'a') : w + 'a'; };
  const nomes = () => { try { return window.mtGN ? mtGN() : { me: S.me, par: S.them, gme: S.gen, gpar: S.themGen }; } catch (e) { return {}; } }; /* a página ainda tá carregando */
  /* de quem é o adjetivo: a última pessoa citada antes dele ("Grid tá cansada", "você tá cansado") */
  const quem = (antes, N) => { const s = ' ' + antes.toLowerCase(), i = n => n ? s.lastIndexOf(String(n).toLowerCase()) : -1, m = Math.max(s.search(/[^a-zà-ÿ](você|voce|eu|teu|tua|minha|meu)(?![a-zà-ÿ])(?!.*[^a-zà-ÿ](você|voce|eu|teu|tua|minha|meu)(?![a-zà-ÿ]))/), i(N.me)), p = i(N.par); return m < 0 && p < 0 ? '' : p > m ? 'par' : 'me'; };
  window.mtG = (t, o) => { if (typeof t !== 'string' || !TEM.test(t)) return t; const N = nomes(), g = { me: N.gme, par: N.gpar }; o = o || {};
    return t.replace(RE, (x, w, l, p) => { if (PAR.test(w)) return troca(w, l, g[o.par || 'par']); return troca(w, l, g[o.me || quem((o.antes || '') + ' ' + t.slice(0, p), N) || 'me']); }).replace(/Pai\/mãe/g, x => { const y = g[o.me || quem(o.antes || '', N) || 'me']; return y === 'f' ? 'Mãe' : y === 'm' ? 'Pai' : x; }); };
  const PULA = 'script,style,textarea,.msg,[data-cru],[contenteditable]', ELE = (typeof document !== 'undefined');
  function no(n) { const v = n.nodeValue; if (!v || !TEM.test(v)) return; let e = n.parentElement; if (!e || e.closest(PULA)) return;
    let antes = ''; const N = nomes(); for (let k = 0, x = n; k < 4 && e && e !== document.body && !quem(antes + ' ' + v, N); k++) { let s = ''; for (let y = x.previousSibling; y; y = y.previousSibling) s = (y.textContent || '') + ' ' + s; antes = s + ' ' + antes; x = e; e = e.parentElement; }
    const r = mtG(v, { antes }); if (r !== v) n.nodeValue = r; }
  function passa(raiz) { if (raiz.nodeType === 3) return no(raiz); if (raiz.nodeType !== 1 || !TEM.test(raiz.textContent || '') && !raiz.querySelector('[placeholder*="("]') && !raiz.placeholder) return; const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(no);
    [raiz, ...raiz.querySelectorAll('[placeholder*="("]')].forEach(i => { if (i.placeholder && TEM.test(i.placeholder)) { const r = mtG(i.placeholder); if (r !== i.placeholder) i.placeholder = r; } }); }
  const liga = () => { new MutationObserver(M => { const g = nomes(); if (!g.gme && !g.gpar) return; M.forEach(m => m.type === 'characterData' ? no(m.target) : m.addedNodes.forEach(passa)); }).observe(document.body, { childList: true, subtree: true, characterData: true }); passa(document.body); };
  if (document.body) liga(); else addEventListener('DOMContentLoaded', liga);
  window.mtGpassa = () => { try { passa(document.body); } catch (e) {} };
})();
