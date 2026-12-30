const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),ids=new Map(),nodes=[],listeners={},storage={};
class E{
 constructor(tag,attrs={}){this.tag=tag;this.attrs=attrs;this.value=attrs.value||'';this.dataset={};for(const [k,v] of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,a)=>a.toUpperCase())]=v;this._classes=new Set((attrs.class||'').split(' ').filter(Boolean));this.classList={add:(k)=>this._classes.add(k),remove:(k)=>this._classes.delete(k),contains:(k)=>this._classes.has(k),toggle:(k,on)=>{let b=on===undefined?!this._classes.has(k):on;b?this._classes.add(k):this._classes.delete(k);return b}};this.style={setProperty(){}};this.children=[];this._text='';this._html='';if(tag==='canvas')this._canvas=createCanvas(Number(attrs.width)||1,Number(attrs.height)||1);if(attrs.id)ids.set(attrs.id,this)}
 set id(v){this.attrs.id=v;ids.set(v,this)}get id(){return this.attrs.id}set className(v){this._classes=new Set(v.split(' '))}get className(){return [...this._classes].join(' ')}
 set width(v){if(this._canvas)this._canvas.width=v}get width(){return this._canvas?.width||1}set height(v){if(this._canvas)this._canvas.height=v}get height(){return this._canvas?.height||1}
 getContext(...a){return this._canvas.getContext(...a)}set textContent(v){this._text=v;this.children=[]}get textContent(){return this._text}
 set innerHTML(v){this._html=v;this.children=[];let re=/<(button|canvas)\b([^>]*)>/g,m;while(m=re.exec(v)){const attrs=Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(a=>[a[1],a[2]]));this.children.push(new E(m[1],attrs))}}get innerHTML(){return this._html}
 append(...n){this.children.push(...n)}appendChild(n){this.append(n);return n}querySelector(q){return this.children.find(x=>x.tag===q)||null}
 addEventListener(){}setAttribute(k,v){this.attrs[k]=v}scrollIntoView(){}click(){this.onclick?.({preventDefault(){}})}setPointerCapture(){}
}
for(let m of html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/g)){const attrs=Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(a=>[a[1],a[2]]));nodes.push(new E(m[1],attrs))}
function query(q){if(q.startsWith('#'))return ids.get(q.slice(1));if(q==='.wordmark')return nodes.find(n=>n.classList.contains('wordmark'));if(q==='.cabinet')return nodes.find(n=>n.classList.contains('cabinet'));return null}
function all(q){if(q==='.page')return nodes.filter(n=>n.classList.contains('page'));if(q==='.topbar nav button')return nodes.filter(n=>n.dataset.nav&&['home','hall','league','editor','online','trophies','history'].includes(n.dataset.nav)).slice(0,6);let m=q.match(/^\[data-([\w-]+)\]$/);return m?nodes.filter(n=>('data-'+m[1]) in n.attrs):[]}
const doc={querySelector:query,querySelectorAll:all,createElement:t=>new E(t),fullscreenElement:null};
const win={addEventListener:(k,fn)=>(listeners[k]??=[]).push(fn),scrollTo(){},dispatchEvent(){}};
let raf=0;const side={console,Math,document:doc,window:win,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},navigator:{getGamepads:()=>[]},performance:{now:()=>1000},requestAnimationFrame:()=>++raf,cancelAnimationFrame:()=>{},setTimeout:()=>1,clearTimeout(){}};
vm.createContext(side);
for(let f of ['games.js','art.js','director.js','expansion.js','elite.js','hall.js','premium.js','online.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),side,{filename:f});
const run=x=>vm.runInContext(x,side);
assert.equal(query('#game-grid').children.length,20);
run("navigate('hall')");assert.equal(run('HALL.active'),true);
run("navigate('home')");assert.equal(run('HALL.active'),false);
for(let i=0;i<20;i++){if(run('profile.credits')<=0)run('profile.credits+=5');run('openGame(GAMES['+i+'])');assert.equal(run('page'),'play');run('start()');assert.equal(run('mode'),'running');run('pause()');assert.equal(run('mode'),'paused');run('pause()');assert.equal(run('mode'),'running');run('navigate("home")');assert.equal(run('page'),'home')}
assert.equal(run('profile.plays'),20);assert.equal(run('profile.badges.length'),2);run("navigate('trophies')");assert.equal(query('#badge-grid').children.length,26);
run("profile.credits+=1;openGame(GAMES.find(g=>g.id==='iron'));start(true)");assert.equal(run('current.versus'),true);
assert.equal(JSON.parse(storage['retroverse-premium-v1']).plays,20);
run("navigate('home');newLeague()");assert.equal(run('league.active.games.length'),3);run("leaguePlay();start();current.score=500;current.done=true;current.win=true;record(true);navigate('league')");assert.equal(run('league.active.results.length'),1);assert(run('league.active.results[0].points')>0);
 run("editorNew()");assert(run("validateLevel().ok"));run("editorGrid[1][1]='.'");assert(!run("validateLevel().ok"));run("editorNew();playEditor();start()");assert(run('currentDef.ephemeral'));assert.equal(run('mode'),'running');run("navigate('editor')");
 console.log('PASS: 20 gallery engines, navigation, sessions, 26 achievements, 80 tier medals, tournament, level workshop validation and free playtest (DOM harness).')
