import {DestructionAudio} from './destruction-audio.js';
// An original adaptive action score: synth bass, minor-key lead, pads and drums.
// All sound is synthesized locally. No external samples, services or API keys.
const midi=n=>440*2**((n-69)/12);
const tracks={dojo:{bpm:116,root:43},perimeter:{bpm:112,root:38},command:{bpm:124,root:38},jungle:{bpm:132,root:40},air:{bpm:138,root:38},victory:{bpm:112,root:50}};
export class GameAudio{
 constructor(){this.destruction=new DestructionAudio();this.enabled=localStorage.getItem('strike-sound')!=='off';this.volume=Number(localStorage.getItem('strike-music-volume')??35)/100;this.track='perimeter';this.paused=false;this.started=false;this.step=0;this.notes=0;}
 init(){
  if(this.ctx)return;
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  this.ctx=new Audio();const c=this.ctx;
  this.master=c.createGain();this.master.gain.value=this.enabled?1:0;
  this.music=c.createGain();this.music.gain.value=this.volume*.28;
  this.fx=c.createGain();this.fx.gain.value=.32;
  this.destruction.init(c,this.fx);
  this.compressor=c.createDynamicsCompressor();this.compressor.threshold.value=-15;this.compressor.ratio.value=4;
  this.analyser=c.createAnalyser();this.analyser.fftSize=256;
  this.music.connect(this.master);this.fx.connect(this.master);this.master.connect(this.compressor);this.compressor.connect(this.analyser);this.analyser.connect(c.destination);
  this.delay=c.createDelay(.5);this.delay.delayTime.value=.21;const feedback=c.createGain();feedback.gain.value=.19;this.delay.connect(feedback).connect(this.delay);const wet=c.createGain();wet.gain.value=.16;this.delay.connect(wet).connect(this.music);
  this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const data=this.noise.getChannelData(0);let seed=9721;for(let i=0;i<data.length;i++){seed=(seed*16807)%2147483647;data[i]=(seed/1073741823.5)-1;}
  this.timer=setInterval(()=>this.schedule(),30);
 }
 async start(track=this.track){this.init();this.track=track;this.paused=false;this.started=true;if(this.ctx){await this.ctx.resume();this.next=this.ctx.currentTime+.04;this.schedule();this.playTheme();}}
 setTrack(track){if(!tracks[track]||track===this.track)return;this.track=track;this.step=0;if(this.ctx)this.next=this.ctx.currentTime+.05;}
 setEnabled(value){this.enabled=value;if(!value)this.destruction.reset();localStorage.setItem('strike-sound',value?'on':'off');this.init();if(this.ctx){this.master.gain.setTargetAtTime(value?1:0,this.ctx.currentTime,.025);if(value&&!this.paused){this.ctx.resume();if(!this.started)this.start(this.track);}}}
 setVolume(value){this.volume=Math.max(0,Math.min(1,value));localStorage.setItem('strike-music-volume',Math.round(this.volume*100));if(this.ctx)this.music.gain.setTargetAtTime(this.volume*.28,this.ctx.currentTime,.04);}
 pause(value){this.paused=value;if(!this.ctx)return;if(value)this.ctx.suspend();else{this.ctx.resume();this.next=this.ctx.currentTime+.04;}}
 async setThemeFile(file){
  this.init();if(!this.ctx)throw new Error('Audio playback is unavailable in this browser.');
  const buffer=await this.ctx.decodeAudioData(await file.arrayBuffer());if(!buffer.duration)throw new Error('The audio file is empty.');
  this.stopTheme();this.themeBuffer=buffer;this.themeName=file.name||'G.I. Joe theme';if(this.started)this.playTheme();
 }
 playTheme(){if(!this.themeBuffer||!this.ctx||!this.started||this.themeSource)return;const source=this.ctx.createBufferSource();source.buffer=this.themeBuffer;source.loop=true;source.connect(this.music);source.start();this.themeSource=source;}
 stopTheme(){if(this.themeSource){this.themeSource.stop();this.themeSource.disconnect();this.themeSource=null;}}
 clearTheme(){this.stopTheme();this.themeBuffer=null;this.themeName=null;if(this.ctx)this.next=this.ctx.currentTime+.04;}
 note(note,time,duration,type='triangle',gain=.2,cutoff=1800,output=this.music){
  if(!this.ctx||!output)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.type=type;o.frequency.value=midi(note);filter.type='lowpass';filter.frequency.setValueAtTime(cutoff,time);filter.frequency.exponentialRampToValueAtTime(Math.max(140,cutoff*.35),time+duration);g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(gain,time+.008);g.gain.exponentialRampToValueAtTime(.0001,time+duration);o.connect(filter).connect(g).connect(output);if(output===this.music)g.connect(this.delay);o.start(time);o.stop(time+duration+.02);o.onended=()=>{o.disconnect();g.disconnect();filter.disconnect();};this.notes++;
 }
 percussion(time,kind){
  const c=this.ctx,g=c.createGain();g.connect(this.music);
  if(kind==='kick'){const o=c.createOscillator();o.frequency.setValueAtTime(135,time);o.frequency.exponentialRampToValueAtTime(42,time+.12);g.gain.setValueAtTime(.8,time);g.gain.exponentialRampToValueAtTime(.001,time+.17);o.connect(g);o.start(time);o.stop(time+.18);o.onended=()=>{o.disconnect();g.disconnect();};}
  else{const n=c.createBufferSource(),f=c.createBiquadFilter();n.buffer=this.noise;f.type='highpass';f.frequency.value=kind==='hat'?6500:1500;g.gain.setValueAtTime(kind==='hat'?.15:.43,time);g.gain.exponentialRampToValueAtTime(.001,time+(kind==='hat'?.035:.12));n.connect(f).connect(g);n.start(time);n.stop(time+.14);n.onended=()=>{n.disconnect();f.disconnect();g.disconnect();};}
 }
 schedule(){
  if(!this.ctx||!this.started||this.paused||this.ctx.state!=='running')return;
  if(this.themeBuffer)return;
  const config=tracks[this.track],interval=60/config.bpm/4;
  if(!Number.isFinite(this.next)||this.next<this.ctx.currentTime-.15)this.next=this.ctx.currentTime+.03;
  while(this.next<this.ctx.currentTime+.13){
   const step=this.step%64,beat=step%16,bar=Math.floor(step/16),root=config.root+[0,-2,-5,-2][bar],t=this.next;
   if(beat%4===0||this.track==='air'&&beat===10)this.percussion(t,'kick');
   if(beat===4||beat===12)this.percussion(t,'snare');if(beat%2===0)this.percussion(t,'hat');
   if(beat%2===0)this.note(root+(beat===14?7:0),t,interval*1.65,'sawtooth',.34,620);
   const melody=[12,19,15,19,12,22,19,15];if(beat%2===1){const note=root+melody[Math.floor(beat/2)];this.note(note,t,interval*1.8,'triangle',this.track==='air'?.28:.2,2600);}
   if(beat===0)for(const offset of[12,15,19])this.note(root+offset,t,interval*15,'triangle',.045,950);
   this.step++;this.next+=interval;
  }
 }
 tone(freq=90,duration=.045,type='sawtooth',volume=.03){if(!this.enabled||!this.ctx||this.ctx.state!=='running')return;const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,c.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(20,freq/3),c.currentTime+duration);g.gain.setValueAtTime(Math.max(.001,volume*3),c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g).connect(this.fx);o.start();o.stop(c.currentTime+duration);o.onended=()=>{o.disconnect();g.disconnect();};}
 weapon(kind='rifle'){
  if(kind==='grenade'){this.tone(110,.15,'triangle',.12);this.tone(53,.13,'sawtooth',.05);}
  else if(kind==='launcher'){this.tone(280,.24,'sawtooth',.085);this.tone(52,.22,'triangle',.08);}
  else if(kind==='minigun')this.tone(68,.035,'sawtooth',.055);
  else if(kind==='heavy'){this.tone(62,.07,'sawtooth',.065);this.tone(125,.025,'square',.025);}
  else this.tone(105,.045,'sawtooth',.04);
 }
 reaction(id='duke',actor=id){
  if(!this.enabled||!this.ctx||this.ctx.state!=='running')return false;
  const c=this.ctx,t=c.currentTime;this.gruntTimes??=new Map();if(t<(this.gruntTimes.get(actor)||0)||this.activeGrunts>=4)return false;this.gruntTimes.set(actor,t+.35);this.activeGrunts=(this.activeGrunts||0)+1;
  const pitch={pythona:180,nemesis:65,cobra:105,scarlett:195,ladyjaye:185,jinx:205,roadblock:78,gungho:87,beachhead:92,shipwreck:105,stalker:98,doc:112,snake:90,flint:103,duke:115}[id]||110;
  // A short voiced vowel plus breath: distinct synthesized pain grunts, not actor imitations.
  const voice=c.createOscillator(),envelope=c.createGain();voice.type='sawtooth';voice.frequency.setValueAtTime(pitch*1.28,t);voice.frequency.exponentialRampToValueAtTime(pitch*.7,t+.28);envelope.gain.setValueAtTime(.001,t);envelope.gain.linearRampToValueAtTime(.95,t+.035);envelope.gain.exponentialRampToValueAtTime(.001,t+.31);envelope.connect(this.fx);
  const filters=[];for(const [frequency,gain]of [[650,.32],[1120,.18],[2400,.06]]){const filter=c.createBiquadFilter(),level=c.createGain();filter.type='bandpass';filter.frequency.setValueAtTime(frequency,t);filter.frequency.linearRampToValueAtTime(frequency*.68,t+.29);filter.Q.value=5;level.gain.value=gain;voice.connect(filter).connect(level).connect(envelope);filters.push(filter,level);}
  const breath=c.createBufferSource(),bp=c.createBiquadFilter(),bg=c.createGain();breath.buffer=this.noise;bp.type='bandpass';bp.frequency.value=950;bg.gain.setValueAtTime(.2,t);bg.gain.exponentialRampToValueAtTime(.001,t+.23);breath.connect(bp).connect(bg).connect(this.fx);voice.start(t);voice.stop(t+.33);breath.start(t);breath.stop(t+.25);voice.onended=()=>{this.activeGrunts=Math.max(0,this.activeGrunts-1);voice.disconnect();envelope.disconnect();filters.forEach(n=>n.disconnect());};breath.onended=()=>{breath.disconnect();bp.disconnect();bg.disconnect();};this.reactions=(this.reactions||0)+1;this.lastReaction=id;return true;
 }
 deathYell(id='duke'){
  if(!this.enabled||!this.ctx||this.ctx.state!=='running')return false;const c=this.ctx,t=c.currentTime,pitch=['scarlett','ladyjaye','jinx'].includes(id)?220:135,voice=c.createOscillator(),gain=c.createGain(),vibrato=c.createOscillator(),depth=c.createGain();voice.type='sawtooth';voice.frequency.setValueAtTime(pitch*1.7,t);voice.frequency.exponentialRampToValueAtTime(pitch*.65,t+1.05);vibrato.frequency.value=6;depth.gain.value=8;vibrato.connect(depth).connect(voice.frequency);gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.85,t+.07);gain.gain.setValueAtTime(.65,t+.55);gain.gain.exponentialRampToValueAtTime(.001,t+1.15);gain.connect(this.fx);const nodes=[];for(const [f,level]of [[780,.55],[1200,.3],[2600,.12]]){const filter=c.createBiquadFilter(),g=c.createGain();filter.type='bandpass';filter.frequency.value=f;filter.Q.value=4;g.gain.value=level;voice.connect(filter).connect(g).connect(gain);nodes.push(filter,g);}voice.start(t);vibrato.start(t);voice.stop(t+1.2);vibrato.stop(t+1.2);voice.onended=()=>{voice.disconnect();gain.disconnect();vibrato.disconnect();depth.disconnect();nodes.forEach(n=>n.disconnect());};this.deathYells=(this.deathYells||0)+1;return true;
 }
 blade(sword){
  if(!this.enabled||!this.ctx||this.ctx.state!=='running')return;
  const c=this.ctx,t=c.currentTime,duration=sword?.23:.14;
  const noise=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
  noise.buffer=this.noise;filter.type='bandpass';filter.Q.value=sword?1.5:5;
  filter.frequency.setValueAtTime(sword?4900:7400,t);
  filter.frequency.exponentialRampToValueAtTime(sword?420:1600,t+duration);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.49,t+.022);
  gain.gain.exponentialRampToValueAtTime(.001,t+duration);
  noise.connect(filter).connect(gain).connect(this.fx);noise.start(t);noise.stop(t+duration);
  this.tone(sword?1900:2700,duration,'sine',.018);
 }
 event(kind,x=720,power=12){
  if(kind==='sword'||kind==='star')return this.blade(kind==='sword');
  if(kind==='punch'||kind==='kick'){this.tone(kind==='kick'?95:145,.1,'triangle',.06);return;}if(kind==='impact'||kind==='rattler-hit')this.tone(580,.035,'triangle',.025);else if(kind==='gun')this.tone(80,.045,'sawtooth',.05);else if(kind==='enemy-gun')this.tone(58,.06,'sawtooth',.025);else if(kind==='enemy-missile')this.weapon('launcher');else if(kind==='missile')this.tone(330,.3,'sawtooth',.07);else if(kind==='explosion'&&this.enabled)this.destruction.boom(x,power);else if(kind==='flare')this.tone(1200,.2,'triangle',.06);else if(kind==='warning')this.tone(720,.2,'square',.025);else if(kind==='board')this.tone(440,.3,'triangle',.05);}
 snapshot(){let level=0;if(this.analyser&&this.ctx.state==='running'){const data=new Float32Array(this.analyser.fftSize);this.analyser.getFloatTimeDomainData(data);level=Math.sqrt(data.reduce((a,n)=>a+n*n,0)/data.length);}return{destruction:this.destruction.snapshot(),enabled:this.enabled,started:this.started,playing:this.started&&!this.paused&&this.enabled,track:this.track,theme:this.themeName||null,themeDuration:this.themeBuffer?.duration||0,volume:this.volume,context:this.ctx?.state||'not-started',scheduledNotes:this.notes,reactions:this.reactions||0,deathYells:this.deathYells||0,lastReaction:this.lastReaction||null,level};}
}
