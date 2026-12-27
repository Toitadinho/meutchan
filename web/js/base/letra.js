/* ===== Letra grande do celular =====
   O Android aumenta toda letra do app quando a pessoa usa fonte grande no sistema. Aqui a gente mede quanto:
   --lz = quanto encolher uma letra que NÃO pode crescer (rótulo miudinho dentro de desenho) · classe letra-g no html = a tela precisa de mais espaço */
(function () {
  const R = document.documentElement;
  window.mtLetra = z => { R.style.setProperty('--lz', Math.min(1, 1 / z)); R.classList.toggle('letra-g', z > 1.12); };
  /* ajustes do app principal, só com letra grande */
  const CSS = () => { if (document.getElementById('moodGrid') && !document.getElementById('lzCss')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'lzCss', textContent: `
  /* títulos e rótulos que têm lugar certo: não crescem com a letra do celular (senão quebram linha ou passam do desenho) */
  html .top h1{font-size:calc(clamp(21px,6.6vw,26px)*var(--lz))}
  html .cd-big b{font-size:calc(24px*var(--lz))}html .cd-big.sm b{font-size:calc(19px*var(--lz))}html .cd-big small{font-size:calc(11px*var(--lz))}html .n2-cdn b{font-size:calc(21px*var(--lz))}html .n2-cdn small{font-size:calc(10.5px*var(--lz))}
  html .n3-big b{font-size:calc(clamp(36px,11.6vw,46px)*var(--lz))}html .n3-big span{font-size:calc(17px*var(--lz))}
  html .n3-ymd{font-size:calc(clamp(12px,3.4vw,14px)*var(--lz))}html .n3-since{font-size:calc(clamp(11px,3.1vw,12.5px)*var(--lz))}html .n3-side small{font-size:calc(11.5px*var(--lz))}
  html #moodGrid button[onclick^="setMood"]{font-size:calc(clamp(8.2px,2.35vw,10px)*var(--lz))!important;justify-content:flex-start}
  html .pt-wg button{font-size:calc(12.5px*var(--lz));padding:4px 3px}
  html .lvb{font-size:calc(12.5px*var(--lz));padding:5px 6px}
  html .sn-lg{font-size:calc(11.5px*var(--lz));gap:9px;white-space:nowrap}html .sn-h{font-size:calc(11.5px*var(--lz))}
  html .sn-b{font-size:calc(clamp(12.5px,3.6vw,14px)*var(--lz));white-space:nowrap}
  html .mn-h span{text-align:left}
  html .jg3-18t small{font-size:calc(10.5px*var(--lz));letter-spacing:.06em}
  html .top h1.h1l{font-size:calc(clamp(18px,5.6vw,24px)*var(--lz))}
  html .sn-wk .sn-row{flex-wrap:wrap;gap:4px 10px}html .sn-h span{white-space:nowrap}
  html #tdList .card>:first-child{flex:none}html .tdt{font-size:calc(clamp(11.5px,3.4vw,13.5px)*var(--lz))!important;white-space:nowrap}
  html.letra-g .tdt{white-space:normal}@media(max-width:359px){html .tdt{white-space:normal}}html.letra-g #tdList .card,html.letra-g .hm-ct{gap:4px}
  html .hm-ct{gap:4px}html .hm-ct h2{font-size:calc(clamp(11.5px,3.7vw,15.5px)*var(--lz));white-space:nowrap}html .hm-ct .back{width:30px!important;height:30px!important;flex:none}html .hm-ct #hmMonL{font-size:calc(clamp(10.5px,3.1vw,12.5px)*var(--lz))!important;white-space:nowrap;min-width:0!important}
  html #perfil .li>span:first-of-type{min-width:0}html #perfil #startIn{width:132px!important;font-size:calc(13px*var(--lz));padding-left:8px;padding-right:8px;flex:none}
  html .row>.btn{font-size:calc(clamp(13.5px,3.9vw,15px)*var(--lz))}
  html.letra-g #moodGrid{grid-template-columns:repeat(3,minmax(0,1fr))!important}
  html.letra-g .mt-pill{font-size:calc(12.5px*var(--lz));min-width:0;overflow:hidden}html.letra-g #mtTop .mt-sq{flex:none}html.letra-g .mt-her>*{min-width:0;overflow-wrap:break-word}html.letra-g .mt-her{grid-template-columns:repeat(2,minmax(0,1fr))}html.letra-g .mt-her small{white-space:normal}
  html.letra-g .dr-sg button{font-size:calc(15px*var(--lz));white-space:nowrap}html.letra-g .jg3-bt{font-size:calc(13px*var(--lz)*1.08)}
  html.letra-g .wg-o{grid-template-columns:minmax(0,1fr)}html.letra-g .wg-o>div{justify-self:stretch}html.letra-g .wg-o>div button{flex:1}
  html.letra-g #perfil .li{flex-wrap:wrap}#gThemes{grid-template-columns:repeat(4,minmax(0,1fr))}html.letra-g #gThemes{grid-template-columns:repeat(3,minmax(0,1fr))}#gThemes .tile{overflow-wrap:anywhere}html.letra-g #desenho .row{flex-wrap:wrap}html.letra-g #desenho .row>.btn{width:auto;flex:1 1 40%}html.letra-g .btn{min-height:52px;height:auto;padding-top:8px;padding-bottom:8px;line-height:1.2}` })); };
  /* título comprido ganha letra um pouco menor pra caber numa linha */
  const tit = () => document.querySelectorAll('.top h1').forEach(h => h.classList.toggle('h1l', h.textContent.trim().length + (h.nextElementSibling && h.nextElementSibling.classList.contains('chip') ? 6 : 0) > 16));
  document.addEventListener('DOMContentLoaded', () => { tit(); const g = window.go; if (g && document.getElementById('moodGrid')) window.go = function () { const r = g.apply(this, arguments); tit(); return r; }; });
  const mede = () => { CSS(); const d = document.createElement('div'); d.style.cssText = 'position:absolute;visibility:hidden;font-size:100px;line-height:1;width:10px;height:auto;padding:0;border:0'; d.textContent = 'M'; document.body.appendChild(d); const z = d.offsetHeight / 100; d.remove(); mtLetra(z > .5 && z < 4 ? z : 1); };
  document.body ? mede() : document.addEventListener('DOMContentLoaded', mede); document.addEventListener('visibilitychange', () => { if (!document.hidden && document.body && !window.LZ) mede(); });
})();
