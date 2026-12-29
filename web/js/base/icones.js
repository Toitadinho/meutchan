/* Ícones próprios do Meu Tchan (traço arredondado, mesmo estilo do app) */
(function () {
const P = {
  heart: 'M12 20s-7.5-4.6-9.5-9.3C1 7 3.3 4 7 4c2.2 0 3.8 1.2 5 3 1.2-1.8 2.8-3 5-3 3.7 0 6 3 4.5 6.7C19.5 15.4 12 20 12 20z',
  hearts: 'M9.5 17.5S3.6 14 2.1 10.4C1.1 8 2.8 5.5 5.4 5.5c1.6 0 2.9.9 3.8 2.2.9-1.3 2.1-2.2 3.7-2.2 1.2 0 2.2.5 2.9 1.3M16 20s-4.6-2.8-5.9-5.8c-.8-2 .6-4 2.6-4 1.3 0 2.3.7 3.3 1.8.9-1.1 1.9-1.8 3.2-1.8 2 0 3.4 2 2.6 4C20.6 17.2 16 20 16 20z',
  pencil: 'M4 20l4-1 11-11-3-3L5 16zM14 7l3 3',
  wheel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4',
  book: 'M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3M9 7h6',
  flame: 'M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5.5 1 1.5 1.5 2 2.5 2.5C11.5 7.5 11 5 12 3z',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  bed: 'M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 12a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  lock: 'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 15v2',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM14.5 9h-3.5a1.75 1.75 0 0 0 0 3.5h2a1.75 1.75 0 0 1 0 3.5H9.5M12 7.5v1.5M12 16v1.5',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  pin: 'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  pause: 'M9 6v12M15 6v12',
  tree: 'M12 3l5 6h-3l4 5h-3l4 5H5l4-5H6l4-5H7zM12 19v3',
  pumpkin: 'M12 7c-5 0-8 2.7-8 6.5S7 20 12 20s8-2.7 8-6.5S17 7 12 7zM12 7c0-2 1-3.5 2.5-4M9.5 7.5c-1.4 2.4-1.4 9.6 0 12M14.5 7.5c1.4 2.4 1.4 9.6 0 12',
  egg: 'M12 3c3.5 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3.5-11 7-11zM5.6 12.5l3-2 3.4 2 3.4-2 3 2',
  pizza: 'M12 3L3 19c6 3 12 3 18 0zM9.5 11h.01M14 13.5h.01M11 16h.01M4.8 16.2c4.8 2.3 9.6 2.3 14.4 0',
  key: 'M15.5 3a5.5 5.5 0 1 1-5.1 7.6L3 18v3h3l1.5-1.5h2v-2h2l2-2A5.5 5.5 0 0 1 15.5 3zM16.5 7.5h.01',
  briefcase: 'M3 8h18v11H3zM8 8V5h8v3M3 13h18',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  ring: 'M12 20a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM9 3h6l-3 4.5z',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3.5 3.5 0 0 0 3.5 4M16 6h3.5a3.5 3.5 0 0 1-3.5 4M12 13v4M8 21h8M10 17h4v4h-4z',
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  school: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6',
  gym: 'M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12',
  cart: 'M3 4h2l2.4 11h10.2L20 7H6.2M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  family: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 20a5.5 5.5 0 0 1 11 0M10.5 20a5.5 5.5 0 0 1 11 0',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  plus: 'M12 5v14M5 12h14',
  party: 'M4 20l5-14 9 9zM14 4l1 2M19 9l2-1M16 7l3-3'
};
const FILL = {
  paw: '<circle cx="6" cy="10" r="2.2"/><circle cx="10" cy="6" r="2.2"/><circle cx="14" cy="6" r="2.2"/><circle cx="18" cy="10" r="2.2"/><path d="M12 11c-3 0-6 4-6 6.5 0 2 2 2.5 3 2 1-.4 2-.8 3-.8s2 .4 3 .8c1 .5 3 0 3-2C18 15 15 11 12 11z"/>',
  dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.5" cy="8.5" r="1.6"/><circle cx="15.5" cy="8.5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="8.5" cy="15.5" r="1.6"/><circle cx="15.5" cy="15.5" r="1.6"/>',
  heartf: '<path d="M12 20s-7.5-4.6-9.5-9.3C1 7 3.3 4 7 4c2.2 0 3.8 1.2 5 3 1.2-1.8 2.8-3 5-3 3.7 0 6 3 4.5 6.7C19.5 15.4 12 20 12 20z"/>'
};
/* nomes antigos -> desenho novo (js/base/icones-tchan.js) */
const NOVO = { flower: 'flower', heart: 'heart2', hearts: 'hearts', pencil: 'pen', wheel: 'roleta', book: 'book', flame: 'flame', mail: 'mail', bed: 'bed', camera: 'cam', lock: 'lock', coin: 'coin', music: 'music', pin: 'pin', tree: 'tree', pumpkin: 'pumpkin', egg: 'egg', pizza: 'pizza', key: 'key', briefcase: 'brief', bolt: 'bolt', ring: 'ring', trophy: 'trophy', home: 'home', school: 'school', gym: 'gym', cart: 'cart', family: 'family', star: 'star', party: 'party', paw: 'paw', dice: 'dice', gear: 'gear', chat: 'chat', moon: 'moon', mask: 'mask' };
window.ic = function (name, color, size, extra) {
  if (window.MTI && NOVO[name]) return `<svg aria-hidden="true" width="${size || 24}" height="${size || 24}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;color:${color || 'currentColor'};${extra || ''}">${MTI[NOVO[name]]}</svg>`;
  size = size || 24; color = color || 'currentColor';
  if (FILL[name]) return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" style="color:${color};flex-shrink:0;${extra || ''}">${FILL[name]}</svg>`;
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;${extra || ''}"><path d="${P[name] || P.star}"/></svg>`;
};
window.icTile = (name, color, bg) => `<span style="width:48px;height:48px;border-radius:16px;background:${bg || 'rgba(255,255,255,.6)'};display:flex;align-items:center;justify-content:center">${window.ic(name, color, 28)}</span>`;
})();
