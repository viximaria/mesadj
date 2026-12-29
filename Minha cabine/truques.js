'use strict';
const K='#1c1b19',W='#e9e9e6',AM='#eaf353',SA='#bcc4b2',ME='#4a4945',OL='#97968d',RE='#ff5a36';
const num=(n,d=0)=>Number(n).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const A=()=>M.D.A,B=()=>M.D.B,frase=d=>((d.comp+4)%8+8)%8-4,fora=d=>M.C[d+'_fad']<.15||(d==='A'?M.C.x>.9:M.C.x<-.9)||!M.D[d].toca;
const disseFrase=()=>{const f=frase(A()),a=Math.abs(f);return a<.15?'O B entrou certinho na virada da frase.':a<1?`O B entrou um pouco ${f>0?'depois':'antes'} da virada. Dá para seguir.`:`O B entrou ${Math.round(a)} compasso${Math.round(a)>1?'s':''} ${f>0?'depois':'antes'} da virada. As batidas casam, mas as mudanças das duas músicas não vão cair juntas.`};
/* passos: [batida na demonstração, título, o que fazer, o que ouvir, controle em destaque, condição, retorno]
   se: [batida, controle, valor]; ra: [de, até, controle, valor inicial, valor final]; fn: [batida, ação]; toca: [batida, deck] */
