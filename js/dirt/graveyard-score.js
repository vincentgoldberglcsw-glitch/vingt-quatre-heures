// Original desert-western underscore. No borrowed film melody or recorded soundtrack.
// Uses the existing game AudioContext so pause/visibility and mobile audio unlock are shared.
export function createGraveyardScore(ac){
 const bus=ac.createGain(), dry=ac.createGain(), echo=ac.createDelay(1), wet=ac.createGain(), feedback=ac.createGain();
 bus.gain.value=0;dry.gain.value=.85;echo.delayTime.value=.32;wet.gain.value=.22;feedback.gain.value=.18;
 dry.connect(bus);dry.connect(echo);echo.connect(wet);wet.connect(bus);echo.connect(feedback);feedback.connect(echo);bus.connect(ac.destination);
 const voices=new Set();let running=false,next=0,index=0,mix=0;
 const hz=n=>440*2**((n-69)/12), beat=.68;
 // Deliberately original, sparse 16-bar phrase in a dark desert-western palette.
 const chords=[[50,57,65],[46,53,62],[48,55,64],[45,52,61],[50,57,65],[43,50,58],[46,53,62],[45,52,61]];
 const melody={1:[77,1.5],4:[74,2.5],9:[72,1],11:[69,2],17:[70,1.5],20:[74,1.5],23:[72,2],29:[65,2],33:[69,1],36:[77,2],41:[76,1.5],44:[72,2.5],49:[70,1.5],53:[65,2],57:[69,1.5],61:[62,2.5]};
 function voice(n,t,len,level,kind){
   const osc=ac.createOscillator(),env=ac.createGain(),filter=ac.createBiquadFilter();
   osc.type=kind==='whistle'?'sine':kind==='twang'?'triangle':'sine';
   osc.frequency.setValueAtTime(hz(n),t);filter.type='lowpass';filter.frequency.value=kind==='twang'?1900:kind==='whistle'?2300:420;
   const attack=kind==='whistle'?.12:.012,release=kind==='whistle'?.22:.16;
   env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(level,t+attack);
   if(kind==='twang')env.gain.exponentialRampToValueAtTime(.0002,t+len);
   else {env.gain.setValueAtTime(level*.72,t+Math.max(attack+.01,len-release));env.gain.exponentialRampToValueAtTime(.0002,t+len);}
   osc.connect(filter);filter.connect(env);env.connect(dry);
   const node={osc,env,filter,lfo:null};voices.add(node);
   if(kind==='whistle'){const lfo=ac.createOscillator(),vib=ac.createGain();lfo.frequency.value=5.1;vib.gain.value=7;lfo.connect(vib);vib.connect(osc.detune);lfo.start(t);lfo.stop(t+len+.03);node.lfo=lfo;node.vib=vib;}
   osc.onended=()=>{voices.delete(node);osc.disconnect();env.disconnect();filter.disconnect();if(node.lfo){node.lfo.disconnect();node.vib.disconnect();}};
   osc.start(t);osc.stop(t+len+.03);
 }
 function step(i,t){
   const k=i%64,ch=chords[Math.floor(k/8)],b=k%8;
   if(b===0||b===4)voice(ch[0]-12,t,beat*.84,.105,'bass');
   if(b===2||b===6){voice(ch[1],t,beat*.84,.075,'twang');voice(ch[2],t+.045,beat*.75,.045,'twang');}
   if(b===7)voice(ch[0]+12,t,beat*.45,.035,'twang');
   const m=melody[k];if(m)voice(m[0],t,beat*m[1],.105,'whistle');
 }
 function level(value){if(Math.abs(value-mix)<.001)return;mix=value;bus.gain.setTargetAtTime(value,ac.currentTime,.65);}
 return {
   start(){if(running)return;running=true;index=0;next=ac.currentTime+.045;level(.46);},
   update(reveal,flash=0){if(!running||ac.state!=='running')return;level((reveal?.46:.17)*(flash>.1?.56:1));const now=ac.currentTime;if(next<now-.15)next=now+.025;while(next<now+.19){step(index++,next);next+=beat;}},
   stop(){running=false;level(0);const now=ac.currentTime;for(const node of voices){try{node.env.gain.cancelScheduledValues(now);node.env.gain.setTargetAtTime(.0001,now,.055);node.osc.stop(now+.3);if(node.lfo)node.lfo.stop(now+.3);}catch{}}},
 };
}
