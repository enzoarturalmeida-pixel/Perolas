www/game.js 
const cv=document.getElementById('cv'),cx=cv.getContext('2d'),W=360,H=540;let c=cx;
const $=id=>document.getElementById(id);
let best=0;try{best=+localStorage.getItem('perolas')||0}catch(e){}
let ev={k:'',t:0},evT=22,bv=0,pop=0,lvlFlash=0,lvl=1,banner=0,fx={magnet:0,shield:0,x2:0,slow:0};
$('rec').textContent=best?'Recorde: '+best:'Seu recorde aparece aqui';
let dir=0,L=false,R=false,run=false,boat={x:180,w:68},items=[],score=0,lives=3,t=0,spawn,last,parts=[],texts=[],rings=[],shake=0,flash=0,hurt=0;
const bub=Array.from({length:16},(_,i)=>({x:(i*47)%W,s:14+(i*7)%22,o:(i*61)%H,r:1.5+(i%3)}));

let AC=null,muted=false,combo=0;
function initAudio(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}}
function tone(f,d,type,v,to,at){if(!AC||muted)return;const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+(at||0);o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+d+.02)}
function noise(d,v){if(!AC||muted)return;const n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='lowpass';f.frequency.value=900;g.gain.value=v;s.buffer=b;s.connect(f);f.connect(g);g.connect(AC.destination);s.start()}
const scale=[0,2,4,7,9,12,14,16,19];
const sfx={
 pearl(){const f=659*Math.pow(2,scale[Math.min(Math.max(combo-1,0),8)]/12);tone(f,.16,'sine',.22);tone(f*1.5,.2,'sine',.14,0,.07)},
 mine(){noise(.5,.5);tone(160,.45,'sawtooth',.25,40)},
 near(){tone(1400,.07,'square',.1);tone(1800,.09,'square',.1,0,.06)},
 power(){tone(784,.12,'square',.12);tone(1175,.2,'triangle',.18,0,.08)},
 level(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.2,'triangle',.2,0,i*.08))},
 start(){[523,659,784].forEach((f,i)=>tone(f,.18,'triangle',.2,0,i*.09))},
 over(nb){(nb?[523,659,784,1047]:[392,330,262]).forEach((f,i)=>tone(f,.28,nb?'triangle':'sine',.22,0,i*.16))}
};
$('sound').addEventListener('click',()=>{muted=!muted;$('sound').textContent=muted?'🔇':'🔊';if(!muted)initAudio()});

const EV=[
 {id:'natal',n:'Natal no mar',em:'🎁',pl:'Presentes',from:[12,1],to:[1,6],goal:30,skin:'e1'},
 {id:'carn',n:'Carnaval submarino',em:'🎭',pl:'Máscaras',from:[2,1],to:[3,5],goal:30,skin:'e2'},
 {id:'pasc',n:'Páscoa no recife',em:'🥚',pl:'Ovos',from:[3,20],to:[4,20],goal:30,skin:'e3'},
 {id:'jun',n:'Festa junina',em:'🌽',pl:'Espigas de milho',from:[6,1],to:[7,15],goal:30,skin:'e4'},
 {id:'bday',n:'Aniversário do Pérolas',em:'🎂',pl:'Bolos',from:[12,10],to:[12,20],goal:30,skin:'e6'},
 {id:'hal',n:'Noite assombrada',em:'🎃',pl:'Abóboras',from:[10,15],to:[11,3],goal:30,skin:'e5'}];
