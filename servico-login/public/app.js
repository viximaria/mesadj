'use strict';
(() => {
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const AM = '#eaf353', W = '#e9e9e6', SA = '#bcc4b2', ME = '#3b3a35', K = '#1c1b19';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const tempo = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const TONS = [...Array(12)].flatMap((_, i) => [`${i + 1}A`, `${i + 1}B`]);
const MOTIVO = { negado: 'Você cancelou a autorização no Spotify. Nada foi conectado.', expirou: 'O login demorou demais ou foi aberto em outra aba. Tente entrar de novo.', falhou: 'O Spotify não completou o login. Tente de novo em instantes.' };

let eu = null, musicas = [], porId = new Map(), sets = [], setAtual = null, filtro = '', so = '';

/* ---------- conversa com o servidor ---------- */
async function api(metodo, caminho, corpo) {
  const r = await fetch(caminho, { method: metodo, headers: corpo ? { 'Content-Type': 'application/json' } : {}, body: corpo ? JSON.stringify(corpo) : undefined, credentials: 'same-origin' });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) { if (j.erro === 'reconectar') avisar('A autorização do Spotify venceu ou foi retirada.', true); else entrar(); throw Object.assign(new Error(j.mensagem || 'Sem sessão'), { tratado: true }); }
  if (!r.ok) throw new Error(j.mensagem || 'Algo deu errado. Tente de novo.');
  return j;
}
function avisar(texto, reconectar = false) {
  const a = $('#aviso'); a.hidden = false;
  a.innerHTML = `<span>${esc(texto)}</span>${reconectar ? '<a class="b gd" href="/auth/login">Entrar de novo</a>' : '<button class="vol" id="aviso-x">Fechar</button>'}`;
  $('#aviso-x')?.addEventListener('click', () => a.hidden = true);
}

/* ---------- telas ---------- */
function mostrar(v) {
  for (const s of $$('main > section')) s.hidden = s.id !== 'v-' + v;
  for (const a of $$('#abas a')) a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
}
function entrar() {
  eu = null; $('#abas').hidden = $('#conta').hidden = true; mostrar('entrar'); discos();
  const erro = new URLSearchParams(location.search).get('erro');
  if (erro && MOTIVO[erro]) avisar(MOTIVO[erro]);
  if (erro) history.replaceState(null, '', '/');
}
function rota() {
  if (!eu) return;
  const v = location.hash.slice(1) === 'sets' ? 'sets' : 'biblioteca';
  mostrar(v); v === 'sets' ? desSets() : desBib();
}

/* ---------- desenho da tela de entrada: dois discos em quadradinhos ---------- */
let anim = 0;
function discos() {
  const c = $('#discos'); if (!c || anim) return;
  const lento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const passo = t => {
    if ($('#v-entrar').hidden) { anim = 0; return; }
    const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
    const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h);
    const S = w < 500 ? 12 : 17, C = Math.floor(w / S), L = Math.floor(h / S), R = Math.min(C * .27, L * .44), s = lento ? 0 : t / 1000, d = R * (1.02 - .4 * (.5 + .5 * Math.cos(s * .5)));
    for (let i = 0; i < C; i++) for (let j = 0; j < L; j++) {
      const px = i + .5, py = j + .5; let cor = ME, l = .22;
      for (const [cx, g, k] of [[C / 2 - d, s * 1.4, AM], [C / 2 + d, -s * 1.4, W]]) {
        const q = Math.hypot(px - cx, py - L / 2); if (q > R || q < R * .16) continue;
        let a = (Math.atan2(py - L / 2, px - cx) - g) / 6.2832; a -= Math.floor(a);
        l = q < R * .42 ? .48 : a < .07 && q > R * .5 ? .26 : .8; cor = cor === ME ? k : SA;
      }
      x.fillStyle = cor; const z = S * l; x.fillRect(i * S + (S - z) / 2, j * S + (S - z) / 2, z, z);
    }
    anim = lento ? 0 : requestAnimationFrame(passo);
  };
  anim = requestAnimationFrame(passo);
}

