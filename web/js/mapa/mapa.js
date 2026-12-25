/* ===== Mapa real (Leaflet + OpenFreeMap vetorial; OpenStreetMap/Esri de reserva) ===== */
(function () {
  if (!window.L) return;
  const map = $('map');
  const div = document.createElement('div'); div.id = 'lmap'; div.style.cssText = 'position:absolute;inset:0;z-index:0;background:#EEE6EA';
  map.insertBefore(div, map.firstChild);
  const st = document.createElement('style');
  st.textContent = `#mapsvg,#avMe,#avThem,#dist,#plLayer{display:none!important}
  #lmap .leaflet-tile-pane{filter:saturate(.75) brightness(1.03)}#lmap .leaflet-control-attribution{font-size:9px;background:rgba(255,255,255,.7);margin-bottom:calc(var(--sheetH,0px))}
  body.dark #lmap .leaflet-tile-pane{filter:invert(1) hue-rotate(180deg) brightness(.85) contrast(.9)}
  .lav{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:auto}
  .lav .pin{width:52px;height:52px;border-radius:50%;border:4px solid #fff;color:#fff;font-weight:900;font-size:20px;display:flex;align-items:center;justify-content:center;background-size:cover;background-position:center;box-shadow:0 4px 12px rgba(80,20,60,.3)}
  .lav .lab{background:#fff;color:#2B1B2E;border-radius:12px;padding:5px 10px;font-size:11px;font-weight:800;box-shadow:0 3px 10px rgba(120,40,80,.15);white-space:nowrap;max-width:240px;overflow:hidden;text-overflow:ellipsis}
  .lav.off{opacity:.5}.ldist{position:absolute;transform:translate(-50%,-50%);background:var(--pri2);color:#fff;border-radius:12px;padding:4px 10px;font-size:12px;font-weight:900;white-space:nowrap}`;
  document.head.appendChild(st);

  const LM = L.map(div, { zoomControl: false, attributionControl: true, zoomSnap: .5 }).setView([-23.5614, -46.6559], 13);
  const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' });
  const esri = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: '© Esri, OpenStreetMap' });
  let fails = 0; osm.on('tileerror', () => { if (++fails === 4 && LM.hasLayer(osm)) { LM.removeLayer(osm); esri.addTo(LM); } });
  /* mapa vetorial do OpenFreeMap (grátis, sem chave): mais detalhado, com prédios em 3D; noturno no tema escuro.
     Se o celular não tiver WebGL ou der erro, volta pro mapa antigo. */
  const OFM = d => 'https://tiles.openfreemap.org/styles/' + (d ? 'dark' : 'liberty');
  const glOk = (() => { try { const c = document.createElement('canvas'); return !!(window.maplibregl && L.maplibreGL && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } })();
  let gl = null, glDark = null;
  const useOsm = () => { if (gl) { try { LM.removeLayer(gl); } catch (e) {} gl = null; } document.documentElement.classList.remove('glmap'); if (!LM.hasLayer(osm) && !LM.hasLayer(esri)) osm.addTo(LM); };
  if (glOk) { try { glDark = document.body.classList.contains('dark');
      gl = L.maplibreGL({ style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': glDark ? '#2a2e47' : '#f3f4f1' } }] }, attribution: '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>' }).addTo(LM);
      document.documentElement.classList.add('glmap');
      const m = gl.getMaplibreMap(); let ok = false;
      /* estilo com cara de Love8 (js/mapa/estilo-mapa.js) */
      const apply = d => { if (window.mtMapStyle) mtMapStyle(d).then(st => { if (gl && d === glDark) try { gl.getMaplibreMap().setStyle(st, { diff: false }); } catch (e) {} }); else try { gl.getMaplibreMap().setStyle(OFM(d)); } catch (e) {} };
      apply(glDark); m.on('load', () => { ok = true; }); m.on('error', e => { window.logErr && logErr('mapa-gl', e && e.error ? e.error : e); });
      setTimeout(() => { if (!ok && gl) { window.logErr && logErr('mapa-gl', 'não carregou, usando o mapa antigo'); useOsm(); } }, 15000);
      /* troca o estilo quando muda o tema */
      setInterval(() => { const d = document.body.classList.contains('dark'); if (gl && d !== glDark) { glDark = d; apply(d); } }, 2000);
    } catch (e) { window.logErr && logErr('mapa-gl', e); useOsm(); } }
  else osm.addTo(LM);
  window.LMAP = LM; LM.on("click", () => { if (window.plOpen != null && window.plToggle) plToggle(window.plOpen); });

  const DEMO = { me: { lat: -23.5614, lng: -46.6559, addr: 'Av. Paulista, 1578', since: Date.now() - 83 * 6e4 }, them: { lat: -23.5505, lng: -46.6333, addr: 'Praça da Sé', since: Date.now() - 130 * 6e4 } };
  const pos = who => { const p = window.CLOUD ? (who === 'me' ? S.myPos : S.themPos) : DEMO[who]; return p && p.lat != null && !p.paused ? p : null; };
  const ago = t => { if (!t) return ''; const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'min' : ''); };
  const dist = window.geoDist || ((a, b) => { const R = 6371e3, t = Math.PI / 180, dl = (b.lat - a.lat) * t, dn = (b.lng - a.lng) * t, x = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); });
  window.placeAt = p => { let best = null, bd = 180; (S.places || []).forEach(pl => { if (pl.lat == null) return; const d = dist(p, pl); if (d < bd) { bd = d; best = pl; } }); return best; };
  const short = a => (a || '').split(' · ')[0];
  const GT = /^nm-(g-|pastel|gelo|brilho|ouro|fogo|aurora|arco|holo|natal|reveillon|carnaval|pascoa|namorados|junina|primavera|aniver)/;
  const eqOf = who => (((who === 'me' ? S.gx : S.themGx) || {}).eq) || {};
  const nmFx = (who, name) => { const e = eqOf(who), nc = e.nc || '', nf = e.nf || ''; if (!nc && !nf) return esc(name);
    const inner = nc === 'nm-danca' ? [...String(name)].map((c, i) => `<span style="--i:${i}">${esc(c)}</span>`).join('') : esc(name);
    return `<span class="nmx ${nc} ${GT.test(nc) || (window.PECAS && PECAS.gt.test(nc)) ? 'gt' : ''} ${nf}">${inner}</span>`; };
  const label = (name, p, who) => { if (!p) { const raw = window.CLOUD ? (who === 'me' ? S.myPos : S.themPos) : null; return nmFx(who, name) + esc(' · ' + (raw && raw.paused ? 'pausou' : window.CLOUD ? 'sem localização' : 'pausou')); }
    const pl = placeAt(p), mv = p.spd >= 7 && p.ts && Date.now() - p.ts < 3 * 6e4, zz = window.slpLabel ? slpLabel(who) : ''; const cut = t => t && t.length > 16 ? t.slice(0, 15).trim() + '…' : t; return nmFx(who, name) + esc(' · ' + cut(pl ? pl.n : short(p.addr) || 'por aí') + (zz ? ' · 😴 dormindo' : mv ? ' · ' + (p.spd >= 25 ? '🚗 ' : '') + p.spd + ' km/h' : p.since ? ' · há ' + ago(p.since) : '')); };
  const pinHtml = (name, photo, color, lab, off, who) => { const fr = who && eqOf(who).fr;
    const av = fr && window.GFR ? `<div class="gfr v3" style="margin-top:14px">${GFR.frame(fr, 60, (name || '?').charAt(0).toUpperCase(), photo)}</div>` : `<div class="pin" style="background-color:${color};${photo ? `background-image:url(${photo})` : ''}">${photo ? '' : esc((name || '?').charAt(0).toUpperCase())}</div>`;
    return `<div class="lav${off ? ' off' : ''}"><div class="lab${/class="nmx/.test(lab) ? ' fxn' : ''}">${lab}</div>${av}${who && !off && window.musPin ? musPin(who) : ''}</div>`; };
  const deco = mk => { try { if (mk && window.GFR) setTimeout(() => GFR.decorate(mk.getElement() || document.body), 30); } catch (e) {} };
  const icon = h => L.divIcon({ className: '', html: h, iconSize: [0, 0] });

  let duo = null, mMe = null, mThem = null, line = null, dMark = null, plMarks = [], fitted = 0, follow = 'both', lastKey = '';
  /* gesto do usuário (arrastar/pinça/roda) solta o enquadramento automático */
  /* botão "Ver os dois": aparece quando o mapa não tá mostrando os dois */
  map.insertAdjacentHTML('beforeend', '<button id="mapBoth" aria-label="Voltar a mostrar os dois no mapa" style="display:none;position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 128px);z-index:500;border:0;border-radius:20px;padding:10px 16px 10px 12px;background:var(--pri);color:#fff;font:inherit;font-weight:900;font-size:14px;box-shadow:0 6px 16px rgba(80,20,60,.3);align-items:center;gap:6px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>Ver os dois</button>');
  const updBoth = () => { const b = document.getElementById('mapBoth'); if (!b) return; const two = !!(pos('me') && pos('them')); b.style.display = follow !== 'both' && two ? 'flex' : 'none'; };
  document.getElementById('mapBoth').onclick = () => { fit(true); window.SFX && SFX.play('tap'); };
  const free = () => { follow = null; updBoth(); };
  LM.on('dragstart', free); div.addEventListener('touchstart', e => { if (e.touches.length > 1) free(); }, { passive: true }); div.addEventListener('wheel', free, { passive: true }); LM.on('dblclick', free);
  const focusOn = (who) => { follow = who; updBoth(); const p = who === 'duo' ? null : pos(who); if (who === 'duo' && duo) LM.setView(duo.getLatLng(), 17, { animate: true }); else if (p) LM.setView([p.lat, p.lng], 17, { animate: true }); };
  /* desliza o marcador até a nova posição, pra ver a pessoa andando */
  const slide = (mk, ll) => { const a = mk.getLatLng(); if (Math.abs(a.lat - ll[0]) + Math.abs(a.lng - ll[1]) < 1e-7) return; if (mk._anim) cancelAnimationFrame(mk._anim); const t0 = performance.now(), D = 900;
    const st = t => { const k = Math.min(1, (t - t0) / D), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; mk.setLatLng([a.lat + (ll[0] - a.lat) * e, a.lng + (ll[1] - a.lng) * e]); if (k < 1) mk._anim = requestAnimationFrame(st); };
    if (Math.abs(a.lat - ll[0]) + Math.abs(a.lng - ll[1]) > .05) mk.setLatLng(ll); else mk._anim = requestAnimationFrame(st); };
  function mapUpdate() {
    if (!S.paired) return;
    const a = pos('me'), b = pos('them');
    const showMe = a || (S.myPos && S.myPos.lat != null ? S.myPos : null), showThem = b || (S.themPos && S.themPos.lat != null ? S.themPos : null);
    const meH = pinHtml(S.me, S.photoMe, 'var(--pri)', label(S.me || 'Você', a, 'me'), !a, 'me'), thH = pinHtml(S.them, S.photoThem, 'var(--lil)', label(S.them, b, 'them'), !b, 'them');
    const tg0 = a && b && dist(a, b) < 150;
    if (showMe && !tg0) { if (!mMe) { mMe = L.marker([showMe.lat, showMe.lng], { icon: icon(meH), zIndexOffset: 500 }).addTo(LM); deco(mMe); mMe.on('click', () => { focusOn('me'); window.openProfile && setTimeout(() => openProfile('me'), 350); }); } else { slide(mMe, [showMe.lat, showMe.lng]); if (mMe._h !== meH) { mMe.setIcon(icon(meH)); deco(mMe); } } mMe._h = meH; } else if (mMe) { LM.removeLayer(mMe); mMe = null; }
    if (showThem && !tg0) { if (!mThem) { mThem = L.marker([showThem.lat, showThem.lng], { icon: icon(thH), zIndexOffset: 600 }).addTo(LM); deco(mThem); mThem.on('click', () => { focusOn('them'); window.openProfile && setTimeout(() => openProfile('them'), 350); }); } else { slide(mThem, [showThem.lat, showThem.lng]); if (mThem._h !== thH) { mThem.setIcon(icon(thH)); deco(mThem); } } mThem._h = thH; } else if (mThem) { LM.removeLayer(mThem); mThem = null; }
    if (line) { LM.removeLayer(line); line = null; } if (dMark) { LM.removeLayer(dMark); dMark = null; }
    const together = a && b && dist(a, b) < 150;
    if (together) { [mMe, mThem].forEach(mk => mk && LM.removeLayer(mk)); mMe = mThem = null;
      const mid = [(a.lat + b.lat) / 2, (a.lng + b.lng) / 2], pl = placeAt({ lat: mid[0], lng: mid[1] });
      /* juntinhos também mostra a moldura do Gatchan de cada um */
      const av = (n, ph, col, w) => { const fr = eqOf(w).fr; return fr && window.GFR ? `<div class="gfr v3 dfr" data-w="${w}">${GFR.frame(fr, 56, (n || '?').charAt(0).toUpperCase(), ph)}</div>` : `<div class="pin" data-w="${w}" style="background-color:${col};${ph ? `background-image:url(${ph})` : ''}">${ph ? '' : esc((n || '?').charAt(0).toUpperCase())}</div>`; };
      const h = `<div class="lduo"><div class="lab">Juntinhos · ${esc(pl ? pl.n : (a.addr || '').split(' · ')[0] || 'por aí')}</div><div class="row2">${av(S.me, S.photoMe, 'var(--pri)', 'me')}<div class="hz">${ic('heartf', '#E6336E', 20)}</div>${av(S.them, S.photoThem, 'var(--lil)', 'them')}</div>${window.musPin ? musPin('me', S.me) + musPin('them', S.them) : ''}</div>`;
      if (!duo) { duo = L.marker(mid, { icon: icon(h), zIndexOffset: 700 }).addTo(LM); duo.on('click', e => { /* juntinhos: toca na foto de um dos dois e abre o perfil dele; no resto abre o do parceiro */ const t = e.originalEvent && e.originalEvent.target, pn = t && t.closest && t.closest('[data-w]'); focusOn('duo'); window.openProfile && setTimeout(() => openProfile(pn ? pn.getAttribute('data-w') : 'them'), 350); }); deco(duo); } else { slide(duo, mid); if (duo._h !== h) { duo.setIcon(icon(h)); deco(duo); } } duo._h = h; }
    else if (duo) { LM.removeLayer(duo); duo = null; }
    if (a && b && !together) { const d = dist(a, b); line = L.polyline([[a.lat, a.lng], [b.lat, b.lng]], { className: 'mt-dash', color: '#C2185B', weight: 3, dashArray: '6 8', opacity: .8 }).addTo(LM);
      dMark = L.marker([(a.lat + b.lat) / 2, (a.lng + b.lng) / 2], { icon: icon(`<div class="ldist">${d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km'}</div>`), interactive: false }).addTo(LM); }
    plMarks.forEach(m => LM.removeLayer(m)); plMarks = [];
    (S.places || []).forEach(p => { if (p.lat == null) return; const t = (window.PLTYPES || []).find(x => x[0] === p.t) || ['star', '', '#7A5A74'];
      plMarks.push(L.marker([p.lat, p.lng], { icon: icon(`<div class="plp${window.plOpen === p.id ? ' open' : ''}" data-pl="${p.id}"><i class="pld" style="background:${t[2]}"></i><div class="ic" style="background:${t[2]}">${ic(t[0], '#fff', 16)}</div><b>${esc(p.n)}</b></div>`), zIndexOffset: window.plOpen === p.id ? 500 : -100 }).on('click', () => plToggle(p.id)).addTo(LM)); });
    const n = (a ? 1 : 0) + (b ? 1 : 0), key = [a, b].map(p => p ? p.lat.toFixed(4) + ',' + p.lng.toFixed(4) : '-').join('|');
    if (cur === 'home' && (n > fitted || key !== lastKey)) { const first = n > fitted; fitted = Math.max(fitted, n); lastKey = key;
      if (first || follow === 'both') fit(!first); else if (follow === 'me' || follow === 'them') { const p = pos(follow); if (p) LM.panTo([p.lat, p.lng], { animate: true }); } else if (follow === 'duo' && duo) LM.panTo(duo.getLatLng()); }
    if (window.CLOUD && $('batLine')) { const tp = S.themPos || {}; $('batLine').textContent = tp.bat ? S.them + ': ' + tp.bat + (tp.chg ? ' carregando' : ' de bateria') : ''; }
  }
  function fit(soft) { follow = 'both'; updBoth(); LM.invalidateSize(); const sz = LM.getSize(); if (sz.x < 120 || sz.y < 200) { clearTimeout(fit._t); fit._t = setTimeout(() => fit(soft), 250); return; } const pts = [pos('me'), pos('them')].filter(Boolean).map(p => [p.lat, p.lng]); if (pts.length === 2) { const tp = Math.min(150, sz.y * .3), bt = sz.y > 700 ? 300 : 40; LM.fitBounds(pts, { paddingTopLeft: [60, tp], paddingBottomRight: [60, bt], maxZoom: 16, animate: !!soft }); } else if (pts.length) LM.setView(pts[0], 15); }
  window.mapUpdate = mapUpdate; window.mapFit = fit;

  const cb = map.querySelector('[aria-label="Centralizar"]'); if (cb) cb.onclick = () => { fit(); };
  let pickLL = null; LM.on('click', e => { if (S.placing) pickLL = e.latlng; });
  const oSave = window.plSave;
  window.plSave = function () { const n0 = (S.places || []).length, ll = pickLL || LM.getCenter(); const r = oSave.apply(this, arguments); if ((S.places || []).length > n0) { const p = S.places[S.places.length - 1]; p.lat = ll.lat; p.lng = ll.lng; save(); mapUpdate(); } pickLL = null; return r; };
  const oStart = window.plStart; window.plStart = function () { oStart.apply(this, arguments); const h = $('plHint'); if (h) setTimeout(() => { const s = h.querySelector('span'); if (s) s.textContent = 'Arrasta o mapa e toca onde fica o lugar'; }, 30); };

  const prev = window.renderExtra2;
  let wasHome = false;
  const reopen = () => { setTimeout(() => { try { LM.invalidateSize(); mapUpdate(); fit(false); } catch (e) { window.logErr && logErr('mapa', e); } }, 120); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && cur === 'home') reopen(); });
  window.renderExtra2 = function () { try { prev && prev(); } catch (e) { window.logErr && logErr('extra4b', e); } const nowHome = cur === 'home'; if (nowHome && !wasHome) reopen(); wasHome = nowHome; if (cur === 'home') { setTimeout(() => { try { LM.invalidateSize(); mapUpdate(); } catch (e) { window.logErr && logErr('mapa', e); } }, 60); } };
  setTimeout(() => { if (cur === 'home') reopen(); }, 700);
  setInterval(() => { if (cur === 'home') try { mapUpdate(); } catch (e) { window.logErr && logErr('mapa', e); } }, 60000);
})();
