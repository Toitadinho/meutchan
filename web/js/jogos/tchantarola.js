/* ===== Tchantarola: adivinha a música. Uma por dia (a mesma pros dois) + até 2 desafios por dia de cada um ===== */
(function () {
const back0=(document.querySelector('#desenho .top')||{}).firstElementChild,BB=back0?back0.outerHTML:'';
const D0=20715,INI=20810;      // D0: dia da primeira música da lista. INI: 23/12/2026, dia em que o jogo entrou no app
const EST={sertanejo:'sertanejo',pagode:'pagode e samba',pop:'pop, axé e funk BR',rap:'rap BR',mpb:'MPB e romântica',rock:'rock BR',forro:'forró e piseiro',forrou:'forró universitário e nordestino',reggae:'reggae',classico:'rock clássico',emo:'emo e punk',a2000:'anos 90 e 2000',gringa:'pop internacional',rockg:'rock internacional',gh:'tocava no Guitar Hero 3'};
const SEG=[1,2,4,7,11,16],PTS=[10,8,6,4,2,1],MAXD=2,GUARDA=8;
const q=i=>document.getElementById('tc_'+i),log=(w,e)=>{window.logErr&&logErr('tchan-'+w,e)};
const myId=()=>(window.CLOUD?S.uid:'me')||'me',eu=()=>S.me||'Eu',par=()=>S.them||'Teu amor';
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\(.*?\)|\[.*?\]/g,' ').replace(/\s-\s.*/,'').replace(/\bfeat\b.*/,'').replace(/&/g,' e ').replace(/[^a-z0-9]+/g,'');
const tnorm=s=>norm(s)||String(s).toLowerCase().trim();
const mesmoArt=(a,b)=>{a=tnorm(a);b=tnorm(b);return a===b||(Math.min(a.length,b.length)>3&&(a.includes(b)||b.includes(a)))};

/* ---------- desenhos ---------- */
const CORA='M100 184C38 140 8 108 8 66A48 48 0 0 1 100 44A48 48 0 0 1 192 66C192 108 162 140 100 184Z';
/* o nome muda por tela: com nome repetido o disco some, porque o desenho procura a cor na tela escondida */
function vinil(capa,tela){const k='tcv_'+(tela||'jogo');return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="${k}"><path d="${CORA}"/></clipPath><clipPath id="${k}c"><circle cx="100" cy="92" r="42"/></clipPath><linearGradient id="${k}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4B2B57"/><stop offset=".5" stop-color="#1C1024"/><stop offset="1" stop-color="#34193E"/></linearGradient></defs>
 <path d="${CORA}" fill="url(#${k}g)"/><g clip-path="url(#${k})"><path d="M100 92L-20 20L30 -40ZM100 92L220 150L170 220Z" fill="#fff" opacity=".13"/><g fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="1.1">${[38,43,48,53,58,66,71,76,81,86,94,99,104,109].map(r=>`<circle cx="100" cy="92" r="${r}"/>`).join('')}</g></g>
 <path d="${CORA}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2"/>${capa?`<circle cx="100" cy="92" r="45" fill="#fff"/><image href="${esc(capa)}" x="58" y="50" width="84" height="84" clip-path="url(#${k}c)"/>`:'<circle cx="100" cy="92" r="30" fill="#FF5C8A"/><circle cx="100" cy="92" r="24" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/><path d="M100 101c-7-5-10-8-10-12a5.300 5.300 0 0 1 10-2.500a5.300 5.300 0 0 1 10 2.500c0 4-3 7-10 12z" fill="#fff"/>'}</svg>`}
const BRACO='<svg class="braco" viewBox="0 0 104 170" fill="none" aria-hidden="true"><path d="M80 22V92L46 136" stroke="#F3DDE8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 126L36 148" stroke="#FFD76A" stroke-width="13" stroke-linecap="round"/><circle cx="80" cy="22" r="17" fill="#F3DDE8"/><circle cx="80" cy="22" r="8" fill="#B78BAA"/></svg>';
const T=(d,w=1.8)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const RELOG='<circle cx="12" cy="12.500" r="8" fill="currentColor" fill-opacity=".18"/><path d="M12 8v4.700l3 1.800"/>',CART='<rect x="3" y="6" width="18" height="13" rx="3" fill="currentColor" fill-opacity=".18"/><path d="M4 8l8 6 8-6"/>',VOLTA='<path d="M15 6l-6 6 6 6"/>';
const COROA='<svg viewBox="0 0 26 18" aria-hidden="true"><path d="M2 16L1 4l7 5 5-8 5 8 7-5-1 12z" fill="#FFC83D" stroke="#C98A00" stroke-width="1.500" stroke-linejoin="round"/></svg>';
const PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.600c0-1 1.100-1.600 2-1.100l11 6.600c1 .500 1 1.800 0 2.300l-11 7c-.900.500-2-.100-2-1.100z"/></svg>',PAUSA='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1.600"/><rect x="14" y="4" width="5" height="16" rx="1.600"/></svg>';


/* ---------- dias: viram às 20h de Brasília ---------- */
const agora=()=>Date.now()+(window.__tcOff||0)*864e5;
const dia=()=>Math.floor((agora()+36e5)/864e5);           // 20h em Brasília = 23h UTC
const faltam=()=>864e5-((agora()+36e5)%864e5);
const semana=d=>d-((d+3)%7);                              // segunda-feira
const letra=d=>'DSTQQSS'[new Date(d*864e5).getUTCDay()];
const tempo=ms=>{const m=Math.ceil(ms/6e4),h=Math.floor(m/60);return h?h+'h'+(m%60?' '+m%60+'min':''):m+'min'};
let LX=null;const lista=()=>LX||(LX=String(window.TCHAN_LISTA||'').split('\n').map(l=>{const p=l.split('|');return [+p[0],p[1],p[2],p[3]]}));
const musica=d=>{const L=lista();return L[(((d-D0)%L.length)+L.length)%L.length]};

/* ---------- estado (S.tch vai pra nuvem, mesclado) ---------- */
const cx=()=>{const t=S.tch&&typeof S.tch==='object'?S.tch:(S.tch={});t.d=t.d||{};t.c=Array.isArray(t.c)?t.c:[];t.a=t.a||{};return t};
const ler=()=>{const t=S.tch||{};return {d:t.d||{},c:Array.isArray(t.c)?t.c:[],a:t.a||{}}};
const VAZIO={x:[],fim:0},meuDia=d=>(ler().d[d]||{})[myId()]||VAZIO;
const delaDia=d=>{const o=ler().d[d]||{},k=Object.keys(o).find(k=>k!==myId());return k?o[k]:null};
const np=n=>n+(n===1?' ponto':' pontos');
const pts=g=>g&&g.fim===1?PTS[g.x.length-1]||0:0;
function soma(meu,de){const t=ler(),m=myId();let s=0;const ok=k=>(k===m)===meu;
  for(const d in t.d)if(+d>=de)for(const k in t.d[d])if(ok(k))s+=pts(t.d[d][k]);
  for(const c of t.c)if((c.by!==m)===meu&&c.d>=de)s+=pts(c);
  if(de<0)for(const k in t.a)if(ok(k))s+=t.a[k]||0;return s}
window.tcTotal=()=>({me:soma(true,-1),them:soma(false,-1)}); /* placar geral, pra retrospectiva */
/* depois de 8 dias cada celular guarda só a soma dos próprios pontos, pra não pesar a nuvem */
function enxuga(){const t=ler(),m=myId(),lm=dia()-GUARDA;let s=0,mex=false;if(!S.tch||(window.CLOUD&&!S.puid))return;
  for(const d of Object.keys(t.d)){if(+d>=lm)continue;if(t.d[d][m]){s+=pts(t.d[d][m]);delete t.d[d][m];mex=true}if(!Object.keys(t.d[d]).length){delete t.d[d];mex=true}}
  const v=t.c.filter(c=>c.d<lm&&c.by!==m);if(v.length){v.forEach(c=>s+=pts(c));S.tch.c=t.c.filter(c=>!v.includes(c));mex=true}
  if(mex){const c=cx();if(s)c.a[m]=(c.a[m]||0)+s;save()}}
const recebidos=()=>{const d=dia(),m=myId();return ler().c.filter(c=>c.by!==m&&(c.d>=d||(c.d===d-1&&!c.fim)))};
const mandados=()=>{const d=dia(),m=myId();return ler().c.filter(c=>c.by===m&&c.d===d)};
const temOntem=()=>dia()-1>=INI&&!meuDia(dia()-1).fim;
window.tcVez=()=>(meuDia(dia()).fim?0:1)+(temOntem()?1:0)+recebidos().filter(c=>!c.fim).length;

/* pras missões e pro card Hoje */
window.tcMis=()=>({tcDia:meuDia(dia()).fim?1:0,tcMand:mandados().length});
window.tcHoje=()=>{const n=recebidos().filter(c=>!c.fim).length,h=!meuDia(dia()).fim,o=temOntem();
  return n?(n===1?par()+' te mandou uma música':par()+' te mandou '+n+' músicas'):o?'A música de ontem some às 20h':h?'Falta a música de hoje':''};

/* partida aberta: guarda só qual é; o conteúdo é sempre lido do estado, porque a nuvem pode trocar os objetos */
let J=null,capa='',link='',susp=false,modo='semana',pend=null;
function part(){if(!J)return null;
  if(J.d!=null){const m=musica(J.d),g=meuDia(J.d);return {id:m[0],t:m[1],a:m[2],e:m[3],x:g.x,fim:g.fim}}
  const c=ler().c.find(c=>c.id===J.c);return c?{id:c.m[0],t:c.m[1],a:c.m[2],e:'',x:c.x||[],fim:c.fim||0,dica:c.dica}:null}
function grava(x,fim){const t=cx();
  if(J.d!=null){const o=t.d[J.d]=t.d[J.d]||{};o[myId()]={x,fim}}else{const c=t.c.find(c=>c.id===J.c);if(c){c.x=x;c.fim=fim}}
  save()}

/* ---------- Deezer: só busca e toca. Nada do áudio é guardado ---------- */
let nJ=0;
function dz(cam,p){return new Promise((ok,no)=>{const f='tcdz_'+(++nJ),s=document.createElement('script');
  const sai=()=>{clearTimeout(t);s.remove();setTimeout(()=>{delete window[f]},30000)};
  const t=setTimeout(()=>{window[f]=()=>{};sai();no(Error('tempo'))},12000);
  window[f]=d=>{sai();d&&!d.error?ok(d):no(Error((d&&d.error&&d.error.message)||'vazio'))};
  s.onerror=()=>{sai();no(Error('rede'))};
  s.src='https://api.deezer.com/'+cam+'?'+new URLSearchParams(Object.assign({},p,{output:'jsonp',callback:f}));document.head.append(s)})}
async function faixa(id,t,a){let r=null;try{r=await dz('track/'+id)}catch(e){if(e.message==='rede'||e.message==='tempo')throw e}
  /* trava: se o código apontar pra outra música, procura pelo nome em vez de tocar errado */
  const bate=r&&(tnorm(r.title).includes(tnorm(t))||tnorm(t).includes(tnorm(r.title))||mesmoArt(r.artist.name,a));
  if(bate&&r.preview)return r;
  const d=await dz('search',{q:a+' '+t,limit:20});r=(d.data||[]).find(x=>x.preview&&tnorm(x.title)===tnorm(t)&&mesmoArt(x.artist.name,a));
  if(!r)throw Error('sem trecho');return r}

/* ---------- som ---------- */
const au=new Audio(),pv=new Audio();au.preload='auto';
let lim=0,pego=0,raf=0,seq=0,ctx=null,pvId=0;
const gira=v=>{const p=document.querySelector('#tchanJogo .prato');p&&p.classList.toggle('toca',v)};
function icone(){const b=q('play');if(b)b.innerHTML=au.paused?PLAY:PAUSA}
function para(){au.pause();cancelAnimationFrame(raf);gira(false);icone()}
function passo(){if(au.currentTime>=lim){para();pinta(lim);return}pinta(au.currentTime);raf=requestAnimationFrame(passo)}
au.addEventListener('timeupdate',()=>{if(!au.paused&&au.currentTime>=lim){para();pinta(lim)}});au.addEventListener('ended',para);
document.addEventListener('visibilitychange',()=>{if(document.hidden){para();pv.pause()}});
pv.onplay=pv.onpause=()=>{const b=q('ouve');if(b)b.textContent=pv.paused?'Ouvir o trecho que vai tocar':'Parar'};
async function carrega(){const m=++seq,g=part();if(!g)return false;para();pego=0;au.removeAttribute('src');
  const r=await faixa(g.id,g.t,g.a);if(m!==seq)return false;capa=(r.album||{}).cover_medium||'';link=r.link||'';au.src=r.preview;pego=Date.now();return true}
async function toca(auto){const g=part();if(!g)return;if(!au.paused){para();return}aviso('');
  try{if(!pego||Date.now()-pego>6e5){if(!await carrega())return}
    lim=g.fim?30:SEG[Math.min(g.x.length,5)];au.currentTime=0;await au.play();gira(true);icone();cancelAnimationFrame(raf);passo()
  }catch(e){if(e.name==='AbortError')return;if(e.name==='NotAllowedError'){if(auto!==true)aviso('Toca no botão de novo pra soltar o som.');return}pego=0;if(auto!==true)falha(e)}}
function tchan(bom){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();const n=(f,s,d,v)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+s;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+d+.05)};
  n(262,0,.24,.14);n(262,.3,.24,.14);(bom?[262,330,392,523]:[208,247,294]).forEach(f=>n(f,.6,.85,.1))}catch(e){}}
function falha(e){aviso(e.message==='sem trecho'?'O Deezer não liberou o trecho dessa música aqui.':'Não consegui buscar a música. Vê se tá com internet e tenta de novo.');if(!/rede|tempo/.test(e.message))log('som',e)}
function aviso(t){document.querySelectorAll('.tc .aviso').forEach(a=>{a.hidden=!t;a.textContent=t})}
const NB=48,ALT=[...Array(NB)].map((_,i)=>28+Math.round(Math.abs(Math.sin(i*1.7)*Math.cos(i*.43+1))*72));
function pinta(s){const g=part();if(!g)return;const tot=g.fim?30:16,l=g.fim?30:SEG[Math.min(g.x.length,5)];
  document.querySelectorAll('#tchanJogo .onda i').forEach((b,i)=>{const t=i/NB*tot;b.className=(!g.fim&&SEG.includes(Math.round(t*3)/3)&&i?'s ':'')+(t<s?'p':t<l?'l':'')});
  if(q('seg'))q('seg').textContent=s.toFixed(1).replace('.',',')+' s'}

/* ---------- jogar ---------- */
function chuta(r){const g=part();if(!g||g.fim||susp)return;para();let k='pula',txt='Pulou';
  if(r){txt=r.t+' · '+r.a;const mt=tnorm(r.t)===tnorm(g.t),ma=mesmoArt(r.a,g.a);k=r.id===g.id||(mt&&ma)?'ok':mt?'nome':ma?'art':'erro'}
  if(k==='nome'){aviso('O nome é esse! Mas a gravação é de outro artista. Essa não gastou chance.');return}
  aviso('');const x=g.x.concat([{k,txt:txt.slice(0,90)}]),fim=k==='ok'?1:x.length>=6?2:0,des=J.d==null;
  if(fim){susp=true;tchan(fim===1)}
  grava(x,fim);desJogo();
  if(fim&&window.msInc){if(!des)msInc('tcDia');if(fim===1){msInc('tcOk');if(x.length<=3)msInc('tcBom');if(x.length===1)msInc('tcPrim');if(x.length===6)msInc('tcFio')}}
  if(fim){const j=J;setTimeout(()=>{susp=false;if(J===j&&cur==='tchanJogo'){desJogo();toca(true)}},1500);
    if(window.pingEv){if(des)pingEv('tcRes','Tchantarola',eu()+(fim===1?' acertou tua música na '+x.length+'ª: ':' não acertou tua música: ')+g.t);else if(j.d===dia())pingEv('tcDia','Tchantarola',eu()+(fim===1?' acertou a música de hoje. Consegue bater?':' não acertou a música de hoje. Tua chance!'))}}}

/* ---------- telas ---------- */
const qd=g=>'<span class="qd">'+SEG.map((_,i)=>`<i class="${g&&g.x[i]?g.x[i].k:''}"></i>`).join('')+'</span>';
const foto=(u0,n,c,cor)=>{const u=u0&&window.mtSrc?mtSrc(u0):u0;return `<span class="tav ${c}"${u?` style="background-image:url('${esc(u)}')"`:''}>${cor?COROA:''}${u?'':esc((n[0]||'?').toUpperCase())}</span>`};
const F=g=>{const n=g.x.length;return n?(g.fim?(g.fim===1?'Acertou na '+n+'ª e fez '+np(pts(g)):'Não rolou dessa vez'):'Já usou '+n+' de 6 chances'):''};
let ultIni='';
function desIni(forca){const el=q('ini');if(!el)return;const d=dia(),de=modo==='semana'?semana(d):-1,a=soma(true,de),b=soma(false,de),t=a+b,hj=meuDia(d),m=musica(d),rec=recebidos(),man=mandados(),rest=Math.max(0,MAXD-man.length),P=esc(par());
  /* cada quadrinho soma a música do dia com os desafios respondidos daquele dia */
  const desD=(meu,k)=>ler().c.filter(c=>c.d===k&&(c.by!==myId())===meu),noDia=(meu,k)=>pts(meu?meuDia(k):delaDia(k))+desD(meu,k).reduce((s,c)=>s+pts(c),0);
  const cel=(meu,k)=>{const g=meu?meuDia(d-k):delaDia(d-k),v=noDia(meu,d-k),n=v||desD(meu,d-k).some(c=>c.fim)?v:'';
    if(g&&g.fim)return `<i class="${v>=8?'a':v>=4?'b':v?'c':'z'}">${v}</i>`;return k<1||(k===1&&d-1>=INI)?`<i class="h" aria-label="música do dia pra jogar">${n}</i>`:n===''?'<i>–</i>':`<i class="${v>=8?'a':v>=4?'b':v?'c':'z'}">${v}</i>`};
  const dias=[6,5,4,3,2,1,0];
  const h=`<section class="tcard"><div class="lin"><h2 class="fx">Placar</h2><div class="tg" id="tc_modo">${[['semana','Semana'],['geral','Geral']].map(([k,n])=>`<button data-m="${k}" class="${modo===k?'on':''}" aria-pressed="${modo===k}">${n}</button>`).join('')}</div></div>
   <div class="pl"><div>${foto(S.photoMe,eu(),'r',a>b)}<span><b>${a}</b><small>${esc(eu())}</small></span></div><i>x</i><div>${foto(S.photoThem,par(),'g',b>a)}<span><b>${b}</b><small>${P}</small></span></div></div>
   <div class="cabo"><i style="width:${t?Math.max(6,Math.min(94,a/t*100)):50}%"></i></div><p class="tmut">${a===b?(t?'Tudo empatado.':'Ninguém pontuou ainda.'):esc(a>b?eu():par())+' na frente por '+np(Math.abs(a-b))+'.'}${modo==='semana'?' Fecha domingo às 20h.':''}</p></section>
  <section class="palco hoje"><span class="v">${vinil('','ini')}</span><p>Música de hoje</p><h2>${hj.fim?esc(m[1]):hj.x.length?'Tá quase saindo!':'Que música é essa?'}</h2><p>${hj.fim?esc(m[2])+'<br>'+F(hj):F(hj)||'Vale até 10 pontos'}</p><p style="margin:6px 0 12px">Troca em ${tempo(faltam())}</p><button class="go" data-d="${d}">${hj.fim?'Ver resultado':hj.x.length?'Continuar':'Tocar'}</button></section>
  ${temOntem()?`<section class="tcard ont lin"><span class="ic">${T(RELOG)}</span><span class="fx"><b>A de ontem ainda dá tempo</b><span class="t">Some em ${tempo(faltam())}</span></span><button class="go mini" data-d="${d-1}">Jogar</button></section>`:''}
  <section class="tcard"><h2>Desafios</h2><div class="des">
   ${rec.map(c=>`<div class="lin"><span class="ic" style="background:var(--lilsoft);color:var(--lil2)">${T(MTI.tchan)}</span><span class="fx"><b>${c.fim?esc(c.m[1]):P+' te mandou uma'}</b><span class="tmut">${F({x:c.x||[],fim:c.fim})||(c.dica?'Tem dica. ':'')+(c.d<d?'Some às 20h':'Vale até 10 pontos')}</span></span><button class="go mini ${c.fim?'sec':''}" data-c="${esc(c.id)}">${c.fim?'Ver':'Jogar'}</button></div>`).join('')||`<p class="tmut">${P} ainda não te mandou nada hoje.</p>`}
   ${man.map(c=>`<div class="lin"><span class="ic">${T(CART)}</span><span class="fx"><b>${esc(c.m[1])}</b><span class="tmut">${c.fim?P+(c.fim===1?' acertou na '+c.x.length+'ª':' não acertou'):'Esperando '+P}</span></span></div>`).join('')}</div>
   ${rest?`<button class="go sec" id="tc_abreM" style="margin-top:12px">Mandar música pra ${P}</button>`:''}<div class="lin" style="margin-top:12px;justify-content:center;gap:8px"><span class="pips">${[...Array(MAXD)].map((_,i)=>`<i class="${i<rest?'on':''}"></i>`).join('')}</span><span class="tmut">${rest===2?'Dá pra mandar 2 hoje':rest?'Dá pra mandar mais 1 hoje':'Já mandou os 2 de hoje'}</span></div></section>
  <section class="tcard"><h2>Últimos 7 dias</h2><div class="sem"><span></span>${dias.map(k=>`<span>${k?letra(d-k):'hoje'}</span>`).join('')}<span>total</span><b>${esc(eu()[0])}</b>${dias.map(k=>cel(true,k)).join('')}<em>${dias.reduce((s,k)=>s+noDia(true,d-k),0)}</em><b class="g">${esc(par()[0])}</b>${dias.map(k=>cel(false,k)).join('')}<em>${dias.reduce((s,k)=>s+noDia(false,d-k),0)}</em></div><p class="tmut" style="margin-top:10px">Música do dia mais os desafios.</p></section>`;
  if(h===ultIni&&!forca)return;ultIni=h;el.innerHTML=h;
  el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>abre({d:+b.dataset.d,nome:+b.dataset.d===dia()?'Música de hoje':'Música de ontem'}));
  el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>abre({c:b.dataset.c,nome:'Desafio de '+par()}));
  q('modo').onclick=e=>{const b=e.target.closest('button');if(b){modo=b.dataset.m;desIni(true)}};
  if(q('abreM'))q('abreM').onclick=()=>{pend=null;go('tchanMandar');desMandar()}}
function abre(j){J=j;capa='';link='';susp=false;go('tchanJogo');q('jogoT').textContent=j.nome;desJogo();$('tchanJogo').scrollTop=0;
  carrega().then(ok=>{const g=part();if(ok&&g&&g.fim&&J===j)desJogo()}).catch(falha)}
function dica(g){const n=g.x.length,L=[];
  if(g.dica&&n>=1)L.push(par()+' deu a dica: '+g.dica);if(n>=3&&EST[g.e])L.push('Estilo: '+EST[g.e]);
  if(n>=5)L.push('O artista começa com "'+(g.a.replace(/^[^\p{L}\p{N}]+/u,'')[0]||g.a[0]).toUpperCase()+'"');
  return L.length?'<p class="dica">'+L.map(esc).join('<br>')+'</p>':''}
function desJogo(){const el=q('jogo'),g=part();if(!el)return;if(!g){el.innerHTML='<section class="tcard"><p class="tmut">Esse desafio já saiu do ar.</p></section>';return}
  const n=g.x.length,f=g.fim&&!susp,s=SEG[Math.min(n,5)],w=f&&capa,cores=['#FFD76A','#FF8FB3','#B79CFF','#7FE0A8','#fff'];
  el.innerHTML=`<section class="palco toca-d">${f&&g.fim===1?`<div class="conf">${[...Array(26)].map((_,i)=>`<i style="left:${(i*37)%100}%;background:${cores[i%5]};animation-delay:${(i*.13)%1.1}s"></i>`).join('')}</div>`:''}
   <div class="prato ${w?'comcapa':''}"><span class="v gira">${vinil(w?capa:'')}</span>${BRACO}<button class="bt" id="tc_play" aria-label="Tocar o trecho">${au.paused?PLAY:PAUSA}</button></div>
   ${f?`<div class="rev"><h2>${esc(g.t)}</h2><p class="a">${esc(g.a)}</p>${g.fim===1?`<span class="pts">+${np(pts(g))}</span>`:'<span class="pts n">Sem pontos nessa</span>'}</div>`:''}
   <div class="onda" aria-hidden="true">${ALT.map(a=>`<i style="height:${a}%"></i>`).join('')}</div><div class="tp"><span id="tc_seg">0,0 s</span><span>${f?'trecho inteiro':'liberado: '+s+' s'}</span></div>
   ${f?(link?`<div class="rev"><a href="${esc(link)}">Ouvir inteira no Deezer</a></div>`:''):`<div class="esc">${PTS.map((p,i)=>`<i class="${g.x[i]?g.x[i].k:i===n?'ag':''}">${p}</i>`).join('')}</div>`}
   ${susp?'<div class="susp"><span>Tchan</span><span>tchan</span><span>tchaaan!</span></div>':''}</section>
  ${g.fim?(susp?'':`<div id="tc_comp">${compara(g)}</div><button class="go" id="tc_sair">Voltar pro jogo</button>`):`<section class="tcard">${dica(g)}<input id="tc_q" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Que música é essa?" aria-label="Nome da música ou artista"><div class="sug" id="tc_sug"></div><button class="go sec" id="tc_pula" style="margin-top:10px">${n<5?`Pular e ouvir mais ${SEG[n+1]-s} s`:'Desisto, mostra aí'}</button></section>
  ${n?`<section class="tent">${g.x.map((x,i)=>`<div class="${x.k}">${i+1}. ${esc(x.txt)}${x.k==='art'?'<small>O artista é esse! Falta a música</small>':x.k==='erro'?'<small>Não é essa</small>':''}</div>`).reverse().join('')}</section>`:''}`}`;
  q('play').onclick=()=>toca();if(q('sair'))q('sair').onclick=()=>back();if(q('pula'))q('pula').onclick=()=>chuta(null);
  if(q('q')){q('q').oninput=e=>busca(e.target.value,q('sug'),chuta);q('q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const b=q('sug').querySelector('button');b&&b.click()}}}
  pinta(0)}
function compara(g){const P=esc(par()),lin=(n,x)=>`<div class="lin"><span class="fx">${n}</span>${x&&x.fim?qd(x):'<span class="tmut">ainda não jogou</span>'}</div>`;
  if(J.d==null)return `<section class="tcard esc2">${lin(esc(eu()),g)}<p class="tmut">${P} vai receber teu resultado.</p></section>`;
  const x=delaDia(J.d),a=pts(g),b=pts(x);
  return `<section class="tcard esc2">${lin(esc(eu()),g)}${lin(P,x)}<p style="color:var(--pri2)">${x&&x.fim?(a===b?(a?'Empate! Sintonia total.':'Ninguém pegou essa.'):(a>b?esc(eu()):P)+' levou essa!'):'O resultado de '+P+' aparece aqui quando jogar.'}</p></section>`}
function desMandar(){const el=q('mand'),P=esc(par());if(!el)return;q('mandT').textContent='Desafiar '+par();
  el.innerHTML=`<section class="tcard">${pend?`<div class="lin" style="margin-bottom:14px"><span class="ic">${T(MTI.tchan)}</span><span class="fx des" style="margin:0;gap:2px"><b>${esc(pend.t)}</b><span class="tmut">${esc(pend.a)}</span></span></div><button class="go sec" id="tc_ouve" style="margin-bottom:10px">Ouvir o trecho que vai tocar</button><input id="tc_dd" maxlength="80" placeholder="Dica pra ${P} (opcional)" aria-label="Dica opcional"><button class="go" id="tc_envia" style="margin:12px 0 14px">Mandar pra ${P}</button><button class="go sec" id="tc_outra">Trocar a música</button>`:`<p class="tmut" style="margin-bottom:12px">Escolhe qualquer música do Deezer. Pode ser a de vocês, aquela do primeiro encontro ou uma bem sacana de difícil.</p><input id="tc_dq" autocomplete="off" placeholder="Buscar música ou artista" aria-label="Buscar música pra desafiar"><div class="sug" id="tc_dsug"></div>`}</section>`;
  if(!pend){q('dq').oninput=e=>busca(e.target.value,q('dsug'),r=>{pend=r;pv.pause();desMandar()});return}
  q('outra').onclick=()=>{pend=null;pv.pause();desMandar()};
  q('ouve').onclick=async()=>{if(!pv.paused){pv.pause();return}aviso('');try{if(pvId!==pend.id||!pv.src||Date.now()-pv._t>6e5){const r=await faixa(pend.id,pend.t,pend.a);pv.src=r.preview;pv._t=Date.now();pvId=pend.id}pv.currentTime=0;await pv.play()}catch(e){if(e.name==='AbortError')return;if(e.name==='NotAllowedError')aviso('Toca no botão de novo pra soltar o som.');else falha(e)}};
  q('envia').onclick=()=>{if(mandados().length>=MAXD){toast('Já mandou os 2 de hoje');return}
    cx().c.push({id:Date.now().toString(36)+String(myId()).slice(0,3),by:myId(),d:dia(),m:[pend.id,pend.t,pend.a],dica:q('dd').value.trim(),x:[],fim:0});
    pend=null;pv.pause();save();window.msInc&&msInc('tcMand');window.SFX&&SFX.play('send');if(window.pingEv)pingEv('tcNovo','Tchantarola',eu()+' te mandou uma música pra adivinhar');toast('Música enviada pra '+par());back()}}
const regras=`<section class="tcard regras"><h2>Uma música por dia</h2><ul><li>É a mesma pra vocês dois e troca às 20h.</li><li>Toca 1 segundo. Errou ou pulou, libera mais um pedaço.</li><li>São 6 chances: ${PTS.join(', ')} pontos. Errou todas, não ganha nada.</li><li>Acertou só o artista, o jogo avisa.</li></ul></section><section class="tcard regras"><h2>Perdeu o dia?</h2><ul><li>Dá pra jogar a de ontem até as 20h de hoje, valendo os mesmos pontos.</li><li>Ficou dois dias sem jogar, a mais antiga já era.</li></ul></section><section class="tcard regras"><h2>Desafios</h2><ul><li>Cada um manda até 2 por dia, com qualquer música.</li><li>Vale jogar no dia ou até as 20h do dia seguinte.</li><li>Quem recebe ganha pontos pela mesma tabela.</li></ul></section><p class="tmut" style="text-align:center">Trechos oficiais de 30 segundos, tocados direto do Deezer. Precisa de internet.</p>`;

/* ---------- busca ---------- */
let bT=0,bN=0,IX=null;
function busca(v,alvo,pega){clearTimeout(bT);const m=++bN,k=norm(v);if(k.length<2){alvo.innerHTML='';return}
  const vis=new Set(),R=[],poe=(id,t,a)=>{const c=tnorm(t)+'|'+tnorm(a);if(R.length>=6||vis.has(c))return;vis.add(c);R.push({id,t,a})};
  const mostra=()=>{alvo.innerHTML=R.map((r,i)=>`<button data-n="${i}"><b>${esc(r.t)}</b><span>${esc(r.a)}</span></button>`).join('');alvo.onclick=e=>{const b=e.target.closest('button');if(b)pega(R[+b.dataset.n])}};
  IX=IX||lista().map(x=>{const t=norm(x[1]);return t+norm(x[2])+t});
  for(let i=0,n=0;i<IX.length&&n<4;i++)if(IX[i].includes(k)){const x=lista()[i];poe(x[0],x[1],x[2]);n++}
  mostra();
  bT=setTimeout(async()=>{try{const d=await dz('search',{q:v,limit:25});if(m!==bN||!alvo.isConnected)return;
    (d.data||[]).filter(x=>x.preview&&!/karaok|made popular|playback/i.test(x.title+x.artist.name)).forEach(x=>poe(x.id,x.title,x.artist.name));mostra();
    if(!R.length)alvo.innerHTML='<p class="tmut">Não achei. Tenta outro pedaço do nome.</p>'}catch(e){if(m===bN)falha(e)}},350)}

/* ---------- encaixe no app ---------- */
const AV='<div class="aviso" role="alert" hidden></div>';
const css=document.createElement('style');
css.textContent=`
  .tc{gap:14px;font-weight:700;--peach2:var(--orange2);--ok:#22804F;--oks:#DDF4E6;--am:#8F5B00;--ams:#FFF0CC;--tcs:color-mix(in srgb,var(--pri2) 82%,#200010)}
  body.dark .tc{--ok:#7FE0A8;--oks:#22473A;--am:#FFD27A;--ams:#4C3C22;--tcs:rgba(0,0,0,.35)}
  .tc .tcard{background:var(--card);border-radius:24px;padding:17px;box-shadow:var(--sh2)}
  .tc .tmut{color:var(--mut);font-size:14px}
  .tc .qb{width:44px;height:44px;border-radius:15px;background:var(--card);color:var(--fg);box-shadow:var(--sh3);display:grid;place-items:center;flex:none;font-weight:900;font-size:19px}
  .tc .corpo{display:flex;flex-direction:column;gap:14px}
  .tc .corpo h2{font-weight:900;font-size:19px;line-height:1.2;margin:0}
  .tc .corpo p{margin:0}
  .tc button{border:0;cursor:pointer;background:none;padding:0;font-family:inherit;color:inherit}
  .tc :focus-visible{outline:3px solid var(--lil2);outline-offset:2px}
  .tc .lin{display:flex;align-items:center;gap:12px}
  .tc .lin>.fx{flex:1}
  .tc .go{display:block;width:100%;min-height:52px;border-radius:16px;background:var(--pri);color:#fff;font-weight:900;font-size:16px;box-shadow:0 4px 0 #A61450}
  .tc .go:active{transform:translateY(3px);box-shadow:0 1px 0 #A61450}
  .tc .sec{background:var(--soft);color:var(--pri2);box-shadow:none}
  .tc .mini{width:auto;flex:none;min-height:44px;padding:0 18px;font-size:15px}
  .tc .pl{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;margin-top:12px}
  .tc .pl>div{display:flex;align-items:center;gap:10px}
  .tc .pl>div:last-child{flex-direction:row-reverse;text-align:right}
  .tc .tav{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:900;font-size:20px;flex:none;border:3px solid var(--card);position:relative}
  .tc .tav.r{background-color:#E6336E;box-shadow:0 0 0 2.5px #E6336E}
  .tc .tav.g{background-color:#7B4FE0;box-shadow:0 0 0 2.5px #7B4FE0}
  .tc .tav svg{position:absolute;top:-19px;left:50%;width:26px;margin-left:-13px;transform:rotate(-9deg)}
  .tc .pl b{font-weight:900;font-size:25px;line-height:1;display:block}
  .tc .pl small{font-size:13px;color:var(--mut)}
  .tc .pl i{font-style:normal;font-weight:900;color:var(--mut);font-size:14px}
  .tc .cabo{height:12px;border-radius:9px;background:#7B4FE0;margin:14px 0 9px;overflow:hidden}
  .tc .cabo i{display:block;height:100%;background:#E6336E;border-right:3px solid var(--card);transition:width .5s}
  .tc .tg{display:flex;background:var(--field);border-radius:12px;padding:3px;flex:none}
  .tc .tg button{min-height:36px;padding:0 12px;border-radius:10px;font-weight:800;font-size:14px;color:var(--mut)}
  .tc .tg .on{background:var(--soft);color:var(--pri2)}
  .tc .palco{position:relative;overflow:hidden;border-radius:28px;color:#fff;background:linear-gradient(140deg,#3A1F5C 0%,#7A2A6E 55%,#E6336E 115%);box-shadow:0 12px 28px rgba(122,42,110,.3)}
  .tc .palco::before{content:"";position:absolute;width:330px;height:330px;border-radius:50%;background:radial-gradient(circle,rgba(255,170,200,.42),transparent 66%);right:-90px;top:-70px}
  .tc .palco>*{position:relative}
  .tc .hoje{padding:20px;min-height:204px;display:flex;flex-direction:column;align-items:flex-start}
  .tc .hoje .v{position:absolute;right:-46px;top:6px;width:206px;height:206px;transform:rotate(14deg)}
  .tc .corpo .hoje h2{font-size:27px;line-height:1.08;max-width:170px;margin:2px 0 6px}
  .tc .corpo .hoje p{font-size:14px;color:#FFE3EC;max-width:172px}
  .tc .hoje .go{background:#fff;color:#B3134F;box-shadow:0 4px 0 rgba(60,10,50,.35);margin-top:auto;width:auto;padding:0 24px}
  .tc .v svg{width:100%;height:100%;display:block;overflow:visible}
  .tc .v{filter:drop-shadow(0 10px 14px rgba(20,5,30,.45))}
  .tc .ont{background:var(--peach);color:var(--fg);box-shadow:none}
  .tc .ont .t{color:var(--peach2)}
  .tc .ic{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;background:var(--soft);color:var(--pri2);flex:none}
  .tc .ic svg{width:26px;height:26px}
  .tc .ont .ic{background:var(--card);color:var(--peach2)}
  .tc .des{display:grid;gap:10px;margin-top:13px}
  .tc .des .lin{background:var(--field);border-radius:18px;padding:10px 12px;min-height:66px}
  .tc .des b,.tc .ont b{display:block;font-weight:900;font-size:16px;line-height:1.2}
  .tc .pips{display:flex;gap:5px}
  .tc .pips i{width:11px;height:11px;border-radius:50%;background:var(--line)}
  .tc .pips .on{background:var(--pri)}
  .tc .sem{display:grid;grid-template-columns:26px repeat(7,1fr);gap:6px;margin-top:12px;align-items:center;text-align:center;font-size:13px;color:var(--mut)}
  .tc .sem i{font-style:normal;font-weight:900;height:34px;border-radius:11px;display:grid;place-items:center;background:var(--field);font-size:13px;color:var(--mut)}
  .tc .sem .a{background:#2E9E63;color:#fff}
  .tc .sem .b{background:#FFC83D;color:#4A2F00}
  .tc .sem .c{background:#F08A4B;color:#3B1700}
  .tc .sem .z{background:#D9486E;color:#fff}
  .tc .sem .h{outline:2px dashed var(--pri);outline-offset:-2px;background:none}
  .tc .sem b{font-weight:900;color:#E6336E;text-align:left}
  .tc .sem b.g{color:var(--lil2)}
  .tc .toca-d{padding:18px 16px 16px;text-align:center}
  .tc .prato{position:relative;width:236px;height:222px;margin:0 auto;display:block}
  .tc .prato .v{position:absolute;left:10px;top:4px;width:216px;height:216px}
  .tc .prato .gira{transform-origin:50% 46%;animation:tcG 3s linear infinite;animation-play-state:paused}
  .tc .toca .gira{animation-play-state:running}
  @keyframes tcG{to{transform:rotate(360deg)}}
  .tc .braco{position:absolute;right:-34px;top:-8px;width:104px;height:170px;transform-origin:80px 22px;transform:rotate(-20deg);transition:transform .45s cubic-bezier(.4,1.5,.6,1);filter:drop-shadow(0 5px 5px rgba(20,5,30,.4))}
  .tc .toca .braco{transform:none}
  .tc .bt{position:absolute;left:118px;top:103px;width:62px;height:62px;margin:-31px;border-radius:50%;display:grid;place-items:center;background:#fff;color:#C2185B;box-shadow:0 4px 12px rgba(20,5,30,.4)}
  .tc .bt svg{width:28px;height:28px}
  .tc .comcapa .bt{width:44px;height:44px;margin:-22px;opacity:.93}
  .tc .comcapa .bt svg{width:20px;height:20px}
  .tc .onda{display:flex;align-items:center;gap:2px;height:50px;margin:12px 0 4px}
  .tc .onda i{flex:1;border-radius:3px;background:#fff;opacity:.2}
  .tc .onda i.l{opacity:.5}
  .tc .onda i.p{opacity:1;background:#FFD76A}
  .tc .onda i.s{margin-left:5px}
  .tc .tp{display:flex;justify-content:space-between;font-size:14px;color:#FFE3EC;font-weight:800}
  .tc .esc{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:12px}
  .tc .esc i{font-style:normal;font-weight:900;font-size:14px;height:36px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.14);color:#FFE3EC}
  .tc .esc .ag{background:#fff;color:#B3134F;transform:scale(1.08)}
  .tc .esc .pula{background:rgba(20,5,30,.35);color:#D9BFD6}
  .tc .esc .erro{background:#C22F55;color:#fff}
  .tc .esc .art{background:#FFC83D;color:#4A2F00}
  .tc .esc .ok{background:#2BA866;color:#fff}
  .tc input{width:100%;min-height:54px;border-radius:17px;border:1.5px solid var(--line);background:var(--field);padding:0 16px;font-size:16px;font-weight:800}
  .tc input::placeholder{color:var(--mut);font-weight:700}
  .tc .sug{display:grid;gap:6px;margin-top:8px}
  .tc .sug:empty{display:none}
  .tc .sug button{text-align:left;padding:8px 14px;border-radius:14px;background:var(--field);min-height:50px;line-height:1.25}
  .tc .sug b{font-weight:900;display:block}
  .tc .sug span{font-size:13px;color:var(--mut)}
  .tc .dica{background:var(--lilsoft);color:var(--lil2);border-radius:14px;padding:10px 14px;font-weight:800;margin-bottom:10px;font-size:14px}
  .tc .tent{display:grid;gap:7px}
  .tc .tent div{border-radius:14px;padding:9px 14px;background:var(--card);font-size:14px;line-height:1.3}
  .tc .tent small{display:block;font-size:13px;color:var(--mut)}
  .tc .tent .art{background:var(--ams)}
  .tc .tent .art small{color:var(--am)}
  .tc .corpo .rev h2{font-size:25px;margin-top:10px}
  .tc .rev .a{font-size:16px;color:#FFD3E1;font-weight:800}
  .tc .pts{display:inline-block;background:#FFD76A;color:#4A2F00;font-weight:900;font-size:22px;border-radius:99px;padding:5px 20px;margin-top:12px}
  .tc .pts.n{background:rgba(255,255,255,.18);color:#fff;font-size:16px;padding:9px 18px}
  .tc .rev a{color:#fff;display:inline-block;padding:12px 8px 0;font-size:14px}
  .tc .susp{position:absolute;inset:0;background:linear-gradient(140deg,#3A1F5C,#7A2A6E);display:grid;place-content:center;font-weight:900;font-size:36px;line-height:1.12;z-index:5}
  .tc .susp span{animation:tcP .3s both}
  .tc .susp span:nth-child(2){animation-delay:.3s}
  .tc .susp span:nth-child(3){animation-delay:.6s;color:#FFD76A;font-size:46px}
  @keyframes tcP{from{opacity:0;transform:scale(.4)}}
  .tc .conf{position:absolute;inset:0;pointer-events:none;overflow:hidden}
  .tc .conf i{position:absolute;top:-14px;width:9px;height:14px;border-radius:3px;animation:tcC 2.4s ease-in both}
  @keyframes tcC{to{transform:translateY(560px) rotate(620deg);opacity:.2}}
  .tc .esc2{display:grid;gap:11px}
  .tc .esc2 .lin{font-weight:900}
  .tc .qd{display:flex;gap:5px}
  .tc .qd i{width:22px;height:22px;border-radius:7px;background:var(--line)}
  .tc .qd .erro{background:#D9486E}
  .tc .qd .pula{background:#A48FA8}
  .tc .qd .art{background:#FFC83D}
  .tc .qd .ok{background:#2E9E63}
  .tc .aviso{background:var(--ams);color:var(--am);border-radius:16px;padding:13px 16px}
  .tc .regras li{margin:7px 0}
  .tc .regras ul{margin:8px 0 0;padding-left:20px;font-weight:700}
  .tc .tav{background-size:cover;background-position:center}
  .tc .sem{grid-template-columns:18px repeat(7,1fr) 36px;gap:5px}.tc .sem em{font-style:normal;font-weight:900;font-size:19px;color:var(--fg)}.tc .sem i{font-size:14px}.tc .sem .h{color:var(--fg)}
  .tc .tcard.ont{background:var(--peach);box-shadow:none}
  .tc .go:not(.sec){box-shadow:0 4px 0 var(--tcs)}.tc .hoje .go{box-shadow:0 4px 0 rgba(60,10,50,.35)}`;
document.head.appendChild(css);
$('jogos').insertAdjacentHTML('afterend',`
  <section class="screen tc" id="tchan"><div class="top" style="margin:0">${BB}<h1 style="flex:1">Tchantarola</h1><button class="qb" id="tc_ajuda" aria-label="Como funciona">?</button></div><div class="corpo" id="tc_ini"></div></section>
  <section class="screen tc" id="tchanJogo"><div class="top" style="margin:0">${BB}<h1 id="tc_jogoT" style="font-size:23px"></h1></div>${AV}<div class="corpo" id="tc_jogo"></div></section>
  <section class="screen tc" id="tchanMandar"><div class="top" style="margin:0">${BB}<h1 id="tc_mandT" style="font-size:23px"></h1></div>${AV}<div class="corpo" id="tc_mand"></div></section>
  <section class="screen tc" id="tchanRegras"><div class="top" style="margin:0">${BB}<h1 style="font-size:23px">Como funciona</h1></div><div class="corpo">${regras}</div></section>`);
q('ajuda').onclick=()=>go('tchanRegras');
/* saiu da tela do jogo: para o som. Entrou na inicial: redesenha (também quando volta pelo botão do celular) */
const oShow=window.show;window.show=function(id){const antes=cur,r=oShow.apply(this,arguments);try{if(antes!==id){if(antes==='tchanJogo')para();if(antes==='tchanMandar')pv.pause()}
  if(id==='tchan'){aviso('');enxuga();desIni(true)}}catch(e){log('tela',e)}return r};
/* desafio novo ou resultado chegou com o app aberto */
function vigia(){const c=ler().c,m=myId(),novo={};c.forEach(x=>novo[x.id]=x.fim||0);const v=S.tchV;S.tchV=novo;if(!v||JSON.stringify(v)===JSON.stringify(novo))return;
  c.forEach(x=>{if(x.by!==m&&v[x.id]===undefined&&!x.fim&&x.d>=dia()-1)toast(par()+' te mandou uma música no Tchantarola');
    if(x.by===m&&v[x.id]===0&&x.fim)toast(par()+(x.fim===1?' acertou "':' não acertou "')+x.m[1]+'"')})}
const oR=window.renderExtra2;window.renderExtra2=function(){const r=oR?oR.apply(this,arguments):null;
  try{vigia();if(cur==='tchan')desIni();if(cur==='tchanJogo'&&!susp){const g=part(),c=q('comp');if(g&&g.fim&&c){const h=compara(g);if(c._h!==h){c._h=h;c.innerHTML=h}}}}catch(e){log('render',e)}return r};
setInterval(()=>{try{if(cur==='tchan'&&!document.hidden)desIni()}catch(e){}},30000);
window.tcTeste={part,dia,musica,faixa,au,ler,chuta,soma,lista,enxuga};
})();