/* ---------- biblioteca ---------- */
const FILTROS = [['', 'Todas'], ['sembpm', 'Sem BPM'], ['semtom', 'Sem tom'], ['noset', 'No set aberto']];
function desFiltro() {
  $('#bi-filtro').innerHTML = FILTROS.map(([v, n]) => `<button class="chip" data-f="${v}" aria-pressed="${so === v}">${n}</button>`).join('');
}
$('#bi-filtro').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { so = b.dataset.f; desFiltro(); desBib(); } });
$('#bi-busca').addEventListener('input', e => { filtro = e.target.value.trim().toLowerCase(); desBib(); });

function visiveis() {
  const noSet = new Set(setAtual?.musicas || []);
  return musicas.filter(m => {
    if (so === 'sembpm' && m.bpm) return false;
    if (so === 'semtom' && m.tom) return false;
    if (so === 'noset' && !noSet.has(m.spotifyId)) return false;
    if (!filtro) return true;
    return `${m.nome} ${m.artistas.join(' ')} ${m.etiquetas.join(' ')}`.toLowerCase().includes(filtro);
  });
}
function linha(m, noSet) {
  return `<div class="mu" data-id="${esc(m.spotifyId)}">${m.capa ? `<img src="${esc(m.capa)}" alt="" loading="lazy">` : '<span class="sc"></span>'}
  <div class="t"><b>${esc(m.nome)}</b><span>${esc(m.artistas.join(', '))}</span></div><span class="d">${tempo(m.duracaoMs)}</span>
  <input type="number" min="40" max="220" step="0.1" inputmode="decimal" data-c="bpm" value="${m.bpm ?? ''}" placeholder="BPM" aria-label="BPM de ${esc(m.nome)}">
  <select data-c="tom" class="tm" aria-label="Tom de ${esc(m.nome)}"><option value="">Tom</option>${TONS.map(t => `<option${t === m.tom ? ' selected' : ''}>${t}</option>`).join('')}</select>
  <div class="en" role="group" aria-label="Energia de ${esc(m.nome)}">${[...Array(10)].map((_, i) => `<button data-e="${i + 1}" class="${(m.energia || 0) > i ? 'on' : ''}" aria-label="Energia ${i + 1}" aria-pressed="${m.energia === i + 1}"></button>`).join('')}</div>
  <input class="et" data-c="etiquetas" value="${esc(m.etiquetas.join(', '))}" placeholder="etiquetas, separadas por vírgula" aria-label="Etiquetas de ${esc(m.nome)}">
  <button class="mais${noSet ? ' dentro' : ''}" data-mais aria-label="${noSet ? 'Tirar do set' : 'Pôr no set'}: ${esc(m.nome)}">${noSet ? '✓' : '+'}</button></div>`;
}
function desBib() {
  const v = visiveis(), noSet = new Set(setAtual?.musicas || []);
  $('#bi-n').textContent = musicas.length ? `${v.length} de ${musicas.length} músicas${setAtual ? `. O + põe no set “${setAtual.nome}”.` : ''}` : '';
  $('#bi-vazia').hidden = !!musicas.length;
  $('#bi-lista').innerHTML = musicas.length ? '<div class="cab3"><span></span><span>Música</span><span class="d">Tempo</span><span>BPM</span><span class="tm">Tom</span><span class="en">Energia</span><span class="et">Etiquetas</span><span></span></div>' + v.slice(0, 400).map(m => linha(m, noSet.has(m.spotifyId))).join('') : '';
  if (v.length > 400) $('#bi-lista').insertAdjacentHTML('beforeend', `<p class="leg">Mostrando 400 de ${v.length}. Use a busca para achar o resto.</p>`);
}