const TRUQUES=[
{id:'grave',n:'Troca de grave',tb:'bass swap',cor:'am',us:['low','hi','mid','fad'],
 sub:'As duas músicas tocam juntas, mas só uma com grave de cada vez.',
 r:'As duas músicas tocam juntas por um tempo, mas só uma com grave de cada vez. Numa virada de frase, você fecha o grave da que está saindo e abre o da que está entrando.',
 use:'House, techno e funk reto, quando as duas têm BPM parecido e bumbo constante. É a transição para quando você quer que ninguém perceba a troca.',
 por:['O grave é a parte da música que carrega mais energia. Com dois graves abertos, o volume soma e o mixer vai para o vermelho.','Além disso, se os dois bumbos não caem exatamente juntos, um cancela parte do outro e a batida perde força. Com um grave por vez, sobra espaço no mixer e a batida continua firme.'],
 er:[['A batida ficou fraca ou parece ter eco','Os bumbos estão desalinhados. Ajuste com − e + enquanto o grave do B ainda está fechado.'],['O som embolou na troca','Os dois graves ficaram abertos ao mesmo tempo. Feche um e abra o outro no mesmo movimento.'],['A troca pareceu fora de hora','Ela caiu no meio de uma frase. Conte 8 compassos e troque no tempo 1 do próximo.']],
 a:['janela',48],b:['neon',0],sy:1,ini:{B_low:-1,B_hi:-.3,B_fad:0},dur:66,toca:[[0,'B']],se:[],fn:[],
 ra:[[2,16,'B_fad',0,1],[16,24,'B_hi',-.3,0],[31.75,32.1,'A_low',0,-1],[31.75,32.1,'B_low',-1,0],[38,50,'A_mid',0,-.8],[44,60,'A_fad',1,0]],
 passos:[[0,'Solte o B na virada da frase','O grave do B já está fechado. Quando a contagem do A chegar a zero, dê play no B.','Quase nada muda, porque o fader do B ainda está embaixo.','B_play',()=>B().toca,disseFrase],
 [2,'Suba o fader do B','Leve uns 4 compassos para chegar em cima.','O chimbal e a palma do B aparecem por cima do bumbo do A.','B_fad',()=>M.C.B_fad>.75,()=>M.C.B_low>-.6?'O grave do B já estava aberto: repare nos dois bumbos brigando.':'Certo: só a parte de cima do B apareceu.'],
 [32,'Troque os graves','Na próxima virada de frase, feche o grave do A e abra o do B ao mesmo tempo.','O bumbo muda de som, mas o volume da pista continua igual.','A_low',()=>M.C.A_low<-.6&&M.C.B_low>-.3,()=>{const f=Math.abs(frase(A()));return f<.5?'Trocou bem na virada.':`Trocou a ${Math.max(1,Math.round(f))} compasso${Math.round(f)>1?'s':''} da virada. Funciona, mas na virada soa mais natural.`}],
 [38,'Tire o A','Abaixe o médio do A e depois o fader, sem pressa.','O A some aos poucos e só o B continua.','A_fad',()=>fora('A'),()=>'O A saiu.']]},
{id:'loop',n:'Loop que encolhe',tb:'loop roll',cor:'cz',us:['fil','fad','loop'],
 sub:'Um trecho se repete cada vez mais curto, até a próxima música entrar.',
 r:'Você prende um trecho da música em loop e vai cortando o tamanho pela metade: 4 batidas, 2, 1, meia. A repetição acelera, cria tensão, e a próxima música entra no momento em que você solta.',
 use:'Quando a música não tem uma subida própria, ou quando você quer sair de um vocal longo sem esperar ele acabar.',
 por:['Quanto mais curto o trecho, mais vezes ele se repete. O ouvido entende isso como aceleração, mesmo com o BPM igual. Em loops muito curtos, a repetição é tão rápida que vira quase uma nota.','O filtro ajuda no contraste: ele tira o grave do A aos poucos. Quando o B entra com o grave inteiro, a diferença parece muito maior do que é.'],
 er:[['O loop ficou manco','Ele começou fora da batida. Aperte exatamente no tempo 1. Aqui a página corrige para a batida mais próxima, mas nem todo equipamento faz isso.'],['A entrada do B veio sem impacto','O grave do A ainda estava aberto, ou o A continuou tocando junto. Suba o filtro antes e pare o A no mesmo instante.'],['A pista perdeu a paciência','O loop durou demais. Da primeira repetição até soltar, 4 compassos costumam bastar.']],
 a:['baile',28],b:['neon',40],sy:1,ini:{B_fad:1},dur:40,fA:24,toca:[[24,'B']],se:[],lp:[[8,4],[16,2],[20,1],[22,.5]],fn:[[8,()=>A().poeLoop(4)],[16,()=>A().poeLoop(2)],[20,()=>A().poeLoop(1)],[22,()=>A().poeLoop(.5)],[24,()=>{A().para();A().poeLoop(0)}]],
 ra:[[9,23.8,'A_fil',0,.72]],
 passos:[[8,'Faça um loop de 4 batidas no A','Escolha um pedaço com voz e aperte 4.','O mesmo compasso começa a se repetir.','A_lp',()=>A().loop?.[2]===4,()=>'Loop preso.'],
 [9,'Suba o filtro do A','Gire para a direita, devagar, até o fim da transição.','O peso vai saindo e sobra a parte aguda.','A_fil',()=>M.C.A_fil>.2,()=>'O grave está saindo.'],
 [16,'Encolha o loop','Aperte 2, depois 1. Se quiser, meia no final. Dê pelo menos um compasso para o primeiro.','Parece que a música acelera, mas o BPM é o mesmo.','A_lp',()=>A().loop?.[2]<=1,()=>'Está no curto. Não demore para soltar.'],
 [24,'Solte o B e pare o A','No tempo 1, play no B, que está parado bem no drop, e pause o A.','O grave volta inteiro de uma vez.','B_play',()=>B().toca&&fora('A'),()=>'O B entrou no lugar do loop.']]},
{id:'eco',n:'Saída com eco',tb:'echo out',cor:'es',us:['low','fad','eco'],
 sub:'O A some em repetições, e o B entra em outro BPM.',
 r:'Você liga o eco na música que está saindo e corta o fader. O som dela continua se repetindo, cada vez mais baixo, e nesse quase silêncio a próxima entra, em qualquer BPM.',
 use:'Para mudar de ritmo: house para funk, funk para R&B. Quando a diferença de BPM é grande demais para o pitch resolver.',
 por:['Para juntar 122 com 130 BPM, você teria que acelerar a música em mais de 6%, e sem key lock ela subiria cerca de um semitom. O eco evita isso, porque as duas nunca tocam juntas de verdade.','Um respiro de duas a quatro batidas faz o corpo perder a referência do tempo antigo. Depois dele, o novo BPM não soa como erro.'],
 er:[['O eco virou uma massa de som','Tinha grave entrando nele. Feche o grave antes de ligar o eco.'],['O silêncio ficou estranho','Passou de quatro batidas. Dê play no B enquanto ainda dá para ouvir as repetições.'],['O eco não apareceu','Você cortou o fader antes de ligar o eco. O eco precisa de som entrando para ter o que repetir.']],
 a:['janela',44],b:['baile',16],ini:{B_fad:1},dur:46,fA:16,eco:[16,24],toca:[[19.5,'B']],se:[[14.9,'A_eco',1],[16,'A_fad',0],[19.5,'A_eco',0]],fn:[[19.6,()=>A().para()]],
 ra:[[10,14,'A_low',0,-1]],
 passos:[[10,'Feche o grave e ligue o eco do A','Primeiro o grave, depois o botão Eco. Deixe o eco pegar pelo menos uma batida.','A música fica leve e começa a deixar um rastro.','A_eco',()=>M.C.A_eco,()=>M.C.A_low>-.5?'O grave ficou aberto: repare como o eco embola.':'Eco ligado e sem grave.'],
 [16,'Corte o fader do A','De uma vez, no tempo 1.','Sobram só as repetições, cada vez mais baixas.','A_fad',()=>M.C.A_fad<.08,()=>'Agora só o eco toca. Conte duas a quatro batidas.'],
 [19.5,'Solte o B','Play, sem sync e sem mexer no pitch.','A música nova entra no BPM original dela.','B_play',()=>B().toca,()=>'Entrou no tempo dele.']]},
{id:'filtro',n:'Cruzar os filtros',tb:'filter blend',cor:'sa',us:['fil','fad'],
 sub:'Uma música perde o grave enquanto a outra ganha o agudo.',
 r:'O B entra abafado, só com a parte grave, e vai abrindo. Ao mesmo tempo, o A vai perdendo o grave até virar só chiado. No meio do caminho, cada música ocupa uma metade do som.',
 use:'Quando as duas estão cheias de elementos e você não quer decidir qual faixa do EQ cortar. Também é um jeito simples de fazer tudo com dois botões.',
 por:['Girar o filtro para a direita corta de baixo para cima: some o grave, depois o médio. Para a esquerda corta de cima para baixo: some o agudo, depois o médio.','Quando um vai e o outro volta, as duas músicas quase não ocupam a mesma região. É isso que impede o som de embolar.'],
 er:[['No meio, o som ficou vazio','Os dois filtros passaram da metade. Volte um deles um pouco para cá antes de continuar o outro.'],['O grave dobrou no começo','O B já entrou com grave, porque o filtro para a esquerda preserva essa região. Comece a subir o filtro do A logo depois.'],['O filtro apita','É a ressonância, um reforço bem no ponto de corte. Gire sem parar no meio, ou diminua se o seu mixer tiver esse ajuste.']],
 a:['subsolo',40],b:['baile',8],sy:1,ini:{B_fil:-1,B_fad:1},dur:52,fA:43,toca:[[0,'B']],se:[],fn:[],
 ra:[[2,32,'B_fil',-1,0],[3,30,'A_fil',0,.85],[34,42,'A_fad',1,0]],
 passos:[[0,'Solte o B abafado','O filtro do B está todo para a esquerda. Dê play na virada da frase.','Um bumbo distante, como se a festa fosse do lado.','B_play',()=>B().toca,disseFrase],
 [2,'Gire os dois filtros juntos','O do B volta devagar para o meio. O do A vai do meio para a direita.','O B ganha brilho enquanto o A perde peso.','A_fil',()=>M.C.A_fil>.5&&M.C.B_fil>-.15,()=>'Os filtros cruzaram.'],
 [34,'Feche o A','Abaixe o fader do A. Depois lembre de voltar o filtro dele para o meio.','Só um chiado sai de cena.','A_fad',()=>fora('A'),()=>'O A saiu.']]},
{id:'voz',n:'Vocal de uma, base da outra',tb:'mashup com stems',cor:'cz',us:['fad','low','voz','base'],
 sub:'Um mashup feito na hora, separando voz e instrumental.',
 r:'Você tira a voz do A, deixa só o instrumental, e coloca por cima só a voz do B. Parece um remix que não existe. Depois, a base do B entra e a troca está feita.',
 use:'Um vocal conhecido sobre uma base que ninguém conhece, ou R&B por cima de trap. Precisa de um programa que separe stems, ou de uma versão acapella.',
 por:['Duas vozes ao mesmo tempo ocupam a mesma região, o médio, e o cérebro não consegue seguir nenhuma letra. Por isso a voz do A sai antes.','Aqui o tom importa mais do que em qualquer outra transição: a melodia cantada vai se apoiar nas notas da outra música. No exemplo, 9A e 8B têm quase todas as notas em comum. E o R&B a 70 cabe no trap a 140, porque 70 é exatamente a metade.'],
 er:[['A voz parece desafinada','Os tons não combinam, ou o pitch mudou o tom da voz. Confira em Tons, na parte de Som e ouvido.'],['A voz não encaixa no ritmo','Ela precisa começar no tempo 1 de uma frase. Deixe o cue marcado no início do verso.'],['Sobrou um resto de instrumental','A separação de stems nunca é perfeita. Feche um pouco o grave do canal da voz.']],
 a:['grave',40],b:['devagar',8],sy:1,ini:{B_fad:1,B_base:0},dur:68,fA:59,toca:[[16,'B']],se:[[8,'A_voz',0],[48,'B_base',1],[48,'A_low',-1]],fn:[],
 ra:[[49,58,'A_fad',1,0]],
 passos:[[8,'Tire a voz do A','Desligue o botão Voz do A.','Fica só o instrumental do trap.','A_voz',()=>!M.C.A_voz,()=>'O espaço da voz está livre.'],
 [16,'Solte o B só com a voz','A base do B está desligada. Dê play no tempo 1.','A cantora do B por cima da batida do A.','B_play',()=>B().toca,disseFrase],
 [48,'Ligue a base do B e tire o A','Quando quiser terminar: Base do B ligada, fader do A para baixo.','A noite desacelera para o R&B.','B_base',()=>M.C.B_base&&fora('A'),()=>'Agora é só o B.']]},
{id:'drops',n:'Drop duplo',tb:'double drop',cor:'am',us:['low','mid','fad','pads','trim'],mk:[[16,'drop das duas']],
 sub:'O drop das duas músicas cai no mesmo instante.',
 r:'Você solta o B no ponto certo para que o drop das duas músicas aconteça no mesmo tempo 1. O público conhece uma, conhece a outra, e de repente são as duas.',
 use:'No pico da noite, com duas músicas fortes que combinam em BPM e tom. Uma ou duas vezes por set, para continuar sendo especial.',
 por:['É só uma conta. Se faltam 4 compassos para o drop do A, o B também precisa estar a 4 compassos do drop dele. Deixe o cue do B marcado nesse ponto e dê play quando o A chegar lá.','No drop, deixe só um grave aberto. Baixe um pouco o trim das duas antes, porque dois drops juntos somam volume.'],
 er:[['Um drop caiu antes do outro','O play saiu no compasso errado. Conte a partir do início da subida, que quase sempre tem 8 ou 16 compassos.'],['Ficou só barulho','Há elementos demais. Abaixe o médio de uma das duas e alterne, como pergunta e resposta.'],['O mixer foi para o vermelho','Baixe os trims antes do drop, não durante.']],
 a:['neon',36],b:['janela',36],sy:1,ini:{B_fad:0,B_low:-1,A_trim:-.1,B_trim:-.1},dur:68,fA:65,toca:[[0,'B']],se:[[32,'A_mid',-.7],[40,'A_mid',0],[40,'B_mid',-.7],[48,'B_mid',0]],fn:[],
 ra:[[2,14,'B_fad',0,1],[47.7,48.1,'A_low',0,-1],[47.7,48.1,'B_low',-1,0],[52,64,'A_fad',1,0]],
 passos:[[0,'Solte o B a 4 compassos do drop','O B já está parado nesse ponto. Dê play quando a contagem do A mostrar drop em 4.','Nada ainda: o fader do B está embaixo.','B_play',()=>B().toca,()=>{const d=A().m.sec[4][1]-A().comp-(B().m.sec[4][1]-B().comp);return Math.abs(d)<.12?'Na medida: os dois drops vão cair juntos.':`Os drops vão cair com ${num(Math.abs(d),1)} compasso de diferença. Use o pad Drop para acertar, ou comece de novo.`}],
 [2,'Suba o fader do B antes do drop','O grave do B continua fechado.','A subida das duas se mistura e cresce.','B_fad',()=>M.C.B_fad>.75,()=>M.C.B_low>-.6?'Atenção: os dois graves estão abertos.':'Pronto para o drop.'],
 [32,'Alterne os médios','Depois do drop, abaixe o médio de uma por 2 compassos, depois o da outra.','Uma música responde à outra.','A_mid',()=>M.C.A_mid<-.4||M.C.B_mid<-.4,()=>'Agora volte esse médio e faça o mesmo na outra.'],
 [48,'Troque os graves e escolha quem fica','Feche o grave do A, abra o do B e tire o A.','O B assume a pista.','A_low',()=>M.C.A_low<-.6&&M.C.B_low>-.3,()=>'O B ficou com o grave.']]},
{id:'meio',n:'Ponte de meio-tempo',tb:'half-time',cor:'es',us:['low','fad'],
 sub:'De 140 para 70 BPM sem mexer no pitch.',
 r:'Uma música a 70 BPM encaixa numa de 140 sem mexer no pitch: cada batida da lenta dura duas da rápida. Você mistura as duas e, na troca de grave, o ritmo cai pela metade.',
 use:'Para baixar a energia sem esvaziar a pista: trap para R&B, drum and bass para hip-hop. Também funciona ao contrário, para subir.',
 por:['Como 70 é metade de 140, as batidas das duas caem nos mesmos pontos. Não existe briga de ritmo.','O que faz o corpo sentir o tempo rápido ou lento é o espaço entre bumbo e caixa. Por isso a sensação só muda quando você troca o grave.'],
 er:[['O sync acelerou a música lenta demais','Alguns programas tentam levar 70 até 140. Use o botão de dobrar ou dividir o BPM antes do sync.'],['A caixa de uma cai fora da outra','O B entrou na batida par. Volte e dê play no tempo 1.'],['A pista parou','A queda foi brusca. Deixe as duas juntas por mais uma frase antes de trocar o grave.']],
 a:['grave',44],b:['devagar',4],sy:1,ini:{B_low:-1,B_fad:0},dur:68,fA:51,toca:[[4,'B']],se:[],fn:[],
 ra:[[6,24,'B_fad',0,1],[35.7,36.1,'A_low',0,-1],[35.7,36.1,'B_low',-1,0],[38,50,'A_fad',1,0]],
 passos:[[4,'Solte o B no tempo 1 do A','Os BPMs já estão casados: 140 e 70.','Nada ainda: o fader do B está embaixo.','B_play',()=>B().toca,()=>{const f=M.fase();return f===null?'':Math.abs(f)<25?'As batidas estão juntas.':`O B está ${num(Math.abs(f))} ms ${f>0?'adiantado':'atrasado'}. Aperte Sync para corrigir.`}],
 [6,'Suba o fader do B, sem grave','Leve uns 4 compassos.','A voz e os acordes lentos por cima da batida rápida.','B_fad',()=>M.C.B_fad>.7,()=>'As duas estão na mesma grade.'],
 [36,'Troque os graves e tire o A','Numa virada: grave do A fecha, o do B abre, e o fader do A desce.','O mesmo relógio, mas o corpo passa a dançar na metade.','A_low',()=>M.C.A_low<-.6&&M.C.B_low>-.3&&(M.C.A_fad<.3||fora('A')),()=>'O ritmo caiu pela metade.']]},
{id:'giro',n:'Giro e corte',tb:'backspin',cor:'sa',us:['fad','giro'],
 sub:'O disco volta rápido e a próxima entra seca.',
 r:'Você puxa o disco para trás com força. Ele faz aquele som de rebobinar e, quando está acabando, a próxima música entra de uma vez, sem mistura nenhuma.',
 use:'Para uma entrada de impacto entre músicas que não combinam, ou para sair de uma mixagem que desalinhou. Use pouco: repetido, vira cacoete.',
 por:['O som do giro avisa a pista que algo vai mudar, então o corte seco deixa de parecer erro.','O giro dura cerca de um segundo. A 130 BPM isso são duas batidas, por isso ele começa no tempo 3 e a próxima entra no tempo 1.'],
 er:[['Ficou um buraco de silêncio','O B demorou. Deixe ele no cue, com o fader já em cima, e o dedo no play antes de girar.'],['O giro soou fraco','Falta embalo. No prato, empurre para trás com a mão solta e tire a mão. Em controladora, o modo vinil precisa estar ligado.'],['O B entrou torto','O giro começou tarde. Conte 1, 2, gira, gira, e solte no 1.']],
 a:['baile',50],b:['subsolo',40],ini:{B_fad:1},dur:34,fA:14,eco:[14,16.5],toca:[[16,'B']],se:[[16,'A_fad',0]],fn:[[13.9,()=>A().giro()]],ra:[],
 passos:[[14,'Gire o A nos tempos 3 e 4','Conte os tempos do compasso e aperte Giro no 3.','O som de rebobinar, do agudo para o grave.','A_giro',()=>A().gira&&performance.now()-A().gira<2500,()=>'Agora o B.'],
 [16,'Solte o B no tempo 1','Play assim que o giro acabar.','A música nova entra inteira, sem mistura.','B_play',()=>B().toca,()=>{const s=(performance.now()-A().gira)/1000;return s<.75?'O B entrou antes de o giro acabar. Espere um pouco mais na próxima.':s<1.5?'No ponto: entrou quando o giro acabou.':`Ficou ${num(s-1,1)} segundo de silêncio. Na próxima, solte mais cedo.`}]]}];

