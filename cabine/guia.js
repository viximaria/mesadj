'use strict';
/* [controle, nome, o que faz, quando usar] */
const GUIA=[
['No deck',[
 ['play','Play','Toca e pausa a música do ponto em que ela está.','Para misturar, aperte no tempo 1 de uma frase da outra música. No computador, Q toca o A e P toca o B.'],
 ['cue','Cue','Com a música parada, marca o ponto atual. Com ela tocando, volta para esse ponto e para.','Deixe marcado no primeiro bumbo, ou no ponto exato onde a música deve entrar.'],
 ['sync','Sync','Iguala o BPM deste deck ao do outro e encaixa as batidas.','Ele cuida do tempo, mas não da frase: entrar no compasso certo continua com você.'],
 ['nudge','Segurar e empurrar, − e +','Atrasa ou adianta a música enquanto você segura o botão, sem mudar o BPM.','Quando o BPM está igual, mas os bumbos soam duplos. É o mesmo que encostar no prato.'],
 ['pit','Pitch','Muda a velocidade da música. Para baixo acelera, para cima desacelera.','Para igualar o BPM. Sem key lock, o tom muda junto: cerca de um semitom a cada 6%.'],
 ['prato','Prato','Com a música tocando, arrastar empurra ou segura. Com ela parada, procura o ponto exato.','Para corrigir um desalinhamento pequeno ou achar o começo do bumbo.'],
 ['pads','Pads de ponto','Pulam para uma parte da música: Groove, Voz, Subida ou Drop. O pulo mantém a batida.','Para alongar uma parte boa, encurtar uma introdução ou ir direto ao drop.'],
 ['marca','Marcar','Depois de apertar, o próximo pad que você tocar guarda o ponto atual da música.','Para criar seus próprios pontos. Aqui eles valem até você trocar de música.'],
 ['loop','Loop','Repete um trecho do tamanho escolhido, em batidas. 4 batidas são um compasso.','Para segurar um pedaço enquanto você prepara a próxima, ou para criar tensão encurtando.'],
 ['base','Base','Liga e desliga tudo que não é voz.','Desligue para ficar só com o vocal e colocar ele sobre outra música.'],
 ['voz','Voz','Liga e desliga só o vocal.','Desligue quando o vocal da outra música vai entrar. Duas vozes juntas embolam.'],
 ['eco','Eco','Repete o que sai do canal, cada vez mais baixo, no tempo da música.','Na saída: ligue e depois corte o fader. Feche o grave antes, para não embolar.'],
 ['giro','Giro','Faz o som de puxar o disco para trás. Dura cerca de um segundo.','Nos tempos 3 e 4, para a próxima música entrar seca no 1.']]],
['No mixer',[
 ['trim','Trim','Ajusta o volume de entrada da música, antes de tudo.','Cada música foi gravada num volume. Com o fader em cima, ajuste até o medidor chegar perto do topo sem passar.'],
 ['hi','Agudo','Acima de uns 2.800 Hz: chimbal, brilho da voz, chiado.','Abaixe quando os chimbais das duas brigarem. É a faixa que cansa o ouvido mais rápido.'],
 ['mid','Médio','Entre uns 220 e 2.800 Hz: voz, acordes, caixa e palma.','Abaixe numa das músicas quando as duas tiverem melodia ou vocal ao mesmo tempo.'],
 ['low','Grave','Abaixo de uns 220 Hz: bumbo e baixo.','Deixe aberto em uma música por vez. Todo para a esquerda, some por completo.'],
 ['fil','Filtro','Para a esquerda, corta do agudo para baixo: fica abafado. Para a direita, corta do grave para cima: fica fino. No meio, não faz nada.','Para entrar ou sair aos poucos com um botão só. Sempre volte para o meio depois.'],
 ['cueb','Fone','Escolhe qual deck você ouve no fone, mesmo com o fader embaixo.','Para preparar a próxima música sem a pista ouvir.'],
 ['dv','Fone dividido','Coloca o deck escolhido em Fone no ouvido esquerdo e o som da pista no direito.','Para alinhar pelo fone usando os dois lados. Aqui só funciona com fone conectado.'],
 ['fad','Fader','Controla quanto deste deck sai para a pista.','É por ele que a música entra e sai. Subir em 4 compassos soa suave, subir de uma vez soa como corte.'],
 ['mst','Master','Volume geral de saída.','Se a luz mostrar “cortou”, baixe primeiro o trim ou o grave de um canal. Baixar só o master não resolve distorção que veio do canal.'],
 ['x','Crossfader','Passa de um deck para o outro com um movimento. No meio, os dois tocam inteiros.','Para cortes rápidos. Em misturas longas, muita gente deixa no meio e usa só os faders.']]]];
const GU={};for(const[,l]of GUIA)for(const i of l)GU[i[0]]=i;
