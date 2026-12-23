let ctx,bus,master,echo,feedback,room,mode=0,playing=false,offset=0,origin=0,nextTick=0,buffers={};
let recent=-999,events=[],volume=68,lastVolume=68,lastDraw=-1,lastClock='',chime=-1;
const active=new Set();
const step=()=>movements[mode].beat;
function initAudio(){
 if(ctx){if(ctx.state!=='running')ctx.resume();return}
 ctx=new (window.AudioContext||window.webkitAudioContext)();
 ctx.resume();
 bus=ctx.createGain();master=ctx.createGain();
 let comp=ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=5;comp.knee.value=12;comp.attack.value=.004;comp.release.value=.26;
 master.gain.value=volume/100;
 bus.connect(comp);comp.connect(master);master.connect(ctx.destination);
 room=ctx.createConvolver();
 const ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*4),ctx.sampleRate);
 for(let j=0;j<2;j++){
  let a=ir.getChannelData(j),val=0;
  for(let k=0;k<a.length;k++){
   let t=k/ctx.sampleRate;
   val=.54*val+.46*(Math.random()*2-1);a[k]=val*Math.exp(-t*1.28)*Math.min(1,Math.max(0,(t-.024)/.045))
  }
 }
 room.buffer=ir;
 let wet=ctx.createGain();wet.gain.value=.97;bus.connect(room);room.connect(wet);wet.connect(comp);
 resetEcho();
}
function resetEcho(){
 if(echo){bus.disconnect(echo);echo.disconnect();feedback.disconnect()}
 echo=ctx.createDelay(2);echo.delayTime.value=1.5*step();
 feedback=ctx.createGain();feedback.gain.value=.24;
 bus.connect(echo);echo.connect(feedback);feedback.connect(echo);feedback.connect(room);feedback.connect(master)
}
function tone(when,name,pitch,loud,pan,live=false){
 if(!buffers[name]){let data=sample(name);buffers[name]=ctx.createBuffer(1,data.length,rate);buffers[name].copyToChannel(data,0)}
 const src=ctx.createBufferSource(),gain=ctx.createGain(),pos=ctx.createStereoPanner();
 src.buffer=buffers[name];src.playbackRate.value=2**((pitch-instruments[name][0])/12);
 pos.pan.value=Math.min(1,Math.max(-1,pan));gain.gain.value=loud;
 src.connect(gain);gain.connect(pos);pos.connect(bus);
 const note={src,gain,live};active.add(note);
 src.onended=()=>{active.delete(note);pos.disconnect();src.disconnect();gain.disconnect()};
 src.start(when)
}
function clearNotes(){
 if(!ctx)return;
 let tm=ctx.currentTime;
 for(let n of active){
   n.gain.gain.setTargetAtTime(0,tm,.036);n.src.stop(tm+.19)
 }
 resetEcho();events=[];
}
function nowTick(){return playing?Math.max(0,(ctx.currentTime-origin)/step()):offset}
function schedule(){
 if(!playing)return;
 let t=nowTick(),limit=t+.23/step();
 if(nextTick<t-1)nextTick=Math.ceil(t);
 while(nextTick<=limit){
   score(nextTick++,mode,(tick,...v)=>tone(origin+tick*step(),...v),(i,tick)=>events.push([tick,i]))
 }
}
setInterval(schedule,45);
function start(){
 initAudio();
 origin=ctx.currentTime+.06-offset*step();
 nextTick=Math.ceil(offset);playing=true;schedule();
 $('play').querySelector('use').setAttribute('href','#bars');
 $('play').setAttribute('aria-label','Пауза');
}
function pause(){
 if(!playing)return;
 offset=nowTick();playing=false;clearNotes();
 $('play').querySelector('use').setAttribute('href','#triangle');
 $('play').setAttribute('aria-label','Грати')
}
function choose(index){
 let on=playing;pause();mode=mod(index,3);offset=0;chime=-1;celebrate=-100;recent=-999;flashes.fill(-99);
 if(ctx)resetEcho();
 $('song').textContent=movements[mode].name;
 [...$('choices').children].forEach((b,i)=>{b.classList.toggle('on',i===mode);b.setAttribute('aria-pressed',String(i===mode))});
 menu(false);if(on)start()
}
function menu(open){
 $('picker').setAttribute('aria-expanded',String(open));$('choices').hidden=!open;
 if(open)$('choices').querySelector('.on').focus()
}
movements.forEach((m,i)=>{
 let b=document.createElement('button');b.innerHTML='<svg><use href="#star"/></svg>'+m.name;
 b.onclick=()=>{choose(i);$('picker').focus()};$('choices').append(b)
});
choose(0);
$('picker').onclick=()=>menu($('choices').hidden);
document.addEventListener('pointerdown',e=>{if(!$('selection').contains(e.target))menu(false)});
document.addEventListener('focusin',e=>{if(!$('selection').contains(e.target))menu(false)});
$('play').onclick=()=>playing?pause():start();
$('prev').onclick=()=>choose(mode-1);$('next').onclick=()=>choose(mode+1);
$('more').onclick=()=>$('about').showModal();
$('dismiss').onclick=()=>$('about').close();
$('about').onclick=e=>{
 if(e.target===$('about')){let d=e.target.getBoundingClientRect();if(e.clientX<d.left||e.clientX>d.right||e.clientY<d.top||e.clientY>d.bottom)e.target.close()}};
