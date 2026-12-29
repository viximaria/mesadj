'use strict';
/* Músicas inventadas, geradas aqui mesmo: nenhuma é gravação de alguém. Cada uma sai em duas camadas, base e voz. */
const SR=32000;
const MUS=[
{id:'janela',n:'Janela Aberta',g:'house',bpm:122,tom:'9A',cor:'#eaf353',raiz:40,ac:[[0,3,7,10],[0,3,7,10],[-4,0,3,7],[-2,2,5,9]],
 k:'x...x...x...x...',c:'....x.......x...',h:'..x...x...x...x.',hh:'x.xxx.xxx.xxx.xx',b:'..x..x..x.x..x.x',bx:'pluck',st:'...x..x....x..x.',
 v:[[0,12,3,2],[4,15,2,3],[7,14,3,2],[12,12,4,1],[32,10,3,2],[36,12,2,3],[39,14,3,2],[44,15,6,2]]},
{id:'baile',n:'Baile da Laje',g:'funk',bpm:130,tom:'8A',cor:'#bcc4b2',raiz:45,ac:[[0],[0],[1],[0]],
 k:'x.....x...x.....',c:'...x..x....x..x.',h:'................',hh:'x.x.x.x.x.x.x.x.',t:'x..x..x...x.x...',b:'x.....x...x.....',bx:'808',st:'',
 v:[[0,12,1.5,2],[2,12,1,3],[3,12,1.5,2],[6,15,2,2],[10,12,1.5,1],[12,10,2,2],[16,12,1.5,2],[18,12,1,3],[19,12,1.5,2],[22,17,3,4],[32,12,1.5,2],[34,12,1,3],[35,12,1.5,2],[38,15,2,2],[42,12,1.5,1],[44,10,2,2],[48,13,2,2],[51,13,2,2],[54,12,6,2]]},
{id:'neon',n:'Neon Molhado',g:'electro house',bpm:126,tom:'10A',cor:'#e9e9e6',raiz:47,ac:[[0,3,7],[0,3,7],[-4,0,3],[-5,-2,2]],
 k:'x...x...x...x...',c:'....x.......x..x',h:'..x...x...x...x.',hh:'.x.x.x.x.x.x.x.x',b:'..xx..xx..xx..xx',bx:'saw',st:'x..x..x.x..x..x.',arp:1,
 v:[[0,19,8,0],[16,17,8,1],[32,15,8,2],[48,14,8,1]]},
{id:'subsolo',n:'Subsolo',g:'techno',bpm:134,tom:'6A',cor:'#97968d',raiz:43,ac:[[0,3],[0,3],[0,1],[0,3]],
 k:'x...x...x...x...',c:'............x...',h:'..x...x...x...x.',hh:'xxxxxxxxxxxxxxxx',t:'.......x......x.',b:'.xxx.xxx.xxx.xxx',bx:'sub',st:'..x.....x..x....',
 v:[[0,12,2,0],[30,13,2,0],[32,12,2,0],[60,7,4,0]]},
{id:'devagar',n:'Devagarinho',g:'R&B',bpm:70,tom:'8B',cor:'#e9e9e6',meia:1,raiz:48,ac:[[-3,0,4,7,11],[-7,-3,0,4],[2,5,9,12],[-5,-1,2,5]],
 k:'x......x..x.....',c:'....x.......x...',h:'',hh:'x.x.xxx.x.x.x.xx',b:'x......x..x...x.',bx:'808',st:'x.......x.......',pad:1,
 v:[[0,16,3,2],[3,14,1,3],[4,12,4,2],[10,11,2,1],[12,12,4,2],[16,9,4,2],[22,12,2,3],[24,14,4,2],[32,17,3,4],[35,16,1,3],[36,14,4,2],[42,12,2,1],[44,14,4,2],[48,11,3,2],[52,7,8,1]]},
{id:'grave',n:'Grave Grande',g:'trap',bpm:140,tom:'9A',cor:'#e9e9e6',raiz:40,ac:[[0,3,7],[0,3,7],[-4,0,3],[-2,2,5]],
 k:'x.....x...x.....',c:'........x.......',h:'',hh:'x.x.x.x.x.x.xxxx',b:'x.....x...x.....',bx:'808',st:'x...x...x...x...',sino:1,
 v:[[0,12,2,2],[3,12,1,2],[4,15,2,3],[8,14,3,2],[12,12,3,1],[16,12,2,2],[19,12,1,2],[20,10,2,3],[24,7,6,2],[32,12,2,2],[35,12,1,2],[36,15,2,3],[40,17,3,4],[44,15,3,2],[48,14,8,2]]}];