/* ---------- mapa: quanto de cada parte está aberta em cada batida ---------- */
const FX=['voz','agudo','médio','grave'],lm=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mapa=t=>{const ev=[...t.ra.map(r=>[r[0],r]),...t.se.map(s=>[s[0],s])].sort((x,y)=>x[0]-y[0]);const base={...M.PAD,...t.ini},out=[];
 for(let b=0;b<t.dur;b++){const q=b+.5,c={...base};for(const[i,e]of ev)if(q>=i)e.length===5?c[e[2]]=e[3]+(e[4]-e[3])*lm((q-e[0])/(e[1]-e[0])):c[e[1]]=e[2];
  const L={};for(const d of ['A','B']){const toca=d==='A'?q<(t.fA??t.dur):q>=t.toca[0][0],f=c[d+'_fil'],eq=v=>v<=-.97?0:lm(1+v);let g=toca?c[d+'_fad']:0;if(d==='A'&&t.eco&&q>=t.eco[0]&&q<t.eco[1])g=.85*(1-(q-t.eco[0])/(t.eco[1]-t.eco[0]))*(Math.floor(q)%2?.6:1);
   let hi=eq(c[d+'_hi']),mi=eq(c[d+'_mid']),lo=eq(c[d+'_low']);if(f<0){hi*=lm(1+f*1.6);mi*=lm(1.25+f*1.35)}if(f>0){lo*=lm(1-f*2);mi*=lm(1.3-f*1.4)}const bs=c[d+'_base'];L[d]=[mi*c[d+'_voz'],hi*bs,mi*bs,lo*bs].map(v=>v*g)}
  const lp=t.lp?.filter(l=>q>=l[0]).pop();out.push({...L,rep:lp&&q<t.fA?Math.floor((q-lp[0])/Math.max(1,lp[1]))%2:0})}return out};
