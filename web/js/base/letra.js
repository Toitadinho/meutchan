/* ===== Letra grande do celular =====
   O Android aumenta toda letra do app quando a pessoa usa fonte grande no sistema. Aqui a gente mede quanto:
   --lz = quanto encolher uma letra que NÃO pode crescer (rótulo miudinho dentro de desenho) · classe letra-g no html = a tela precisa de mais espaço */
(function () {
  const R = document.documentElement;
  window.mtLetra = z => { R.style.setProperty('--lz', Math.min(1, 1 / z)); R.classList.toggle('letra-g', z > 1.12); };
  /* ajustes do app principal, só com letra grande */
  const CSS = () => { if (document.getElementById('moodGrid') && !document.getElementById('lzCss')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'lzCss', textContent: `
  html.letra-g #moodGrid{grid-template-columns:repeat(3,minmax(0,1fr))!important}
  html.letra-g .mt-pill{font-size:calc(12.5px*var(--lz));min-width:0;overflow:hidden}html.letra-g #mtTop .mt-sq{flex:none}html.letra-g .mt-her>*{min-width:0;overflow-wrap:break-word}html.letra-g .mt-her{grid-template-columns:repeat(2,minmax(0,1fr))}html.letra-g .mt-her small{white-space:normal}
  html.letra-g .dr-sg button{font-size:calc(15px*var(--lz));white-space:nowrap}html.letra-g .jg3-bt{font-size:calc(13px*var(--lz)*1.08)}
  html.letra-g .wg-o{grid-template-columns:minmax(0,1fr)}html.letra-g .wg-o>div{justify-self:stretch}html.letra-g .wg-o>div button{flex:1}
  html.letra-g #perfil .li{flex-wrap:wrap}#gThemes{grid-template-columns:repeat(4,minmax(0,1fr))}html.letra-g #gThemes{grid-template-columns:repeat(3,minmax(0,1fr))}#gThemes .tile{overflow-wrap:anywhere}html.letra-g #desenho .row{flex-wrap:wrap}html.letra-g #desenho .row>.btn{width:auto;flex:1 1 40%}html.letra-g .btn{min-height:52px;height:auto;padding-top:8px;padding-bottom:8px;line-height:1.2}` })); };
  const mede = () => { CSS(); const d = document.createElement('div'); d.style.cssText = 'position:absolute;visibility:hidden;font-size:100px;line-height:1;width:10px;height:auto;padding:0;border:0'; d.textContent = 'M'; document.body.appendChild(d); const z = d.offsetHeight / 100; d.remove(); mtLetra(z > .5 && z < 4 ? z : 1); };
  document.body ? mede() : document.addEventListener('DOMContentLoaded', mede); document.addEventListener('visibilitychange', () => { if (!document.hidden && document.body && !window.LZ) mede(); });
})();
