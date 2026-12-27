/* ===== Fotos fora do estado principal, backup das memórias e aviso de sincronização =====
   - Fotos da Nossa História viram "mt:<id>": ficam no IndexedDB do celular e num documento próprio na nuvem
     (couples/{cid}/media/{id}). Assim o armazenamento local não enche e cada momento fica leve.
   - Exportar: um álbum em HTML (abre em qualquer navegador) + um arquivo de backup .json que dá pra importar de volta. */
(function () {
  const $ = id => document.getElementById(id);
  /* ---------- IndexedDB ---------- */
  let dbp = null;
  const idb = () => dbp || (dbp = new Promise((ok, no) => { try { const r = indexedDB.open('mt_media', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }));
  const iget = k => idb().then(d => new Promise(ok => { const q = d.transaction('m').objectStore('m').get(k); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); })).catch(() => null);
  const iput = (k, v) => idb().then(d => new Promise(ok => { const t = d.transaction('m', 'readwrite'); t.objectStore('m').put(v, k); t.oncomplete = () => ok(true); t.onerror = () => ok(false); })).catch(() => false);
  const mem = {}, loading = {};
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i += 7) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + s.length.toString(36); };

  async function load(id) { if (mem[id]) return mem[id]; if (loading[id]) return loading[id];
    return loading[id] = (async () => { let v = await iget(id);
      if (!v && window.CDB && CDB.cid()) { try { const s = await CDB.F.getDoc(CDB.D('couples', CDB.cid(), 'media', id)); if (s.exists()) { v = s.data().d; iput(id, v); } } catch (e) {} }
      if (v) { mem[id] = v; fill(id); } delete loading[id]; return v; })(); }
  function fill(id) { document.querySelectorAll('[data-mt="mt:' + id + '"]').forEach(el => { if (el.tagName === 'IMG') el.src = mem[id]; else el.style.backgroundImage = 'url(' + mem[id] + ')'; }); }
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  window.mtStore = d => store(d); window.mtLoad = u => u && u.startsWith && u.startsWith('mt:') ? load(u.slice(3)) : Promise.resolve(u);
  window.mtSrc = u => { if (!u || typeof u !== 'string' || !u.startsWith('mt:')) return u; const id = u.slice(3); if (mem[id]) return mem[id]; load(id); return BLANK; };
  window.mtHydrate = (root) => { (root || document).querySelectorAll('[data-mt]').forEach(el => { const u = el.getAttribute('data-mt'); if (u && u.startsWith('mt:')) { const id = u.slice(3); if (mem[id]) fill(id); else load(id); } }); };
  async function store(dataUrl) { const id = hash(dataUrl); mem[id] = dataUrl; await iput(id, dataUrl);
    if (window.CDB && CDB.cid()) { try { await CDB.F.setDoc(CDB.D('couples', CDB.cid(), 'media', id), { d: dataUrl, at: Date.now() }); } catch (e) { S.mtPend = S.mtPend || []; if (S.mtPend.indexOf(id) < 0) S.mtPend.push(id); } }
    return 'mt:' + id; }

  /* ---------- as telas passam a resolver as fotos ---------- */
  const obs = new MutationObserver(ms => { ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return;
    const imgs = n.tagName === 'IMG' ? [n] : n.querySelectorAll ? n.querySelectorAll('img[src^="mt:"]') : []; [...imgs].forEach(im => { const u = im.getAttribute('src'); if (u && u.startsWith('mt:')) { im.setAttribute('data-mt', u); im.src = mtSrc(u); } });
    if (n.querySelectorAll) n.querySelectorAll('[style*="url(mt:"]').forEach(el => { const m2 = el.getAttribute('style').match(/url\((mt:[^)]+)\)/); if (m2) { el.setAttribute('data-mt', m2[1]); el.style.backgroundImage = 'url(' + mtSrc(m2[1]) + ')'; } }); })); });
  obs.observe(document.body, { childList: true, subtree: true });
  /* src definido por código (visualizador de foto) */
  const oPh = window.phOpen; if (typeof oPh === 'function') window.phOpen = function () { const r = oPh.apply(this, arguments); const im = $('phImg'); if (im) { const u = im.getAttribute('src'); if (u && u.startsWith('mt:')) { im.setAttribute('data-mt', u); im.src = mtSrc(u); } } return r; };
  const oNav = window.phNav; if (typeof oNav === 'function') window.phNav = function () { const r = oNav.apply(this, arguments); const im = $('phImg'); if (im) { const u = im.getAttribute('src'); if (u && u.startsWith('mt:')) { im.setAttribute('data-mt', u); im.src = mtSrc(u); } } return r; };
  /* editar um momento: as fotos voltam como imagem de verdade pra prévia */
  const oSet = window.__hsSet; if (typeof oSet === 'function') window.__hsSet = a => { Promise.all((a || []).map(u => u && u.startsWith && u.startsWith('mt:') ? load(u.slice(3)).then(v => v || u) : u)).then(r => oSet(r)); };

  /* ---------- migração: fotos em base64 dentro dos momentos viram mt: ---------- */
  let migrating = false;
  async function migrate() { if (migrating) return; const L = S.stories || []; if (!L.some(s => (s.ph || []).some(u => typeof u === 'string' && u.startsWith('data:')))) return;
    if (window.CLOUD && !(window.CDB && CDB.cid())) return; migrating = true;
    try { for (const s of L) { if (!s.ph) continue; for (let i = 0; i < s.ph.length; i++) { const u = s.ph[i]; if (typeof u === 'string' && u.startsWith('data:')) s.ph[i] = await store(u); } }
      save(); } catch (e) { window.logErr && logErr('midia', e); } migrating = false; }
  async function retry() { const p = (S.mtPend || []).slice(); if (!p.length || !(window.CDB && CDB.cid()) || !navigator.onLine) return; for (const id of p) { const v = mem[id] || await iget(id); if (!v) continue; try { await CDB.F.setDoc(CDB.D('couples', CDB.cid(), 'media', id), { d: v, at: Date.now() }); S.mtPend = S.mtPend.filter(x => x !== id); } catch (e) {} } save(); }
  setInterval(() => { migrate(); retry(); }, 15000); setTimeout(migrate, 4000);
  const oSave = window.hsSave; if (typeof oSave === 'function') window.hsSave = function () { const r = oSave.apply(this, arguments); setTimeout(migrate, 300); return r; };

  /* ---------- exportar / importar ---------- */
  const dl = (name, mime, text) => { const b64 = btoa(unescape(encodeURIComponent(text)));
    if (window.Android && Android.saveFile) { const p = Android.saveFile(name, mime, b64); toast(p ? 'Salvo em ' + p : 'Não consegui salvar'); return; }
    const a = document.createElement('a'); a.href = 'data:' + mime + ';base64,' + b64; a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('Baixando ' + name); };
  const esc2 = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  async function photos(arr) { const out = []; for (const u of arr || []) out.push(typeof u === 'string' && u.startsWith('mt:') ? (await load(u.slice(3))) || '' : u); return out.filter(Boolean); }
  window.mtExport = async () => { toast('Juntando as memórias…');
    const st = []; for (const s of (S.stories || []).slice().sort((a, b) => (a.d || '').localeCompare(b.d || ''))) st.push(Object.assign({}, s, { ph: await photos(s.ph) }));
    const caps = []; for (const c of (S.caps || [])) caps.push(Object.assign({}, c, c.ph ? { ph: (await photos([c.ph]))[0] || '' } : {}));
    const data = { app: 'Meu Tchan', v: 1, em: new Date().toISOString(), casal: { me: S.me, them: S.them, start: S.start }, stories: st, dates: S.dates || [], lists: S.lists || [], places: S.places || [], reqs: S.reqs || [], moodLog: S.moodLog || {}, sleepLog: S.sleepLog || {}, together: S.together || {}, dtMine: S.dtMine || {}, caps, fotoDia: S.fotoDia || {} };
    const day = new Date().toISOString().slice(0, 10);
    dl('meu-tchan-backup-' + day + '.json', 'application/json', JSON.stringify(data));
    const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nossa História · ${esc2(S.me)} & ${esc2(S.them)}</title>
<style>body{margin:0;font-family:system-ui,sans-serif;background:#FFF5F8;color:#3A2140}header{padding:40px 20px 20px;text-align:center}h1{margin:0;font-size:30px}p.s{opacity:.7}main{max-width:680px;margin:0 auto;padding:0 16px 60px}
article{background:#fff;border-radius:22px;padding:18px;margin:16px 0;box-shadow:0 6px 20px rgba(160,40,90,.08)}article h2{margin:0 0 4px;font-size:20px}time{font-size:13px;opacity:.6;font-weight:700}article p{white-space:pre-wrap;line-height:1.55}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}.g img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:14px}</style>
<header><h1>Nossa História</h1><p class="s">${esc2(S.me)} & ${esc2(S.them)} · juntos desde ${esc2(S.start || '')} · exportado em ${new Date().toLocaleDateString('pt-BR')}</p></header><main>
${st.map(s => `<article><time>${esc2(s.d ? s.d.split('-').reverse().join('/') : '')}</time><h2>${esc2(s.t)}</h2><p>${esc2(s.x)}</p>${s.ph && s.ph.length ? `<div class="g">${s.ph.map(u => `<img src="${u}" alt="">`).join('')}</div>` : ''}</article>`).join('') || '<p>Nenhum momento guardado ainda.</p>'}
</main></html>`;
    setTimeout(() => dl('nossa-historia-' + day + '.html', 'text/html', html), 900); };
  window.mtImport = inp => { const f = inp.files && inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { try { const d = JSON.parse(r.result); if (d.app !== 'Meu Tchan') throw 0;
      let n = 0; const ids = new Set((S.stories || []).map(s => String(s.id)));
      for (const s of d.stories || []) { if (ids.has(String(s.id))) continue; const ph = []; for (const u of s.ph || []) ph.push(u && u.startsWith('data:') ? await store(u) : u); (S.stories = S.stories || []).push(Object.assign({}, s, { ph })); n++; }
      ['dates', 'places', 'reqs'].forEach(k => { const have = new Set((S[k] || []).map(x => String(x.id || JSON.stringify(x)))); (d[k] || []).forEach(x => { if (!have.has(String(x.id || JSON.stringify(x)))) { (S[k] = S[k] || []).push(x); n++; } }); });
      ['moodLog', 'sleepLog', 'together', 'dtMine'].forEach(k => { S[k] = Object.assign({}, d[k] || {}, S[k] || {}); });
      save(); render(); toast(n ? n + ' itens recuperados do backup' : 'Nada novo nesse backup'); } catch (e) { toast('Esse arquivo não é um backup do Meu Tchan'); } }; r.readAsText(f); inp.value = ''; };
  { const w = document.querySelector('[onclick="go(\'widgets\')"]'); if (w && !$('mnBak')) w.insertAdjacentHTML('afterend', `<button class="li" id="mnBak" style="width:100%;border:0;background:none;color:var(--fg);padding:0;text-align:left" onclick="mtExport()"><span style="flex:1">Exportar nossas memórias<br><span class="mut" style="font-size:12px">Álbum da Nossa História + arquivo de backup</span></span><span class="mut">›</span></button>
      <label class="li" id="mnImp" style="cursor:pointer"><span style="flex:1">Restaurar de um backup</span><input type="file" accept="application/json,.json" style="display:none" onchange="mtImport(this)"><span class="mut">›</span></label>`); }

  /* ---------- aviso de internet / sincronização ---------- */
  document.body.insertAdjacentHTML('beforeend', '<div id="syncPill" role="status" aria-live="polite"></div>');
  const css = document.createElement('style'); css.textContent = '#syncPill{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 8px);transform:translate(-50%,-140%);transition:transform .35s cubic-bezier(.2,.9,.3,1.2);z-index:9500;background:#2B2233;color:#fff;font-weight:800;font-size:13px;padding:8px 14px;border-radius:20px;box-shadow:0 6px 18px rgba(0,0,0,.25);display:flex;align-items:center;gap:8px;white-space:nowrap}#syncPill:empty{display:none}#syncPill.on{transform:translate(-50%,0)}#syncPill i{width:8px;height:8px;border-radius:50%;background:#F5C26B}#syncPill.ok i{background:#5BD6A0}#syncPill.off i{background:#FF6B8A}'; document.head.appendChild(css);
  let pT = null; const pill = (t, cls, ms) => { const p = $('syncPill'); p.className = 'on ' + (cls || ''); p.innerHTML = '<i></i>' + t; clearTimeout(pT); if (ms) pT = setTimeout(() => p.classList.remove('on'), ms); };
  window.addEventListener('offline', () => pill('Sem internet · o que você fizer sincroniza depois', 'off'));
  window.addEventListener('online', async () => { pill('Sincronizando…'); try { if (window.CDB && CDB.F.waitForPendingWrites) await Promise.race([CDB.F.waitForPendingWrites(CDB.db), new Promise(r => setTimeout(r, 15000))]); } catch (e) {} retry(); pill('Tudo sincronizado', 'ok', 2200); });
  if (!navigator.onLine) setTimeout(() => pill('Sem internet · o que você fizer sincroniza depois', 'off'), 1500);
})();
