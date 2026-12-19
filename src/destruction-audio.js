import {assetURL} from './asset-url.js';

// Seconds in the mono bank built by tools/render_destruction.py.
const cuts=[0,3,4,5,6,7,15];
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function position(x){
 const offset=(x-720)/720;
 return {pan:clamp(offset*.85,-1,1),gain:1/(1+.7*offset**2)};
}

export class DestructionAudio{
 constructor(){
  this.voices=new Set();
  this.counts={booms:0,metal:0,tires:0};
  this.bytes=fetch(assetURL('destruction.wav')).then(r=>r.arrayBuffer()).catch(()=>null);
 }
 async init(ctx,output){
  this.ctx=ctx;this.output=output;
  try{
   const bytes=await this.bytes;
   if(!bytes)return;
   const bank=await ctx.decodeAudioData(bytes);
   this.buffers=cuts.slice(1).map((end,i)=>{
    const n=bank.sampleRate;
    const clip=ctx.createBuffer(1,(end-cuts[i])*n,n);
    clip.getChannelData(0).set(bank.getChannelData(0).subarray(cuts[i]*n,end*n));
    return clip;
   });
  }catch(error){console.warn('Explosion audio unavailable',error);}
 }
 play(id,volume,pan,rate=1,loop=false){
  const c=this.ctx;
  if(!this.buffers||c.state!=='running'||(!loop&&this.voices.size>=30))return;
  const source=c.createBufferSource(),gain=c.createGain();
  source.buffer=this.buffers[id];source.loop=loop;source.playbackRate.value=rate;
  gain.gain.value=volume;source.connect(gain);
  const stereo=c.createStereoPanner?.();
  if(stereo){stereo.pan.value=pan;gain.connect(stereo).connect(this.output);}
  else gain.connect(this.output);
  const voice={source,gain,stereo};
  this.voices.add(voice);
  source.onended=()=>{
   source.disconnect();gain.disconnect();stereo?.disconnect();
   this.voices.delete(voice);
  };
  source.start();
  return voice;
 }
 boom(x,power){
  if(!this.buffers)return;
  const {pan,gain}=position(x);
  const weight=clamp(power/15,.65,1.2);
  // A missile, the hull and a towed gun can all ignite in one frame.
  // Leave headroom for the additional transients and the rest of the mix.
  const now=this.ctx.currentTime;
  const level=now<(this.nextBoom??0) ? .74 : 1.84;
  if(this.play(0,gain*weight*level,pan,1.05/weight)){
   this.counts.booms++;this.nextBoom=now+.09;
  }
 }
 contact(x,part,speed){
  if(!this.buffers)return;
  if(!part){this.boom(x,15);return;}
  const {pan,gain}=position(x);
  const force=clamp(speed/570,0,1)*part.size;
  const now=this.ctx.currentTime;
  // Leave room for the larger panels when many chips land together.
  if(force<.15||(!part.tire&&now<(this.nextStrike??0)))return;
  const id=part.tire?4:part.size>.8?1:2+part.index%2;
  if(this.play(id,gain*force*.87,pan,.84+(part.index%5)*.08)){
   this.nextStrike=now+.035;
   this.counts[part.tire?'tires':'metal']++;
  }
 }
 fires(blasts,camera){
  if(!this.buffers)return;
  // Blend all nearby fires into one bounded, spatially weighted loop.
  let sum=0,pan=0;
  for(const b of blasts){
   if(!b.hull||b.age>=5.6)continue;
   const pos=position(b.hull.x-camera);
   const level=pos.gain*clamp((b.age-.18)*3,0,1)*clamp((5.6-b.age)*.74,0,1);
   sum+=level;pan+=pos.pan*level;
  }
  if(!sum&&!this.fire)return;
  if(!this.fire)this.fire=this.play(5,0,pan/sum,1,true);
  if(!this.fire)return;
  const {gain,stereo,source}=this.fire;
  const now=this.ctx.currentTime;
  gain.gain.setTargetAtTime(.46*Math.min(1.3,sum),now,.06);
  if(sum)stereo?.pan.setTargetAtTime(pan/sum,now,.06);
  else{source.stop(now+.25);this.fire=null;}
 }
 reset(){
  if(!this.ctx)return;
  for(const {source,gain} of this.voices){
   gain.gain.setTargetAtTime(0,this.ctx.currentTime,.01);
   source.stop(this.ctx.currentTime+.05);
  }
  this.fire=null;this.nextStrike=0;this.nextBoom=0;
 }
 snapshot(){return {...this.counts,loaded:!!this.buffers,burning:!!this.fire};}
}
