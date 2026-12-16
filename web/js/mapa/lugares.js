/* Meu Tchan – parte 3: lugares no mapa */
(function () {
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BACKB = '<button class="back" onclick="back()" aria-label="Voltar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>';
const TYPES = [['home', 'Casa', '#E6336E'], ['briefcase', 'Trabalho', '#6A3FD0'], ['school', 'Facul', '#1F6FB5'], ['gym', 'Academia', '#1C7A44'], ['cart', 'Mercado', '#B4610E'], ['family', 'Família', '#C2185B'], ['heart', 'Nosso lugar', '#E6336E'], ['star', 'Outro', '#7A5A74']];
const tp = k => TYPES.find(t => t[0] === k) || TYPES[7]; window.PLTYPES = TYPES;

document.getElementById('tabbar').insertAdjacentHTML('beforebegin', `<section class="screen" id="lugares" style="gap:14px">
  <div class="top" style="margin:0">${BACKB}<h1>Lugares no mapa</h1></div>
  <div class="mut" style="font-size:14px">Marquem casa, trabalho, facul e o que quiserem. Quando alguém estiver num desses lugares, o mapa mostra o nome dele.</div>
  <button class="btn" onclick="plStart()" style="display:flex;align-items:center;justify-content:center;gap:8px">${ic('plus', '#fff', 20)} Adicionar lugar no mapa</button>
  <div class="col" id="plList"></div>
  <div class="mut" style="font-size:11px">No protótipo o mapa é ilustrativo. Na versão final cada lugar vira um ponto de GPS com raio, e o app avisa quando alguém chega ou sai.</div></section>`);
document.body.insertAdjacentHTML('beforeend', `<div class="modal" id="mPlace" onclick="if(event.target===this)plCancel()"><div class="box col"><h2>Novo lugar</h2>
  <label class="lb">Nome<input class="field" id="plName" placeholder="Ex.: Casa da vó"></label>
  <div class="mut" style="font-size:12px;font-weight:800">Tipo</div><div class="grid4" id="plTypes"></div>
  <div class="row"><button class="btn sec" onclick="plCancel()">Cancelar</button><button class="btn" onclick="plSave()">Salvar lugar</button></div></div></div>`);
const map = $('map');
map.insertAdjacentHTML('beforeend', '<div id="plLayer" style="position:absolute;inset:0;pointer-events:none"></div><div id="plHint" style="display:none;position:absolute;left:16px;right:16px;top:calc(env(safe-area-inset-top) + 76px);background:#2B1B2E;color:#fff;border-radius:16px;padding:10px 12px;font-size:13px;font-weight:800;z-index:6;align-items:center;gap:8px"></div>');
const col = map.querySelector('[style*="flex-direction:column;gap:10px"]');
if (col) col.insertAdjacentHTML('beforeend', `<button class="mbtn" onclick="go('lugares')" aria-label="Lugares no mapa">${ic('pin', '#C2185B', 20)}</button>`);
const st = document.createElement('style');
/* lugar no mapa: só uma bolinha da cor do tipo; tocando, abre o pino com o ícone e o nome */
window.plToggle = id => { window.plOpen = window.plOpen === id ? null : id; document.querySelectorAll('.plp').forEach(e => e.classList.toggle('open', String(e.dataset.pl) === String(window.plOpen))); try { window.mapUpdate && mapUpdate(); } catch (e) {} };
st.textContent = `.plp .pld{display:block;width:14px;height:14px;border-radius:50%;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.25);transform:translateY(7px);cursor:pointer}
.plp:not(.open) .ic,.plp:not(.open) b{display:none}.plp.open .pld{display:none}.plp.open{animation:plIn .18s ease}@keyframes plIn{from{transform:translate(-50%,-100%) scale(.6)}to{transform:translate(-50%,-100%) scale(1)}}
.plp{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:2px}
.plp-old{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:2px}
.plp .ic{width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:2.5px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.2)}
.plp .ic svg{transform:rotate(45deg)}.plp b{background:rgba(255,255,255,.95);color:#2B1B2E;border-radius:8px;padding:2px 6px;font-size:10px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.12)}
#map.placing{cursor:crosshair}#map.placing #mapsvg{opacity:.75}`;
document.head.appendChild(st);

let tmp = null, tmpType = 'home';
window.plStart = () => { S.placing = true; stack = []; show('home'); };
window.plCancel = () => { S.placing = false; tmp = null; closeModal(); render(); };
map.addEventListener('click', e => {
  if (!S.placing || e.target.closest('button') || e.target.closest('#plHint')) return;
  const r = map.getBoundingClientRect(); tmp = { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 };
  $('plName').value = ''; tmpType = 'home'; renderTypes(); openModal('mPlace'); setTimeout(() => $('plName').focus(), 50);
});
window.plType = k => { tmpType = k; renderTypes(); };
function renderTypes() { $('plTypes').innerHTML = TYPES.map(([k, l, c]) => `<button onclick="plType('${k}')" style="border:2px solid ${tmpType === k ? c : 'transparent'};background:var(--field);border-radius:14px;padding:8px 2px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;font-weight:800;color:var(--fg)">${ic(k, c, 22)}${l}</button>`).join(''); }
window.plSave = () => { const n = $('plName').value.trim() || tp(tmpType)[1]; if (!tmp) return; S.places = S.places || []; S.places.push({ id: Date.now(), n, t: tmpType, x: tmp.x, y: tmp.y }); S.placing = false; tmp = null; save(); closeModal(); render(); toast(n + ' marcado no mapa'); };
window.plDel = id => ask('Tirar esse lugar do mapa?', false, () => { S.places = (S.places || []).filter(p => p.id !== id); save(); render(); });
window.plMove = id => { S.places = (S.places || []).filter(p => p.id !== id); save(); plStart(); };

const near = (ax, ay) => { let best = null, bd = 9; (S.places || []).forEach(p => { const d = Math.hypot(p.x - ax, (p.y - ay) * 0.7); if (d < bd) { bd = d; best = p; } }); return best; };
function renderPlaces() {
  const P = S.places || [];
  $('plLayer').innerHTML = P.map(p => { const [k, , c] = tp(p.t); return `<div class="plp${window.plOpen === p.id ? ' open' : ''}" data-pl="${p.id}" onclick="plToggle(${JSON.stringify(p.id)})" style="left:${p.x}%;top:${p.y}%;pointer-events:auto"><i class="pld" style="background:${c}"></i><div class="ic" style="background:${c}">${ic(k, '#fff', 16)}</div><b>${esc(p.n)}</b></div>`; }).join('');
  map.classList.toggle('placing', !!S.placing);
  const h = $('plHint'); h.style.display = S.placing ? 'flex' : 'none';
  h.innerHTML = `${ic('pin', '#FF8FB3', 18)}<span style="flex:1">Toca no mapa onde fica o lugar</span><button onclick="plCancel()" style="border:0;background:#4A2A4A;color:#fff;border-radius:10px;height:32px;padding:0 10px;font-weight:800">Cancelar</button>`;
  if (S.placing && $('songPill')) $('songPill').style.display = 'none';
  const pm = near(30, 72), pt = near(66, 42);
  if (pm) $('labMe').textContent = (S.me || 'Você') + ' · ' + pm.n + ' · há 1h 23min';
  if (pt && S.themLoc !== false) $('labThem').textContent = S.them + ' · ' + pt.n + ' · há 2h 10min';
  $('plList').innerHTML = P.map(p => { const [k, l, c] = tp(p.t); return `<div class="card row" style="padding:12px 14px"><span style="width:40px;height:40px;border-radius:12px;background:${c}22;display:flex;align-items:center;justify-content:center">${ic(k, c, 22)}</span><div style="flex:1"><div style="font-size:15px;font-weight:900">${esc(p.n)}</div><div class="mut" style="font-size:12px">${l}</div></div><button class="chip" style="border:0;background:var(--soft);color:var(--pri2);padding:8px 10px" onclick="plMove(${p.id})">Mover</button><button onclick="plDel(${p.id})" aria-label="Apagar" style="border:0;background:none;color:var(--mut2);width:36px;height:36px">✕</button></div>`; }).join('') || '<div class="card mut" style="text-align:center">Nenhum lugar ainda. Começa marcando a casa de vocês!</div>';
}
const prev = window.renderExtra2;
window.renderExtra2 = function () { try { prev(); } catch (e) { window.logErr && logErr('extra2', e); } try { renderPlaces(); } catch (e) { window.logErr && logErr('lugares', e); } const tb = $('tabbar'); if (tb) tb.style.display = cur === 'dormir' ? 'none' : ''; };
if (S.logged && S.paired) render();
})();
