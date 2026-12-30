const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),ids=new Map(),nodes=[],listeners={},storage={};
class E{
 constructor(tag,attrs={}){this.tag=tag;this.attrs=attrs;this.value=attrs.value||'';this.dataset={};for(const [k,v] of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,a)=>a.toUpperCase())]=v;this._classes=new Set((attrs.class||'').split(' ').filter(Boolean));this.classList={add:(k)=>this._classes.add(k),remove:(k)=>this._classes.delete(k),contains:(k)=>this._classes.has(k),toggle:(k,on)=>{let b=on===undefined?!this._classes.has(k):on;b?this._classes.add(k):this._classes.delete(k);return b}};this.style={setProperty(){}};this.children=[];this.events={};this._bounds={left:0,top:0,width:180,height:180};this._text='';this._html='';if(tag==='canvas')this._canvas=createCanvas(Number(attrs.width)||1,Number(attrs.height)||1);if(attrs.id)ids.set(attrs.id,this)}
 set id(v){this.attrs.id=v;ids.set(v,this)}get id(){return this.attrs.id}set className(v){this._classes=new Set(v.split(' '))}get className(){return [...this._classes].join(' ')}
 set width(v){if(this._canvas)this._canvas.width=v}get width(){return this._canvas?.width||1}set height(v){if(this._canvas)this._canvas.height=v}get height(){return this._canvas?.height||1}
 getContext(...a){return this._canvas.getContext(...a)}set textContent(v){this._text=v;this.children=[]}get textContent(){return this._text}
 set innerHTML(v){this._html=v;this.children=[];let re=/<(button|canvas)\b([^>]*)>/g,m;while(m=re.exec(v)){const attrs=Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(a=>[a[1],a[2]]));this.children.push(new E(m[1],attrs))}}get innerHTML(){return this._html}
 append(...n){this.children.push(...n)}appendChild(n){this.append(n);return n}querySelector(q){return this.children.find(x=>x.tag===q)||null}
 addEventListener(n,fn){(this.events[n]??=[]).push(fn)}emit(n,e={}){for(const fn of this.events[n]||[])fn({pointerId:1,button:0,clientX:90,clientY:90,preventDefault(){},...e})}getBoundingClientRect(){return this._bounds}setAttribute(k,v){this.attrs[k]=v}scrollIntoView(){}click(){this.onclick?.({preventDefault(){}})}setPointerCapture(){}
}
for(let m of html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/g)){const attrs=Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(a=>[a[1],a[2]]));nodes.push(new E(m[1],attrs))}
function query(q){if(q.startsWith('#'))return ids.get(q.slice(1));if(q==='.wordmark')return nodes.find(n=>n.classList.contains('wordmark'));if(q==='.cabinet')return nodes.find(n=>n.classList.contains('cabinet'));return null}
function all(q){if(q==='.page')return nodes.filter(n=>n.classList.contains('page'));if(q==='.topbar nav button')return nodes.filter(n=>n.dataset.nav&&['home','hall','league','editor','online','trophies','history'].includes(n.dataset.nav)).slice(0,6);let m=q.match(/^\[data-([\w-]+)\]$/);return m?nodes.filter(n=>('data-'+m[1]) in n.attrs):[]}
const doc={body:nodes.find(n=>n.tag==='body'),addEventListener:(k,fn)=>(listeners[k]??=[]).push(fn),hidden:false,querySelector:query,querySelectorAll:all,createElement:t=>new E(t),fullscreenElement:null};
const win={addEventListener:(k,fn)=>(listeners[k]??=[]).push(fn),scrollTo(){},dispatchEvent(){}};
let raf=0,clock=1000,timerId=0;const timers=new Map();const side={console,Math,document:doc,window:win,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},navigator:{getGamepads:()=>[]},performance:{now:()=>clock},requestAnimationFrame:()=>++raf,cancelAnimationFrame:()=>{},setTimeout:(fn,delay)=>{timers.set(++timerId,{fn,at:clock+delay});return timerId},clearTimeout:id=>timers.delete(id)};
vm.createContext(side);
for(let f of ['games.js','art.js','director.js','expansion.js','elite.js','hall.js','premium.js','online.js','app.js','mobile.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),side,{filename:f});
const run=x=>vm.runInContext(x,side);

function advance(ms){clock+=ms;for(const [id,t] of timers)if(t.at<=clock){timers.delete(id);t.fn()}}
function down(node,x,y,id=1){node.emit('pointerdown',{clientX:x,clientY:y,pointerId:id})}
function up(node,id=1){node.emit('pointerup',{pointerId:id});node.emit('lostpointercapture',{pointerId:id})}
const stick=query('#game-stick'),buttons=()=>query('#game-actions').children,
 game=id=>run("profile.credits=12;openGame(GAMES.find(g=>g.id==="+JSON.stringify(id)+"));start()");
assert.equal(query('#game-grid').children.length,20);
assert.equal(run('Object.keys(MOBILE_LAYOUTS).length'),21);
for(const id of run('GAMES.map(g=>g.id)')){
 game(id);assert.equal(run('page'),'play');assert.equal(run('mode'),'running');
 assert(doc.body.classList.contains('mobile-game'));
 assert(buttons().length>=1);assert(buttons().every(b=>b.textContent.length>0&&b.textContent!=='A'&&b.textContent!=='B'));
 const horizontal=run('gameStick.root.classList.contains("horizontal")');
 stick._bounds={left:0,top:0,width:180,height:horizontal?60:180};
 down(stick,160,horizontal?30:90,11);down(buttons()[0],0,0,12);
 assert(run('keys().right'));assert(run('keys().a'));
 // A second finger can press another action without losing the first.
 if(buttons().length>1){down(buttons()[1],0,0,13);assert(run('keys().right'));assert(run('keys().a'));up(buttons()[1],13);}
 stick.emit('pointermove',{pointerId:11,clientX:15,clientY:horizontal?30:90});
 assert(run('keys().left'));assert(!run('keys().right'));
 up(stick,11);up(buttons()[0],12);advance(140);
 assert(!run('keys().left'));assert(!run('keys().a'));
 down(stick,160,horizontal?30:90,11);run('pause()');assert(!run('keys().right'));run('pause()');
 run("navigate('home')");assert(!doc.body.classList.contains('mobile-game'));
}
game('hypersonic');assert.equal(buttons().map(b=>b.textContent).join(','),'Turbo,Acelerar,Frenar');down(buttons()[1],0,0,2);assert(run('keys().up'));up(buttons()[1],2);advance(100);
game('iron');assert.equal(buttons()[2].textContent,'Súper');down(buttons()[2],0,0,2);assert(run('keys().a&&keys().b'));up(buttons()[2],2);advance(100);
down(stick,170,15,3);assert(run('keys().up&&keys().right'));stick.emit('pointercancel',{pointerId:3});assert(!run('keys().up||keys().right'));
down(buttons()[0],0,0,4);up(buttons()[0],4);assert(run('keys().a'));advance(100);assert(!run('keys().a'));
down(buttons()[0],0,0,5);doc.hidden=true;for(const fn of listeners.visibilitychange)fn();assert.equal(run('mode'),'paused');assert(!run('keys().a'));doc.hidden=false;
run("navigate('hall')");const hs=query('#hall-stick');down(hs,90,10,7);assert(run('HALL.keys.KeyW'));up(hs,7);advance(100);assert(!run('HALL.keys.KeyW'));
run("leaveHall();page='online';NET.session={code:'TEST',token:'test'};NET.active=true");const ns=query('#network-stick');down(ns,170,90,9);assert(run('NET.keys.right'));up(ns,9);advance(150);assert(!run('NET.keys.right'));
run("page='home';NET.session=null;NET.active=false;editorNew();playEditor();start()");assert(run('currentDef.ephemeral'));assert.equal(buttons()[0].textContent,'Escudo');
run('profile.credits=0;openGame(GAMES[0])');query('#play-coins').click();assert.equal(run('profile.credits'),5);
assert.equal(JSON.parse(storage['retroverse-premium-v1']).credits,5);
assert.deepEqual(run('mobileDirection(90,90,{left:0,top:0,width:180,height:180},false)').length,0);
console.log('PASS: Mobile Edition — 20 games, touch actions per game, multitouch, sliding directions and diagonals, fast taps, cancel/pause/visibility cleanup, racing, super, hall, network and custom levels; same profile (DOM harness).');
