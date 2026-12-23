// Six hands on one clock. The tick numbered 115 is the first full conjunction.
const turns = [6,8,9,12,16,24], meet = 115, cycle = 144;
const movements = [
 {name:'Перша зоря',beat:12/23,key:0,
  roots:[38,33,35,31,38,33,35,31,40,31,33,38],
  // ascending voicings, with a different top note for each half of a bar
  notes:[
   [45,54,62,69,76,78,81],[45,52,61,69,73,76,71],
   [42,50,59,66,74,73,69],[43,50,59,69,71,74,76],
   [45,54,62,66,69,76,78],[45,52,61,69,73,71,69],
   [42,50,59,66,73,74,78],[43,50,59,67,71,81,78],
   [47,55,62,67,71,76,74],[43,50,59,69,74,71,69],
   [45,52,62,69,76,74,73],[45,54,62,69,74,78,76]]},
 {name:'Сніговий вальс',beat:.365,key:3,
  roots:[38,42,43,33,35,42,43,38,40,43,33,38],
  notes:[
   [45,54,62,69,74,78,76],[42,52,61,69,73,76,69],
   [43,50,59,67,71,74,76],[45,52,61,69,76,73,69],
   [42,50,59,66,71,74,78],[42,49,57,66,73,81,76],
   [43,50,59,67,71,79,78],[45,54,62,69,74,76,74],
   [47,55,64,67,71,79,76],[43,50,59,67,74,83,81],
   [45,52,61,69,73,76,73],[45,54,62,69,74,78,74]]},
 {name:'Синя година',beat:.657,key:-2,
  roots:[38,34,41,36,38,34,41,36,31,34,36,38],
  notes:[
   [45,53,62,69,72,76,77],[46,53,62,65,69,74,72],
   [48,53,60,69,72,77,76],[43,52,60,67,74,72,67],
   [45,53,62,69,72,69,74],[46,53,62,65,69,72,74],
   [48,53,60,69,72,81,79],[43,52,60,67,74,79,76],
   [43,50,58,65,69,74,70],[46,53,62,65,69,72,77],
   [43,52,60,67,74,76,79],[45,53,62,69,72,77,76]]}
];
const mod=(n,d)=>((n%d)+d)%d;
function chordAt(t,mode){
 const m=movements[mode],bar=mod(Math.floor((t-meet)/12),12);
 return [m.roots[bar]+m.key,...m.notes[bar].map(n=>n+m.key)]
}
const timbres=['bell','glass','felt','harp','felt','bass'];
const pans=[-.31,.38,-.17,.19,-.38,.015];
function strike(i,t,mode,emit,pan=pans[i],power=1){
 const c=chordAt(t,mode),v=mod(t-meet,12),alt=mod(Math.floor((t-meet)/144),3);
 const j=i===0?(v>=6?7:6):6-i, n=c[j];
 const vol=[.45,.47,.64,.63,.55,.77][i]*power*(i===0&&v>=6?.84:1);
 emit(t,timbres[i],n,vol,pan);
 // Each voice has a short, softer response.
 if(i===5)emit(t+.055,'harp',c[1],.42*power,.09);
 if(i===3)emit(t+1,'harp',c[4],.36*power,.34);
 if(i===1 && mode!==2)emit(t+1.5,'glass',c[4],.22*power,-.45);
 if(i===0 && alt===1 && v===0)emit(t+2,'bell',c[7],.27*power,.22);
 if(mode===1 && i===2)emit(t+1,'harp',c[5],.31*power,.52);
}
function score(t,mode,emit,flash){
 let rel=t-meet, c=chordAt(t,mode);
 if(t===0 || rel%12===0){
   emit(t,'air',c[0]+12,.35,-.24);
   emit(t+.09,'air',c[2],.24,.33);
   emit(t+.2,'air',c[3],.18,-.02);
   emit(t,'bass',c[0],rel%24===0?.24:.66,0);
 }
 if(t===0){
   [2,3,4].forEach((j,k)=>emit(k*.34,'harp',c[j],.46-k*.04,(k-1)*.25));
 }
 if(mode===1 && rel%3===0 && rel%12!==0)emit(t,'harp',c[mod(rel/3,3)+2],.32,-.3);
 if(rel%cycle===0){
   [2,3,4,5,6,5,4,3].forEach((j,k)=>emit(t+.5+k*.48,'glass',c[j]+12,.28-k*.019,.5*Math.sin(k)));
 }
 turns.forEach((p,i)=>{
   if(rel%p===0){
     strike(i,t,mode,emit,pans[i],rel%cycle===0?.81:1);
     if(flash)flash(i,t)
   }
 });
}
const rate=32000;
const instruments={
 // anchor MIDI, length, attack, [partial ratio, relative strength, decay in seconds]
 bell:[78,5,.003,[[1,1,1.25],[1.002,.29,1.42],[2,.28,.64],[3.005,.12,.37],[4.12,.063,.19],[5.41,.066,.084],[6.83,.041,.06]]],
 glass:[72,6,.014,[[1,1,1.36],[.9985,.34,1.9],[2.001,.26,.85],[3,.091,.54],[4.004,.06,.51],[5.96,.028,.25]]],
 harp:[60,5,.004,[[1,1,.95],[2.001,.43,.53],[3.003,.28,.29],[4.009,.076,.32],[5.011,.085,.18],[7.01,.045,.095],[8.013,.032,.087],[10,.025,.04]]],
 felt:[60,6,.006,[[1,1,1.42],[1.0019,.47,1.39],[2.0003,.48,.82],[3.003,.18,.53],[4.006,.09,.29],[5.01,.036,.21],[6.012,.045,.13]]],
 bass:[36,9,.029,[[1,1,2.46],[2,.67,1.85],[2.004,.29,2.1],[3,.23,1.37],[4,.16,.78],[5,.055,.43],[6,.056,.43],[7,.04,.21]]],
 air:[52,10,1.65,[[1,1,6],[.995,.39,5.7],[1.004,.43,6],[2,.24,5.4],[2.006,.23,4.5],[3.005,.12,4.7],[4.01,.05,4]]]
};
function sample(name){
 const [root,len,attack,partials]=instruments[name],data=new Float32Array(rate*len),hz=440*2**((root-69)/12);
 // Rotate a unit phasor with exponential damping.
 for(let [r,str,d] of partials){
   const step=2*Math.PI*hz*r/rate, damp=Math.exp(-1/(rate*d));
   const a=Math.cos(step)*damp,b=Math.sin(step)*damp;
   let x=str,y=0;
   for(let k=0;k<data.length;k++){data[k]+=y;const nx=x*a-y*b;y=x*b+y*a;x=nx}
 }
 const tail=name==='air'?5:.5;
 for(let k=0;k<data.length;k++){
   const t=k/rate;
   data[k]*=.36*Math.min(1,t/attack)*Math.min(1,(len-t)/tail);
 }
 return data;
}
if(typeof module!=='undefined')module.exports={sample,instruments,rate,movements,score,meet,cycle,strike};