/* anotar: salva sozinho um instante depois de você parar de mexer */
const pendente = new Map();
function anotar(id, campo, valor) {
  const m = porId.get(id); if (!m) return;
  m[campo] = valor;
  const p = pendente.get(id) || {}; p[campo] = valor; pendente.set(id, p);
  clearTimeout(p._t);
  p._t = setTimeout(async () => {
    const corpo = { ...pendente.get(id) }; delete corpo._t; pendente.delete(id);
    try { await api('PATCH', `/api/musicas/${encodeURIComponent(id)}`, corpo); if (setAtual?.musicas.includes(id)) desSet(); }
    catch (e) { if (!e.tratado) avisar(`Não deu para salvar “${m.nome}”: ${e.message}`); }
  }, 600);
}
$('#bi-lista').addEventListener('change', e => {
  const el = e.target, row = el.closest('[data-id]'); if (!row || !el.dataset.c) return;
  const id = row.dataset.id;
  if (el.dataset.c === 'bpm') { const n = parseFloat(el.value.replace(',', '.')); anotar(id, 'bpm', n >= 40 && n <= 220 ? Math.round(n * 10) / 10 : null); }
  if (el.dataset.c === 'tom') anotar(id, 'tom', el.value || null);
  if (el.dataset.c === 'etiquetas') anotar(id, 'etiquetas', [...new Set(el.value.split(',').map(s => s.trim()).filter(Boolean))].slice(0, 12).map(s => s.slice(0, 30)));
});
$('#bi-lista').addEventListener('click', e => {
  const row = e.target.closest('[data-id]'); if (!row) return;
  const id = row.dataset.id, en = e.target.closest('[data-e]');
  if (en) { const m = porId.get(id), n = +en.dataset.e; anotar(id, 'energia', m.energia === n ? null : n); $$('.en button', row).forEach((b, i) => { b.classList.toggle('on', (m.energia || 0) > i); b.setAttribute('aria-pressed', m.energia === i + 1); }); }
  if (e.target.closest('[data-mais]')) alternarNoSet(id);
});

async function carregarBib() { const j = await api('GET', '/api/biblioteca'); musicas = j.musicas; porId = new Map(musicas.map(m => [m.spotifyId, m])); }
async function importar(corpo, botao, rotulo) {
  const r = $('#bi-r'); botao.disabled = true; r.textContent = `Importando ${rotulo}…`;
  try { const j = await api('POST', '/api/biblioteca/importar', corpo); await carregarBib(); desBib(); r.textContent = `${rotulo[0].toUpperCase() + rotulo.slice(1)}: ${j.lidas} músicas lidas, ${j.novas} novas na biblioteca.`; }
  catch (e) { r.textContent = e.tratado ? '' : e.message; }
  finally { botao.disabled = false; }
}
$('#bi-curtidas').addEventListener('click', e => importar({ fonte: 'curtidas' }, e.currentTarget, 'as curtidas'));
let plCarregadas = false;
$('#bi-pl').addEventListener('focus', async () => {
  if (plCarregadas) return; plCarregadas = true;
  try {
    const { playlists } = await api('GET', '/api/playlists'), s = $('#bi-pl'), minhas = playlists.filter(p => p.minha), outras = playlists.filter(p => !p.minha);
    s.insertAdjacentHTML('beforeend', `<optgroup label="Suas playlists">${minhas.map(p => `<option value="${esc(p.id)}">${esc(p.nome)}${p.total != null ? ` (${p.total})` : ''}</option>`).join('')}</optgroup>`
      + (outras.length ? `<optgroup label="De outras pessoas: o Spotify não libera as músicas">${outras.map(p => `<option disabled>${esc(p.nome)}</option>`).join('')}</optgroup>` : ''));
  } catch (e) { plCarregadas = false; if (!e.tratado) $('#bi-r').textContent = e.message; }
});
$('#bi-pl').addEventListener('change', e => { const s = e.target, id = s.value; if (!id) return; const nome = s.selectedOptions[0].textContent.replace(/ \(\d+\)$/, ''); s.value = ''; importar({ fonte: 'playlist', playlistId: id }, s, `a playlist “${nome}”`); });

