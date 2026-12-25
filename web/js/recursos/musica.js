/* ===== Música que tá tocando: pin do mapa, perfil e ativação =====
   Quem lê é o Android (MusicWatch.java), que grava people/<uid>.music = {on,t,a,app,d,p,at,c,fim}. Aqui só mostra.
   d/p = duração e posição em ms · c = capa em base64 · S.themMus / S.myMus vêm de sincronizacao.js */
(function () {
  const $ = id => document.getElementById(id), A = () => window.Android || null, raw = w => w === 'me' ? S.myMus : S.themMus;
  const APPS = { 'com.spotify.music': 'Spotify', 'com.spotify.lite': 'Spotify', 'com.google.android.apps.youtube.music': 'YouTube Music', 'deezer.android.app': 'Deezer', 'com.apple.android.music': 'Apple Music', 'com.amazon.mp3': 'Amazon Music', 'com.aspiro.tidal': 'Tidal', 'com.soundcloud.android': 'SoundCloud', 'com.studiosol.palcomp3': 'Palco MP3' };
  const capa = m => m && /^[A-Za-z0-9+/=]{60,}$/.test(m.c || '') ? 'data:image/jpeg;base64,' + m.c : '';
  /* tocando de verdade: se o celular dela desligar no meio, a música não fica presa pra sempre */
  const viva = m => !!(m && m.on && m.t && Date.now() < (m.d > 0 ? m.at + (m.d - (m.p || 0)) + 9e4 : m.at + 12 * 6e4));
  const mostra = w => w !== 'me' || !S.priv || S.priv.mus !== false;
  window.musDados = w => { const m = raw(w); if (!m || !m.t || !mostra(w)) return null; const on = viva(m), fim = on ? 0 : m.fim || (m.d > 0 ? Math.min(Date.now(), m.at + m.d - (m.p || 0)) : m.at);
    if (!on && Date.now() - fim > 24 * 36e5) return null; return { on, t: m.t, a: m.a || '', c: capa(m), app: APPS[m.app] || '', d: m.d || 0, p: m.p || 0, at: m.at, fim }; };

  /* ---------- pin ---------- */
  const NOTA = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/></svg>';
  window.musPin = (w, nome) => { const m = musDados(w); if (!m || !m.on) return ''; const tx = (nome ? nome + ': ' : '') + m.t + (m.a ? ' · ' + m.a : ''), longo = tx.length > 19;
    return `<div class="mus-p" aria-label="Ouvindo ${esc(tx)}"><i class="mus-d"${m.c ? ` style="background-image:url(${m.c})"` : ''}>${m.c ? '' : NOTA}</i><span class="mus-j${longo ? ' lg' : ''}"><span style="--s:${Math.max(6, Math.round(tx.length / 3.2))}s">${esc(tx)}${longo ? `<em>${esc(tx)}</em>` : ''}</span></span></div>`; };

  /* ---------- ouvir também ---------- */
  window.musAbre = w => { const m = raw(w), eu = S.myMus && S.myMus.app, ap = eu || (m && m.app) || ''; if (!m || !m.t) return; const q = encodeURIComponent((m.t + ' ' + (m.a || '')).trim());
    const u = /youtube\.music/.test(ap) ? 'https://music.youtube.com/search?q=' + q : /deezer/.test(ap) ? 'https://www.deezer.com/search/' + q : /apple/.test(ap) ? 'https://music.apple.com/br/search?term=' + q : 'https://open.spotify.com/search/' + q;
    try { if (A() && Android.openUrl) return Android.openUrl(u); } catch (e) {} window.open(u, '_blank'); };

  /* ---------- quando muda ---------- */
  let ult = '';
  function avisa() { const j = JSON.stringify(['me', 'them'].map(w => { const m = musDados(w); return m ? [m.on, m.t, m.a, m.at, !!m.c] : 0; })); if (j === ult) return; ult = j;
    if (cur === 'home' && window.mapUpdate) try { mapUpdate(); } catch (e) { window.logErr && logErr('musica', e); }
    document.querySelectorAll('iframe').forEach(f => { if (/gacha\.html/.test(f.getAttribute('src') || f.dataset.src || '') || f.id === 'mpFrame' || f.id === 'gachaFrame') try { f.contentWindow.postMessage({ t: 'gMus', me: musDados('me'), them: musDados('them') }, '*'); } catch (e) {} }); }
  window.musMudou = avisa; setInterval(avisa, 10000); setInterval(() => { const a = $('musAg'); if (a && $('mMus').classList.contains('on')) a.textContent = agora(); }, 2000);
  window.addEventListener('message', e => { const d = e.data || {}; if (d.t === 'gOuvir' && (d.w === 'me' || d.w === 'them')) musAbre(d.w); });

  /* ---------- ativar ---------- */
  const novo = () => !!(A() && Android.musicStatus), st = () => { try { return JSON.parse(Android.musicStatus()); } catch (e) { return {}; } };
  window.musOk = () => novo() && !!st().ok;
  document.body.insertAdjacentHTML('beforeend', '<div class="modal" id="mMus" onclick="if(event.target===this)closeModal()"><div class="box col" id="mMusIn"></div></div>');
  function folha() { const s = st(), n = S.them || 'teu amor', b = $('mMusIn');
    if (!novo()) b.innerHTML = `<h2>Música que tá tocando</h2><p class="mus-x">Precisa do app 1.3 instalado nesse celular. A tela se atualiza sozinha, mas essa parte vem no APK.</p><button class="btn" onclick="closeModal()">Entendi</button>`;
    else if (s.ok) b.innerHTML = `<h2>Tá ligado!</h2><p class="mus-x">Quando você ouvir música, ${esc(n)} vê no teu pin e no teu perfil. Pra esconder, desliga em Privacidade.</p><p class="mus-x" id="musAg" style="background:var(--soft);color:var(--fg);font-weight:800;border-radius:14px;padding:11px 13px">${esc(agora())}</p><button class="btn" onclick="closeModal()">Beleza</button><button class="btn sec" onclick="musLiga()">Abrir ajuste do Android</button>`;
    else b.innerHTML = `<h2>Mostrar tua música</h2><p class="mus-x">O Android chama isso de "acesso às notificações". O Meu Tchan só olha o player de música: não lê nenhuma notificação tua.</p>
      <ol class="mus-l"><li>Toca em <b>Ativar</b> e liga o <b>Meu Tchan</b> na tela que abrir.</li>${s.sdk >= 33 ? '<li>Se aparecer <b>"Configuração restrita"</b>, volta aqui e toca em <b>Tá bloqueado</b>. Lá em cima, nos três pontinhos, escolhe <b>Permitir configurações restritas</b>. Depois toca em Ativar de novo.</li>' : ''}</ol>
      <button class="btn" onclick="musLiga()">Ativar</button>${s.sdk >= 33 ? '<button class="btn sec" onclick="Android.openAppSettings()">Tá bloqueado</button>' : ''}`; }
  window.musTela = () => { folha(); $('mMus').classList.add('on'); };
  window.musLiga = () => { try { Android.openMusicAccess(); } catch (e) { toast('Não consegui abrir o ajuste do Android'); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (novo()) try { Android.musicKick(); } catch (e) {} setTimeout(() => { linha(); if ($('mMus').classList.contains('on')) folha(); }, 500); });
  if (novo()) setTimeout(() => { try { Android.musicKick(); } catch (e) {} }, 4000);

  /* pro "Copiar diagnóstico" e pra tela de ajuste: o que o Android leu e o que chegou na nuvem */
  const haM = t => t ? 'há ' + Math.max(0, Math.round((Date.now() - t) / 6e4)) + ' min' : 'nunca';
  window.musDiag = () => { const s = novo() ? st() : null, f = m => m && m.t ? (m.on ? 'tocando' : 'parada') + ' (' + (APPS[m.app] || m.app) + ', ' + haM(m.at) + (viva(m) || !m.on ? '' : ', vencida') + (m.c ? '' : ', sem capa') + ')' : 'nada na nuvem'; return (s ? 'acesso ' + (s.ok ? 'sim' : 'não') + ' · leitor ' + (s.vivo ? 'ligado' : 'desligado') + (s.err ? ' · erro: ' + s.err : '') : 'app antigo') + (mostra('me') ? '' : ' · escondida') + ' · minha: ' + f(S.myMus) + ' · do par: ' + f(S.themMus); };
  function agora() { const s = st(), m = musDados('me'); return !mostra('me') ? 'Tá escondida em Privacidade.' : !s.vivo ? 'O Android ainda não ligou o leitor. Desliga e liga o Meu Tchan no ajuste do Android.' : s.err ? 'Não consegui mandar: ' + s.err : m && m.on ? 'Lendo agora: ' + m.t + (m.a ? ' · ' + m.a : '') : 'Não achei música tocando agora. Dá play e espera uns segundos.'; }

  /* linha no Menu, embaixo de "Compartilhar localização" */
  function linha() { const l = $('swLoc') && $('swLoc').closest('.li'); if (!l) return; let el = $('musLi');
    if (!el) { l.insertAdjacentHTML('afterend', '<button class="li" id="musLi" style="width:100%;border:0;background:none;color:var(--fg);padding:0;text-align:left;font-family:inherit" onclick="musTela()"><span style="flex:1">Música que tá tocando<br><span class="mut" style="font-size:12px" id="musSt"></span></span><span class="mut">›</span></button>'); el = $('musLi'); }
    const ok = window.musOk(), tx = !novo() ? 'Precisa do app 1.3' : !mostra('me') ? 'Escondida em Privacidade' : ok ? 'Ligada: ' + (S.them || 'teu amor') + ' vê no pin e no perfil' : 'Desligada. Toca pra ativar'; if ($('musSt').textContent !== tx) $('musSt').textContent = tx; }

  const css = document.createElement('style');
  css.textContent = `.mus-p{position:absolute;top:calc(100% + 5px);left:50%;transform:translateX(calc(-50% + var(--dx,0px)));display:flex;align-items:center;gap:6px;height:28px;padding:0 11px 0 3px;border-radius:999px;background:#2B1B2E;color:#fff;box-shadow:0 4px 12px rgba(43,27,46,.35);max-width:168px;box-sizing:border-box}
  .lduo .mus-p{position:static;transform:none;margin-top:5px}
  .mus-d{width:22px;height:22px;flex:none;border-radius:50%;background:#E6336E center/cover;display:flex;align-items:center;justify-content:center;position:relative;animation:musG 5s linear infinite}.mus-d[style]:after{content:"";position:absolute;inset:0;margin:auto;width:5px;height:5px;border-radius:50%;background:#2B1B2E;box-shadow:0 0 0 1.5px rgba(255,255,255,.75)}
  @keyframes musG{to{transform:rotate(360deg)}}.mus-j{overflow:hidden;white-space:nowrap;font-size:calc(12px*var(--lz,1));font-weight:800;line-height:28px;min-width:0}.mus-j>span{display:inline-block}
  .mus-j.lg{-webkit-mask:linear-gradient(90deg,transparent,#000 7px,#000 calc(100% - 12px),transparent);mask:linear-gradient(90deg,transparent,#000 7px,#000 calc(100% - 12px),transparent)}.mus-j.lg>span{animation:musT var(--s) linear infinite}.mus-j em{font-style:normal;padding-left:26px}.mus-j.lg>span{padding-right:26px}
  @keyframes musT{0%,12%{transform:none}100%{transform:translateX(-50%)}}
  .mus-x{margin:0;font-size:15px;line-height:1.45;color:var(--mut)}.mus-l{margin:0;padding-left:22px;font-size:15px;line-height:1.45;display:flex;flex-direction:column;gap:8px}
  @media (prefers-reduced-motion:reduce){.mus-d,.mus-j.lg>span{animation:none}}`;
  document.head.appendChild(css);
  const oR = window.renderExtra2; window.renderExtra2 = function () { const r = typeof oR === 'function' ? oR.apply(this, arguments) : null; try { if (cur === 'perfil') linha(); } catch (e) { window.logErr && logErr('musica', e); } return r; };
  setTimeout(linha, 600);
})();
