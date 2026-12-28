const {G,match}=require('./sim.js');
const N=160;const A=['ameise','wanze','kaefer'];
function duell(a,b,sa,sb,f){let w=0,t=0,x=0,ev={};for(let s=0;s<N;s++){const L=G.zufallskarte(1000+s,1);L.gegner=[{art:b,stil:'normal'}];if(f)f(L);const m=match(L,{seed:s+1,art:a,stufe:sb},sa);w+=m.o===1;x+=m.o===0;t+=m.t;for(const k in m.ev)ev[k]=(ev[k]||0)+m.ev[k]}return{w:(100*w/N).toFixed(0)+'%',t:(t/N).toFixed(0)+'s',offen:x,ev}}
for(const a of A)for(const b of A){const r=duell(a,b,'normal','normal');console.log(a,'gegen',b,r.w,r.t,'offen',r.offen)}
console.log('Stufen: normal vs leicht',duell('wanze','wanze','normal','leicht').w,'schwer vs normal',duell('wanze','wanze','schwer','normal').w,'schwer vs leicht',duell('wanze','wanze','schwer','leicht').w);
const r=duell('wanze','wanze','schwer','schwer');const e={};for(const k in r.ev)e[k]=+(r.ev[k]/N).toFixed(1);console.log('Ereignisse pro Partie',r.w,r.t,JSON.stringify(e));
// Turmtest: Welle von 30 gegen Nest mit Turm
for(const a of A)for(const tw of[0,1,2]){const g=new G.Spiel({nester:[[100,450,'l',1,45],[700,450,'m',2,5,tw]],wege:[[0,1,0]],gegner:[{art:'wanze'}]},{art:a});g.volk[2].denk=1e9;g.schicke(0,1,30,1);let tot=0;while(g.t<25&&!g.fertig){g.schritt(1/60);for(const x of g.ev)if(x.k==='tot'&&x.warum==='turm')tot++;g.ev=[]}console.log('30',a,'auf Turmstufe',tw,'abgeschossen',tot)}
