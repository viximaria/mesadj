'use strict';
/* Tudo que é desenho: figuras em quadradinhos, paradas (DES) e animadas (ANI) */
const POS={am:[AM,K,'#8f9532','#1c1b1926'],cz:[W,K,'#97968d','#1c1b1920'],es:['#2c2b28',AM,W,'#56544e'],sa:[SA,K,'#6f7867','#1c1b1926'],pr:['#11110f',AM,W,'#3b3a35']};
const DES={
caixa:'.##########.|.#........#.|.#...##...#.|.#...##...#.|.#........#.|.#..####..#.|.#.######.#.|.#.##oo##.#.|.#.##oo##.#.|.#.######.#.|.#..####..#.|.##########.',
piano:'............|############|#.##.#.##.##|#.##.#.##.##|#.##.#.##.##|#.##.#.##.##|#..o..o..o.#|#..o..o..o.#|#..o..o..o.#|############|............|............',
violao:'.........##.|........###.|........##..|.......#....|......#.....|..####......|.######.....|###oo###....|###oo###....|.#######....|..#####.....|...###......',
sino:'.....##.....|....####....|...######...|..########..|..########..|..########..|..########..|.##########.|############|............|....oooo....|.....oo.....',
synth:'............|############|#oo.oo.#.#.#|#oo.oo.#.#.#|#......#.#.#|############|#.##.##.##.#|#.##.##.##.#|#..........#|############|............|............',
flauta:'..........##|.........##.|........##..|.......#o...|......#o....|.....##.....|....#o......|...#o.......|..##........|.##.........|##..........|............',
retorno:'............|............|............|.....######.|....#.....#.|...#..##..#.|..#..#oo#.#.|.#...#oo#.#.|.#....##..#.|.##########.|............|............',
disco:'....####....|..########..|.####..####.|.###....###.|###..oo..###|###.oooo.###|###.oooo.###|###..oo..###|.###....###.|.####..####.|..########..|....####....',
marimba:'............|############|............|.##.##.##.#.|.##.##.##.#.|.##.##.##.#.|.##.##.##...|.##.##......|.##.........|############|.o........o.|.o........o.',
kalimba:'..########..|.##########.|.#.#.#.#.#..|.#.#.#.#.#..|.#.#.#.#.#..|.##########.|.###oooo###.|.##oooooo##.|.###oooo###.|.##########.|.##########.|..########..',
orgao:'.#.#.#.#.#..|.#.#.#.#.#..|.#.#.#.#.#..|.#.#.#.#.#..|############|#..........#|############|#.##.#.##.##|#.##.#.##.##|#..o..o..o.#|############|............',
cordas:'....##......|....##......|...####.....|..######....|...####...o.|...####..o..|..######o...|.#######....|.###o###....|..#####.....|...###......|....#.......',
metais:'............|..........##|.........###|########o###|#.......o###|########o###|.#..#....###|.#..#.....##|.##########.|............|............|............',
guitarra:'..........##|.........##.|........##..|.......#....|......#.....|..###.#.....|.#####......|######......|##oo##......|.#####......|..###.......|............',
mudo:'............|....#.......|...##.......|..###.o...o.|#####..o.o..|#####...o...|#####...o...|#####..o.o..|..###.o...o.|...##.......|....#.......|............',
tomada:'...#....#...|...#....#...|...#....#...|.##########.|.##########.|.##########.|..########..|...######...|.....##.....|.....##..oo.|.....##.o..o|......##....',
sujo:'............|............|.oooo...oooo|.#..#...#..#|.#..#...#..#|.#..#...#..#|##..#...#..#|....#...#...|....#...#...|....ooooo...|............|............',
mic:'....####....|...######...|...######...|...oooooo...|...######...|...######...|.#..####..#.|.#........#.|..##....##..|....####....|.....##.....|...######...',
fone:'...######...|..#......#..|.#........#.|.#........#.|#..........#|#..........#|##........##|ooo......ooo|ooo......ooo|ooo......ooo|ooo......ooo|.o........o.',
usb:'...######...|...#.##.#...|...#....#...|...######...|..########..|..########..|..###oo###..|..###oo###..|..########..|..########..|..########..|...######...',
pista:'............|..oo....oo..|..oo....oo..|.####..####.|#.##.##.##.#|..##.##.##..|.#..####..#.|...#.##.#...|.....##.....|....#..#....|....#..#....|............',
usb2:'.####..####.|.#oo#..#oo#.|.####..####.|#####..#####|#####..#####|#####..#####|#oo##..#oo##|#oo##..#oo##|#####..#####|#####..#####|#####..#####|............',
plug:'............|....###.....|...#####....|..#######...|..#######...|..#######...|...#####....|....ooo.....|....ooo.....|....ooo.....|....ooo.....|............',
cabo:'.oo.........|.oo.........|####....##..|####...#..#.|.##...#...#.|.#....#...#.|.#....#...#.|.#....#..##.|..#..#..####|...##...####|.........oo.|.........oo.',
notas:'............|....########|....########|....#......#|....#......#|....#......#|....#......#|..ooo...ooo#|.oooo..oooo.|.oooo..oooo.|..oo....oo..|............',
coracao:'............|.###....###.|#####..#####|############|############|############|.##########.|..########..|...######...|....####....|.....##.....|............',
volta:'............|...######.o.|..#......ooo|.#......oooo|#...........|#..........#|#..........#|...........#|oooo......#.|ooo......#..|.o.######...|............',
tel:'..########..|..#......#..|..#.oooo.#..|..#.oooo.#..|..#......#..|..#.oooo.#..|..#......#..|..#......#..|..########..|..###..###..|..########..|............',
relogio:'............|...######...|..#......#..|.#...o....#.|#....o.....#|#....o.....#|#....ooo...#|#..........#|.#........#.|..#......#..|...######...|............',
note:'............|.##########.|.#........#.|.#..o..oo.#.|.#.ooooooo#.|.#..o..oo.#.|.#........#.|.##########.|############|#....oo....#|############|............',
bumbo:'...######...|.##......##.|.#..oooo..#.|#..oooooo..#|#..oooooo..#|#..oooooo..#|#..oooooo..#|.#..oooo..#.|.##......##.|...######...|..#......#..|.#........#.',
boca:'............|..###..###..|.##########.|############|#oooooooooo#|#..........#|#..........#|##oooooooo##|.##########.|..########..|............|............',
chimbal:'.....##.....|.....##.....|....####....|.##########.|############|............|oooooooooooo|.oooooooooo.|.....##.....|.....##.....|....####....|...######...'};
const des=(n,a='currentColor',b=a,op=.45)=>`<svg class="des" viewBox="0 0 120 120" aria-hidden="true">${DES[n].split('|').map((l,y)=>[...l].map((c,x)=>c==='.'?'':`<rect x="${x*10+1}" y="${y*10+1}" width="8" height="8" fill="${c==='o'?b:a}"${c==='o'&&a===b?` opacity="${op}"`:''}/>`).join('')).join('')}</svg>`;
/* cada animação recebe a célula (x,y), o tempo em batidas e o tamanho da grade; devolve [tamanho, cor] ou nada */
const hy=Math.hypot,fr=v=>v-Math.floor(v),ss=v=>{v=lm(v);return v*v*(3-2*v)},rnd=n=>fr(Math.sin(n*127.1)*43758.5);
const disco=(x,y,cx,cy,r,g,c)=>{const d=hy(x-cx,y-cy);if(d>r)return;if(d<r*.16)return;const a=fr((Math.atan2(y-cy,x-cx)-g)/6.2832);return[d<r*.42?.5:a<.07&&d>r*.5?.24:.82,c]};
const ANI={
grave:(x,y,t,C,R)=>{const p=ss(.5+.9*Math.sin(t*.4)),k=Math.exp(-fr(t)*4)*R*.05,m=Math.min(C*.23,R*.47);for(const[cx,v,c]of[[C*.27,1-p,0],[C*.73,p,1]]){const d=hy(x-cx,y-R/2),r=m*(.34+.62*v)+k*v;if(d<r)return d<r*.3?[.3,c]:[.82,c]}},
loop:(x,y,t,C,R)=>{const h=R/4,b=Math.floor(y/h),s=Math.floor(fr(t/8)*4.6);if(y%h>=h-1||b>s)return;const L=C/2**b,q=x%L;if(q>=L-1)return;return[.82,q/L<fr(t*2**b/4)?0:1]},
eco:(x,y,t,C,R)=>{const q=fr(t/5)*5;for(let i=0;i<5;i++){if(q<i*.6)break;const cx=C*(.16+i*.185),r=Math.min(C*.16,R*.42)*(1-i*.17);if(hy(x-cx,y-R/2)<r)return[.84-i*.14,i?1:0]}},
filtro:(x,y,t,C,R)=>{const u=x/C,y1=R*(.5+.36*Math.cos(Math.PI*u)),y2=R*(.5-.36*Math.cos(Math.PI*u)),w=R*.13,s=.6+.24*Math.sin(u*9-t*1.6);if(Math.abs(y-y1)<w)return[s,0];if(Math.abs(y-y2)<w)return[s,1]},
voz:(x,y,t,C,R)=>{const cx=C/2,cy=R*.38,r=R*.35,d=hy(x-cx,y-cy);if(d<r){if(Math.abs(y-cy+r*.25)<r*.16&&Math.abs(Math.abs(x-cx)-r*.4)<r*.16)return;const o=.12+.26*Math.abs(Math.sin(t*1.57));if(hy((x-cx)/1.5,(y-cy-r*.45))<r*o)return;return[.82,1]}const h=R*.2*(.35+.65*rnd(Math.floor(x/2)+Math.floor(t)*7))*(1-.5*fr(t));if(y>R-h-1)return[.82,0]},
drops:(x,y,t,C,R)=>{const q=fr(t/4)*4,f=Math.min(1,q/2.6),tip=R*(.3+.62*f*f);if(q>2.6){const d=hy(x-C/2,(y-R*.92)*1.1),r=(q-2.6)*C*.5;if(Math.abs(d-r)<1.6)return[.82,0];if(Math.abs(d-r*.6)<1.2)return[.6,1]}for(const[cx,c]of[[C*.29,0],[C*.71,1]]){const a=Math.abs(x-cx),H=R*.34;if(y<=tip&&y>tip-H&&a<(tip-y)*.95+.4)return[.82,c];if(y<=tip-H&&y>tip-H*2.3&&a<H*.32)return[.82,c]}},
meio:(x,y,t,C,R)=>{const c=y<R*.46,n=c?8:4,L=C/n;if((y>=R*.4&&c)||(!c&&y<R*.54)||x%L>=L-1)return;const on=Math.floor(t*(c?2:1))%n===Math.floor(x/L);return[on?.86:.34,c?0:1]},
giro:(x,y,t,C,R)=>{const dx=x-C/2,dy=y-R/2,r=hy(dx,dy),m=Math.min(C,R)*.5;if(r>m||r<1.2)return;const v=fr(Math.atan2(dy,dx)/6.2832-r/(m*.5)+t*.55);if(v<.6)return[.5+.34*r/m,r<m*.4?1:0]},
discos:(x,y,t,C,R)=>{const r=Math.min(C*.27,R*.44),d=r*(1.02-.42*(.5+.5*Math.cos(t*.22))),cx=C*(C>46?.62:.5),a=disco(x,y,cx-d,R/2,r,t*.8,0),b=disco(x,y,cx+d,R/2,r,-t*.8,1);return a&&b?[.82,(Math.floor(x)+Math.floor(y))%2]:a||b},
barras:(x,y,t,C,R)=>{const n=Math.floor(x/2),u=x/C,h=R*(.2+.7*Math.exp(-((u-.22)**2)/.03)*Math.exp(-fr(t)*1.6)+.42*Math.abs(Math.sin(n*1.7+t*.9))*(1-u*.6));if(x%2<1.5&&R-y<h)return[.82,u<.33?0:1]},
disco1:(x,y,t,C,R)=>disco(x,y,C/2,R/2,Math.min(C,R)*.48,t*.8,0),
curva:(x,y,t,C,R)=>{const f=u=>R*(.78-.5*ss(u*1.35)+.24*ss((u-.78)*4.5)+.06*Math.sin(u*14)),p=fr(t/12)*C;if(hy(x-p,y-f(p/C))<1.7)return[1,1];if(y>f(x/C))return[x<p?.82:.4,0]},
notas:(x,y,t,C,R)=>{const c=Math.floor((x+t*2.2)/3),l=Math.floor(y/2),n=Math.floor(R/2),v=Math.floor(rnd(c)*n),w=Math.floor(rnd(c*3+9)*n),h=x<C*.5&&x>C*.5-3;if(y%2>=1.9)return;if(l===v)return[h?1:.82,0];if(l===w&&c%2)return[h?1:.7,1]},
passos:(x,y,t,C,R)=>{const L=C/8,c=Math.floor(x/L),r=Math.floor(y/(R/4)),on=['x..x..x.','..x...x.','x.x.x.x.','x...x...'][r]?.[c]==='x',p=Math.floor(t*2)%8===c;if(x%L>=L-1||y%(R/4)>=R/4-1)return;return[on?p?1:.8:p?.4:.2,on&&r%2?1:0]},
lua:(x,y,t,C,R)=>{const r=R*.4,cx=C*.46;if(hy(x-cx,y-R/2)<r&&hy(x-cx-r*.55,y-R/2+r*.25)>r*.86)return[.82,0];const s=rnd(Math.floor(x)*31+Math.floor(y)*17);if(s>.965)return[.25+.6*Math.abs(Math.sin(t*.7+s*900)),1]}};
/* desenha só o que está na tela, a uns 15 quadros por segundo */
let pxU=0;const pxLento=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pinta=(c,t)=>{const r=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight,f=ANI[c.dataset.px];if(!w||!f)return;if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}const x=c.getContext('2d'),S=w/(+c.dataset.c||26),C=Math.round(w/S),R=Math.floor(h/S),oy=(h-R*S)/2,[,a,b,o]=POS[c.dataset.t||'pr'];x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,h);for(let i=0;i<C;i++)for(let j=0;j<R;j++){const v=f(i+.5,j+.5,t,C,R),l=S*(v?v[0]:.2);x.fillStyle=v?v[1]?b:a:o;x.fillRect(i*S+(S-l)/2,oy+j*S+(S-l)/2,l,l)}};
const anima=()=>{const n=performance.now();if(n-pxU<66)return;pxU=n;for(const c of document.querySelectorAll('canvas[data-px]')){const q=c.getBoundingClientRect();if(!q.width||c._f===q.width&&(q.bottom<0||q.top>innerHeight))continue;if(pxLento&&c._f===q.width)continue;c._f=q.width;pinta(c,pxLento?3.4:n/500)}};
/* gestos: o que a mão faz em cada passo */
const PIC=(()=>{const F='#11110f',q=(x,y,l,c,e='')=>`<rect x="${x}" y="${y}" width="${l}" height="${l}" fill="${c}" ${e}/>`;
 const play=(x,c,v=0)=>`<rect x="${x}" y="22" width="56" height="56" fill="${c}"/><path d="M${x+20} 36v28l22-14z" fill="${F}"/>${v?`<path d="M${x+66} 40v20M${x+74} 34v32M${x+82} 42v16" stroke="${c}" stroke-width="4"/>`:''}`;
 const fad=(x,c,up,seco)=>`<path d="M${x} 14v72" stroke="${c}" stroke-width="2"/>${[0,1,2].map(i=>`<rect x="${x-15}" y="${up?74-i*18:16+i*18}" width="30" height="9" fill="${c}" opacity="${seco&&i?0:.18+i*.14}"/>`).join('')}<rect x="${x-18}" y="${up?10:78}" width="36" height="13" fill="${c}"/><path d="M${x+32} ${up?'66V34m-9 9 9-9 9 9':'34v32m-9-9 9 9 9-9'}" fill="none" stroke="${c}" stroke-width="4"/>`;
 const kn=(x,c,de,at,y=50)=>{const p=(g,r)=>{const a=(g-90)*Math.PI/180;return`${(x+r*Math.cos(a)).toFixed(1)} ${(y+r*Math.sin(a)).toFixed(1)}`};return`<circle cx="${x}" cy="${y}" r="17" fill="${c}"/><path d="M${x} ${y-3}V${y-15}" stroke="${F}" stroke-width="5" transform="rotate(${at} ${x} ${y})"/><path d="M${p(de,26)}A26 26 0 0 ${at>de?1:0} ${p(at,26)}" fill="none" stroke="${c}" stroke-width="4"/><path d="M${p(at,20)}L${p(at+(at>de?20:-20),26.500)}L${p(at,33)}Z" fill="${c}"/>`};
 const seg=(y,L,n,c)=>Array.from({length:n},(_,i)=>`<rect x="${12+i*L}" y="${y}" width="${L-4}" height="12" fill="${c}" opacity="${1-i/n*.75}"/>`).join('');
 const S={pB:()=>play(42,W),pBa:()=>play(16,W)+kn(105,W,0,-125),pBv:()=>play(20,W,1),fB:()=>fad(56,W,1),fA:()=>fad(56,AM,0),cA:()=>fad(56,AM,0,1),sw:()=>kn(38,AM,0,-125)+kn(102,W,-125,0),xx:()=>kn(38,AM,0,115)+kn(102,W,-125,0),kA:()=>kn(70,AM,0,115),al:()=>kn(38,AM,0,-95)+kn(102,W,0,-95),
 l4:()=>seg(44,116,1,AM)+`<path d="M100 32a16 16 0 1 0 8 14" fill="none" stroke="${AM}" stroke-width="0"/>`+seg(20,116,1,AM).replace('opacity="1"','opacity=".3"')+seg(68,116,1,AM).replace('opacity="1"','opacity=".3"'),ls:()=>seg(14,116,1,AM)+seg(34,58,2,AM)+seg(54,29,4,AM)+seg(74,14.500,8,AM),
 ec:()=>[0,1,2,3,4].map(i=>q(14+i*25+i,50-(26-i*5)/2,26-i*5,AM,`opacity="${1-i*.2}"`)).join(''),vA:()=>`<g opacity=".4">${[0,1,2,3,4,5,6].map(i=>`<rect x="${22+i*14}" y="${50-[10,20,30,24,32,18,9][i]}" width="8" height="${2*[10,20,30,24,32,18,9][i]}" fill="${AM}"/>`).join('')}</g><path d="M20 82 120 18" stroke="${AM}" stroke-width="6"/>`,bB:()=>[0,1,2,3].map(i=>`<rect x="${18+i*28}" y="${i%2?42:22}" width="22" height="${i%2?36:56}" fill="${W}"/>`).join(''),
 gi:()=>`<g transform="matrix(-1 0 0 1 140 0)"><circle cx="70" cy="50" r="30" fill="${AM}"/><circle cx="70" cy="50" r="9" fill="${F}"/><path d="M106 34A40 40 0 1 0 108 62" fill="none" stroke="${AM}" stroke-width="4"/><path d="M98 36l16-1-5-15z" fill="${AM}"/></g>`};
 return n=>`<svg class="pic" viewBox="0 0 140 100" aria-hidden="true"><rect width="140" height="100" fill="${F}"/>${S[n]()}</svg>`})();
