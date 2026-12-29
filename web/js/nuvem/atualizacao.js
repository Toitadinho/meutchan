/* ===== Atualizações: aviso de versão nova (pela nuvem ou APK) e versão do app de cada um ===== */
(function () {
  const $ = id => document.getElementById(id);
  const info = () => { try { return window.Android && Android.otaInfo ? JSON.parse(Android.otaInfo()) : null; } catch (e) { return null; } };
  let I = info();
  window.otaReady = v => { banner('ready', v); };
  window.otaApply = () => { try { Android.reloadApp(); } catch (e) { location.reload(); } };
  /* APK novo: o próprio app baixa (com progresso) e abre a tela "Instalar" do Android */
  let apkBusy = false;
  window.otaApk = () => { const u = I && I.apkUrl; if (!u || apkBusy) return;
    if (window.Android && Android.installApk) { apkBusy = true; otaProg(0); try { Android.installApk(); } catch (e) { apkBusy = false; otaFail(e.message); } }
    else { try { Android.openUrl(u); } catch (e) {} toast('Baixando a versão nova… abre o arquivo quando terminar'); } };
  window.otaProg = p => { const b = $('otaBar'); if (!b) return; b.className = 'on';
    if (p >= 100) { apkBusy = false; b.innerHTML = '<span>📲 Pronto! Toca em <b>Instalar</b> na tela do Android</span><button onclick="otaApk()">Abrir de novo</button>'; return; }
    b.innerHTML = `<span>Baixando a versão nova… ${p >= 0 ? p + '%' : ''}<i class="otaPb"><i style="width:${Math.max(0, p)}%"></i></i></span>`; };
  window.otaNeedPerm = () => { apkBusy = false; const b = $('otaBar'); if (!b) return; b.className = 'on';
    b.innerHTML = '<span>Libera <b>"Permitir desta fonte"</b> pro Meu Tchan e volta aqui</span><button onclick="otaApk()">Instalar</button>'; };
  window.otaFail = m => { apkBusy = false; const b = $('otaBar'); if (!b) return; b.className = 'on';
    b.innerHTML = '<span>Não deu pra baixar agora 😕<br><small style="opacity:.7;font-weight:600">' + esc(m || '') + '</small></span><button onclick="otaApk()">Tentar de novo</button>';
    try { logErr && logErr('APK', m); } catch (e) {} };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && $('otaBar') && /Permitir desta fonte/.test($('otaBar').textContent) && Android.canInstall && Android.canInstall()) otaApk(); });
  function banner(kind, v) { let b = $('otaBar'); if (!b) { document.body.insertAdjacentHTML('beforeend', '<div id="otaBar" role="status"></div>'); b = $('otaBar'); }
    if (kind === 'ready') b.innerHTML = `<span>✨ Atualização baixada</span><button onclick="otaApply()">Atualizar agora</button><button class="x" onclick="this.parentNode.classList.remove('on')" aria-label="Depois">✕</button>`;
    else if (kind === 'apk') b.innerHTML = `<span>📲 Versão nova pra instalar</span><button onclick="otaApk()">Atualizar</button><button class="x" onclick="this.parentNode.classList.remove('on');S.apkSkip=${I.apkNew};save()" aria-label="Depois">✕</button>`;
    else if (kind === 'done') b.innerHTML = `<span>✨ App atualizado</span>`;
    b.className = 'on'; if (kind === 'done') setTimeout(() => b.classList.remove('on'), 2500); }
  const css = document.createElement('style'); css.textContent = '#otaBar{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 92px);z-index:9400;background:#2B2233;color:#fff;border-radius:18px;padding:10px 10px 10px 16px;display:flex;align-items:center;gap:8px;font-weight:800;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.3);transform:translateY(160%);transition:transform .35s cubic-bezier(.2,.9,.3,1.2)}#otaBar.on{transform:none}#otaBar span{flex:1}#otaBar button{border:0;border-radius:12px;background:#FF5A8A;color:#fff;font-weight:900;height:36px;padding:0 12px;font-family:inherit}#otaBar .otaPb{display:block;height:6px;border-radius:3px;background:rgba(255,255,255,.18);margin-top:6px;overflow:hidden}#otaBar .otaPb i{display:block;height:100%;background:#FF5A8A;border-radius:3px;transition:width .2s}#otaBar button.x{background:rgba(255,255,255,.14);width:36px;padding:0}';
  document.head.appendChild(css);

  /* versão de cada um vai pra nuvem, pra avisar quando um dos dois tá desatualizado */
  const myV = () => I ? I.apk * 1000 + (I.web || 0) : 0;
  function publish() { if (!I || !(window.CDB && CDB.cid())) return; const v = myV(); if (S.appvSent === v) return;
    try { CDB.F.setDoc(CDB.D('couples', CDB.cid(), 'people', CDB.me()), { appv: JSON.stringify({ apk: I.apk, web: I.web, name: I.apkName, at: Date.now() }) }, { merge: true }).then(() => { S.appvSent = v; save(); }).catch(() => {}); } catch (e) {} }
  window.otaThemOld = () => { const t = S.themAppV; if (!t || !I) return false; return t.apk * 1000 + (t.web || 0) < myV(); };
  function themWarn() { const box = $('otaThem'); const old = otaThemOld();
    const mn = document.querySelector('#mnPerm'); if (!mn) return;
    if (!old) { if (box) box.remove(); return; }
    if (!box) mn.insertAdjacentHTML('beforebegin', `<div id="otaThem" class="li" style="gap:10px"><span style="font-size:20px">📲</span><span style="flex:1">${esc(S.them || 'Teu amor')} tá com o app desatualizado<br><span class="mut" style="font-size:12px">Versão ${esc(S.themAppV.name || '?')} · a tua é ${esc(I.apkName)}. Algumas coisas podem não aparecer igual pros dois.</span></span></div>`); }

  window.otaCheck = () => check();
  function check() { I = info(); if (!I) return;
    if (I.fresh) banner('done');
    else if (!apkBusy && I.apkNew > I.apk && I.apkUrl && S.apkSkip !== I.apkNew) banner('apk');
    publish(); themWarn(); }
  /* erros do app vão pra nuvem (couples/{casal}/errors/{pessoa}) pra eu conseguir ler e corrigir sem print */
  let errSig = '';
  function sendErrs() { if (!(window.CDB && CDB.cid())) return; let L = []; try { L = JSON.parse(localStorage.getItem('mt_errs') || '[]'); } catch (e) {}
    const sig = JSON.stringify(L.map(x => [x.m, x.n])); if (sig === errSig) return; errSig = sig;
    const pack = { list: JSON.stringify(L.slice(-20)), at: Date.now(), who: S.me || '', apk: I ? I.apkName : 'web', web: I ? I.web : 0, ua: navigator.userAgent.slice(0, 140) };
    try { CDB.F.setDoc(CDB.D('couples', CDB.cid(), 'errors', CDB.me()), pack, { merge: true }).catch(() => { errSig = ''; }); } catch (e) { errSig = ''; } }
  setInterval(sendErrs, 60000); setTimeout(sendErrs, 8000);
  /* "Copiar diagnóstico": junta erros dos dois celulares, versões e permissões num texto pra colar no chat */
  window.otaDiag = async () => { let mine = [], them = null, pm = {};
    try { mine = JSON.parse(localStorage.getItem('mt_errs') || '[]'); } catch (e) {}
    try { if (window.CDB && CDB.cid()) { const ps = await CDB.F.getDocs(CDB.F.collection(CDB.db, 'couples', CDB.cid(), 'errors')); ps.forEach(d => { if (d.id !== CDB.me()) them = d.data(); }); } } catch (e) {}
    try { pm = JSON.parse(Android.locStatus()); } catch (e) {}
    const fmt = L => (L || []).map(x => new Date(x.t).toLocaleString('pt-BR') + ' (x' + x.n + ') ' + x.m).join('\n') || '(nenhum)';
    const txt = ['DIAGNÓSTICO MEU TCHAN · ' + new Date().toLocaleString('pt-BR'),
      'Eu (' + (S.me || '?') + '): app ' + (I ? I.apkName + ' · web ' + I.web : 'navegador') + ' · tela ' + ((document.querySelector('meta[name="mt-web"]') || {}).content || 'antiga') + (S.gdKB ? ' · nuvem ' + S.gdKB + ' KB' : '') + ((window.mtSync && mtSync() || {}).falta ? ' · FALTA SUBIR' : '') + (window.jgTurn ? ' · cards ok' : ' · cards não') + ' · ' + navigator.userAgent.replace(/.*Android/, 'Android').slice(0, 60),
      'Permissões: ' + JSON.stringify({ loc: pm.fine, bg: pm.bg, gps: pm.gps, bat: !pm.battOpt, err: pm.err || '' }),
      'Música: ' + (window.musDiag ? musDiag() : '—'),
      'Meus erros:\n' + fmt(mine), '', 'Telas ao abrir: ' + ((() => { try { return JSON.parse(localStorage.getItem('mt_boot') || '[]').join(' | '); } catch (e) { return '—'; } })() || '—'),
      (S.them || 'Parceiro(a)') + ': ' + (them ? 'app ' + them.apk + ' · web ' + them.web + '\nErros:\n' + fmt(JSON.parse(them.list || '[]')) : 'sem dados ainda')].join('\n\n');
    try { await navigator.clipboard.writeText(txt); toast('Diagnóstico copiado. Cola no chat do Claude'); } catch (e) { prompt('Copia o texto abaixo:', txt); } };
  function diagBtn() { const lim = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Limpar' && b.closest('details')); if (!lim || $('otaDiagB')) return;
    lim.insertAdjacentHTML('afterend', '<button id="otaDiagB" class="chip" style="border:0;margin-left:8px;background:#fff;color:#3A2140;padding:8px 14px;font-weight:900" onclick="otaDiag()">Copiar diagnóstico</button>'); }
  function diagMenu() { const p = $('mnPriv'); if (!p || $('mnDiag')) return; p.insertAdjacentHTML('afterend', '<button class="li" id="mnDiag" style="width:100%;border:0;background:none;color:var(--fg);padding:0;text-align:left" onclick="otaDiag()"><span style="flex:1">Copiar diagnóstico<br><span class="mut" style="font-size:12px">Erros e versões dos dois celulares, pra colar no chat do Claude</span></span><span class="mut">›</span></button>'); }
  /* "Limpar erros": zera a lista de erros deste celular (e a cópia que o parceiro vê) */
  window.otaClearErrs = () => { if (!confirm('Limpar os erros guardados neste celular?')) return;
    try { localStorage.removeItem('mt_errs'); localStorage.removeItem('mt_boot'); } catch (e) {} errSig = ''; sendErrs(); toast('Erros limpos'); };
  function clearMenu() { const d = $('mnDiag'); if (!d || $('mnClr')) return; d.insertAdjacentHTML('afterend', '<button class="li" id="mnClr" style="width:100%;border:0;background:none;color:var(--fg);padding:0;text-align:left" onclick="otaClearErrs()"><span style="flex:1">Limpar erros<br><span class="mut" style="font-size:12px">Apaga a lista de erros deste celular</span></span><span class="mut">›</span></button>'); }
  setInterval(() => { try { diagBtn(); diagMenu(); clearMenu(); window.mnIcons && mnIcons(); } catch (e) {} }, 3000);
  setTimeout(check, 2500);
  /* o app já procura atualização quando abre. Pedir de novo com um download em andamento faz um apagar os arquivos do outro
     e a versão fica pela metade, então só pede de novo depois de 15 min. */
  let lastUp = Date.now();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (Date.now() - lastUp > 15 * 6e4) { lastUp = Date.now(); try { Android.checkUpdate && Android.checkUpdate(); } catch (e) {} } setTimeout(check, 4000); } });
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { themWarn(); } catch (e) {} return r; };
})();
