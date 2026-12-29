'use strict';
/* Motor da cabine: dois decks e um mixer em Web Audio */
const M=(()=>{
let ac,n={};const D={},C={},ouv=[];
const PAD={A_trim:0,A_hi:0,A_mid:0,A_low:0,A_fil:0,A_fad:1,A_eco:0,A_base:1,A_voz:1,A_cue:0,B_trim:0,B_hi:0,B_mid:0,B_low:0,B_fil:0,B_fad:0,B_eco:0,B_base:1,B_voz:1,B_cue:1,x:0,mst:.7,fone:0};Object.assign(C,PAD);
const ga=v=>{const g=ac.createGain();g.gain.value=v;return g},fi=(t,f,q=-3.01)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b},an=()=>{const a=ac.createAnalyser();a.fftSize=1024;return a},vai=(p,v,c=.012)=>p.setTargetAtTime(v,ac.currentTime,c);
const cad=(a,...r)=>r.reduce((x,y)=>(x.connect(y),y),a);
const ini=()=>{if(ac){if(ac.state!=='running')ac.resume();return ac}ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
 n.sum=ga(1);n.mst=ga(.63);n.an=an();const h=ac.createWaveShaper(),c=new Float32Array(4097);for(let i=0;i<4097;i++)c[i]=Math.max(-.5,Math.min(.5,i/2048-1));h.curve=c;const e=ga(.25),s=ga(2);
 /* teto duro em 1,0: passou, corta. É o que o vermelho do mixer faz */
 cad(n.sum,n.mst,n.an);cad(n.mst,ga(.5),h,s);n.out=ga(.8);s.connect(n.out);
 n.sala=ga(1);n.pa=ac.createDelay(1);n.paG=ga(0);n.paF=fi('lowpass',5200);n.out.connect(n.sala);cad(n.out,n.pa,n.paF,n.paG);
 const mg=ac.createChannelMerger(2);n.L=ga(1);n.R=ga(1);n.cue=ga(0);for(const x of [n.sala,n.paG]){x.connect(n.L);x.connect(n.R)}n.L.connect(mg,0,0);n.R.connect(mg,0,1);n.cue.connect(mg,0,0);mg.connect(ac.destination);n.fim=mg;
 for(const k of ['A','B'])D[k].liga();for(const k in C)ap(k);ac.resume();return ac};
const eq=v=>v<=-.97?0:v<0?Math.pow(1+v,1.6):1+v;
const ap=k=>{if(!ac)return;const v=C[k],[d,c]=k.split('_');if(c&&D[d]){const g=D[d].g;({trim:()=>vai(g.trim.gain,Math.pow(10,v*12/20)),hi:()=>vai(g.hi.gain,eq(v)),mid:()=>vai(g.mid.gain,eq(v)),low:()=>vai(g.low.gain,eq(v)),fil:()=>{vai(g.lp.frequency,v<-.02?20000*Math.pow(160/20000,-v):20000,.02);vai(g.hp.frequency,v>.02?20*Math.pow(6500/20,v):10,.02);const q=Math.abs(v)>.02?5:-3;vai(g.lp.Q,q);vai(g.hp.Q,q)},fad:()=>vai(g.fad.gain,Math.pow(v,1.5)),eco:()=>{vai(g.ei.gain,v?1:0);vai(g.eo.gain,v?.75:0,v?.01:.5)},base:()=>vai(g.b.gain,v),voz:()=>vai(g.v.gain,v),cue:()=>vai(g.cue.gain,v)})[c]?.()}
 else if(k==='x'){vai(D.A.g.xf.gain,v<=0?1:Math.cos(v*Math.PI/2));vai(D.B.g.xf.gain,v>=0?1:Math.cos(v*Math.PI/2))}else if(k==='mst')vai(n.mst.gain,v*.9);else if(k==='fone'){vai(n.L.gain,v?0:1);vai(n.cue.gain,v?.8:0)}};
const set=(k,v,q)=>{if(C[k]===v)return;C[k]=v;ap(k);for(const f of ouv)f(k,v,q)};
class Deck{
 constructor(k){Object.assign(this,{k,m:null,toca:false,pos0:0,t0:0,pit:0,nud:0,loop:null,src:[],cue:0,hot:[0,0,0,0]})}
 liga(){const g=this.g={b:ga(1),v:ga(1),trim:ga(1),low:ga(1),mid:ga(1),hi:ga(1),s:ga(1),lp:fi('lowpass',20000),hp:fi('highpass',10),fad:ga(0),xf:ga(1),an:an(),ei:ga(0),dl:ac.createDelay(2),fb:ga(.62),eh:fi('highpass',300),eo:ga(0),cue:ga(0)};
  g.b.connect(g.trim);g.v.connect(g.trim);cad(g.trim,fi('lowpass',220),fi('lowpass',220),g.low,g.s);cad(g.trim,fi('highpass',220),fi('highpass',220),fi('lowpass',2800),fi('lowpass',2800),g.mid,g.s);cad(g.trim,fi('highpass',2800),fi('highpass',2800),g.hi,g.s);
  cad(g.s,g.lp,g.hp,g.fad,g.xf,n.sum);g.hp.connect(g.an);cad(g.hp,g.cue,n.cue);cad(g.fad,g.ei,g.dl,g.eh,g.eo,n.sum);cad(g.eh,g.fb,g.dl);if(this.d)this.poe()}
 poe(){this.buf=[this.d.ba,this.d.vo].map(a=>{const b=ac.createBuffer(1,a.length,SR);b.copyToChannel(a,0);return b})}
 async carrega(id){this.para();const d=await fazer(id);this.d=d;this.m=d.m;this.loop=null;this.pit=0;this.pos0=0;this.cue=0;this.hot=[1,2,3,4].map(i=>d.m.sec[i][1]*240/d.m.bpm);if(ac)this.poe();for(const f of ouv)f(this.k+'_mus')}
 get taxa(){return (1+this.pit/100)*(1+this.nud)}get bpm(){return this.m?this.m.bpm*(1+this.pit/100):0}get bt(){return 60/this.m.bpm}
 em(t){let p=this.pos0+(this.toca?Math.max(0,t-this.t0)*this.taxa:0);const l=this.loop;if(l&&p>=l[1])p=l[0]+(p-l[0])%(l[1]-l[0]);return Math.min(p,this.m?this.m.seg:0)}
 get pos(){return this.em(ac?ac.currentTime:0)}get comp(){return this.pos/this.bt/4}
 corta(t){for(const s of this.src){s.e.gain.cancelScheduledValues(t);s.e.gain.setValueAtTime(1,t);s.e.gain.linearRampToValueAtTime(0,t+.006);try{s.stop(t+.01)}catch{}}this.src=[]}
 emite(t,p){this.corta(t);const l=this.loop;this.src=this.buf.map((b,i)=>{const s=ac.createBufferSource(),e=s.e=ga(0);s.buffer=b;s.playbackRate.value=this.taxa;if(l){s.loop=true;s.loopStart=l[0];s.loopEnd=l[1]}e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1,t+.004);s.connect(e).connect(i?this.g.v:this.g.b);s.start(t,Math.max(0,p));return s});this.pos0=p;this.t0=t;this.toca=true;vai(this.g.dl.delayTime,60/this.bpm*.75,.02)}
 play(t){if(!this.m)return;ini();t=t||ac.currentTime+.015;this.emite(t,this.pos0>=this.m.seg-.05?0:this.pos0)}
 para(){if(!this.toca)return;const t=ac.currentTime+.005;this.pos0=this.em(t);this.toca=false;this.corta(t)}
 vel(f){if(!this.toca){f();return}const t=ac.currentTime+.012,p=this.em(t);f();this.pos0=p;this.t0=t;for(const s of this.src)s.playbackRate.setValueAtTime(this.taxa,t);vai(this.g.dl.delayTime,60/this.bpm*.75,.05)}
 pitch(v){this.vel(()=>this.pit=Math.max(-10,Math.min(10,v)));for(const f of ouv)f(this.k+'_pit',this.pit)}
 empurra(v){this.vel(()=>this.nud=v)}
 vaiPara(p,quant){if(!this.m)return;if(this.toca){const t=ac.currentTime+.012;if(quant){const b=this.bt,f=(this.em(t)/b)%1;p=Math.round(p/b)*b+f*b}if(this.loop&&(p<this.loop[0]||p>this.loop[1]))this.loop=null;this.emite(t,Math.max(0,p))}else{this.pos0=Math.max(0,Math.min(p,this.m.seg-.1));this.loop=null}}
 poeLoop(tp){if(!this.m)return;const b=this.bt,t=ac?ac.currentTime+.012:0,p=this.em(t);if(!tp){this.loop=null;if(this.toca)this.emite(t,p);return}const i=this.loop?this.loop[0]:Math.floor(p/b+.02)*b,f=Math.min(this.m.seg,i+tp*b);this.loop=[i,f,tp];const q=i+Math.max(0,p-i)%(f-i);if(this.toca)this.emite(t,q);else this.pos0=q}
 sincroniza(o){if(!this.m||!o.m)return false;const c=[1,.5,2].map(r=>({r,p:(o.bpm*r/this.m.bpm-1)*100})).sort((a,b)=>Math.abs(a.p)-Math.abs(b.p))[0];if(Math.abs(c.p)>10)return false;this.pitch(c.p);if(this.toca&&o.toca){const t=ac.currentTime+.012,eu=this.em(t)/this.bt,el=o.em(t)/o.bt*c.r,w=c.r===1?4:1;let d=(el-eu)%w;if(d>w/2)d-=w;if(d<-w/2)d+=w;this.emite(t,Math.max(0,(eu+d)*this.bt))}return c}
 giro(){if(!this.toca)return;const t=ac.currentTime+.005,p=this.em(t),sr=SR,N=Math.min(Math.floor(p*sr),Math.floor(2.2*sr));this.para();if(N<2000)return;const b=ac.createBuffer(1,N,sr),d=b.getChannelData(0),i0=Math.floor(p*sr);for(let i=0;i<N;i++)d[i]=(this.d.ba[i0-i]||0)+(this.d.vo[i0-i]||0);const s=ac.createBufferSource(),e=ga(1);s.buffer=b;s.playbackRate.setValueAtTime(3.2,t);s.playbackRate.exponentialRampToValueAtTime(.25,t+.95);e.gain.setValueAtTime(1,t+.6);e.gain.linearRampToValueAtTime(0,t+1);s.connect(e).connect(this.g.b);s.start(t);s.stop(t+1.05);this.gira=performance.now()}
}
D.A=new Deck('A');D.B=new Deck('B');
const bf=new Float32Array(1024),pico=a=>{if(!ac)return 0;a.getFloatTimeDomainData(bf);let m=0;for(const v of bf)m=Math.max(m,Math.abs(v));return m};
/* diferença de batida entre os decks, em ms: positivo = B adiantado */
const fase=()=>{const a=D.A,b=D.B;if(!a.toca||!b.toca)return null;const t=ac.currentTime,r=b.bpm/a.bpm>1.5?.5:b.bpm/a.bpm<.67?2:1;let d=(b.em(t)/b.bt*r-a.em(t)/a.bt)%1;if(d>.5)d--;if(d<-.5)d++;return d*60/a.bpm*1000};
return{ini,set,C,PAD,D,fase,pico,get ac(){return ac},n,ouve:f=>ouv.push(f),zera:q=>{for(const k in PAD)set(k,PAD[k],q)},para:()=>{D.A.para();D.B.para()},nivel:k=>!ac?0:k==='M'?pico(n.an):pico(D[k].g.an),
 retorno:(m,lig,on)=>{ini();vai(n.pa.delayTime,m/343,.03);vai(n.paG.gain,on?.85:0);vai(n.sala.gain,!on||lig?1:0)}}})();
