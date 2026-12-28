/* ===== Ajustes: grupos de notificação + não perturbe, tela de permissões e central de privacidade ===== */
(function () {
  const $ = id => document.getElementById(id);
  const A = () => window.Android || null;
  const pref = (k, v) => { try { A() && Android.setPref && Android.setPref(k, v); } catch (e) {} };
  const BB = (document.querySelector('#desenho .top') || {}).firstElementChild ? document.querySelector('#desenho .top').firstElementChild.outerHTML : '';
  const sw = (id, on, fn) => `<button class="sw${on ? ' on' : ''}" id="${id}" onclick="${fn}" role="switch" aria-checked="${on}"></button>`;

  /* ---------- grupos de notificação ---------- */
  /* nível de cada grupo: 0 na hora, 1 no resumo, 2 só na aba Avisos. No Android fica em nv_<grupo> (PartnerNotif.java diz qual aviso é de qual grupo) */
  const GROUPS = [['carinho', 'Carinho', 'Miss U, reações, batimento, cápsulas e encontro surpresa', 0], ['chat', 'Chat', 'Mensagens novas', 0], ['lugares', 'Lugares e "a caminho"', 'Chegou, saiu e quanto falta pra chegar', 0], ['vez', 'Tua vez de jogar', 'Velha, jokenpô, forca, desenho pra adivinhar e recorde passado', 0],
    ['jogos', 'Outros jogos', 'Resultados, Deep Talk, roleta, Tchantarola e foto do dia', 1], ['nos', 'Coisas do casal', 'Pedidos, listas, datas, metas, potinho e Nossa História', 1], ['pets', 'Pets e fazendinha', 'O que rolou com a Lontrinha, o Tchamagotchi e a Cozy Farm', 1], ['leve', 'Ficou online', 'Quando teu amor abre o app', 2]];
  const NOMES = ['Na hora', 'Resumo', 'Só em Avisos'];
  S.ng = S.ng || {}; if (S.dnd === undefined) S.dnd = true;
  /* quem já tinha desligado um grupo continua com ele quieto; quem não usava avisos calmos continua recebendo tudo na hora */
  if (!S.nv) { S.nv = {}; const antigo = S.calmo === false; GROUPS.forEach(([k]) => { const v = { vez: 'jogos', pets: 'nos', leve: 'nos' }[k] || k; if (S.ng[v] === false) S.nv[k] = 2; else if (antigo) S.nv[k] = 0; }); }
  const nv = k => S.nv[k] == null ? GROUPS.find(g => g[0] === k)[3] : S.nv[k];
  window.mtNivel = nv;
  const syncPrefs = () => { GROUPS.forEach(([k]) => { try { A() && Android.setPrefStr && Android.setPrefStr('nv_' + k, String(nv(k))); } catch (e) {} }); ['carinho', 'chat', 'lugares', 'jogos', 'nos'].forEach(k => pref('g_' + k, k === 'jogos' ? nv('jogos') < 2 || nv('vez') < 2 : k === 'nos' ? nv('nos') < 2 || nv('pets') < 2 : nv(k) < 2)); pref('dnd', S.dnd !== false); pref('calmo', nv('jogos') > 0 || nv('nos') > 0); try { A() && Android.setPrefStr && Android.setPrefStr('resumoH', S.resumoH || '12:30,19:00,21:30'); } catch (e) {} pref('pBat', !S.priv || S.priv.bat !== false); pref('pSpd', !S.priv || S.priv.spd !== false); pref('pSono', !S.priv || S.priv.sono !== false); pref('pMus', !S.priv || S.priv.mus !== false); };
  window.nvT = (k, n) => { S.nv = Object.assign({}, S.nv, { [k]: n }); save(); syncPrefs(); drawNotif(); };
  window.dndT = () => { S.dnd = S.dnd === false; save(); syncPrefs(); drawNotif(); };
  window.calmoH = i => { const L = (S.resumoH || '12:30,19:00,21:30').split(','), OP = [['11:00', '12:30', '14:00'], ['17:00', '19:00', '20:00'], ['21:00', '21:30', '22:30']][i], n = OP.indexOf(L[i]); L[i] = OP[(n + 1) % 3]; S.resumoH = L.join(','); save(); syncPrefs(); drawNotif(); };
  const resumoHtml = () => GROUPS.some(g => nv(g[0]) === 1) ? `<div class="row" style="gap:8px;padding:12px 0;align-items:center;flex-wrap:wrap"><span class="mut" style="font-size:13px;font-weight:800;flex:1;min-width:90px">Resumo às</span>${(S.resumoH || '12:30,19:00,21:30').split(',').map((h, i) => `<button class="cal-h" onclick="calmoH(${i})" aria-label="Trocar horário">${h}</button>`).join('')}</div>` : '';
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '.cal-h{border:0;height:40px;padding:0 13px;border-radius:13px;background:var(--soft);color:var(--pri2);font-family:inherit;font-weight:900;font-size:14px}.nvl{padding:12px 0;border-bottom:1px solid var(--line,rgba(0,0,0,.07))}.nvs{display:flex;gap:4px;margin-top:9px;background:var(--soft);border-radius:14px;padding:4px}.nvs button{flex:1;min-width:0;border:0;min-height:38px;padding:4px;border-radius:11px;background:none;color:var(--mut);font-family:inherit;font-weight:800;font-size:13px;line-height:1.15}.nvs button.on{background:var(--pri);color:#fff}' }));
  function drawNotif() { const n4 = $('swN4'); if (!n4) return; const card = n4.closest('.card'); let box = $('ngBox');
    if (!box) { card.insertAdjacentHTML('afterend', '<div class="card" style="padding:4px 16px" id="ngBox"></div>'); box = $('ngBox'); }
    const novo = !A() || Android.nivel3;
    box.innerHTML = `<div style="font-size:12px;font-weight:900;color:var(--pri2);padding-top:12px">QUANDO CADA AVISO CHEGA</div><div class="mut" style="font-size:12.5px;padding-top:4px;line-height:1.4">Na hora toca no celular. Resumo junta tudo numa notificação só. Só em Avisos fica guardado no app, sem apitar.${novo ? '' : ' Fica completo no app 1.3.1.'}</div>` +
      GROUPS.map(([k, t, d]) => `<div class="nvl"><b style="font-weight:800">${t}</b><br><span class="mut" style="font-size:12px">${d}</span><div class="nvs" role="group" aria-label="${t}">${NOMES.map((n, i) => `<button class="${nv(k) === i ? 'on' : ''}" aria-pressed="${nv(k) === i}" onclick="nvT('${k}',${i})">${n}</button>`).join('')}</div></div>`).join('') + resumoHtml() +
      `<div class="li"><span style="flex:1">Não perturbe no horário de dormir<br><span class="mut" style="font-size:12px">Entre ${S.bed || '23:00'} e ${S.wake || '07:00'} os avisos chegam sem som. Chat continua tocando.</span></span>${sw('swDnd', S.dnd !== false, 'dndT()')}</div>`; }

  /* ---------- telas novas ---------- */
  const scr = (id, html) => { if ($(id)) return; document.querySelector('#jogos').insertAdjacentHTML('afterend', `<section class="screen" id="${id}" style="gap:14px"><div class="top" style="margin:0">${BB}<h1>${html.t}</h1></div>${html.b}</section>`); };
  scr('perms', { t: 'Permissões', b: '<div class="mut" style="font-size:13px;line-height:1.45">Tudo verde = localização, sono e avisos funcionando mesmo com o app fechado.</div><div class="card" style="padding:4px 16px" id="pmList"></div><button class="btn sec" onclick="pmRefresh()">Verificar de novo</button>' });
  scr('priv', { t: 'Privacidade', b: '<div class="mut" style="font-size:13px;line-height:1.45">O que teu amor consegue ver de você. Desligar aqui esconde na hora, nos dois celulares.</div><div class="card" style="padding:4px 16px" id="pvList"></div>' });
  /* atalhos no Menu */
  { const w = document.querySelector('[onclick="go(\'widgets\')"]'); if (w && !$('mnPerm')) w.insertAdjacentHTML('afterend',
      `<button class="li" id="mnPerm" style="width:100%;border:0;background:none;color:var(--fg);padding:0;text-align:left" onclick="go('perms')"><span style="flex:1">Permissões e funcionamento</span><span id="pmDot"></span><span class="mut">›</span></button>
       <button class="li" id="mnPriv" style="width:100%;border:0;background:none;color:var(--fg);padding:0;text-align:left" onclick="go('priv')"><span style="flex:1">Privacidade: o que meu amor vê</span><span class="mut">›</span></button>`); }

  /* checklist */
  const st = () => { let L = {}, n = true, us = false, sn = {}; try { L = JSON.parse(Android.locStatus()); } catch (e) {} try { n = Android.notifOk ? Android.notifOk() : true; } catch (e) {} try { us = Android.hasUsageAccess ? Android.hasUsageAccess() : false; } catch (e) {} try { sn = JSON.parse(Android.sensors ? Android.sensors() : '{}'); } catch (e) {} return { L, n, us, sn }; };
  window.pmDo = k => { try { ({ notif: () => Android.openNotifSettings ? Android.openNotifSettings() : Android.openAppSettings(), loc: () => Android.restartLoc(), bg: () => Android.askBgLocation(), gps: () => Android.openLocSettings ? Android.openLocSettings() : Android.openAppSettings(),
      bat: () => Android.askBattery(), svc: () => Android.restartLoc(), app: () => Android.openAppSettings(), mus: () => musTela() })[k](); } catch (e) { toast('Abre as configurações do app pra liberar'); } setTimeout(pmRefresh, 2500); };
  function items() { if (!A()) return null; const { L, n, us, sn } = st(), now = Date.now(), alive = L.tickAt && now - L.tickAt < 6 * 6e4;
    return [
      ['notif', 'Notificações', n, n ? 'Liberadas' : 'Bloqueadas: tu não recebe nada do teu amor', 'Liberar'],
      ['loc', 'Localização', !!L.fine, L.fine ? 'Permitida' : 'Sem permissão de localização', 'Permitir'],
      ['bg', 'Localização com o app fechado', !!L.bg, L.bg ? '"Permitir o tempo todo" ativo' : 'Escolhe "Permitir o tempo todo"', 'Ajustar'],
      ['gps', 'GPS do celular', L.gps !== false, L.gps !== false ? 'Ligado' : 'Desligado', 'Ligar'],
      ['bat', 'Sem economia de bateria pro app', !L.battOpt, !L.battOpt ? 'O Android não vai fechar o app' : 'O Android pode fechar o app e parar tudo', 'Desativar economia'],
      ['svc', 'Serviço rodando', !!alive, alive ? 'Última atualização há ' + Math.max(1, Math.round((now - L.tickAt) / 6e4)) + ' min' : 'Parado' + (L.err ? ': ' + L.err : ''), 'Reiniciar'],
      ['sens', 'Sensores do sono', sn.acc !== false, (sn.acc !== false ? 'Movimento ok' : 'Sem acelerômetro') + (sn.light ? ' · luz ok' : ' · sem sensor de luz (usa só tela e movimento)'), null],
      ...(Android.musicStatus ? [['mus', 'Música que tá tocando (opcional)', window.musOk && musOk(), window.musOk && musOk() ? 'Ligada' : 'Desligada: não aparece no teu pin', 'Ativar']] : []),
      ['use', 'Acesso de uso (opcional)', us, us ? 'Ativo: melhora o histórico de tela' : 'Não é obrigatório pro sono', us ? null : 'Ativar']
    ]; }
  window.pmRefresh = () => { const box = $('pmList'); if (!box) return; const it = items();
    if (!it) { box.innerHTML = '<div class="li"><span class="mut">Essa tela funciona no app instalado no Android.</span></div>'; return; }
    box.innerHTML = it.map(([k, t, ok, d, b]) => `<div class="li" style="gap:10px"><span class="pm-dot ${ok ? 'ok' : 'no'}">${ok ? '✓' : '!'}</span><span style="flex:1;min-width:0">${t}<br><span class="mut" style="font-size:12px">${esc(d)}</span></span>${!ok && b ? `<button class="pm-b" onclick="pmDo('${k === 'use' ? 'app' : k}')">${b}</button>` : ''}</div>`).join('');
    const bad = it.filter(x => !x[2] && x[0] !== 'use' && x[0] !== 'mus' && x[0] !== 'sens').length; const d = $('pmDot'); if (d) d.innerHTML = bad ? `<span class="pm-badge">${bad}</span>` : ''; };
  if (A() && Android.hasUsageAccess === undefined) {}

  /* privacidade */
  S.priv = S.priv || {};
  const PV = [['loc', 'Localização', 'Onde você tá no mapa', () => S.loc !== false, () => { if (typeof toggleLoc === 'function') toggleLoc(); }],
    ['bat', 'Bateria e rede', 'Porcentagem, carregando e Wi-Fi/dados', () => S.priv.bat !== false, null], ['spd', 'Velocidade', '"🚗 40 km/h" quando você tá em movimento', () => S.priv.spd !== false, null],
    ['sono', 'Sono', 'Se tá dormindo, horários e horas dormidas', () => S.priv.sono !== false, null], ['ct', 'Celular na cama', 'Minutos de tela depois de deitar', () => S.priv.ct !== false, null],
    ['mus', 'Música que tá tocando', 'Nome, artista e capa no teu pin e no teu perfil', () => S.priv.mus !== false, null],
    ['eta', '"A caminho"', 'Quanto falta pra você chegar quando avisar que tá indo', () => S.priv.eta !== false, null]];
  window.pvT = k => { const p = PV.find(x => x[0] === k); if (p[4]) p[4](); else { S.priv[k] = S.priv[k] === false; } save(); syncPrefs(); drawPriv(); toast('Atualizado'); };
  function drawPriv() { const b = $('pvList'); if (!b) return; b.innerHTML = PV.map(([k, t, d, on]) => `<div class="li"><span style="flex:1">${t}<br><span class="mut" style="font-size:12px">${d}</span></span>${sw('pv_' + k, on(), `pvT('${k}')`)}</div>`).join('') +
    '<div class="mut" style="font-size:12px;padding:10px 0 12px;line-height:1.45">Humor, recados, chat e o que vocês fazem juntos no app continuam visíveis pros dois. Qualidade do sono e quantas vezes acordou só aparecem nas noites que vocês dormiram juntos.</div>'; }

  const css = document.createElement('style');
  css.textContent = '.pm-dot{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:14px;color:#fff;flex:0 0 26px}.pm-dot.ok{background:#2BB57E}.pm-dot.no{background:#E5484D}.pm-b{border:0;border-radius:12px;background:var(--pri);color:#fff;font-weight:900;font-size:12.5px;height:34px;padding:0 10px;font-family:inherit;white-space:nowrap}.pm-badge{display:inline-grid;place-items:center;min-width:20px;height:20px;border-radius:10px;background:#E5484D;color:#fff;font-size:12px;font-weight:900;margin-right:6px}';
  document.head.appendChild(css);

  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null;
    try { drawNotif(); if (typeof cur !== 'undefined') { if (cur === 'perms') pmRefresh(); if (cur === 'priv') drawPriv(); } } catch (e) { window.logErr && logErr('config2', e); } return r; };
  syncPrefs(); setTimeout(() => { try { drawNotif(); pmRefresh(); } catch (e) {} }, 800);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(() => { try { pmRefresh(); } catch (e) {} }, 600); });
})();
