const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/../engine.js','utf8')+fs.readFileSync(__dirname+'/../levels.js','utf8').replace(/if \(typeof module.*/,'')+';({Spiel,LEVEL,BAUM,ENDLOS,zielErfuellt,zufallskarte,ARTEN,STUFEN,denke,REGEL,rng})';
const G=vm.runInNewContext(src,{Math,console});
function match(level,opt,ich){ // ich: Stufe des Test-Spielers
  const g=new G.Spiel(level,opt);g.volk[1].stil='normal';let d=2,max=0,front=0;
  while(!g.fertig&&g.t<900){if(g.welle?.wahl)g.segne(g.welle.wahl[0],1);g.schritt(1/30);if(g.u.length>max)max=g.u.length;d-=1/30;if(d<=0&&g.volk[1].lebt){const s=g.stufe;g.stufe=ich;G.denke(g,1);g.stufe=s;d=G.STUFEN[ich].takt}
   for(const n of g.n)if(!(n.z>=-1e-6)||isNaN(n.z))throw Error('z '+n.z);g.evc=(g.evc||{});for(const e of g.ev)g.evc[e.k]=(g.evc[e.k]||0)+1;g.ev=[]}
  return {o:g.fertig?.o||0,t:Math.round(g.t),wie:g.fertig?.art,max,ev:g.evc,g};}
module.exports={G,match};
if(require.main===module){
 console.log('== Level (Test-KI normal und schwer als Spieler), Siege von 6, Zeit');
 G.LEVEL.forEach((L,i)=>{let r=[];for(const ich of['normal','schwer']){let w=0,t=[],un=0;for(let s=0;s<6;s++){const m=match(L,{seed:s+1,art:L.rat||'wanze',stufe:L.stufe,evo:{tempo:Math.floor(i/3),kraft:Math.floor(i/3),brut:Math.floor(i/3)}},ich);w+=m.o===1;un+=m.o===0;t.push(m.t)}t.sort((a,b)=>a-b);r.push(`${ich}: ${w}/6 med ${t[3]}s offen ${un}`)}console.log(i+1,L.name.padEnd(18),r.join(' | '))});
}