function quiet(on){
 document.body.classList.toggle('quiet',on);$('back').hidden=!on;
 for(let el of document.querySelectorAll('footer,header'))el.inert=on;
}
$('clean').onclick=()=>quiet(true);$('back').onclick=()=>quiet(false);
function loud(v){
 volume=v;if(v)lastVolume=v;
 $('level').value=v;$('level').style.setProperty('--val',v+'%');
 if(ctx)master.gain.setTargetAtTime(v/100,ctx.currentTime,.02);
 $('mute').querySelector('use').setAttribute('href',v?'#sound':'#muted');
 $('mute').setAttribute('aria-label',v?'Вимкнути звук':'Увімкнути звук')
}
$('level').oninput=e=>loud(+e.target.value);
$('mute').onclick=()=>loud(volume?0:lastVolume);
function touch(i,x,y){
 initAudio();const t=nowTick(),now=ctx.currentTime;
 strike(i,t,mode,(k,...v)=>tone(now+.01+(k-t)*step(),...v,true),1.4*(x/W-.5),.96);
 flashes[i]=skyTime;ripples.push({x,y,t:skyTime,c:colors[i]});recent=skyTime
}
let fingers=new Map();
canvas.onpointerdown=e=>{
 if(e.button!==0)return;
 let i=pick(e.clientX,e.clientY);touch(i,e.clientX,e.clientY);
 fingers.set(e.pointerId,{i,time:e.timeStamp});canvas.setPointerCapture(e.pointerId)
};
canvas.onpointermove=e=>{
 let f=fingers.get(e.pointerId);if(!f)return;
 let i=pick(e.clientX,e.clientY);
 if(f.i!==i && e.timeStamp-f.time>90){touch(i,e.clientX,e.clientY);f.i=i;f.time=e.timeStamp}
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>fingers.delete(e.pointerId);
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||$('about').open)return;
 if(e.key==='Escape'){if(!$('choices').hidden){menu(false);$('picker').focus()}else quiet(false)}
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('play').click()}
 if(/^[1-6]$/.test(e.key)){let i=+e.key-1;touch(i,...coords[i])}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function draw(ms){
 requestAnimationFrame(draw);
 if(ms-lastDraw<(playing?15:32))return;
 lastDraw=ms;
 const t=nowTick(),now=ms/1000;
 while(events.length&&events[0][0]<=t){
   let [tick,i]=events.shift();flashes[i]=now;
   if(mod(tick-meet,cycle)===0 && chime!==tick){celebrate=now;chime=tick}
 }
 paint(t,now);
 let ago=now-celebrate,aligned=ago<7;
 let n=Math.ceil(mod(meet-t,cycle)*step()-.00001);
 let clock=aligned?'✦':String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 if(lastClock!==clock){
   $('time').textContent=clock;$('label').textContent=aligned?'Співзвуччя':'До співзвуччя';lastClock=clock
 }
 if(mode===0&&ago<10){
   let phrase=ago<4.6?'На мить усі голоси зустрілися,':'і зимове небо зазвучало.';
   if($('line').textContent!==phrase)$('line').textContent=phrase;
   $('line').classList.toggle('show',ago<3.2||ago>4.6&&ago<8.5)
 }else $('line').classList.remove('show');
 $('hint').classList.toggle('away',ago<10||now-recent<12||playing&&t*step()>6)
}
requestAnimationFrame(draw);
