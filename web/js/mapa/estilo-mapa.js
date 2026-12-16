/* Estilo do mapa (OpenFreeMap) com cara de Love8: cores claras e suaves no tema claro,
   azul-arroxeado no escuro (nada de preto), nomes em português, parques em verde itálico.
   window.mtMapStyle(dark) devolve uma Promise com o estilo pronto (ou a URL padrão se falhar). */
(function () {
  const BASE = 'https://tiles.openfreemap.org/styles/liberty';
  const PAL = {
    light: { bg: '#f3f4f1', res: 'rgba(236,236,240,.6)', park: '#d3ecc6', wood: '#c9e6b8', grass: '#d6eec9', water: '#a9d6f5', waterLine: '#a9d6f5',
      sand: '#f6efd6', build: '#e7e6ea', buildLine: '#dcdbe0', minor: '#ffffff', minorCase: '#dcdee4', major: '#ffffff', majorCase: '#c8ccd6',
      mway: '#ffffff', mwayCase: '#b3b9c8', rail: '#cfd2da', path: '#ffffff', bound: '#b9bcc8',
      txt: '#3d4150', txtSoft: '#6c7080', halo: '#ffffff', hood: '#5b6070', parkTxt: '#3f9a52', waterTxt: '#3f7fb5', city: '#1f2230' },
    dark: { bg: '#2a2e47', res: 'rgba(52,56,84,.5)', park: '#2f4d4c', wood: '#2d4a48', grass: '#31504d', water: '#2e5385', waterLine: '#3a64a0',
      sand: '#3a3a4f', build: '#363a58', buildLine: '#3f4466', minor: '#454a6c', minorCase: '#363a58', major: '#545a82', majorCase: '#3c4163',
      mway: '#6c6aa0', mwayCase: '#4a4878', rail: '#4a4f70', path: '#3f4466', bound: '#6a6f92',
      txt: '#e4e6f5', txtSoft: '#b2b6d0', halo: '#2a2e47', hood: '#c4c8e2', parkTxt: '#8fd6a0', waterTxt: '#9cc8f5', city: '#ffffff' }
  };
  let raw = null;
  const NAME = ['coalesce', ['get', 'name'], ['get', 'name:pt']];
  const pick = (id, p) => {
    if (id === 'background') return { 'background-color': p.bg };
    if (id === 'park') return { 'fill-color': p.park, 'fill-outline-color': p.park };
    if (id === 'park_outline') return { 'line-color': p.park, 'line-opacity': 0 };
    if (id === 'landuse_residential') return { 'fill-color': p.res };
    if (id === 'landcover_wood') return { 'fill-color': p.wood };
    if (/landcover_grass|landuse_pitch|landuse_track|landuse_cemetery/.test(id)) return { 'fill-color': p.grass };
    if (id === 'landcover_sand') return { 'fill-color': p.sand };
    if (/landuse_hospital|landuse_school|aeroway_fill|landcover_ice/.test(id)) return { 'fill-color': p.build };
    if (id === 'water') return { 'fill-color': p.water };
    if (/^waterway_/.test(id)) return { 'line-color': p.waterLine };
    if (/aeroway_(runway|taxiway)/.test(id)) return { 'line-color': p.minorCase };
    if (/^building$/.test(id)) return { 'fill-color': p.build, 'fill-outline-color': p.buildLine };
    if (id === 'building-3d') return { 'fill-extrusion-color': p.build };
    if (/^boundary/.test(id)) return { 'line-color': p.bound };
    if (/rail/.test(id)) return { 'line-color': p.rail };
    if (/path_pedestrian/.test(id)) return /casing/.test(id) ? { 'line-color': p.minorCase } : { 'line-color': p.path };
    if (/(tunnel|road|bridge)_/.test(id) && /casing/.test(id)) return { 'line-color': /motorway/.test(id) ? p.mwayCase : /trunk|secondary|link/.test(id) ? p.majorCase : p.minorCase };
    if (/(tunnel|road|bridge)_/.test(id) && !/arrow|area/.test(id)) return { 'line-color': /motorway/.test(id) ? p.mway : /trunk|secondary|link/.test(id) ? p.major : p.minor };
    if (/water_name|waterway_line_label/.test(id)) return { 'text-color': p.waterTxt, 'text-halo-color': p.halo };
    if (/^poi_transit/.test(id)) return { 'text-color': p.waterTxt, 'text-halo-color': p.halo };
    if (/^poi_/.test(id)) return { 'text-color': ['match', ['get', 'class'], ['park', 'garden', 'golf', 'pitch', 'campsite', 'zoo'], p.parkTxt, p.txtSoft], 'text-halo-color': p.halo };
    if (/^highway-name/.test(id)) return { 'text-color': p.txtSoft, 'text-halo-color': p.halo, 'text-halo-width': 1.2 };
    if (id === 'label_other') return { 'text-color': p.hood, 'text-halo-color': p.halo };
    if (/^label_(city|town|country)/.test(id)) return { 'text-color': p.city, 'text-halo-color': p.halo, 'text-halo-width': 1.5 };
    if (/^label_|airport/.test(id)) return { 'text-color': p.txt, 'text-halo-color': p.halo };
    return null;
  };
  function build(dark) {
    const p = dark ? PAL.dark : PAL.light, s = JSON.parse(JSON.stringify(raw));
    s.layers = s.layers.filter(l => l.id !== 'natural_earth' && l.id !== 'road_area_pattern');
    s.layers.forEach(l => {
      const c = pick(l.id, p); if (c) Object.keys(c).forEach(k => { if (k.split('-')[0] !== (l.type === 'fill-extrusion' ? 'fill' : l.type === 'symbol' ? 'text' : l.type)) delete c[k]; }); if (c) l.paint = Object.assign(l.paint || {}, c);
      const lay = l.layout || {};
      /* nomes em português quando o mapa tiver */
      if (lay['text-field'] && JSON.stringify(lay['text-field']).includes('name_en')) lay['text-field'] = NAME;
      /* bairros em maiúsculas espaçadas, sem itálico */
      if (l.id === 'label_other') { lay['text-font'] = ['Noto Sans Regular']; lay['text-letter-spacing'] = 0.18; }
      if (/^label_city/.test(l.id)) lay['text-font'] = ['Noto Sans Bold'];
    });
    /* nomes de parques visíveis já de longe, em verde itálico (igual Love8) */
    const at = s.layers.findIndex(l => l.id === 'highway-name-path');
    s.layers.splice(at < 0 ? s.layers.length : at, 0, { id: 'mt_park_label', type: 'symbol', source: 'openmaptiles', 'source-layer': 'park', minzoom: 10,
      filter: ['all', ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false], ['has', 'name']],
      layout: { 'text-field': NAME, 'text-font': ['Noto Sans Italic'], 'text-size': ['interpolate', ['linear'], ['zoom'], 10, 11, 15, 14], 'text-max-width': 8 },
      paint: { 'text-color': p.parkTxt, 'text-halo-color': p.halo, 'text-halo-width': 1.4 } });
    return s;
  }
  window.mtMapStyle = async (dark) => {
    try {
      if (!raw) { const r = await fetch(BASE); if (!r.ok) throw new Error('estilo ' + r.status); raw = await r.json(); }
      return build(dark);
    } catch (e) { window.logErr && logErr('mapa-estilo', e); return 'https://tiles.openfreemap.org/styles/' + (dark ? 'dark' : 'liberty'); }
  };
})();