for(const m of MUS){m.comp=m.meia?32:64;const e=m.comp/64;m.sec=[['Intro',0,8],['Groove',8,16],['Voz',16,32],['Subida',32,40],['Drop',40,56],['Saída',56,64]].map(([n,a,b])=>[n,a*e,b*e]);m.seg=m.comp*240/m.bpm}
const VOG=[[300,870,2240],[570,840,2410],[730,1090,2440],[530,1840,2480],[270,2290,3010]],nota=m=>440*Math.pow(2,(m-69)/12);
function sintese(){
 let sem=7;const rnd=()=>{sem=(sem*16807)%2147483647;return sem/1073741823.5-1},buf=s=>new Float32Array(Math.ceil(s*SR));
 const bp=(x,f,q,g=1,o)=>{const w=2*Math.PI*f/SR,a=Math.sin(w)/(2*q),b0=a/(1+a),a1=-2*Math.cos(w)/(1+a),a2=(1-a)/(1+a);let x1=0,x2=0,y1=0,y2=0;o=o||new Float32Array(x.length);for(let i=0;i<x.length;i++){const y=b0*(x[i]-x2)-a1*y1-a2*y2;x2=x1;x1=x[i];y2=y1;y1=y;o[i]+=y*g}return o};
 const ser=(p,ph)=>{const t=ph%1;return 2*t-1};
 const S={
 k(tp){const o=buf(tp?.34:.3);let p=0;for(let i=0;i<o.length;i++){const t=i/SR,f=(tp?52:46)+(tp?190:140)*Math.exp(-t/.022);p+=f/SR;o[i]=Math.tanh(1.5*Math.sin(2*Math.PI*p)*Math.exp(-t/.13))*.95+rnd()*.12*Math.exp(-t/.003)}return o},
 c(){const n=buf(.22);for(let i=0;i<n.length;i++){const t=i/SR;n[i]=rnd()*(Math.exp(-((t)%.011)/.004)*(t<.033?1:0)+(t>=.03?Math.exp(-(t-.03)/.05):0))}const o=bp(n,1500,.9,2.6);bp(n,3800,1,.9,o);return o},
 hh(){const o=buf(.06);let l=0;for(let i=0;i<o.length;i++){const r=rnd(),y=r-l;l=r;o[i]=y*.42*Math.exp(-i/SR/.014)}return o},
 h(){const o=buf(.2);let l=0;for(let i=0;i<o.length;i++){const r=rnd(),y=r-l;l=r;o[i]=y*.4*Math.exp(-i/SR/.06)}return o},
 t(n){const o=buf(.2);let p=0;for(let i=0;i<o.length;i++){const t=i/SR;p+=(nota(n)*(1+.5*Math.exp(-t/.015)))/SR;o[i]=Math.sin(2*Math.PI*p)*Math.exp(-t/.07)*.7+rnd()*.1*Math.exp(-t/.006)}return o},
 b(tp,n,d){const o=buf(d+.04);let p=0,l=0;const f=nota(n);for(let i=0;i<o.length;i++){const t=i/SR,fim=Math.min(1,(d+.04-t)/.03);let y;if(tp==='808'){p+=f*(1+.9*Math.exp(-t/.02))/SR;y=Math.tanh(2.1*Math.sin(2*Math.PI*p)*Math.exp(-t/.55))*.8}else{p+=f/SR;const s=ser(0,p)+.6*ser(0,p*1.006),c=tp==='saw'?900+1800*Math.exp(-t/.06):tp==='pluck'?220+1300*Math.exp(-t/.07):190,a=1-Math.exp(-2*Math.PI*c/SR);l+=a*(s*.5-l);y=l*(tp==='sub'?1.5:1)+Math.sin(2*Math.PI*p)*.45;y*=tp==='pluck'?Math.exp(-t/.25):1}o[i]=y*fim*Math.min(1,i/60)}return o},
 st(ns,d,cl){const o=buf(d+.05);for(const n of ns){const f=nota(n);let p=rnd()*.5+.5,q=p*.7,l=0;for(let i=0;i<o.length;i++){const t=i/SR;p+=f/SR;q+=f*1.007/SR;const a=1-Math.exp(-2*Math.PI*(400+cl*Math.exp(-t/.09))/SR);l+=a*((ser(0,p)+ser(0,q))*.5-l);o[i]+=l*Math.exp(-t/(d*.6))*.34*Math.min(1,(d+.05-t)/.02)}}return o},
 pad(ns,d){const o=buf(d);for(const n of ns){const f=nota(n);let p=0,q=.3,l=0;for(let i=0;i<o.length;i++){const t=i/SR;p+=f/SR;q+=f*1.004/SR;l+=.06*((ser(0,p)+ser(0,q))*.5-l);o[i]+=l*.2*Math.min(1,t/.25,(d-t)/.2)}}return o},
 sino(n){const o=buf(.9),f=nota(n);for(let i=0;i<o.length;i++){const t=i/SR;o[i]=(Math.sin(2*Math.PI*f*t)+.5*Math.sin(2*Math.PI*f*2.76*t)*Math.exp(-t/.1)+.25*Math.sin(2*Math.PI*f*5.4*t)*Math.exp(-t/.05))*Math.exp(-t/.28)*.22}return o},
 v(n,d,vg){const x=buf(d+.05),f=nota(n);let p=0;for(let i=0;i<x.length;i++){const t=i/SR;p+=f*(1+.012*Math.sin(t*34)*Math.min(1,t/.25)-.05*Math.exp(-t/.02))/SR;x[i]=(ser(0,p)+rnd()*.05)*Math.min(1,t/.02,(d+.05-t)/.05)}const o=new Float32Array(x.length);VOG[vg].forEach((F,j)=>bp(x,F*1.12,[7,9,10][j],[1.5,1.1,.5][j],o));for(let i=0;i<Math.min(900,o.length);i++)o[i]+=rnd()*.16*Math.exp(-i/260);return o},
 ris(d){const o=buf(d);let l=0,l2=0;for(let i=0;i<o.length;i++){const u=i/o.length,r=rnd(),a=.02+.5*u*u;l+=a*(r-l);l2+=a*.4*(l-l2);o[i]=(l-l2)*u*u*.55}return o}};
 S.piano=(n,d)=>{const L=Math.max(.5,d*1.6),o=buf(L),f=nota(n);for(let k=1;k<8;k++){const fk=f*k*(1+.0004*k*k);if(fk>14000)break;const a=.5/Math.pow(k,1.35),td=.75/Math.pow(k,.75)*Math.pow(261/f,.35);for(let i=0;i<o.length;i++){const t=i/SR;o[i]+=a*Math.sin(2*Math.PI*fk*t)*Math.exp(-t/td)}}for(let i=0;i<o.length;i++){const t=i/SR;o[i]=(o[i]+rnd()*.07*Math.exp(-t/.006))*Math.min(1,i/40,(L-t)/.06)*.75}return o};
 S.violao=(n,d)=>{const L=Math.max(.7,d*1.8),o=buf(L),T=SR/nota(n)-.5,N=Math.ceil(T)+1,fr=T-Math.floor(T),I=Math.floor(T);for(let i=0;i<N;i++)o[i]=rnd()*.6;for(let i=1;i<N;i++)o[i]=(o[i]+o[i-1])*.5;for(let i=N+1;i<o.length;i++){const a=o[i-I]*(1-fr)+o[i-I-1]*fr,b=o[i-I-1]*(1-fr)+(o[i-I-2]||0)*fr;o[i]=.4975*(a+b)}for(let i=0;i<o.length;i++)o[i]*=Math.min(1,(L-i/SR)/.08)*1.5;return o};
 S.flauta=(n,d)=>{const L=d+.12,o=buf(L),f=nota(n);let p=0,l=0;for(let i=0;i<o.length;i++){const t=i/SR;p+=f*(1+.005*Math.sin(t*32)*Math.min(1,t/.2))/SR;l+=.25*(rnd()-l);o[i]=(Math.sin(2*Math.PI*p)*.4+Math.sin(4*Math.PI*p)*.09+Math.sin(6*Math.PI*p)*.04+l*.07)*Math.min(1,t/.045,(L-t)/.1)}return o};
 S.marimba=(n,d)=>{const L=.9,o=buf(L),f=nota(n);for(let i=0;i<o.length;i++){const t=i/SR;o[i]=(Math.sin(2*Math.PI*f*t)*Math.exp(-t/.32)+.35*Math.sin(2*Math.PI*f*4*t)*Math.exp(-t/.05)+.12*Math.sin(2*Math.PI*f*9.9*t)*Math.exp(-t/.015))*Math.min(1,i/30)*.55}return o};
 S.kalimba=(n,d)=>{const L=1.2,o=buf(L),f=nota(n);for(let i=0;i<o.length;i++){const t=i/SR;o[i]=(Math.sin(2*Math.PI*f*t)*Math.exp(-t/.5)+.4*Math.sin(2*Math.PI*f*5.4*t)*Math.exp(-t/.06)+rnd()*.15*Math.exp(-t/.004))*Math.min(1,i/20)*.5}return o};
 S.orgao=(n,d)=>{const L=d+.08,o=buf(L),f=nota(n);for(let i=0;i<o.length;i++){const t=i/SR,w=2*Math.PI*f*t,tr=1+.25*Math.sin(t*38);o[i]=(Math.sin(w)*.5+Math.sin(2*w)*.35+Math.sin(3*w)*.22+Math.sin(4*w)*.14+Math.sin(w/2)*.3)*tr*Math.min(1,t/.012,(L-t)/.05)*.45}return o};
 S.cordas=(n,d)=>{const L=Math.max(.5,d)+.3,o=buf(L),f=nota(n);let l=0;const ph=[0,0,0],de=[1,1.004,.996];for(let i=0;i<o.length;i++){const t=i/SR;let x=0;for(let k=0;k<3;k++){ph[k]=(ph[k]+f*de[k]*(1+.004*Math.sin(t*33+k))/SR)%1;x+=2*ph[k]-1}l+=.07*(x/3-l);o[i]=l*Math.min(1,t/.18,(L-t)/.25)*1.6}return o};
 S.metais=(n,d)=>{const L=Math.max(.25,d)+.1,o=buf(L),f=nota(n);let p=0,l=0;for(let i=0;i<o.length;i++){const t=i/SR;p=(p+f/SR)%1;const c=.05+.4*Math.min(1,t/.06)*Math.exp(-t/.5);l+=c*((2*p-1)-l);o[i]=l*Math.min(1,t/.03,(L-t)/.08)*.9}return o};
 S.guitarra=(n,d)=>{const x=S.violao(n,Math.max(d,.6));for(let i=0;i<x.length;i++)x[i]=Math.tanh(x[i]*5)*.38;return x};
 S.ins=(i,n,d)=>({marimba:()=>S.marimba(n,d),kalimba:()=>S.kalimba(n,d),orgao:()=>S.orgao(n,d),cordas:()=>S.cordas(n,d),metais:()=>S.metais(n,d),guitarra:()=>S.guitarra(n,d),bumbo:()=>S.k(false),palma:()=>S.c(),aberto:()=>S.h(),fechado:()=>S.hh(),tambor:()=>S.t(n),baixo:()=>S.b('pluck',n,d),b808:()=>S.b('808',n,d),bsaw:()=>S.b('saw',n,d),bsub:()=>S.b('sub',n,d),pad:()=>S.pad([n],d).map(x=>x*1.5),synth:()=>S.st([n],d,3200),sino:()=>S.sino(n).map(x=>x*1.5),voz:()=>S.v(n,d,2),piano:()=>S.piano(n,d),violao:()=>S.violao(n,d),flauta:()=>S.flauta(n,d)})[i]();
 return S}