/* ---------- sets ---------- */
const CAM = t => t ? [+t.slice(0, -1), t.slice(-1)] : null;
function tons(a, b) {
  const x = CAM(a), y = CAM(b); if (!x || !y) return null;
  const d = ((y[0] - x[0]) % 12 + 12) % 12, mesma = x[1] === y[1];
  if (mesma && d === 0) return 2; if (!mesma && d === 0) return 2; if (mesma && (d === 1 || d === 11)) return 2;
  if (mesma && d === 2) return 1; if (!mesma && (d === 1 || d === 11)) return 1; return 0;
}
const TRQ = { grave: 'troca de grave', filtro: 'cruzar os filtros', loop: 'loop que encolhe', eco: 'saída com eco', giro: 'giro e corte', meio: 'ponte de meio-tempo' };
function passagem(a, b) {
  const link = k => eu.cabineUrl ? `<a href="${esc(eu.cabineUrl)}#truques" target="_blank" rel="noopener">${TRQ[k]}</a>` : TRQ[k];
  if (!a.bpm || !b.bpm) return `<span>Anote o BPM das duas para ver a passagem.</span>`;
  const opc = [1, .5, 2].map(r => ({ r, p: (a.bpm * r / b.bpm - 1) * 100 })).sort((u, v) => Math.abs(u.p) - Math.abs(v.p))[0], x = Math.abs(opc.p), t = tons(a.tom, b.tom);
  const tt = t === null ? '' : t === 2 ? ', tons combinam' : t === 1 ? ', tons quase combinam' : ', tons não combinam', ru = t === 0 ? 1 : 0;
  const f = (n, txt, ...l) => `<b class="n${n}">${['Fácil', 'Atenção', 'Difícil'][n]}</b><span>${txt}${tt}. Sugestão: ${l.map(link).join(' ou ')}.</span>`;
  if (opc.r !== 1 && x <= 8) return f(ru, `um BPM é quase a metade do outro`, 'meio');
  if (x <= 4) return f(ru, x < .05 ? 'mesmo BPM' : `${x.toFixed(1).replace('.', ',')}% de pitch`, ru ? 'filtro' : 'grave');
  if (x <= 8) return f(1, `${x.toFixed(1).replace('.', ',')}% de pitch`, 'loop', 'filtro');
  return f(2, `${Math.round(Math.abs(b.bpm - a.bpm))} BPM de diferença`, 'eco', 'giro');
}
function curva(lista) {
  const v = $('#st-curva'), w = v.clientWidth || 600, h = 150, G = 12, n = lista.length; v.setAttribute('viewBox', `0 0 ${w} ${h}`); v.style.height = h + 'px';
  const es = lista.map(m => m.energia ?? null), val = es.filter(e => e != null);
  if (!val.length) { v.innerHTML = `<text x="${w / 2}" y="${h / 2 + 5}" text-anchor="middle" fill="${W}" style="font:600 15px Manrope,sans-serif">Dê energia às músicas na Biblioteca para ver a curva.</text>`; return; }
  const ok = es.map((e, i) => e ?? val[Math.min(val.length - 1, es.slice(0, i).filter(x => x != null).length)] ?? 5);
  const em = x => { if (n < 2) return ok[0]; const u = Math.max(0, Math.min(n - 1, x / w * (n - 1))), i = Math.min(n - 2, Math.floor(u)), t = u - i, q = t * t * (3 - 2 * t); return ok[i] + (ok[i + 1] - ok[i]) * q; };
  let g = ''; for (let c = 0; c < w / G; c++) { const x = c * G + G / 2, tp = h - (em(x) / 10) * (h - 10); for (let l = 0; l < h / G; l++) { const y = h - l * G - G / 2, on = y > tp, z = on ? G * .76 : G * .2; g += `<rect x="${(x - z / 2).toFixed(1)}" y="${(y - z / 2).toFixed(1)}" width="${z.toFixed(1)}" height="${z.toFixed(1)}" fill="${on ? AM : ME}"/>`; } }
  v.innerHTML = g;
}
function desLista() {
  $('#st-lista').innerHTML = sets.map(s => `<li><button data-s="${esc(s.id)}" aria-current="${s.id === setAtual?.id}"><b>${esc(s.nome)}</b><span>${s.musicas.length} músicas</span></button></li>`).join('') || '<li class="leg">Nenhum set ainda.</li>';
}
function desSet() {
  const s = setAtual; $('#st-vazio').hidden = !!s; $('#st-corpo').hidden = !s; if (!s) return;
  if (document.activeElement !== $('#st-nome')) $('#st-nome').value = s.nome;
  const lista = s.musicas.map(id => porId.get(id)).filter(Boolean), bpms = lista.map(m => m.bpm).filter(Boolean);
  $('#st-qt').textContent = lista.length; $('#st-dur').textContent = tempo(lista.reduce((a, m) => a + m.duracaoMs, 0));
  $('#st-bpm').textContent = bpms.length ? `${Math.round(Math.min(...bpms))}–${Math.round(Math.max(...bpms))}` : '–';
  curva(lista);
  $('#st-mus').innerHTML = lista.map((m, i) => (i ? `<li class="pas">${passagem(lista[i - 1], m)}</li>` : '') + `<li class="it" data-id="${esc(m.spotifyId)}"><span>${i + 1}</span>${m.capa ? `<img src="${esc(m.capa)}" alt="">` : '<span class="sc"></span>'}<div class="t"><b>${esc(m.nome)}</b><span>${esc(m.artistas.join(', '))}</span></div><span class="bp">${m.bpm ? `${m.bpm} BPM` : '–'}</span><span class="tn">${m.tom || '–'}</span><span class="ac"><button data-a="u" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button><button data-a="d" aria-label="Descer" ${i < lista.length - 1 ? '' : 'disabled'}>↓</button><button data-a="x" aria-label="Tirar do set">×</button></span></li>`).join('');
  $('#st-r').innerHTML = s.playlistUrl ? `Já virou playlist: <a href="${esc(s.playlistUrl)}" target="_blank" rel="noopener">abrir no Spotify</a>. Criar de novo faz outra playlist.` : '';
}
function desSets() { desLista(); desSet(); }