/* junta 1 ou mais batidas por coluna e desenha quadradinhos: tamanho = quanto está aberto */
const desMapa=(t,o={})=>{const m=mapa(t),j=o.j||1,n=Math.ceil(m.length/j),S=o.s||10,esp=o.nu?0:2,lg=o.nu?0:o.lg||74,topo=o.nu?0:34,cx=i=>lg+i*S+Math.floor(i*j/4)*esp,larg=cx(n-1)+S,cA=o.a||AM,cB=o.b||W,fu=o.f||ME;let h='';
 const lin=[['A',0],['A',1],['A',2],['A',3],['B',3],['B',2],['B',1],['B',0]],RH=o.nu?S:Math.max(S,o.rh||0),y=i=>topo+i*RH+(i>3?S*.6:0);
 lin.forEach(([d,k],i)=>{if(!o.nu)h+=`<text x="${lg-10}" y="${y(i)+RH/2+4.5}" text-anchor="end" class="rt">${FX[k]}</text>`;for(let c=0;c<n;c++){let v=0,r=0;for(let z=0;z<j;z++){const q=m[Math.min(m.length-1,c*j+z)];v+=q[d][k]/j;r=q.rep}const mx=S*.78,mn=S*.2,l=v<.04?mn:mn+(mx-mn)*Math.sqrt(v),p=(S-l)/2;h+=`<rect x="${(cx(c)+p).toFixed(1)}" y="${(y(i)+(RH-l)/2).toFixed(1)}" width="${l.toFixed(1)}" height="${l.toFixed(1)}" fill="${v<.04?fu:d==='A'?cA:cB}"${d==='A'&&r&&v>=.04?' opacity=".5"':''}/>`}});
 const H=y(7)+RH;if(!o.nu){h+=`<text x="0" y="${y(2)+8}" class="dk" fill="${cA}">A</text><text x="0" y="${y(6)+8}" class="dk" fill="${cB}">B</text>`;let ul=-99,nv=0;t.passos.forEach((p,i)=>{let x=cx(Math.min(n-1,Math.floor(p[0]/j)));const larg0=x<ul+30;nv=larg0?nv+30:x;if(larg0)x=ul+30;ul=x;h+=`<text x="${x}" y="16" class="ps" data-ps="${i}">[${i+1}]</text><path d="M${cx(Math.min(n-1,Math.floor(p[0]/j)))+.5} 23V${H}" class="tr"/>`});for(const[b,s]of t.mk||[]){const x=cx(Math.floor(b/j));h+=`<path d="M${x-1.5} 23V${H}" stroke="${RE}" stroke-width="2"/><text x="${x+5}" y="16" class="mk">${s}</text>`}h+=`<path class="ag" d="M0 23V${H}" hidden/>`}
 return{svg:`<svg viewBox="0 0 ${larg} ${H+(o.nu?0:2)}" ${o.nu?'aria-hidden="true" preserveAspectRatio="xMinYMid meet"':`role="img" aria-label="Mapa da transição: o que está aberto em cada deck, batida por batida"`}>${h}</svg>`,x:b=>{const c=b/j,i=Math.floor(c);return cx(i)+(c-i)*S}}};
