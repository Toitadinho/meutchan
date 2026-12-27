/* ===== Gacha e perfil no estilo novo do app (canvas 16/12)
   segue o tema do app (claro/escuro), fundo rosado, cartões brancos arredondados, abas em pílula,
   botões com sombra "em degrau" e ícones de traço nas linhas do perfil. ===== */
(function () {
  const dark = () => { try { return window.parent !== window && parent.document.body.classList.contains('dark'); } catch (e) { return false; } };
  const apply = () => { document.body.classList.toggle('ap-d', dark()); document.body.classList.toggle('ap-l', !dark()); };
  if (/card=1/.test(location.search)) document.body.classList.add('cardm');
  apply(); setInterval(apply, 2000);

  const css = document.createElement('style');
  css.textContent = `
  body.ap-l{--bg:#FFF1F5;--card:#FFFFFF;--field:#FFF7FA;--line:rgba(150,100,140,.18);--fg:#2B1B2E;--mut:#7A5A74;--pri:#E6336E;--pri2:#C2185B;--soft:#FFE3EC;--lilsoft:#EDE4FF;--peach:#FFE9D6;--blue:#E3EEFF;--green:#E4F0E2;--ink:#1C1626;--sh:0 6px 20px rgba(194,24,91,.10)}
  body.ap-d{--bg:#1C1733;--card:#2E2550;--field:#3B3166;--line:#4B4170;--fg:#F4EEFF;--mut:#C9BDE6;--pri:#E6336E;--pri2:#FF8FB3;--soft:#4A2A4A;--lilsoft:#3B3166;--peach:#4A3428;--blue:#26355A;--green:#22332B;--ink:#15112A;--sh:0 6px 20px rgba(0,0,0,.25)}
  body.ap-l:not(.cardm),body.ap-d:not(.cardm){background:var(--bg)!important}
  body.ap-l header,body.ap-d header{background:var(--bg)!important;backdrop-filter:none;border-bottom:0!important;padding:16px 16px 4px!important}
  body.ap-l h1,body.ap-d h1{font-size:26px}
  .ap-l .pill,.ap-d .pill{background:var(--card);box-shadow:0 4px 14px rgba(120,40,80,.15);color:var(--fg);height:36px}
  .ap-l .tabs,.ap-d .tabs{gap:6px;margin-top:14px;padding-bottom:10px}
  .ap-l .tabs button,.ap-d .tabs button{border:0!important;border-radius:999px;background:var(--card);color:var(--mut);flex:1 1 auto;font-size:calc(clamp(12px,3.45vw,14px)*var(--lz,1));padding:9px clamp(6px,2.4vw,13px);box-shadow:0 2px 8px rgba(120,40,80,.08);position:relative}
  .ap-l .tabs button.on,.ap-d .tabs button.on{background:var(--pri);color:#fff;box-shadow:0 4px 0 #C2185B}
  .ap-l .btn,.ap-d .btn{border-radius:18px;box-shadow:0 5px 0 #C2185B;margin-bottom:5px}
  .ap-l .btn:active,.ap-d .btn:active{transform:translateY(3px);box-shadow:0 2px 0 #C2185B}
  .ap-l .btn.sec2,.ap-d .btn.sec2{background:var(--soft);color:var(--pri2);box-shadow:none}
  .ap-l .card,.ap-d .card{background:var(--card);border-radius:22px;box-shadow:var(--sh)}
  .ap-l .field,.ap-d .field{border-radius:16px;background:var(--field);border:1.5px solid var(--line);color:var(--fg)}
  .ap-l #pity b{color:#1C8A4A!important}
  .ap-l .chip,.ap-d .chip{background:var(--soft);color:var(--pri2)}
  .ap-l .tbanner,.ap-d .tbanner{border-radius:20px}
  /* cartão do perfil (meu perfil e mini perfil) */
  .ap-l .mp,.ap-d .mp{background:var(--card);border:0;border-radius:28px;box-shadow:0 14px 34px rgba(120,40,80,.18)}
  .ap-l .mp .x,.ap-d .mp .x{background:rgba(255,255,255,.85);color:#C2185B;border-radius:12px;font-size:16px;font-weight:900}
  .ap-l .ir,.ap-d .ir{background:var(--field);border-radius:18px;padding:11px 12px}
  .ap-l .rows>.ir:nth-of-type(1),.ap-d .rows>.ir:nth-of-type(1){background:var(--lilsoft)}
  .ap-l .ir .ic,.ap-d .ir .ic{background:var(--card);color:var(--pri);border-radius:12px}
  .ap-l .ir .ic svg,.ap-d .ir .ic svg{display:block}
  .ap-l .tg,.ap-d .tg{background:var(--field);color:var(--fg)}
  /* coleção e revelação */
  .ap-l .cell,.ap-d .cell{background:var(--card);border-color:var(--line);border-radius:18px;box-shadow:0 2px 10px rgba(120,40,80,.06)}
  .ap-l .rv,.ap-d .rv{background:var(--card);border:0;color:var(--fg);box-shadow:0 20px 50px rgba(30,10,30,.35)}
  .ap-l .em,.ap-d .em{background:var(--field)}
  .ap-l .toast,.ap-d .toast{background:#2B1B2E;color:#fff}
  .ap-l .mut,.ap-d .mut{color:var(--mut)}`;
  document.head.appendChild(css);
})();