const guarda=new Map();
/* monta a faixa inteira; devolve base, voz e o desenho da onda */
async function fazer(id){if(guarda.has(id)){const g=guarda.get(id);guarda.delete(id);guarda.set(id,g);return g}
 const m=MUS.find(x=>x.id===id),S=sintese(),tot=Math.ceil(m.seg*SR),ba=new Float32Array(tot),mu=new Float32Array(tot),vo=new Float32Array(tot),pas=60/m.bpm/4*SR,c={},pega=(k,f)=>c[k]||(c[k]=f());
 const soma=(d,s,at,g)=>{at=Math.round(at);const n=Math.min(s.length,d.length-at);for(let i=0;i<n;i++)d[at+i]+=s[i]*g},x=(p,i)=>p&&p[i]==='x',f=m.comp/64,kk=[];
 for(let b=0;b<m.comp;b++){const s=m.sec.find(z=>b>=z[1]&&b<z[2]),q=s[0],t0=b*16*pas,ac=m.ac[b%4],r=b%8===7,ult=b===s[2]-1,sub=q==='Subida',pr=(b-s[1])/(s[2]-s[1]);
  for(let i=0;i<16;i++){const t=t0+i*pas,corta=ult&&i>=12&&q!=='Intro'&&q!=='Saída';
   if(x(m.k,i)&&!sub&&!corta){soma(ba,pega('k',()=>S.k(m.g==='funk'||m.g==='techno')),t,.95);kk.push(t)}
   if(sub&&m.k){const dens=pr<.5?4:pr<.75?2:1;if(i%dens===0)soma(ba,pega('c',S.c),t,.16+.3*(b-s[1]+i/16)/(s[2]-s[1]))}
   if(x(m.c,i)&&!sub)soma(ba,pega('c',S.c),t,q==='Intro'&&b<4*f?0:.62);
   if(x(m.h,i)&&q!=='Intro'&&!sub)soma(ba,pega('h',S.h),t,.5);if(x(m.hh,i)&&!(sub&&pr<.5))soma(ba,pega('hh',S.hh),t,i%4?.34:.5);
   if(m.hh&&m.g==='trap'&&r&&i>=12)soma(ba,pega('hh',S.hh),t+pas/2,.3);
   if(x(m.t,i)&&q!=='Intro'&&!sub)soma(ba,pega('t'+(i%5),()=>S.t(57+(i%5)*2)),t,.5);
   if(r&&i>=10&&!sub&&!corta)soma(ba,pega('c',S.c),t,.22+i*.015);
   const bx=q==='Groove'||q==='Voz'||q==='Drop';if(bx&&x(m.b,i)&&!corta){const n=m.raiz+(ac[0]<-4&&m.bx!=='808'?ac[0]+12:ac[0])-(m.bx==='808'||m.raiz>44?12:0);let d=1;while(i+d<16&&m.b[i+d]!=='x'&&d<(m.bx==='808'?7:3))d++;soma(mu,pega('b'+n+d,()=>S.b(m.bx,n,d*pas/SR*.95)),t,q==='Drop'?.62:.52)}
   const har=q==='Voz'||q==='Drop'||sub||(q==='Groove'&&b>=s[1]+4*f);if(har&&x(m.st,i)&&m.ac[0].length>1){if(m.sino)soma(mu,pega('sn'+ac[(i/4|0)%3]+(i/4|0),()=>S.sino(m.raiz+36+ac[(i/4|0)%3])),t,.8);else soma(mu,pega('st'+b%4+(sub?pr*8|0:'')+q,()=>S.st(ac.map(z=>m.raiz+(m.raiz>44?12:24)+z),m.pad?.9:.28,sub?600+3800*pr:q==='Drop'?3600:1500)),t,q==='Drop'?.75:.55)}
   if(m.arp&&(q==='Drop'||sub)&&i%2===0)soma(mu,pega('ar'+b%4+i%6,()=>S.st([m.raiz+24+ac[(i/2)%3]+(i%4?12:0)],.16,4200)),t,.8)}
  if(m.pad&&q!=='Intro'&&q!=='Saída')soma(mu,pega('pd'+b%4,()=>S.pad(ac.map(z=>m.raiz+12+z),240/m.bpm)),t0,.75);
  if((q==='Voz'||q==='Drop'||(q==='Groove'&&b>=s[1]+6*f))&&!(q==='Drop'&&m.g==='techno'&&b%2))for(const[p,n,d,v]of m.v)if(p>=(b%4)*16&&p<(b%4)*16+16)soma(vo,pega('v'+n+d+v,()=>S[m.ins?'ins':'v'](...(x=>m.ins?[m.ins,x,d*pas/SR]:[x,d*pas/SR,v])(m.raiz+(m.raiz>44&&m.g!=='R&B'?0:m.g==='R&B'?0:12)+n))),t0+(p%16)*pas,q==='Drop'?.5:.62);if((q==='Voz'||q==='Drop'||(q==='Groove'&&b>=s[1]+6*f))&&!(q==='Drop'&&m.g==='techno'&&b%2))for(const[p,n,d,v]of m.v2||[])if(p>=(b%4)*16&&p<(b%4)*16+16)soma(vo,pega('w'+n+d+v,()=>S.ins(...(x=>[m.ins2,x,d*pas/SR])(m.raiz+(m.raiz>44&&m.g!=='R&B'?0:m.g==='R&B'?0:12)+n))),t0+(p%16)*pas,q==='Drop'?.5:.62);
  if(sub&&b===s[1])soma(mu,S.ris((s[2]-s[1])*240/m.bpm),t0,1);if(b%16===15)await 0}
 /* o bumbo abaixa a harmonia por um instante (sidechain) */
 const dk=Math.round(.16*SR),g4=m.g!=='R&B'?.62:.3;for(const t of kk){const a=Math.round(t);for(let i=0;i<dk&&a+i<tot;i++)mu[a+i]*=1-g4*(1-i/dk)}
 /* eco curto na voz */const e1=Math.round(pas*3);for(let i=e1;i<tot;i++)vo[i]+=vo[i-e1]*.28;
 let pk=0;for(let i=0;i<tot;i++){ba[i]=Math.tanh((ba[i]+mu[i])*.82);const a=Math.abs(ba[i]+vo[i]*.8);if(a>pk)pk=a}const gg=.86/pk;for(let i=0;i<tot;i++){ba[i]*=gg;vo[i]*=gg*.8}
 /* desenho: 160 colunas por segundo, grave e o resto, mais a voz */
 const pas2=SR/160,n=Math.floor(tot/pas2),gr=new Uint8Array(n),al=new Uint8Array(n),vz=new Uint8Array(n);let l=0,l2=0;for(let k=0;k<n;k++){let a=0,h=0,v=0;for(let i=k*pas2|0,f=(k+1)*pas2|0;i<f;i++){l+=.035*(ba[i]-l);l2+=.035*(l-l2);const q=Math.abs(l2),w=Math.abs(ba[i]-l2),z=Math.abs(vo[i]);if(q>a)a=q;if(w>h)h=w;if(z>v)v=z}gr[k]=Math.min(255,a*330);al[k]=Math.min(255,h*280);vz[k]=Math.min(255,v*300)}
 const g={m,ba,vo,gr,al,vz};guarda.set(id,g);while(guarda.size>3)guarda.delete(guarda.keys().next().value);return g}
if(typeof module!=='undefined')module.exports={MUS,fazer,SR};
