/* ===== Ícones da web 59: potinho, pista, busca, microfone, álbum... (mesma família do icones-tchan.js) ===== */
(function () {
  Object.assign(window.MTI, {
 "golf": "<path d=\"M10 18V3.500l8 3.300-8 3.400\" fill=\"currentColor\" fill-opacity=\".18\"/><path d=\"M5.500 18.200c0-1.300 2-2.200 4.500-2.200s4.500.9 4.500 2.200-2 2.300-4.500 2.300-4.500-1-4.500-2.300z\"/><circle cx=\"18.500\" cy=\"18.500\" r=\"1.700\" fill=\"currentColor\"/>",
 "tchan": "<path d=\"M10.500 21C5 17 2.300 14.200 2.300 10.600A4.200 4.200 0 0 1 10.500 8.900A4.200 4.200 0 0 1 18.700 10.600C18.700 14.200 16 17 10.500 21Z\" fill=\"currentColor\" fill-opacity=\".18\"/><circle cx=\"10.500\" cy=\"13\" r=\"2.200\"/><path d=\"M5.500 12.200a5 5 0 0 1 1.600-2.700\" stroke-width=\"1.500\"/><path d=\"M21.300 3v8.200l-3.900 4.200\"/><circle cx=\"21.300\" cy=\"2.900\" r=\"1\" fill=\"currentColor\"/>",
 "pote": "<path d=\"M7 8.5h10c1.7 1.5 2.5 3.3 2.5 5.5v3.5a3.5 3.5 0 0 1-3.5 3.5H8a3.5 3.5 0 0 1-3.5-3.5V14c0-2.2.8-4 2.5-5.5z\" fill=\"currentColor\" fill-opacity=\".18\"/><rect x=\"6.5\" y=\"3.5\" width=\"11\" height=\"5\" rx=\"1.8\"/><path d=\"M12 17.42c-1.28 -.96 -3.2 -2.3 -3.2 -3.97a1.7 1.7 0 0 1 3.2 -.83 1.7 1.7 0 0 1 3.2 0.83c0 1.66 -1.92 3.01 -3.2 3.97z\" fill=\"currentColor\" stroke=\"none\"/>",
 "pista": "<circle cx=\"10.5\" cy=\"10.5\" r=\"7\" fill=\"currentColor\" fill-opacity=\".18\"/><path d=\"M15.7 15.7l5 5\"/><path d=\"M10.5 13.06c-1.12 -.84 -2.8 -2.02 -2.8 -3.47a1.48 1.48 0 0 1 2.8 -.73 1.48 1.48 0 0 1 2.8 0.73c0 1.46 -1.68 2.63 -2.8 3.47z\" fill=\"currentColor\" stroke=\"none\"/>",
 "busca": "<circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\" fill=\"currentColor\" fill-opacity=\".14\"/><path d=\"M15.4 15.4l5 5\"/>",
 "mic": "<rect x=\"8.5\" y=\"2.8\" width=\"7\" height=\"12\" rx=\"3.5\" fill=\"currentColor\" fill-opacity=\".18\"/><path d=\"M5 11.5a7 7 0 0 0 14 0M12 18.5v3M9 21.5h6\"/><path d=\"M12 9.98c-.72 -.54 -1.8 -1.3 -1.8 -2.23a0.95 0.95 0 0 1 1.8 -.47 0.95 0.95 0 0 1 1.8 0.47c0 0.94 -1.08 1.69 -1.8 2.23z\" fill=\"currentColor\" stroke=\"none\"/>",
 "album": "<rect x=\"3\" y=\"6.5\" width=\"15\" height=\"14\" rx=\"3.5\" fill=\"currentColor\" fill-opacity=\".18\"/><path d=\"M7 3.5h10.5A3.5 3.5 0 0 1 21 7v9.5\"/><path d=\"M10.5 16.15c-1.16 -.87 -2.9 -2.09 -2.9 -3.6a1.54 1.54 0 0 1 2.9 -.75 1.54 1.54 0 0 1 2.9 0.75c0 1.51 -1.74 2.73 -2.9 3.6z\" fill=\"currentColor\" stroke=\"none\"/>",
 "play": "<path d=\"M7.5 5.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.7L9 4.4a1 1 0 0 0-1.5.8z\" fill=\"currentColor\"/>",
 "pausa": "<path d=\"M8.5 5.5v13M15.5 5.5v13\" stroke-width=\"3.6\"/>",
 "lixo": "<path d=\"M5 7h14M9.5 7V4.5h5V7M6.5 7l.8 11.5a2 2 0 0 0 2 1.9h5.4a2 2 0 0 0 2-1.9L17.5 7\" fill=\"currentColor\" fill-opacity=\".18\"/>",
 "aviao": "<path d=\"M10.5 13.5 3.5 10.8c-.7-.3-.6-1.2.1-1.4L20 4.2c.7-.2 1.3.5 1 1.1l-6.3 15.2c-.3.7-1.2.7-1.5 0z\" fill=\"currentColor\" fill-opacity=\".18\"/><path d=\"M10.5 13.5 15 9\"/>",
 "cofre": "<path d=\"M4.5 12.5c0-3.6 3.3-6 7.3-6 1 0 2 .1 2.9.5L17.5 5v3.5c.8.7 1.4 1.5 1.7 2.5h1.8v4h-2c-.5.9-1.2 1.6-2 2.2V20h-3v-1.5h-4V20H7v-2.6c-1.6-1.1-2.5-2.9-2.5-4.9z\" fill=\"currentColor\" fill-opacity=\".18\"/><path d=\"M9.5 9.5h3M16 11.5h.01\"/>",
 "relo": "<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\".14\"/><path d=\"M12 7v5l3.5 2\"/>"
});
  /* ícone de cada aviso novo */
  const KN = { pote: 'pote', poteR: 'pote', encontro: 'pista', pista: 'pista', meta: 'trophy', voz: 'mic', match: 'hearts', fotoRx: 'hearts', petCabo: 'tama', tcNovo: 'tchan', tcRes: 'tchan', tcDia: 'tchan' }, o = window.mtKind;
  window.mtKind = (k, s) => KN[k] ? mtIco(KN[k], s || 20) : o(k, s);
})();
