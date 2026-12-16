/* ===== Estilo novo (canvas 16/12) aplicado no app todo:
   cantos bem arredondados, sombras rosadas suaves, botão principal com sombra "em degrau",
   voltar em quadradinho, campos e chips arredondados. Vale pra todas as telas. ===== */
(function () {
  const css = document.createElement('style');
  css.id = 'estiloNovo';
  css.textContent = `
  :root{--peach:#FFE9D6;--blue:#E3EEFF;--green:#E4F0E2;--orange2:#B4560B;--blue2:#1F5FB5;--green2:#2E7D4F;--glass:rgba(255,255,255,.75);--sh2:0 6px 20px rgba(194,24,91,.10);--sh3:0 4px 14px rgba(120,40,80,.15)}
  body.dark{--peach:#4A3428;--blue:#26355A;--green:#22332B;--orange2:#FFB27A;--blue2:#8DB8FF;--green2:#7FD6A2;--lil2:#B79CFF;--glass:rgba(255,255,255,.10);--sh2:0 6px 20px rgba(0,0,0,.25);--sh3:0 4px 14px rgba(0,0,0,.30)}
  h1{font-size:28px;line-height:1.1}
  .top{gap:12px;margin-bottom:18px}
  .back{border-radius:14px!important;box-shadow:var(--sh3)}
  .card{border-radius:22px;box-shadow:var(--sh2)}
  .btn{height:52px;border-radius:18px;box-shadow:0 5px 0 var(--pri2);transition:transform .08s,box-shadow .08s;margin-bottom:5px}
  .btn:active{transform:translateY(3px);box-shadow:0 2px 0 var(--pri2)}
  .btn.sec{box-shadow:none;margin-bottom:0}.btn.sec:active{transform:scale(.98)}
  .field{border-radius:16px;height:50px}textarea.field{height:auto}
  .chip{border-radius:999px}
  .tile{border-radius:20px}
  .modal .box{border-radius:28px 28px 0 0;padding-top:24px}
  .modal .box::before{content:"";display:block;width:44px;height:5px;border-radius:3px;background:var(--line);margin:-10px auto 14px}
  #toast{border-radius:16px;box-shadow:0 8px 22px rgba(43,27,46,.25)}
  .sw{width:46px;height:28px;border-radius:999px}.sw::after{box-shadow:0 2px 4px rgba(0,0,0,.2)}.sw.on::after{left:21px}
  body.dark .sw:not(.on){background:#4B4170}
  .li{border-bottom-color:rgba(150,100,140,.14)}
  .screen h2{font-size:18px}`;
  document.head.appendChild(css);
})();
