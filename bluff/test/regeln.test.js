const R=require('../regeln.js'),a=require('assert');
const S=(...w)=>({ph:'bieten',runde:0,sp:w.map(x=>({w:x,siege:0})),verlauf:[],gebot:null,dran:0});
const G=(q,f)=>({q,f});
// Beispiele aus der Anleitung und Spielplan
a(R.hoeher(G(5,4),G(2,0)));a(R.hoeher(G(5,0),G(8,4)));a(!R.hoeher(G(4,0),G(8,4)));a(R.hoeher(G(4,0),G(7,5)));a(R.hoeher(G(8,1),G(4,0)));a(!R.hoeher(G(7,5),G(4,0)));
a(R.hoeher(G(7,4),G(7,3)));a(!R.hoeher(G(7,3),G(7,3)));a(R.hoeher(G(8,1),G(7,5)));
let reihe=[];for(let q=1;q<=9;q++)reihe.push(['z'+q,R.rang(G(q,1))]);for(let q=1;q<=4;q++)reihe.push(['*'+q,R.rang(G(q,0))]);console.log(reihe.sort((x,y)=>x[1]-y[1]).map(x=>x[0]).join(' '));
const fall=(H,q,f)=>{const s=S(...H.map(h=>h.length));a(R.biete(s,0,G(q,f)));a(R.zweifle(s,1,H));return s};
let s=fall([[1,1,0],[4,4],[0,2]],7,1);a.deepEqual([s.auf.da,...s.auf.minus,s.auf.start],[4,3,0,0,1]); // 3 zu viel
s=fall([[1,1,0],[1,4],[0,2]],3,1);a.deepEqual([s.auf.da,...s.auf.minus,s.auf.start],[5,0,2,0,0]);
s=fall([[1,1,0],[1,4],[0,2]],5,1);a.deepEqual([s.auf.da,...s.auf.minus,s.auf.start],[5,0,1,1,0]);
s=fall([[1,1,0],[1,4],[0,2]],2,0);a.deepEqual([s.auf.da,...s.auf.minus],[2,0,1,1]);
s=fall([[1],[4]],1,1);a.equal(s.sieger,0);a.equal(s.sp[0].siege,1);
a(!R.biete(S(5,5),1,G(1,1)));a(!R.biete(S(5,5),0,G(11,1)));a(!R.zweifle(S(5,5),0,[]));
const c=S(5,5,5,5,5,5);a.equal(Math.round(100*R.chance(c,[4,4,0,1,2],G(10,4))),78);a.equal(Math.round(100*R.chance(c,[4,4,0,1,2],G(5,0))),62);
console.log('Regeln ok');
function partie(st,n=5){const s=S(...st.map(()=>n));let H=R.spiel(s,n),z=0;for(;;){const i=s.dran,x=R.denke(s,H[i],i,st[i]);z++;if(x==='zweifel')a(R.zweifle(s,i,H));else a(R.biete(s,i,x),JSON.stringify([x,s.gebot]));if(s.ph==='auf'){a.equal(R.summe(s)+s.auf.minus.reduce((p,q)=>p+q),H.flat().length);if(s.sieger!==null)return s.sieger;H=R.runde(s,s.auf.start)}}}
const quote=(st,T=1500)=>{let w=0;for(let t=0;t<T;t++){const k=t%st.length,o=[...st.slice(k),...st.slice(0,k)];if((partie(o)+k)%st.length===0)w++}return (100*w/T).toFixed(0)+'%'};
for(const m of [2,4,6]){const g=x=>Array(m-1).fill(x);console.log(m,'Leute, fair',(100/m).toFixed(0)+'%','| normal gegen locker',quote([2,...g(1)]),'| stark gegen normal',quote([3,...g(2)]),'| stark gegen locker',quote([3,...g(1)]))}
if(process.argv[2]==='tune'){const b=R.STUFEN[3];for(const o of [{lesen:.3},{lesen:.9},{hitze:.01},{hitze:.05},{rest:0},{rest:.15},{rest:.3},{grenze:.1},{grenze:-.1}])console.log(o,[2,4,6].map(m=>m+': '+quote([{...b,...o},...Array(m-1).fill(3)],2500)).join('  '))}
// Verlauf einer Beispielrunde
const e=S(5,5,5,5);const H=R.spiel(e,5);while(e.ph==='bieten'){const x=R.denke(e,H[e.dran],e.dran,3);const i=e.dran;x==='zweifel'?R.zweifle(e,i,H):R.biete(e,i,x)}console.log(e.verlauf.map(v=>v[0]+':'+v[1]+'x'+(v[2]||'*')).join(' '),'Zweifel',e.auf.wer,'da',e.auf.da);
