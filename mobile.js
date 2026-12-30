'use strict';
// Dedicated touch interface. Engines, progress, medals and keyboard support
// are reused from RETROVERSE PREMIUM; this script controls the mobile entry.
const MOBILE_LAYOUTS={
 rift:['horizontal','Disparar','Escudo'],orbit:['four','Pulso','Freno'],forge:['horizontal','Saltar','Impulso'],
 wave:['horizontal','Lanzar','Pulso'],circuit:['four','Pulso','Correr'],hypersonic:['horizontal','Turbo',null,[['ArrowUp','Acelerar'],['ArrowDown','Frenar']]],
 iron:['four','Puño','Patada',[['Space KeyX','Súper']]],edge:['four','Atacar','Esquivar'],
 skybound:['four','Disparar','Bomba'],harbor:['horizontal','Saltar','Disparar'],tide:['four','Arpón','Impulso'],
 meteor:['horizontal','Propulsar','Frenar'],vault:['four','Rotar','Caída'],tarmac:['horizontal','Acelerar','Turbo',[['ArrowDown','Frenar']]],
 brawl:['four','Combo','Esquivar'],crown:['four','Aturdir','Correr'],reactor:['four','Construir','Mejorar'],
 echo:['four','Reiniciar','Deshacer'],gravity:['horizontal','Invertir','Impulso'],signal:['four','Disparar','Recargar'],
 custom:['four','Escudo','Correr']
};
const MOBILE_DIRS={up:'▲',left:'◀',down:'▼',right:'▶'};
const MOBILE_GAME_DIRECTIONS={up:'ArrowUp',left:'ArrowLeft',down:'ArrowDown',right:'ArrowRight'};
const MOBILE_HALL_DIRECTIONS={up:'KeyW',left:'KeyA',down:'KeyS',right:'KeyD'};
const MOBILE_NET_DIRECTIONS={up:'up',left:'left',down:'down',right:'right'};
const MOBILE_GROUPS=new Set();
const mobileKeys=channel=>channel==='game'?touchKeys:channel==='hall'?HALL.keys:NET.keys;
const mobileActive=channel=>channel==='game'?page==='play'&&mode==='running':channel==='hall'?page==='hall'&&HALL.active:page==='online'&&!!NET.session;

// Map a finger location to a direction; the corners support diagonals.
function mobileDirection(x,y,rect,horizontal=false){
 const dx=(x-rect.left-rect.width/2)/Math.max(1,rect.width/2),dy=(y-rect.top-rect.height/2)/Math.max(1,rect.height/2);
 if(horizontal)return Math.abs(dx)<.06?[]:[dx<0?'left':'right'];
 const ax=Math.abs(dx),ay=Math.abs(dy);
 if(Math.max(ax,ay)<.25)return [];
 const result=[];
 if(ax>.26&&ax>=ay*.58)result.push(dx<0?'left':'right');
 if(ay>.26&&ay>=ax*.58)result.push(dy<0?'up':'down');
 return result;
}
function mobileGroup(channel,root,paint){
 const group={channel,root,paint,sources:new Map(),applied:new Set()};
 MOBILE_GROUPS.add(group);return group;
}
function mobileSync(channel){
 const relevant=[...MOBILE_GROUPS].filter(g=>g.channel===channel),desired=new Set(),old=new Set();
 for(const group of relevant){
  for(const key of group.applied)old.add(key);
  group.applied=new Set([...group.sources.values()].flatMap(s=>s.keys));
  for(const key of group.applied)desired.add(key);
  group.paint(group.applied);
 }
 const target=mobileKeys(channel);
 for(const key of old)if(!desired.has(key))delete target[key];
 for(const key of desired)target[key]=true;
}
function mobileClear(group){
 for(const source of group.sources.values())clearTimeout(source.timer);
 group.sources.clear();mobileSync(group.channel);
}
function mobileReset(){for(const group of MOBILE_GROUPS)mobileClear(group);}
function mobileCapture(group,node,resolve,{slide=false,minHold=45}={}){
 const drop=id=>{const s=group.sources.get(id);if(!s)return;clearTimeout(s.timer);group.sources.delete(id);mobileSync(group.channel)};
 node.addEventListener('pointerdown',e=>{
  if(e.button!==undefined&&e.button!==0||!mobileActive(group.channel))return;
  e.preventDefault();drop(e.pointerId);
  group.sources.set(e.pointerId,{keys:resolve(e),started:performance.now(),node,ending:false});
  try{node.setPointerCapture(e.pointerId)}catch(_){}
  mobileSync(group.channel);
 });
 if(slide)node.addEventListener('pointermove',e=>{
  const s=group.sources.get(e.pointerId);if(!s||s.node!==node||s.ending)return;
  s.keys=resolve(e);mobileSync(group.channel);
 });
 node.addEventListener('pointerup',e=>{
  const s=group.sources.get(e.pointerId);if(!s||s.node!==node)return;
  s.ending=true;const rest=minHold-(performance.now()-s.started);
  if(rest>0)s.timer=setTimeout(()=>drop(e.pointerId),rest);else drop(e.pointerId);
 });
 node.addEventListener('pointercancel',e=>drop(e.pointerId));
 node.addEventListener('lostpointercapture',e=>{const s=group.sources.get(e.pointerId);if(s?.node===node&&!s.ending)drop(e.pointerId)});
 node.addEventListener('contextmenu',e=>e.preventDefault());
}
function mobileStick(id,channel,mapping){
 const root=document.querySelector('#'+id),buttons={};
 for(const dir of Object.keys(MOBILE_DIRS)){
  const b=document.createElement('button');b.type='button';b.dataset.direction=dir;b.setAttribute('aria-label',({up:'Arriba',down:'Abajo',left:'Izquierda',right:'Derecha'})[dir]);
  b.textContent=MOBILE_DIRS[dir];root.append(b);buttons[dir]=b;
 }
 const center=document.createElement('span');center.className='stick-center';center.setAttribute('aria-hidden','true');center.textContent='✦';root.append(center);
 const group=mobileGroup(channel,root,active=>{for(const [dir,button] of Object.entries(buttons))button.classList.toggle('held',active.has(mapping[dir]))});
 mobileCapture(group,root,e=>mobileDirection(e.clientX,e.clientY,root.getBoundingClientRect(),root.classList.contains('horizontal')).map(d=>mapping[d]),{slide:true,minHold:channel==='network'?115:45});
 return {root,buttons,group,horizontal(value){root.classList.toggle('horizontal',value);for(const d of ['up','down'])buttons[d].disabled=value},labels(up,down){for(const [d,label] of [['up',up],['down',down]]){buttons[d].textContent=MOBILE_DIRS[d];buttons[d].setAttribute('aria-label',label||(d==='up'?'Arriba':'Abajo'));if(label){const s=document.createElement('small');s.textContent=label;buttons[d].append(s)}}}};
}
function mobileActionGroup(root,channel){
 const entries=[];
 const group=mobileGroup(channel,root,active=>{for(const {b,keys} of entries)b.classList.toggle('held',keys.every(k=>active.has(k)))});
 function attach(b,keys){entries.push({b,keys});mobileCapture(group,b,()=>keys,{minHold:channel==='network'?125:65});}
 return {group,build(items){mobileClear(group);entries.length=0;root.textContent='';for(const [key,label] of items){let b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.action=key;b.setAttribute('aria-label',label);root.append(b);attach(b,key.split(' '))}},attach};
}
const gameStick=mobileStick('game-stick','game',MOBILE_GAME_DIRECTIONS);
const gameActions=mobileActionGroup($('#game-actions'),'game');
mobileStick('hall-stick','hall',MOBILE_HALL_DIRECTIONS);
mobileStick('network-stick','network',MOBILE_NET_DIRECTIONS);
const netActions=mobileActionGroup($('#online'),'network');
for(const b of $$('[data-mobile-net]'))netActions.attach(b,[b.dataset.mobileNet]);
const hallActions=mobileActionGroup($('#hall'),'hall');
for(const b of $$('[data-mobile-hall]'))hallActions.attach(b,[b.dataset.mobileHall]);

