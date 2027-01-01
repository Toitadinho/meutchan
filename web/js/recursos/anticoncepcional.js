/* ===== Lembrete diário do anticoncepcional (cartão dentro do Ciclo, só pra dona do ciclo) =====
   Quem guarda e toca é o APK (Pilula.java, a partir do 1.3.4): hora, modo e dias marcados ficam só neste celular, nada vai pra nuvem.
   modo: 0 notificação · 1 alarme · 2 os dois */
(function () {
  const $ = id => document.getElementById(id);
  const tem = () => !!(window.Android && Android.pilLer);
  const ler = () => { try { return JSON.parse(Android.pilLer()); } catch (e) { return null; } };
  const p2 = n => String(n).padStart(2, '0'), kOf = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const MODO = ['Notificação', 'Alarme', 'Os dois'], MSUB = ['Avisa uma vez, com o som de notificação.', 'Toca alto até parar, mesmo com a tela bloqueada.', 'O alarme toca e o lembrete fica na barra até marcar que tomou.'];
  const PIL = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><g transform="rotate(-45 12 12)"><path d="M12 7.5H6.5a4.5 4.5 0 0 0 0 9H12z" fill="#fff"/><path d="M12 7.5h5.500a4.5 4.5 0 0 1 0 9H12z" fill="#FFC1D6"/></g></svg>';
  const sw = (on, fn, lb) => `<button class="sw${on ? ' on' : ''}" role="switch" aria-checked="${!!on}" aria-label="${lb}" onclick="${fn}"></button>`;
  const topo = (sub, bt) => `<div class="pl-top"><span class="pl-ic">${PIL}</span><div class="pl-tt"><b>Anticoncepcional</b><small>${sub}</small></div>${bt || ''}</div>`;
  window.pilCard = () => {
    if (!tem()) { let n = null; try { n = JSON.parse(Android.otaInfo()); } catch (e) {} const pode = n && n.apkNew > n.apk && n.apkUrl;
      return topo('Lembrete todo dia, no horário que você escolher') + `<div class="pl-av">Pra tocar mesmo com o app fechado, precisa instalar a versão nova do app neste celular.</div>${pode ? '<button class="btn cy-go" onclick="otaApk()">Instalar versão nova</button>' : ''}`; }
    const p = ler(); if (!p || p.h == null) return topo('Não consegui abrir o lembrete agora');
    const hr = p2(p.h) + ':' + p2(p.m);
    let h = topo(p.on ? `Todo dia às ${hr} · ${MODO[p.modo]}` : 'Lembrete desligado', sw(p.on, 'pilSet({on:' + !p.on + '})', 'Ligar ou desligar o lembrete'));
    if (!p.on) return h + `<small class="cy-mini">Liga pra escolher o horário e como avisar. Fica só neste celular${S.them ? ', o ' + esc(S.them) + ' não vê' : ''}.</small>`;
    const T = new Set(p.tomei || []), ok = T.has(p.dia), hoje = p.dia === kOf(new Date()), qual = hoje ? 'de hoje' : 'de ontem', passou = Date.now() > p.hora && p.hora > p.desde;
    h += ok ? `<button class="pl-ok on" onclick="pilTomei('${p.dia}',false)"><span>✓</span><div><b>Tomei a ${qual}</b><small>Toca pra desmarcar</small></div></button>`
      : `<button class="pl-ok${passou ? ' at' : ''}" onclick="pilTomei('${p.dia}',true)"><span></span><div><b>Marcar que tomei a ${qual}</b><small>${passou ? 'Passou das ' + hr + ' e ainda não foi marcada' : 'Se marcar antes, o lembrete de hoje não toca'}</small></div></button>`;
    const fim = new Date(p.hora); h += `<div class="pl-7">${Array.from({ length: 7 }, (_, i) => { const d = new Date(fim); d.setDate(d.getDate() - 6 + i); const k = kOf(d), t = T.has(k); return `<span class="${t ? 'on' : ''}${k === p.dia ? ' td' : ''}" aria-label="${d.getDate()}/${d.getMonth() + 1}${t ? ', marcado' : ', sem marcar'}"><small>${'DSTQQSS'[d.getDay()]}</small><i>${t ? '✓' : d.getDate()}</i></span>`; }).join('')}</div>`;
    const av = []; if (!p.notif) av.push(['As notificações do app estão desligadas, então nada vai aparecer.', 'notif', 'Ligar']); if (!p.exato) av.push(['Falta liberar "Alarmes e lembretes", senão pode atrasar.', 'exato', 'Liberar']); if (p.modo > 0 && !p.tela) av.push(['Falta liberar a tela cheia, pra aparecer com o celular bloqueado.', 'tela', 'Liberar']);
    h += av.map(a => `<div class="pl-av ruim"><span>${a[0]}</span><button onclick="Android.pilAjuste('${a[1]}')">${a[2]}</button></div>`).join('');
    h += `<div class="pl-li"><label for="pilH"><b>Horário</b></label><input type="time" id="pilH" value="${hr}" onchange="pilHora(this.value)"></div>
      <div class="pl-sg" role="radiogroup" aria-label="Como avisar">${MODO.map((n, i) => `<button role="radio" aria-checked="${p.modo === i}" class="${p.modo === i ? 'on' : ''}" onclick="pilSet({modo:${i}})">${n}</button>`).join('')}</div><small class="cy-mini">${MSUB[p.modo]}</small>
      <div class="pl-li"><span><b>Insistir se eu não marcar</b><small>Avisa de novo a cada 30 min, até 3 vezes</small></span>${sw(p.re, 'pilSet({re:' + !p.re + '})', 'Insistir se não marcar')}</div>
      <div class="pl-li"><span><b>Aviso discreto</b><small>Aparece só "Hora do teu lembrete 🌸"</small></span>${sw(p.disc, 'pilSet({disc:' + !p.disc + '})', 'Aviso discreto')}</div>
      <button class="btn sec cy-go" onclick="pilTeste()">Testar agora</button><small class="cy-mini">Tudo isso fica só neste celular${S.them ? ', o ' + esc(S.them) + ' não vê' : ''}.</small>`;
    return h; };
  const pinta = () => { const b = $('pilBox'); if (b) b.innerHTML = pilCard(); };
  window.pilSet = o => { if (!tem()) return; try { Android.pilGravar(JSON.stringify(o)); } catch (e) { window.logErr && logErr('pilula', e); } const p = ler();
    if (p && 'on' in o) { toast(o.on ? 'Lembrete ligado pra todo dia às ' + p2(p.h) + ':' + p2(p.m) + ' 💊' : 'Lembrete desligado'); if (o.on && !p.notif) try { Android.pilAjuste('notif'); } catch (e) {} } pinta(); };
  window.pilHora = v => { const m = /^(\d{1,2}):(\d{2})/.exec(v || ''); if (!m) { pinta(); return; } pilSet({ h: +m[1], m: +m[2] }); const p = ler(); if (p && p.prox) { const d = new Date(p.prox), am = kOf(d) !== kOf(new Date()); toast('Próximo aviso ' + (am ? 'amanhã' : 'hoje') + ' às ' + p2(p.h) + ':' + p2(p.m)); } };
  window.pilTomei = (d, v) => { if (!tem()) return; Android.pilTomei(d, v); try { v && window.SFX && SFX.play('pop'); } catch (e) {} toast(v ? 'Marcado ✓' : 'Desmarcado'); pinta(); };
  window.pilTeste = () => { if (!tem()) return; Android.pilTeste(); toast('Vai avisar em 5 segundos. Pode bloquear a tela pra testar'); };
  /* voltou pro app (talvez tenha marcado pela notificação ou liberado uma permissão) ou virou a hora */
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pinta(); });
  setInterval(() => { if (!document.hidden && typeof cur !== 'undefined' && cur === 'ciclo' && document.activeElement !== $('pilH')) pinta(); }, 30000);
  const css = document.createElement('style'); css.textContent = `
  .pl{background:var(--card);border-radius:24px;padding:14px;box-shadow:var(--shadow);display:flex;flex-direction:column;gap:12px}.pl-top{display:flex;align-items:center;gap:12px}.pl-ic{width:44px;height:44px;border-radius:15px;flex:none;background:linear-gradient(150deg,#F0578F,#9B4DF0);display:flex;align-items:center;justify-content:center}
  .pl-tt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.pl-tt b{font-size:16px}.pl small{font-size:12.5px;color:var(--mut);font-weight:700;line-height:1.35}
  .pl-ok{display:flex;align-items:center;gap:12px;text-align:left;border:2px solid var(--line);background:var(--field);color:var(--fg);border-radius:18px;padding:12px 14px;font:inherit;width:100%}.pl-ok div{display:flex;flex-direction:column;gap:2px}.pl-ok b{font-size:15px}.pl-ok>span{width:30px;height:30px;border-radius:50%;flex:none;border:2.5px solid var(--mut);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;color:#fff}
  .pl-ok.at{border-color:#E8892B;background:color-mix(in srgb,#E8892B 12%,var(--card))}.pl-ok.at>span{border-color:#E8892B}.pl-ok.on{border-color:#2F9E6A;background:color-mix(in srgb,#2F9E6A 13%,var(--card))}.pl-ok.on>span{background:#2F9E6A;border-color:#2F9E6A}
  .pl-7{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}.pl-7 span{display:flex;flex-direction:column;align-items:center;gap:4px}.pl-7 small{font-size:11px;font-weight:900}.pl-7 i{font-style:normal;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;background:var(--field);color:var(--mut)}.pl-7 .on i{background:#2F9E6A;color:#fff}.pl-7 .td i{box-shadow:0 0 0 2.5px var(--card),0 0 0 4.5px var(--pri)}
  .pl-li{display:flex;align-items:center;justify-content:space-between;gap:12px}.pl-li>span{display:flex;flex-direction:column;gap:2px;flex:1}.pl-li b{font-size:14.5px}.pl-li input{height:46px;border-radius:14px;border:2px solid var(--line);background:var(--field);color:var(--fg);font:inherit;font-size:19px;font-weight:900;padding:0 12px;min-width:120px;text-align:center}
  .pl-sg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:var(--field);border-radius:16px;padding:4px}.pl-sg button{border:0;background:none;color:var(--mut);font:inherit;font-weight:800;font-size:13.5px;border-radius:12px;min-height:42px;padding:4px}.pl-sg .on{background:var(--pri);color:#fff}.pl-sg+.cy-mini{margin-top:-4px}
  .pl-av{background:var(--soft);border-radius:16px;padding:10px 12px;font-size:13.5px;font-weight:700;line-height:1.4;display:flex;align-items:center;gap:10px}.pl-av.ruim{background:color-mix(in srgb,#E8892B 15%,var(--card))}.pl-av span{flex:1}.pl-av button{border:0;border-radius:12px;background:#C2600F;color:#fff;font:inherit;font-weight:900;font-size:13px;min-height:38px;padding:0 14px}`;
  document.head.appendChild(css);
})();
