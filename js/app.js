lucide.createIcons();

let toastTimer;
function toast(msg, isErr = false) {
  const el = document.getElementById('toast-unico');
  el.textContent = msg;
  el.className = isErr ? 'err visivel' : 'visivel';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visivel'), 2200);
}

function floatFx(texto, e, isDmg = false) {
  const el = document.createElement('div');
  el.className = isDmg ? 'float-num dmg' : 'float-num';
  el.textContent = texto;
  el.style.left = (e ? e.clientX : window.innerWidth / 2) + 'px';
  el.style.top = (e ? e.clientY - 12 : window.innerHeight / 2) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 850);
}

function fmtNum(n) { return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : n; }

function atualizarUI() {
  const xpNec = g.nivel * 100;
  document.getElementById('hud-flag').src = FLAGS[g.uf];
  document.getElementById('hud-lvl').textContent = 'LVL ' + g.nivel;
  document.getElementById('r-en').textContent = g.energia;
  document.getElementById('r-rs').textContent = fmtNum(g.dinheiro);
  document.getElementById('r-min').textContent = g.minerio;
  document.getElementById('r-pet').textContent = g.petroleo;
  document.getElementById('r-tan').textContent = g.tanques;
  document.getElementById('r-ouro').textContent = g.ouro;

  document.getElementById('home-regiao').textContent = g.regiao;
  document.getElementById('home-estado').textContent = `${g.estado} • Imposto 15%`;
  document.getElementById('trab-sub').textContent = `${g.regiao} • Imposto Estadual 15%`;
  document.getElementById('trab-sal').textContent = 200 + g.educacao * 5;

  document.getElementById('arm-min').textContent = g.minerio;
  document.getElementById('arm-pet').textContent = g.petroleo;
  document.getElementById('arm-tan').textContent = g.tanques;
  document.getElementById('arm-ener').textContent = g.energetico;

  document.getElementById('perf-lvl').textContent = `Nível ${g.nivel} • ${g.xp} / ${xpNec} XP`;
  document.getElementById('perf-dano').textContent = g.dano.toLocaleString('pt-BR');
  document.getElementById('p-forca').textContent = g.forca;
  document.getElementById('p-edu').textContent = g.educacao;
  document.getElementById('p-res').textContent = g.resistencia;

  const tot = g.warAtk + g.warDef;
  const pAtk = Math.round((g.warAtk / tot) * 100);
  document.getElementById('w-atk').textContent = g.warAtk.toLocaleString('pt-BR');
  document.getElementById('w-def').textContent = g.warDef.toLocaleString('pt-BR');
  document.getElementById('wb-atk').style.width = pAtk + '%';
  document.getElementById('wb-atk').textContent = pAtk + '%';
  document.getElementById('wb-def').style.width = (100 - pAtk) + '%';
  document.getElementById('wb-def').textContent = (100 - pAtk) + '%';
}

function addXP(v) {
  g.xp += v;
  if (g.xp >= g.nivel * 100) {
    g.xp -= g.nivel * 100;
    g.nivel++;
    g.energia = g.energiaMax;
    toast(`PROMOÇÃO! Nível ${g.nivel} alcançado!`);
  }
}

// LOOP EM TEMPO REAL
let regSec = 30;
setInterval(() => {
  if (g.energia < g.energiaMax) {
    regSec--;
    if (regSec <= 0) { g.energia = Math.min(g.energiaMax, g.energia + 10); regSec = 30; salvar(); }
    document.getElementById('hud-regen').textContent = `+10 em ${regSec}s`;
  } else {
    document.getElementById('hud-regen').textContent = '200/200';
  }
  if (g.warSec > 0) g.warSec--;
  const h = String(Math.floor(g.warSec / 3600)).padStart(2,'0');
  const m = String(Math.floor((g.warSec % 3600) / 60)).padStart(2,'0');
  const s = String(g.warSec % 60).padStart(2,'0');
  document.getElementById('war-timer').textContent = `${h}:${m}:${s}`;
}, 1000);

// MAPA
let mapaOk = false, mapa;
const regioes = [
  { id: 1, nome: 'Zona da Mata', estado: 'Minas Gerais', uf: 'MG', lat: -21.13, lng: -42.36, rec: 'Minério', imp: '15%', mor: '92%' },
  { id: 2, nome: 'Vale do Paraíba', estado: 'São Paulo', uf: 'SP', lat: -23.18, lng: -45.88, rec: 'Indústria', imp: '12%', mor: '80%' },
  { id: 3, nome: 'Norte Fluminense', estado: 'Rio de Janeiro', uf: 'RJ', lat: -21.76, lng: -41.32, rec: 'Petróleo', imp: '18%', mor: '85%' },
  { id: 4, nome: 'Recôncavo Baiano', estado: 'Bahia', uf: 'BA', lat: -12.97, lng: -38.50, rec: 'Petróleo', imp: '14%', mor: '88%' },
  { id: 5, nome: 'Manaus', estado: 'Amazonas', uf: 'AM', lat: -3.11, lng: -60.02, rec: 'Ouro', imp: '10%', mor: '95%' }
];
let regSel = regioes[0];

