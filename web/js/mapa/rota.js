/* ===== "Estou a caminho" com rota de verdade =====
   Botãozinho de carro no canto do mapa → abre um cartão com o tempo, a distância e os atalhos pro Waze / Google Maps.
   Rota pelas ruas: serviço gratuito OSRM (dados do OpenStreetMap; não considera trânsito).
   A rota só aparece enquanto alguém está a caminho. Quem vai calcula e publica a rota junto com o "a caminho";
   o outro desenha a mesma rota. Quando chega, para ou passa de 4h, o mapa volta ao normal. */
(function () {
  const $ = id => document.getElementById(id);
  const OSRM = ['https://router.project-osrm.org/route/v1/driving/', 'https://routing.openstreetmap.de/routed-car/route/v1/driving/'];
  const R0 = 6371000, rad = Math.PI / 180;
  const dist = (a, b) => { if (!a || !b || a.lat == null || b.lat == null) return null; const x = (b.lat - a.lat) * rad, y = (b.lng - a.lng) * rad, q = Math.sin(x / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(y / 2) ** 2; return 2 * R0 * Math.asin(Math.sqrt(q)); };
  const kmTxt = m => m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(m < 10000 ? 1 : 0).replace('.', ',') + ' km';
  const minTxt = m => m < 60 ? Math.max(1, Math.round(m)) + ' min' : Math.floor(m / 60) + 'h' + String(Math.round(m % 60)).padStart(2, '0');
  const P = p => p ? { lat: p[0], lng: p[1] } : null;

  async function fetchRoute(a, b) {
    for (const base of OSRM) {
      try { const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 12000);
        const r = await fetch(base + a.lng + ',' + a.lat + ';' + b.lng + ',' + b.lat + '?overview=full&geometries=geojson', { signal: ctl.signal }); clearTimeout(tm);
        if (!r.ok) continue; const j = await r.json(), rt = j.routes && j.routes[0]; if (!rt || !rt.geometry) continue;
        return { d: rt.distance, s: rt.duration, c: rt.geometry.coordinates.map(([x, y]) => [+y.toFixed(5), +x.toFixed(5)]), at: Date.now(), from: { lat: a.lat, lng: a.lng }, to: { lat: b.lat, lng: b.lng } };
      } catch (e) {}
    }
    return null;
  }
  /* até ~140 pontos pra caber no aviso que vai pra nuvem */
  const slim = c => { if (c.length <= 140) return c; const k = c.length / 139, o = []; for (let i = 0; i < 139; i++) o.push(c[Math.floor(i * k)]); o.push(c[c.length - 1]); return o; };
  /* onde a pessoa está na rota: índice do ponto mais perto e a distância até ele */
  function along(c, p) { let bi = 0, bd = Infinity; for (let i = 0; i < c.length; i++) { const d = dist(p, P(c[i])); if (d < bd) { bd = d; bi = i; } } let rest = 0; for (let i = bi; i < c.length - 1; i++) rest += dist(P(c[i]), P(c[i + 1])); return { i: bi, off: bd, rest }; }

  /* ---------- quem está indo: calcula e mantém a rota ---------- */
  let mine = null, busy = false;
  async function refreshMine(force) {
    const e = S.etaMe; if (!e || !e.on) { mine = null; return; }
    const from = e.demo ? e.from : S.myPos, to = e.to; if (!from || from.lat == null || !to) return;
    const stale = !mine || force || Date.now() - mine.at > 5 * 6e4 || dist(mine.to, to) > 150 || along(mine.c, from).off > 200;
    if (!stale || busy) return; busy = true; const r = await fetchRoute(from, to); busy = false;
    if (r) { r.c = slim(r.c); mine = r; try { window.etaPub && etaPub(true); } catch (x) {} draw(); paint(); }
  }
  /* tempo e distância que faltam pela rota (usado no aviso pro outro e nos cartões) */
  window.mtRouteNow = () => { const e = S.etaMe; if (!mine || !e || !e.on) return null; const p = e.demo ? e.from : S.myPos; if (!p || p.lat == null) return null;
    const a = along(mine.c, p), frac = mine.d ? Math.min(1, a.rest / mine.d) : 1; return { d: a.rest + a.off, min: mine.s * frac / 60, r: mine.c }; };

  /* ---------- desenho no mapa ---------- */
  let layer = null, sig = '', fitted = '';
  function activeRoute() {
    const e = S.etaMe; if (e && e.on && mine) return { c: mine.c, who: 'me', key: 'me' + e.at };
    const t = S.themEta; if (t && t.on && t.r && t.r.length > 1 && Date.now() - (t.ts || t.at || 0) < 15 * 6e4) return { c: t.r, who: 'them', key: 'th' + t.at };
    return null; }
  function draw() { const M = window.LMAP; if (!M || !window.L) return; const a = activeRoute(), s = a ? a.key + a.c.length + JSON.stringify(a.c[0]) : '';
    document.documentElement.classList.toggle('mtRoute', !!a);
    if (s === sig) return; sig = s; if (layer) { M.removeLayer(layer); layer = null; } if (!a) return;
    layer = L.layerGroup([L.polyline(a.c, { color: '#fff', weight: 10, opacity: .95, interactive: false }), L.polyline(a.c, { color: a.who === 'me' ? '#E6336E' : '#2F80D8', weight: 6, opacity: 1, interactive: false, lineCap: 'round' }),
      L.circleMarker(a.c[a.c.length - 1], { radius: 7, color: '#fff', weight: 3, fillColor: a.who === 'me' ? '#E6336E' : '#2F80D8', fillOpacity: 1, interactive: false })]).addTo(M);
    if (fitted !== a.key) { fitted = a.key; try { M.fitBounds(L.latLngBounds(a.c), { padding: [70, 70] }); } catch (e) {} } }

  /* ---------- botão e cartão ---------- */
  let open = false, preview = null, pvBusy = false;
  const CAR = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 16v-3.2l1.9-4.1A2 2 0 0 1 7.2 7.5h7.4a2 2 0 0 1 1.5.7l3 3.6h.9A1.5 1.5 0 0 1 21.5 13.3V16h-2"/><path d="M8.5 16h6.6"/><path d="M5.5 11.8h13"/><circle cx="7" cy="16.3" r="1.9"/><circle cx="17" cy="16.3" r="1.9"/></svg>';
  const destOf = () => { const e = S.etaMe; if (e && e.on) return e.to; const t = S.themPos; return t && t.lat != null && !t.paused ? t : null; };
  window.rtOpen = v => { open = v == null ? !open : v; if (open) { const a = S.myPos, b = destOf(); if (!(S.etaMe && S.etaMe.on) && a && a.lat != null && b && (!preview || Date.now() - preview.at > 3 * 6e4) && !pvBusy) { pvBusy = true; fetchRoute(a, b).then(r => { pvBusy = false; preview = r; paint(); }); } } paint(); };
  window.rtNav = app => { const b = destOf(); if (!b) { toast('Precisa da localização de ' + (S.them || 'teu amor')); return; }
    const u = app === 'waze' ? `https://waze.com/ul?ll=${b.lat},${b.lng}&navigate=yes` : `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}&travelmode=driving`;
    try { if (window.Android && Android.openUrl) { Android.openUrl(u); return; } } catch (e) {} window.open(u, '_blank'); };
  window.rtGo = () => { try { etaToggle(); } catch (e) {} setTimeout(() => refreshMine(true), 300); setTimeout(() => { open = false; paint(); }, 2500); };
  function paint() { const home = $('home'); if (!home) return;
    let w = $('rtW'); if (!w) { home.insertAdjacentHTML('beforeend', '<div id="rtW"><button id="rtB" onclick="rtOpen()" aria-label="Estou a caminho"></button><div id="rtC"></div></div>'); w = $('rtW'); }
    const me = S.etaMe && S.etaMe.on, t = S.themEta, tOn = t && t.on && Date.now() - (t.ts || t.at || 0) < 15 * 6e4, th = esc(S.them || 'Teu amor');
    const R = me ? window.mtRouteNow() : null, mMin = me ? (R ? R.min : null) : null, mD = me ? (R ? R.d : dist(S.myPos, S.etaMe.to)) : null;
    const b = $('rtB'); b.className = (me ? 'go me' : tOn ? 'go th' : '') + (open ? ' op' : ''); b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.innerHTML = CAR + (me && mMin != null ? `<b>${minTxt(mMin)}</b>` : tOn && t.min != null ? `<b>${minTxt(t.min)}</b>` : '');
    const c = $('rtC'); c.style.display = open ? '' : 'none'; if (!open) return;
    const bar = p => `<span class="rt-pr"><i style="width:${Math.round(Math.max(.04, Math.min(1, p)) * 100)}%"></i></span>`;
    const nav = `<div class="rt-nav"><button onclick="rtNav('waze')"><span class="rt-wz">W</span>Abrir no Waze</button><button onclick="rtNav('gmaps')"><span class="rt-gm">G</span>Google Maps</button></div>`;
    let h = `<div class="rt-hd"><b>${me ? 'Você tá a caminho' : tOn ? th + ' tá vindo' : 'Ir até ' + th}</b><button class="rt-x" onclick="rtOpen(false)" aria-label="Fechar">✕</button></div>`;
    if (me) { const d0 = S.etaMe.d0 || (mine && mine.d) || mD; h += `<div class="rt-big">${mMin != null ? '~' + minTxt(mMin) : 'calculando…'}<small>${mD != null ? 'faltam ' + kmTxt(mD) : ''}</small></div>${d0 && mD != null ? bar(1 - mD / d0) : ''}
        <p class="rt-note">${th} tá vendo a tua rota e o tempo que falta.</p>${nav}<button class="rt-stop" onclick="etaToggle();rtOpen(false)">Parar</button>`; }
    else if (tOn) { const pr = t.d0 && t.d != null ? 1 - t.d / t.d0 : null; h += `<div class="rt-big">${t.min != null ? 'chega em ~' + minTxt(t.min) : 'saiu agora'}<small>${t.d != null ? 'faltam ' + kmTxt(t.d) : ''}</small></div>${pr != null ? bar(pr) : ''}<p class="rt-note"><span class="rt-live">AO VIVO</span> a rota azul no mapa é o caminho que ${th} tá fazendo.</p>`; }
    else { const b2 = destOf(); if (!b2 || !S.myPos || S.myPos.lat == null) h += `<p class="rt-note">Precisa das duas localizações ligadas pra calcular a rota.</p>`;
      else { const d = dist(S.myPos, b2); h += d < 200 ? `<p class="rt-note">Vocês já tão pertinho! 💞</p>` : `<div class="rt-big">${preview ? '~' + minTxt(preview.s / 60) + ' de carro' : 'calculando…'}<small>${preview ? kmTxt(preview.d) + ' pelas ruas' : kmTxt(d) + ' em linha reta'}</small></div>
          <button class="rt-cta" onclick="rtGo()">${CAR}Estou a caminho</button><p class="rt-note">Avisa ${th} e mostra a rota pra vocês dois. O tempo não considera trânsito: pra dirigir, usa o Waze ou o Google Maps.</p>${nav}`; } }
    c.innerHTML = h; }

  setInterval(() => { try { refreshMine(false); draw(); if ($('home') && $('home').classList.contains('on')) paint(); } catch (e) { window.logErr && logErr('rota', e); } }, 4000);
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = oR ? oR.apply(this, arguments) : null; try { paint(); draw(); } catch (e) {} return r; };

  const css = document.createElement('style');
  css.textContent = `
  html.mtRoute .mt-dash,html.mtRoute .ldist{display:none!important}
  #rtW{position:absolute;right:16px;top:calc(env(safe-area-inset-top) + 84px);z-index:460;display:none;flex-direction:column;align-items:flex-end;gap:10px;left:16px;pointer-events:none}
  html.mtOn #home.on #rtW{display:flex}#rtW>*{pointer-events:auto}
  #rtB{--rc:#2F80D8;height:52px;min-width:52px;border:2px solid var(--rc);border-radius:18px;background:var(--rc);color:#fff;box-shadow:0 6px 16px rgba(47,128,216,.35);display:flex;align-items:center;justify-content:center;gap:6px;padding:0 13px;font:inherit;transition:background .18s,color .18s,transform .12s}
  #rtB:active{transform:scale(.94)}#rtB b{font-size:15px;font-weight:900}#rtB.go{animation:rtP 1.6s infinite}#rtB.me{--rc:#E6336E;box-shadow:0 6px 16px rgba(230,51,110,.35)}
  #rtB.op{background:#fff;color:var(--rc);animation:none}
  @keyframes rtP{50%{box-shadow:0 0 0 8px rgba(47,128,216,.22)}}
  #rtC{width:100%;max-width:380px;background:var(--card);color:var(--fg);border-radius:24px;padding:16px;box-shadow:0 14px 34px rgba(60,20,60,.25);display:flex;flex-direction:column;gap:10px;animation:mtIn .2s ease}
  .rt-hd{display:flex;align-items:center;justify-content:space-between}.rt-hd b{font-size:18px}.rt-x{width:34px;height:34px;border-radius:50%;border:0;background:var(--soft);color:var(--pri2);font:inherit;font-weight:900}
  .rt-big{font-size:26px;font-weight:900;line-height:1.1;display:flex;flex-direction:column}.rt-big small{font-size:13px;font-weight:800;color:var(--mut);margin-top:2px}
  .rt-pr{display:block;height:8px;border-radius:8px;background:var(--soft);overflow:hidden}.rt-pr i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#E6336E,#2F80D8)}
  .rt-note{margin:0;font-size:12.5px;font-weight:700;color:var(--mut);line-height:1.4}.rt-live{background:#E53935;color:#fff;border-radius:6px;padding:1px 6px;font-size:10px;font-weight:900;margin-right:4px}
  .rt-cta{height:50px;border:0;border-radius:16px;background:var(--pri);color:#fff;font:inherit;font-weight:900;font-size:16px;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 4px 0 var(--pri2)}
  .rt-nav{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rt-nav button{height:44px;border:0;border-radius:14px;background:var(--soft);color:var(--fg);font:inherit;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center;gap:7px}
  .rt-wz,.rt-gm{width:22px;height:22px;border-radius:7px;color:#fff;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center}.rt-wz{background:#33CCFF;color:#04384A}.rt-gm{background:#34A853}
  .rt-stop{height:42px;border:0;border-radius:14px;background:none;color:#C62828;font:inherit;font-weight:900}`;
  document.head.appendChild(css);
})();