/* versão curta de cada passo: [desenho, título, uma linha] */
const CURTO={
grave:[['pB','Play no B','Na virada da frase, sem grave'],['fB','Suba o B','Devagar, em uns 4 compassos'],['sw','Troque os graves','Na virada: um fecha, o outro abre'],['fA','Tire o A','Abaixe o médio, depois o fader']],
loop:[['l4','Loop de 4 no A','Num pedaço com voz'],['kA','Suba o filtro do A','Para a direita, sem parar'],['ls','Encolha','Aperte 2, depois 1, depois ½'],['pB','Play no B','No tempo 1. E pare o A']],
eco:[['ec','Ligue o eco no A','Feche o grave dele antes'],['cA','Corte o A','De uma vez, no tempo 1'],['pB','Play no B','De 2 a 4 batidas depois, sem sync']],
filtro:[['pBa','Play no B abafado','Filtro todo para a esquerda'],['xx','Cruze os filtros','O B volta ao meio, o A vai para a direita'],['fA','Tire o A','Só sobrou o chiado dele']],
voz:[['vA','Tire a voz do A','Fica só a batida'],['pBv','Play na voz do B','No tempo 1, sem a base dele'],['bB','Ligue a base do B','E abaixe o A']],
drops:[['pB','Play no B','Quando faltarem 4 compassos para o drop do A'],['fB','Suba o B','Com o grave dele fechado'],['al','Alterne os médios','2 compassos de cada um'],['sw','Troque os graves','Um fica, o outro sai']],
meio:[['pB','Play no B','No tempo 1 do A'],['fB','Suba o B','Sem grave, em uns 4 compassos'],['sw','Troque os graves','E tire o A. O ritmo cai pela metade']],
giro:[['gi','Gire o A','Nos tempos 3 e 4'],['pB','Play no B','No tempo 1, quando o giro acabar']]};