function abrirAba(nome) {
  document.querySelectorAll('.aba').forEach(a => a.classList.remove('ativa'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('ativo'));
  document.getElementById('aba-' + nome).classList.add('ativa');
  document.getElementById('nb-' + nome).classList.add('ativo');
  if (nome === 'mapas') {
    if (!mapaOk) {
      mapa = L.map('mapa', { zoomControl: false }).setView([-14.5, -50], 4);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png', { maxZoom: 10, minZoom: 3 }).addTo(mapa);
      regioes.forEach(r => {
        const ic = L.divIcon({
          className: '',
          html: `<div class="pin-con"><img class="flag" src="${FLAGS[r.uf]}">${r.nome}</div>`,
          iconSize: [140, 26], iconAnchor: [70, 13]
        });
        L.marker([r.lat, r.lng], { icon: ic }).addTo(mapa).on('click', () => abrirGaveta(r.id));
      });
      mapa.on('click', fecharGaveta);
      mapaOk = true;
    } else { setTimeout(() => mapa.invalidateSize(), 100); }
  }
}

function abrirGaveta(id) {
  regSel = regioes.find(r => r.id === id);
  document.getElementById('gm-flag').src = FLAGS[regSel.uf];
  document.getElementById('gm-nome').textContent = regSel.nome;
  document.getElementById('gm-estado').textContent = regSel.estado.toUpperCase();
  document.getElementById('gm-rec').textContent = regSel.rec;
  document.getElementById('gm-imp').textContent = regSel.imp;
  document.getElementById('gm-mor').textContent = regSel.mor;
  document.getElementById('gaveta-mapa').classList.add('aberta');
}
function fecharGaveta() { document.getElementById('gaveta-mapa').classList.remove('aberta'); }
function viajarRegiao() {
  g.regiao = regSel.nome; g.estado = regSel.estado; g.uf = regSel.uf;
  salvar(); fecharGaveta(); vibrar(20); toast(`Deslocado para ${regSel.nome}!`);
}
function atacarRegiao() { fecharGaveta(); abrirAba('guerras'); toast(`Frente aberta contra ${regSel.nome}!`); }

// AÇÕES JOGÁVEIS
function trabalhar(tipo, e) {
  if (g.energia < 10) return toast('Sem energia! Use um Energético na Bolsa.', true);
  const sal = tipo === 'minerio' ? (200 + g.educacao * 5) : 200;
  g.energia -= 10; g.dinheiro += sal;
  if (tipo === 'minerio') g.minerio += 15; else g.petroleo += 10;
  addXP(25); salvar(); vibrar(15); floatFx(`+${sal} R$`, e);
}

function lutar(lado, e) {
  if (g.energia < 10) return toast('Energia insuficiente!', true);
  let dmg = (g.forca * 35) + Math.floor(Math.random() * 50);
  if (g.tanques > 0) { dmg += 150; g.tanques--; }
  g.energia -= 10; g.dano += dmg;
  if (lado === 'atk') g.warAtk += dmg; else g.warDef += dmg;
  addXP(30); salvar(); vibrar(30); floatFx(`-${dmg} DMG`, e, true);
}

function vender(tipo, preco, e) {
  if (g[tipo] <= 0) return toast('Sem estoque para vender.', true);
  const tot = g[tipo] * preco;
  g.dinheiro += tot; g[tipo] = 0; salvar(); vibrar(15); floatFx(`+${tot} R$`, e);
}
function comprar(tipo, preco) {
  if (g.dinheiro < preco) return toast('Dinheiro insuficiente.', true);
  g.dinheiro -= preco; g[tipo]++; salvar(); vibrar(15); toast('Compra realizada!');
}
function usarEnergetico() {
  if (g.energetico <= 0) return toast('Sem energéticos.', true);
  g.energetico--; g.energia = Math.min(g.energiaMax, g.energia + 50);
  salvar(); vibrar(20); toast('+50 Energia restaurada!');
}
function treinar(attr) {
  if (g.dinheiro < 500) return toast('Precisa de 500 R$.', true);
  g.dinheiro -= 500; g[attr]++; salvar(); vibrar(15); toast(`${attr.toUpperCase()} subiu para ${g[attr]}!`);
}
function ganharOuro() { g.ouro += 50; salvar(); toast('+50 Ouro creditados!'); }

function trocarFoto(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = ev => { localStorage.setItem('op_avatar', ev.target.result); aplicarFoto(ev.target.result); toast('Foto atualizada!'); };
  r.readAsDataURL(f);
}
function aplicarFoto(url) { document.getElementById('perf-avatar').innerHTML = `<img src="${url}" style="width:100%;height:100%;object-fit:cover;" />`; }
const av = localStorage.getItem('op_avatar'); if (av) aplicarFoto(av);

// CHAT
let canal = 'br';
const chats = {
  br: [
    { u: 'Cmdt. Silva', uf: 'MG', tag: 'GOV', h: '17:40', t: 'Fábricas de minério na Zona da Mata abertas com imposto de 15%.', of: true },
    { u: 'Vargas_SP', uf: 'SP', tag: 'PARTIDO', h: '17:42', t: 'Reforços necessários no Vale do Paraíba agora!', of: false }
  ],
  estado: [{ u: 'Min. Defesa', uf: 'MG', tag: 'MG', h: '17:35', t: 'Mantenham tanques prontos para defesa estadual.', of: true }],
  bloco: [{ u: 'Sistema', uf: 'BR', tag: 'INFO', h: '17:00', t: 'Seu Estado ainda não integra um Bloco.', of: false }]
};
function renderChat() {
  const el = document.getElementById('chat-lista'); el.innerHTML = '';
  chats[canal].forEach(m => {
    el.innerHTML += `
      <div class="msg-bolha ${m.of ? 'of' : ''}">
        <div class="msg-head">
          <img class="flag" src="${FLAGS[m.uf]}">
          <span class="msg-user">${m.u}</span>
          <span class="msg-tag">${m.tag}</span>
          <span class="msg-time">${m.h}</span>
        </div>
        <div class="msg-txt">${m.t}</div>
      </div>`;
  });
  el.scrollTop = el.scrollHeight;
}
function trocarCanal(c, btn) {
  canal = c;
  document.querySelectorAll('.chat-tab').forEach(b => b.classList.remove('ativo'));
  btn.classList.add('ativo'); renderChat();
}
function enviarChat() {
  const inp = document.getElementById('chat-input'); const txt = inp.value.trim(); if (!txt) return;
  const now = new Date(); const h = String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0');
  chats[canal].push({ u: '[PRN] Nunes', uf: g.uf, tag: 'LVL ' + g.nivel, h, t: txt, of: false });
  inp.value = ''; renderChat();
}

// ARTIGOS
const artigos = [
  { id: 1, uf: 'MG', of: true, autor: 'Gabinete MG', h: '17:10', tit: 'DECRETO 01: Imposto Industrial em 15%', txt: 'Medida visa atrair operários para a Zona da Mata.', v: 24, ok: false },
  { id: 2, uf: 'RJ', of: false, autor: 'Gazeta Tática', h: '16:30', tit: 'Petróleo no Norte Fluminense em alta', txt: 'Cotação na Bolsa subiu para 30 R$ por unidade.', v: 15, ok: false }
];
function renderArtigos() {
  const el = document.getElementById('lista-artigos'); el.innerHTML = '';
  artigos.forEach(a => {
    el.innerHTML += `
      <div class="card-con" style="${a.of ? 'border-color:var(--ouro);' : ''}">
        <div style="display:flex; justify-content:space-between; gap:10px; align-items:flex-start;">
          <div>
            <div style="font-size:10px; color:var(--texto-sec); margin-bottom:4px; display:flex; align-items:center; gap:5px;">
              <img class="flag" src="${FLAGS[a.uf]}">
              ${a.of ? '<strong style="color:var(--ouro);">OFICIAL</strong> •' : ''}
              <span>${a.autor}</span> • <span>${a.h}</span>
            </div>
            <div class="exo" style="font-weight:800; font-size:15px; margin-bottom:4px;">${a.tit}</div>
            <div style="font-size:12px; color:#cde2ee;">${a.txt}</div>
          </div>
          <button class="btn ${a.ok ? 'btn-verde' : 'btn-ciano'} btn-sm" onclick="votarArt(${a.id})">+${a.v}</button>
        </div>
      </div>`;
  });
}
function toggleFormArt() { const f = document.getElementById('form-art'); f.style.display = f.style.display === 'flex' ? 'none' : 'flex'; }
function votarArt(id) { const a = artigos.find(x => x.id === id); a.ok = !a.ok; a.v += a.ok ? 1 : -1; renderArtigos(); }
function publicarArtigo() {
  const t = document.getElementById('art-tit').value.trim(), c = document.getElementById('art-txt').value.trim();
  if (!t || !c) return toast('Preencha título e texto.', true);
  artigos.unshift({ id: Date.now(), uf: g.uf, of: false, autor: '[PRN] Nunes', h: 'Agora', tit: t, txt: c, v: 1, ok: true });
  document.getElementById('art-tit').value = ''; document.getElementById('art-txt').value = '';
  toggleFormArt(); renderArtigos(); toast('Artigo publicado!');
}

atualizarUI(); renderChat(); renderArtigos();