const SK={
 b0:{n:'Barquinho',d:'O clássico, equilibrado.',w:68,type:'sail',cost:0,h1:'#f3e5b8',h2:'#b98f52',tr:'#ff4a36',s1:'#ffffff',s2:'#ff4a36',fl:'#35ffc8'},
 b1:{n:'Canoa veloz',d:'Rápida e estreita: mais velocidade.',w:56,spd:1.22,type:'sail',cost:120,h1:'#7dffd9',h2:'#00a37a',tr:'#ffffff',s1:'#d6fff3',s2:'#00c28f',fl:'#ffffff'},
 b2:{n:'Galeão pirata',d:'Casco largo pega mais pérolas, mas é mais lento.',w:90,spd:.95,type:'ship',cost:260,h1:'#a2713b',h2:'#4a2b12',tr:'#1b1b1b',s1:'#2b2b33',s2:'#2b2b33',fl:'#ffffff'},
 b3:{n:'Submarino',d:'Começa cada partida com escudo.',w:70,type:'sub',perk:'shield',cost:420,h1:'#ffd24a',h2:'#e09b00',tr:'#ffffff'},
 b4:{n:'Catamarã neon',d:'Os bônus duram 30% mais.',w:76,pw:1.3,type:'cat',cost:560,h1:'#b66bff',h2:'#5a2bd6',tr:'#35ffc8',s1:'#ffe36b',s2:'#ff4de1',fl:'#35ffc8'},
 b5:{n:'Barco real',d:'Pérolas douradas valem 8.',w:80,gold:8,type:'sail',cost:850,h1:'#ffd24a',h2:'#c47a00',tr:'#c3192b',s1:'#ffffff',s2:'#ffd24a',fl:'#ff4a36'},
 e1:{n:'Trenó natalino',d:'Douradas valem 7.',ev:'natal',em:'🎄',w:72,gold:7,type:'sail',h1:'#ff4a36',h2:'#a8101c',tr:'#ffffff',s1:'#ffffff',s2:'#1fbf5a',fl:'#ffd24a'},
 e2:{n:'Barco de carnaval',d:'Mais veloz e colorido.',ev:'carn',em:'🎭',w:68,spd:1.12,type:'sail',h1:'#ff4de1',h2:'#7a1fff',tr:'#ffd24a',s1:'#35ffc8',s2:'#ffd24a',fl:'#ff4a36'},
 e3:{n:'Barco-ovo',d:'Os bônus duram 25% mais.',ev:'pasc',em:'🥚',w:72,pw:1.25,type:'sail',h1:'#ffd1e8',h2:'#c9a3ff',tr:'#fff3a8',s1:'#c8f5ff',s2:'#ffd1e8',fl:'#fff3a8'},
 e4:{n:'Barco junino',d:'Douradas valem 7.',ev:'jun',em:'🌽',w:72,gold:7,type:'sail',h1:'#d9a441',h2:'#8a5a1a',tr:'#ff4a36',s1:'#ffe08a',s2:'#4db8ff',fl:'#ff4a36'},
 e6:{n:'Barco de festa',d:'+15% de pérolas guardadas.',ev:'bday',em:'🎂',w:74,bank:.15,type:'sail',h1:'#ff7ad9',h2:'#a62bd6',tr:'#ffd24a',s1:'#ffffff',s2:'#4db8ff',fl:'#ffd24a'},
 e5:{n:'Barco fantasma',d:'Começa com escudo.',ev:'hal',em:'🎃',w:70,perk:'shield',type:'sail',h1:'#ff8a1f',h2:'#6a1fa8',tr:'#1b1b1b',s1:'#2a0f4a',s2:'#ff8a1f',fl:'#35ffc8'}};
const UP=[
 {id:'mag',e:'🧲',n:'Ímã duradouro',d:'+1s de duração por nível.',max:5,c:70},
 {id:'shd',e:'🛡️',n:'Escudo reforçado',d:'+1,5s de duração por nível.',max:5,c:70},
 {id:'hrt',e:'❤️',n:'Coração extra',d:'+1 vida máxima por nível.',max:2,c:300},
 {id:'gld',e:'✨',n:'Faro dourado',d:'+1,5% de pérolas douradas por nível.',max:5,c:90},
 {id:'pwr',e:'🎁',n:'Maré de bônus',d:'+1% de chance de bônus por nível.',max:5,c:90},
 {id:'spd',e:'💨',n:'Remos afiados',d:'+4% de velocidade por nível.',max:5,c:80},
 {id:'bnk',e:'🌾',n:'Colheita farta',d:'+5% de pérolas guardadas por nível.',max:5,c:100}];
function loadSave(){let d={};try{d=JSON.parse(localStorage.getItem('perolas_save')||'{}')||{}}catch(e){}
  const v=Object.assign({bank:0,own:['b0'],boat:'b0',ev:{},bl:1,gift:{}},d,{up:Object.assign({mag:0,shd:0,hrt:0,gld:0,pwr:0,spd:0,bnk:0},d.up||{})});
  if(!v.name)v.name='Jogador'+Math.floor(1000+Math.random()*9000);
  if(!v.own.includes('b0'))v.own.push('b0');if(!SK[v.boat]||!v.own.includes(v.boat))v.boat='b0';return v}