function mobileConfigure(game){
 const [shape,a,b,extra=[]]=MOBILE_LAYOUTS[game.id]||MOBILE_LAYOUTS.custom;
 gameStick.horizontal(shape==='horizontal');
 gameStick.labels(game.id==='iron'?'Saltar':game.id==='vault'?'Rotar':game.id==='orbit'?'Motor':null,game.id==='iron'?'Bloqueo':game.id==='vault'?'Bajar':game.id==='orbit'?'Reversa':null);
 let actions=[];if(a)actions.push(['Space',a]);if(b)actions.push(['KeyX',b]);actions.push(...extra);gameActions.build(actions);
 $('#touch-hint').textContent=game.id==='iron'?'Súper: energía al 100%.':'Mantén pulsado para moverte.';
}
// Hook the existing app lifecycle in this entry page only.
const desktopShowPage=showPage,desktopOpenGame=openGame,desktopStart=start,desktopPause=pause,desktopOverlay=overlay;
showPage=function(id){mobileReset();desktopShowPage(id);document.body.classList.toggle('mobile-game',id==='play');};
openGame=function(g){mobileReset();desktopOpenGame(g);mobileConfigure(g);const play=$('#start-game');if(play)play.textContent=g.ephemeral?'Probar nivel ▶':'Jugar · 1 crédito ▶';const versus=$('#versus');if(versus){versus.textContent='2 jugadores · mandos';versus.title='Segundo jugador con teclado o segundo mando físico';}};
start=function(versus=false){mobileReset();desktopStart(versus);if(currentDef&&mode==='running'&&versus)$('#touch-hint').textContent='J2: segundo mando o teclado IJKL/U/O.';};
pause=function(){mobileReset();desktopPause();};
overlay=function(html){mobileReset();desktopOverlay(html);};
$('#pause').onclick=pause;
$('#play-coins').onclick=()=>$('#credits').click();
$('#screen-wrap').classList.remove('crt');$('#crt').textContent='CRT OFF';
$('#fullscreen').onclick=async()=>{
 try{if(document.fullscreenElement){await document.exitFullscreen();return}if($('#play').requestFullscreen){await $('#play').requestFullscreen();return}}catch(_){}
 toast('Gira el móvil: los mandos se colocan a los lados automáticamente.');
};
window.addEventListener('blur',mobileReset);
window.addEventListener('pagehide',mobileReset);
window.addEventListener('resize',mobileReset);
document.addEventListener('visibilitychange',()=>{if(document.hidden){mobileReset();if(mode==='running')pause()}});
// Replace desktop-only hall hints without changing the engine.
const desktopHallRender=renderHall;
renderHall=function(){desktopHallRender();const prompt=$('#hall-prompt');if(prompt)prompt.textContent=HALL.near?'TOCA JUGAR · '+HALL.near.title.toUpperCase():'ARRASTRA PARA MIRAR';};