let tSet;
function salvarSet() {
  const s = setAtual; $('#st-salvo').textContent = 'Salvando…'; clearTimeout(tSet);
  tSet = setTimeout(async () => {
    try { const n = await api('PUT', `/api/sets/${s.id}`, { nome: s.nome, musicas: s.musicas }); Object.assign(s, n); $('#st-salvo').textContent = 'Salvo'; desLista(); }
    catch (e) { $('#st-salvo').textContent = ''; if (!e.tratado) avisar(`Não deu para salvar o set: ${e.message}`); }
  }, 500);
}
async function novoSet(primeira) {
  const n = await api('POST', '/api/sets', { nome: `Set ${new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}`, musicas: primeira ? [primeira] : [] });
  sets.unshift(n); setAtual = n; return n;
}
async function alternarNoSet(id) {
  try {
    if (!setAtual) { await novoSet(id); desBib(); avisar(`Criei o set “${setAtual.nome}” com essa música. Veja em Sets.`); return; }
    const i = setAtual.musicas.indexOf(id); i >= 0 ? setAtual.musicas.splice(i, 1) : setAtual.musicas.push(id);
    if (setAtual.musicas.length > 300) { setAtual.musicas.pop(); avisar('Um set pode ter até 300 músicas.'); return; }
    salvarSet(); desBib();
  } catch (e) { if (!e.tratado) avisar(e.message); }
}
$('#st-novo').addEventListener('click', async () => { try { await novoSet(); desSets(); $('#st-nome').focus(); $('#st-nome').select(); } catch (e) { if (!e.tratado) avisar(e.message); } });
$('#st-lista').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { setAtual = sets.find(s => s.id === b.dataset.s); desSets(); } });
$('#st-nome').addEventListener('input', e => { const v = e.target.value.trim(); if (v) { setAtual.nome = v.slice(0, 100); salvarSet(); } });
$('#st-mus').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const id = b.closest('[data-id]').dataset.id, l = setAtual.musicas, i = l.indexOf(id);
  if (b.dataset.a === 'x') l.splice(i, 1); else { const j = b.dataset.a === 'u' ? i - 1 : i + 1; [l[i], l[j]] = [l[j], l[i]]; }
  salvarSet(); desSet();
});
$('#st-apagar').addEventListener('click', async () => {
  const s = setAtual; if (!s) return;
  const b = $('#st-apagar'); if (b.dataset.certo !== '1') { b.dataset.certo = '1'; b.textContent = 'Apertar de novo para apagar'; setTimeout(() => { b.dataset.certo = ''; b.textContent = 'Apagar este set'; }, 4000); return; }
  try { await api('DELETE', `/api/sets/${s.id}`); sets = sets.filter(x => x.id !== s.id); setAtual = sets[0] || null; b.dataset.certo = ''; b.textContent = 'Apagar este set'; desSets(); } catch (e) { if (!e.tratado) avisar(e.message); }
});
$('#st-spotify').addEventListener('click', async e => {
  const b = e.currentTarget, s = setAtual, r = $('#st-r'); if (!s.musicas.length) { r.textContent = 'O set está vazio.'; return; }
  b.disabled = true; r.textContent = 'Criando a playlist no Spotify…';
  try { clearTimeout(tSet); await api('PUT', `/api/sets/${s.id}`, { nome: s.nome, musicas: s.musicas }); const j = await api('POST', `/api/sets/${s.id}/spotify`); s.playlistUrl = j.playlistUrl; r.innerHTML = `Pronto: <a href="${esc(j.playlistUrl)}" target="_blank" rel="noopener">abrir “${esc(s.nome)}” no Spotify</a>. Ela foi criada como privada.`; }
  catch (e2) { r.textContent = e2.tratado ? '' : e2.message; }
  finally { b.disabled = false; }
});