function save(){try{localStorage.setItem('perolas_save',JSON.stringify(SV))}catch(e){}}
function activeEvs(){const d=new Date(),m=(d.getMonth()+1)*100+d.getDate();return EV.filter(e=>{const a=e.from[0]*100+e.from[1],b=e.to[0]*100+e.to[1];return a<=b?(m>=a&&m<=b):(m>=a||m<=b)})}
let SV=loadSave(),U=SV.up,sk=SK[SV.boat],SPD=1,maxL=3,AEs=activeEvs(),newSkin=null,tab=1;
function seaGot(id){
  const e=EV.find(x=>x.id===id);SV.ev[id]=(SV.ev[id]||0)+1;
  if(SV.ev[id]>=e.goal&&!SV.own.includes(e.skin)){SV.own.push(e.skin);newSkin=e.skin;save();texts.push({x:W/2,y:270,life:1.8,t:'Barco exclusivo desbloqueado!',col:'#ffd24a',sz:20});sfx.level()}
}
function thumb(cn,id){const g=cn.getContext('2d'),oc=c,ob=boat,oh=hurt;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,112,70);c=g;boat={x:56,w:SK[id].w};hurt=0;try{drawBoat(id,42)}finally{c=oc;boat=ob;hurt=oh}}
const p2=n=>String(n).padStart(2,'0');
const esc=x=>String(x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const MT=[
 {k:'pearls',e:'🦪',t:n=>'Pegue '+n+' pérolas',g:[40,80,120],r:50},
 {k:'gold',e:'✨',t:n=>'Pegue '+n+' pérolas douradas',g:[3,5,8],r:60},
 {k:'pw',e:'🎁',t:n=>'Pegue '+n+' bônus',g:[4,6,9],r:50},
 {k:'near',e:'😅',t:n=>'Escape por pouco de '+n+' minas',g:[3,5,8],r:55},
 {k:'combo',e:'🔥',t:n=>'Faça uma sequência de '+n+' pérolas',g:[8,12,18],r:60},
 {k:'lvl',e:'🏆',t:n=>'Chegue ao nível '+n+' em uma partida',g:[3,4,6],r:60},
 {k:'score',e:'🎯',t:n=>'Faça '+n+' pontos em uma partida',g:[40,70,110],r:60},
 {k:'runs',e:'🎮',t:n=>'Jogue '+n+' partidas',g:[2,3,5],r:40},
 {k:'sea',e:'🎉',t:n=>'Pegue '+n+' itens de evento',g:[3,5,8],r:70,ev:1}];
const dayKey=d=>{d=d||new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
function rngS(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let u=Math.imul(a^a>>>15,1|a);u=u+Math.imul(u^u>>>7,61|u)^u;return((u^u>>>14)>>>0)/4294967296}}
function makeMissions(k){
  const r=rngS(+k.replace(/-/g,'')),pool=MT.filter(m=>!m.ev||AEs.length),m=[];
  while(m.length<3){const T=pool.splice(Math.floor(r()*pool.length),1)[0],gi=Math.floor(r()*3);m.push({k:T.k,g:T.g[gi],r:Math.round(T.r*(1+gi*.5)),p:0,c:false})}
  return{day:k,m,chest:false};
}
function ensureDay(){
  const k=dayKey();if(SV.dq&&SV.dq.day===k)return;
  SV.streak=(SV.dq&&SV.dq.day===dayKey(new Date(Date.now()-864e5)))?(SV.streak||0)+1:1;
  SV.dq=makeMissions(k);save();
}
function mq(k,n,abs){
  if(!SV.dq)return;
  for(const m of SV.dq.m){if(m.k!==k||m.p>=m.g)continue;m.p=Math.min(m.g,abs?Math.max(m.p,n):m.p+n);
    if(m.p>=m.g){texts.push({x:W/2,y:290,life:1.6,t:'Missão cumprida!',col:'#35ffc8',sz:20});sfx.power()}}
}
let DB=null,UID=null,rankState='loading',rankData=[],rankRO=false,pushing=false;
const shopOpen=()=>$('shop').style.display==='flex';
async function initRank(){
  if(!(window.claude&&claude.use)){rankState='off';return}
  setTimeout(()=>{if(rankState==='loading'){rankState='off';if(shopOpen()&&tab===4)renderShop()}},10000);
  try{
    const db=await claude.use('db'),us=await claude.use('user');
    if(!db||!us){rankState='off'}else{
      UID=await us.id();
      if(!UID){rankState='off'}else{
        DB=db;rankState='on';
        DB.collection('ranking').orderBy('best','desc').limit(20).onSnapshot(sn=>{rankData=sn.docs.map(d=>{const v=d.data()||{};return{id:d.id,name:String(v.name||'?').slice(0,12),best:Math.max(0,Math.floor(+v.best||0)),lvl:Math.max(1,Math.floor(+v.lvl||1))}});if(shopOpen()&&tab===4)renderShop()},()=>{rankState='off'});
        pushRank();
      }}
  }catch(e){rankState='off'}
  if(shopOpen()&&tab===4)renderShop();
}
async function pushRank(){
  if(rankState!=='on'||!DB||pushing||!best)return;pushing=true;
  try{
    const ref=DB.collection('ranking').doc(UID),sn=await ref.get(),cur=sn.exists?(+sn.data().best||0):0;
    if(!sn.exists||best>cur)await ref.set({name:SV.name,best:best,lvl:SV.bl||1,boat:SV.boat});
    else if(sn.data().name!==SV.name)await ref.update({name:SV.name});
    rankRO=false;
  }catch(e){if(e&&e.code==='invalid_argument')rankRO=true}
  pushing=false;
}
function renderShop(){
  const L2=$('list'),st=L2.scrollTop;let h='';
  $('bank').textContent='🦪 '+SV.bank;
  $('stt').textContent=['','Loja','Loja','Missões diárias','Ranking global','Eventos','Ofertas'][tab];
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',+b.dataset.tab===tab));
  const info=x=>`<div class="row"><div class="tx">${x}</div></div>`;
  if(tab===1)for(const id in SK){
    const k=SK[id],own=SV.own.includes(id),ev=k.ev&&EV.find(e=>e.id===k.ev);
    const btn=SV.boat===id?'<button class="mini" disabled>Em uso</button>':own?`<button class="mini use" data-use="${id}">Usar</button>`:ev?`<button class="mini no" disabled>Evento ${ev.em}</button>`:`<button class="mini ${SV.bank>=k.cost?'':'no'}" data-buy="${id}">🦪 ${k.cost}</button>`;
    h+=`<div class="row"><canvas width="224" height="140" data-b="${id}"></canvas><div class="tx"><b>${k.n}</b>${k.d}${ev&&!own?` Evento ${ev.n}: ${SV.ev[ev.id]||0}/${ev.goal}.`:''}<div class="act">${btn}</div></div></div>`}
  else if(tab===2)for(const u of UP){
    const l=SV.up[u.id],cost=u.c*(l+1);
    h+=`<div class="row"><div class="em">${u.e}</div><div class="tx"><b>${u.n}</b>${u.d}<br><span class="pips">${'●'.repeat(l)+'○'.repeat(u.max-l)}</span><div class="act">${l>=u.max?'<button class="mini" disabled>Máximo</button>':`<button class="mini ${SV.bank>=cost?'':'no'}" data-up="${u.id}">🦪 ${cost}</button>`}</div></div></div>`}
  else if(tab===3){
    ensureDay();const q=SV.dq,sk2=SV.streak||1,all=q.m.every(m=>m.c);
    h+=info(`<b>🔥 ${sk2} ${sk2>1?'dias seguidos':'dia'} jogando</b>Missões novas todo dia. Quanto mais dias seguidos, maior o prêmio do baú.`);
    q.m.forEach((m,i)=>{const T=MT.find(x=>x.k===m.k);
      h+=`<div class="row"><div class="em">${T.e}</div><div class="tx"><b>${T.t(m.g)}</b><div class="bar"><i style="width:${m.p/m.g*100}%"></i></div>${m.p}/${m.g}<div class="act">${m.c?'<button class="mini" disabled>Resgatado ✓</button>':m.p>=m.g?`<button class="mini" data-claim="${i}">Resgatar 🦪 ${m.r}</button>`:`<button class="mini no" disabled>🦪 ${m.r}</button>`}</div></div></div>`});
    h+=`<div class="row"><div class="em">🎁</div><div class="tx"><b>Baú diário</b>Resgate as 3 missões e abra o baú: 🦪 ${100+15*Math.min(sk2,7)}.<div class="act">${q.chest?'<button class="mini" disabled>Baú aberto ✓</button>':all?'<button class="mini" data-chest="1">Abrir baú</button>':'<button class="mini no" disabled>Faltam missões</button>'}</div></div></div>`}
  else if(tab===4){
    h+=`<div class="row"><div class="tx"><b>Seu apelido</b>Aparece no ranking (até 12 letras).<input id="nick" maxlength="12" placeholder="Apelido"><div class="act"><button class="mini use" data-nick="1">Salvar apelido</button></div></div></div>`;
    if(rankState==='loading')h+=info('Conectando ao ranking…');
    else if(rankState!=='on')h+=info('O ranking global precisa de um servidor online, que ainda não está configurado nesta versão. Seus recordes continuam salvos no aparelho.');
    else{
      if(rankRO)h+=info('Seu acesso é só de leitura, então sua pontuação não entra no ranking. Peça acesso de colaborador.');
      if(!rankData.length)h+=info('Ninguém pontuou ainda. Seja o primeiro!');
      rankData.forEach((r,i)=>{const me=r.id===UID;h+=`<div class="row ${me?'me':''}"><div class="em" style="font-size:${i<3?28:18}px">${['🥇','🥈','🥉'][i]||'#'+(i+1)}</div><div class="tx"><b>${esc(r.name)}${me?' (você)':''}</b>${r.best} pontos · nível ${r.lvl}</div></div>`});
      if(!rankData.some(r=>r.id===UID))h+=info('Seu recorde: '+best+' pontos'+(best?'. Continue jogando para entrar no top 20.':'. Jogue uma partida para entrar no ranking.'));
    }}
  else if(tab===6){h+=offersHTML()}
  else for(const e of EV){
    const on=AEs.some(x=>x.id===e.id),n=SV.ev[e.id]||0,gk='bday'+new Date().getFullYear();
    let extra=on?'<button class="mini" disabled>Acontecendo agora!</button>':'<button class="mini no" disabled>Volta no próximo ano</button>';
    if(e.id==='bday'&&on)extra=SV.gift[gk]?'<button class="mini" disabled>Presente resgatado ✓</button>':'<button class="mini" data-gift="'+gk+'">Resgatar presente 🦪 150</button>';
    h+=`<div class="row"><div class="em">${e.em}</div><div class="tx"><b>${e.n}</b>${p2(e.from[1])}/${p2(e.from[0])} a ${p2(e.to[1])}/${p2(e.to[0])}<br>${e.id==='bday'?'Festa de aniversário do jogo, nascido em 13/12/2026. ':''}Colete ${e.goal} ${e.pl.toLowerCase()} e ganhe o ${SK[e.skin].n} (${Math.min(n,e.goal)}/${e.goal}).<div class="act">${extra}</div></div></div>`}
  L2.innerHTML=h;L2.scrollTop=st;
  L2.querySelectorAll('canvas').forEach(cn=>thumb(cn,cn.dataset.b));
  const ni=$('nick');if(ni)ni.value=SV.name;
}
$('list').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.buy){const k=SK[d.buy];if(SV.bank>=k.cost){SV.bank-=k.cost;SV.own.push(d.buy);SV.boat=d.buy;save();sfx.power();renderShop()}else sfx.near()}
  else if(d.use){SV.boat=d.use;save();renderShop()}
  else if(d.up){const u=UP.find(x=>x.id===d.up),l=SV.up[u.id],cost=u.c*(l+1);if(l<u.max&&SV.bank>=cost){SV.bank-=cost;SV.up[u.id]++;save();sfx.power();renderShop()}else sfx.near()}
  else if(d.claim!==undefined){const m=SV.dq.m[+d.claim];if(m.p>=m.g&&!m.c){m.c=true;SV.bank+=m.r;save();sfx.power();renderShop()}}
  else if(d.chest){const q=SV.dq;if(q.m.every(m=>m.c)&&!q.chest){q.chest=true;SV.bank+=100+15*Math.min(SV.streak||1,7);save();sfx.level();renderShop()}}
  else if(d.gift){if(!SV.gift[d.gift]){SV.gift[d.gift]=1;SV.bank+=150;save();sfx.level();renderShop()}}
  else if(d.iap){buyIap(d.iap)}
  else if(d.vid){watchVideo()}
  else if(d.restore){restoreIap()}
  else if(d.nick){const v=($('nick').value||'').replace(/[<>&"']/g,'').trim().slice(0,12);if(v){SV.name=v;save();pushRank();sfx.power()}renderShop()}
});
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=+b.dataset.tab;$('list').scrollTop=0;renderShop()}});
function openShop(n){tab=n;initAudio();ensureDay();renderShop();$('ov').style.display='none';$('shop').style.display='flex'}
$('shopb').addEventListener('click',()=>openShop(1));
$('qb').addEventListener('click',()=>openShop(3));
$('rkb').addEventListener('click',()=>openShop(4));
$('back').addEventListener('click',()=>{$('shop').style.display='none';$('ov').style.display='flex';menuInfo()});
function menuInfo(){
  ensureDay();
  $('shopb').textContent='Loja · '+SV.bank;boat.w=SK[SV.boat].w;
  $('qb').textContent='Missões '+SV.dq.m.filter(m=>m.p>=m.g).length+'/3';
  const b=$('evb');if(!AEs.length){b.style.display='none';return}
  b.style.display='block';
  b.innerHTML=AEs.map(e=>{const n=SV.ev[e.id]||0,done=SV.own.includes(e.skin),yrs=new Date().getFullYear()-2026;
    return '<div style="margin-bottom:6px"><b>'+e.em+' '+e.n+(e.id==='bday'?(yrs>0?' · '+yrs+(yrs>1?' anos':' ano'):' · o jogo nasceu hoje!'):'')+'</b><div class="bar"><i style="width:'+Math.min(100,n/e.goal*100)+'%"></i></div>'+(done?'Barco exclusivo desbloqueado!':e.pl+': '+n+'/'+e.goal+' para ganhar um barco exclusivo')+'</div>'}).join('');
}
menuInfo();initRank();

