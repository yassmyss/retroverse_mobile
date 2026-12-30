const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const hall=createCanvas(1200,675),map=createCanvas(115,118),status={classList:{toggle(){}}};const doc={createElement(type){if(type==='canvas')return createCanvas(1,1);throw Error(type)},querySelector(q){return q==='#hallCanvas'?hall:q==='#hall-map'?map:q==='#hall-prompt'?status:null}};
 const sandbox={console,Math,document:doc};vm.createContext(sandbox);for(let f of ['games.js','art.js','director.js','expansion.js','elite.js','hall.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),sandbox,{filename:f});
 const art=vm.runInContext('ART',sandbox);for(let file of fs.readdirSync(path.join(__dirname,'assets')).filter(n=>n.endsWith('.webp')).map(n=>n.slice(0,-5)))art.images.set(file,await loadImage(path.join(__dirname,'assets',file+'.webp')));
 const games=vm.runInContext('GAMES',sandbox);assert.equal(games.length,20);
 const gallery=createCanvas(1440,405*5),gc=gallery.getContext('2d');let rows=[];
 for(let i=0;i<games.length;i++){
   let def=games[i],game=def.create(),c=createCanvas(960,540),ctx=c.getContext('2d');game.draw(ctx);gc.drawImage(c,i%4*360,Math.floor(i/4)*405,360,202);
   for(let j=0;j<2400&&!game.done;j++){game.update(1/60,{a:true,b:j%173<30,left:j%240<70,right:j%240>=110&&j%240<210,up:j%400<140,down:j%400>350});if(j%120===0)game.draw(ctx);assert(Number.isFinite(game.score),def.id)}
   game.draw(ctx);gc.drawImage(c,i%4*360,Math.floor(i/4)*405+202,360,202);rows.push([def.title,Math.floor(game.score),game.done,game.win])
 }
 fs.writeFileSync(path.join(require('node:os').tmpdir(),'retroverse-v2-gallery.png'),gallery.toBuffer('image/png'));
 vm.runInContext('renderHall()',sandbox);fs.writeFileSync(path.join(require('node:os').tmpdir(),'retroverse-v2-hall.png'),hall.toBuffer('image/png'));
 vm.runInContext('HALL.z=3; HALL.yaw=-Math.PI/2; renderHall()',sandbox);fs.writeFileSync(path.join(require('node:os').tmpdir(),'retroverse-v2-hall-side.png'),hall.toBuffer('image/png'));
 const get=id=>games.find(g=>g.id===id).create();
 let g=get('rift');g.kills=30;g.update(.016,{});assert(g.done&&g.win);
 g=get('orbit');g.kills=18;g.update(.016,{});assert(g.done&&g.win);
 g=get('forge');for(let i=0;i<3;i++){g.cores.forEach(o=>o.got=true);g.p.x=480;g.p.y=80;g.update(.016,{})}assert(g.done&&g.win&&g.level===3);
 g=get('wave');g.blocks.forEach(b=>b.dead=true);g.active=true;g.update(.016,{});assert(g.done&&g.win);
 g=get('circuit');let Q=[[1,1]],V=new Set(['1,1']);while(Q.length){let[x,y]=Q.shift();for(let[dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let X=x+dx,Y=y+dy,k=X+','+Y;if(g.map[Y]?.[X]&&g.map[Y][X]!=='#'&&!V.has(k)){V.add(k);Q.push([X,Y])}}}assert.equal(V.size,g.total);g.map.forEach(r=>r.forEach((v,i)=>{if(v==='.')r[i]=' '}));g.update(.016,{});assert(g.done&&g.win);
 g=get('hypersonic');g.d=3000;g.update(.016,{});assert(g.done&&g.win);
 g=get('iron');g.wins=1;g.e.hp=0;g.update(.016,{});assert(g.done&&g.win);
 g=get('iron');g.versus=true;g.p.x=400;g.e.x=465;g.ecool=0;g.update(.016,{p2a:true});assert(g.p.hp<100,'second player can attack');
 g=get('edge');g.round=2;g.e.hp=0;g.update(.016,{});assert(g.done&&g.win);
 g=get('skybound');g.kills=27;g.update(.016,{});g.boss.hp=0;g.update(.016,{});assert(g.done&&g.win);
 g=get('harbor');g.d=3750;g.update(.016,{});assert(g.done&&g.win);
 g=get('tide');g.pearls=15;g.update(.016,{});assert(g.done&&g.win);
 g=get('meteor');g.landings=2;g.p={x:g.pad.x,y:g.pad.y-19,vx:0,vy:1,a:0};g.update(.016,{});assert(g.done&&g.win);
 g=get('vault');g.lines=11;g.grid[14]=Array(10).fill(1);g.piece={x:0,y:0,shape:[[0,0]],col:1};g.update(.016,{b:true});assert(g.done&&g.win);
 g=get('tarmac');g.d=4200;g.update(.016,{});assert(g.done&&g.win);
 g=get('brawl');g.round=3;g.foes=[];g.update(.016,{});assert(g.done&&g.win);
 g=get('crown');g.pScore=2;g.p.x=80;g.flag.owner='p';g.update(.016,{});assert(g.done&&g.win);
 g=get('reactor');g.round=4;g.count=17;g.foes=[];g.intermission=0;g.update(.016,{});assert(g.done&&g.win);
 g=get('echo');g.level=3;g.boxes=g.targets.map(t=>({...t}));g.p={x:g.exit.x-1,y:g.exit.y};g.update(.016,{right:true});assert(g.done&&g.win);
 g=get('gravity');g.level=3;g.cores.forEach(o=>o.got=true);g.p.x=930;g.update(.016,{});assert(g.done&&g.win);
 g=get('signal');g.kills=27;g.update(.016,{});assert(g.done&&g.win);
 console.table(rows);console.log('PASS: 20 engines, rendering, synthetic input, victory states, hall projection, 3-stage Forge, maze connectivity.')
})().catch(e=>{console.error(e);process.exit(1)});