/* ---------- conta ---------- */
$('#sair').addEventListener('click', async () => { await fetch('/auth/sair', { method: 'POST', credentials: 'same-origin' }); location.href = '/'; });

/* ---------- início ---------- */
addEventListener('hashchange', rota);
addEventListener('resize', () => { if (!$('#v-sets').hidden && setAtual) curva(setAtual.musicas.map(id => porId.get(id)).filter(Boolean)); });
(async () => {
  try { eu = await api('GET', '/api/eu'); }
  catch (e) { if (!e.tratado) { entrar(); avisar('Não deu para falar com o servidor. Recarregue a página.'); } return; }
  history.replaceState(null, '', '/' + location.hash);
  $('#abas').hidden = $('#conta').hidden = false;
  $('#quem').innerHTML = `${eu.imagem ? `<img src="${esc(eu.imagem)}" alt="">` : ''}<span>${esc(eu.nome)}</span>`;
  $('#quem img')?.addEventListener('error', e => e.target.remove());
  if (!eu.conectado) avisar('A autorização do Spotify venceu ou foi retirada.', true);
  desFiltro();
  try { await carregarBib(); sets = (await api('GET', '/api/sets')).sets; setAtual = sets[0] || null; } catch (e) { if (!e.tratado) avisar(e.message); }
  rota();
})();
})();