/* ===== Pausa (anúncios / app em segundo plano) ===== */
const pauseSet=new Set();let paused=false,rafId=0;
function raf(fn){cancelAnimationFrame(rafId);rafId=requestAnimationFrame(now=>{if(!paused)fn(now)})}
window.GameHooks={
  pause(r){pauseSet.add(r||'x');if(paused)return;paused=true;cancelAnimationFrame(rafId);try{if(AC&&AC.state==='running')AC.suspend()}catch(e){}},
  resume(r){pauseSet.delete(r||'x');if(pauseSet.size||!paused)return;paused=false;try{if(AC)AC.resume()}catch(e){}if(run)last=performance.now();else idle.l=0;raf(run?loop:idle)}
};
document.addEventListener('visibilitychange',()=>document.hidden?GameHooks.pause('hidden'):GameHooks.resume('hidden'));

/* ===== Monetização: ofertas, vídeo recompensado, compras ===== */
let lastGain=0;
function toast(m){const el=$('toast');el.textContent=m;el.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>{el.style.opacity=0},2800)}
function offerRow(em,t,d,btn){return `<div class="row"><div class="em">${em}</div><div class="tx"><b>${t}</b>${d}<div class="act">${btn}</div></div></div>`}
function offersHTML(){
  const M=window.Monetization;if(!M)return '<div class="row"><div class="tx">Ofertas indisponíveis.</div></div>';
  const pr=id=>M.price(id)||'Comprar',left=(SV.vidAt||0)+300000-Date.now();
  let h='';
  if(!M.isNative)h+='<div class="row"><div class="tx">Você está no navegador: anúncios e compras reais só funcionam no app Android. O vídeo abaixo é uma simulação.</div></div>';
  h+=offerRow('🎬','Vídeo premiado','Assista a um vídeo curto e ganhe 🦪 60 pérolas.',left>0?`<button class="mini no" disabled>Disponível em ${Math.ceil(left/60000)} min</button>`:'<button class="mini" data-vid="1">Assistir e ganhar 🦪 60</button>');
  h+=offerRow('🚫','Remover anúncios','Acaba com os anúncios entre as partidas. Compra única. Os vídeos premiados continuam opcionais.',M.state.removeAds?'<button class="mini" disabled>Comprado ✓</button>':`<button class="mini" data-iap="remove_ads">${pr('remove_ads')}</button>`);
  h+=offerRow('🎁','Pacote inicial','🦪 800 pérolas e o barco Submarino (começa com escudo). Pode ser comprado de novo para ganhar mais pérolas.',`<button class="mini" data-iap="starter_pack">${pr('starter_pack')}</button>`);
  h+=offerRow('♻️','Restaurar compras','Trocou de aparelho ou reinstalou? Recupere o que você já comprou.','<button class="mini use" data-restore="1">Restaurar</button>');
  return h;
}
async function watchVideo(){
  const M=window.Monetization,left=(SV.vidAt||0)+300000-Date.now();
  if(left>0){toast('Próximo vídeo em '+Math.ceil(left/1000)+'s');return}
  const ok=await M.showRewarded();
  if(ok){SV.vidAt=Date.now();SV.bank+=60;save();sfx.level();toast('+60 pérolas! Obrigado por assistir.')}else toast('Anúncio indisponível agora. Tente novamente em instantes.');
  renderShop();menuInfo();
}
async function buyIap(id){
  
