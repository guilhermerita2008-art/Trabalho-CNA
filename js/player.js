// Repertório: cole um link e o site busca nome e artista.
// Aceita YouTube, Spotify e arquivos de áudio (.mp3, .wav, .ogg, .m4a).
// As músicas fixas ficam em data/musicas.json (o site pode gravar lá via GitHub).

const CH_BIBLIOTECA = 'ritmovivo:biblioteca';
const CH_REPERTORIO = 'ritmovivo:repertorio';
const CH_GITHUB = 'ritmovivo:github';
const ARQUIVO_MUSICAS = 'data/musicas.json';

const el = {
  form: document.querySelector('#form-musica'),
  link: document.querySelector('#musica-link'),
  titulo: document.querySelector('#musica-titulo'),
  artista: document.querySelector('#musica-artista'),
  aviso: document.querySelector('#aviso'),
  biblioteca: document.querySelector('#biblioteca'),
  bibliotecaVazia: document.querySelector('#biblioteca-vazia'),
  repertorio: document.querySelector('#repertorio'),
  vazio: document.querySelector('#vazio'),
  audio: document.querySelector('#audio'),
  quadro: document.querySelector('#quadro'),
  agora: document.querySelector('#agora'),
  areaCodigo: document.querySelector('#area-codigo'),
  codigo: document.querySelector('#codigo'),
  formGithub: document.querySelector('#form-github'),
  ghRepo: document.querySelector('#gh-repo'),
  ghToken: document.querySelector('#gh-token'),
  ghAviso: document.querySelector('#gh-aviso'),
};

let fixas = [];                          // músicas salvas no código (data/musicas.json)
let biblioteca = ler(CH_BIBLIOTECA);     // músicas salvas só neste navegador
let repertorio = ler(CH_REPERTORIO);     // ids na ordem de reprodução
let atual = -1;                          // posição em "repertorio" que está tocando

/* ---------- armazenamento (navegador) ---------- */
function ler(chave) {
  try { return JSON.parse(localStorage.getItem(chave)) || []; } catch { return []; }
}
function lerObjeto(chave) {
  try { return JSON.parse(localStorage.getItem(chave)) || null; } catch { return null; }
}
function gravar(chave, valor) { localStorage.setItem(chave, JSON.stringify(valor)); }

function todas() {
  return [...fixas, ...biblioteca.filter((b) => !fixas.some((x) => x.id === b.id))];
}
function buscar(id) { return todas().find((m) => m.id === id); }
function ehFixa(id) { return fixas.some((x) => x.id === id); }

/* ---------- interpretar o link ---------- */
function embedYoutube(id) {
  return id && /^[\w-]{11}$/.test(id)
    ? { origem: 'youtube', tipo: 'iframe', src: `https://www.youtube.com/embed/${id}?autoplay=1`, altura: 315 }
    : null;
}

function interpretarLink(texto) {
  let u;
  try { u = new URL(String(texto).trim()); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.replace(/^(www|m)\./, '');

  if (host === 'youtu.be') return embedYoutube(u.pathname.slice(1));
  if (host === 'youtube.com' || host === 'music.youtube.com') {
    if (u.pathname === '/watch') return embedYoutube(u.searchParams.get('v'));
    const m = u.pathname.match(/^\/(embed|shorts)\/([\w-]{11})/);
    if (m) return embedYoutube(m[2]);
  }
  if (host === 'open.spotify.com') {
    const m = u.pathname.match(/\/track\/(\w+)/);
    if (m) return { origem: 'spotify', tipo: 'iframe', src: `https://open.spotify.com/embed/track/${m[1]}`, altura: 152 };
  }
  if (/\.(mp3|wav|ogg|m4a)$/i.test(u.pathname)) return { origem: 'audio', tipo: 'audio', src: u.href };
  return null;
}

/* ---------- buscar nome e artista a partir do link ---------- */
async function buscarDados(texto) {
  const midia = interpretarLink(texto);
  if (!midia) return null;

  if (midia.origem === 'audio') {
    const arquivo = decodeURIComponent(new URL(texto).pathname.split('/').pop() || '');
    return { titulo: arquivo.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim(), artista: '' };
  }

  const base = midia.origem === 'spotify'
    ? 'https://open.spotify.com/oembed?url='
    : 'https://www.youtube.com/oembed?format=json&url=';
  try {
    const resposta = await fetch(base + encodeURIComponent(texto.trim()));
    if (!resposta.ok) return null;
    const d = await resposta.json();
    return {
      titulo: String(d.title || '').trim(),
      artista: String(d.author_name || '').replace(/\s*-\s*Topic$/i, '').trim(),
    };
  } catch { return null; }
}

async function preencherCampos() {
  const url = el.link.value.trim();
  if (!interpretarLink(url)) return null;
  el.aviso.textContent = 'Buscando nome e artista...';
  const dados = await buscarDados(url);
  if (!dados || !dados.titulo) {
    el.aviso.textContent = 'Não consegui buscar os dados desse link. Digite o nome e o artista.';
    return null;
  }
  el.titulo.value = dados.titulo;
  el.artista.value = dados.artista;
  el.aviso.textContent = dados.artista
    ? 'Nome e artista encontrados. Confira e clique em Adicionar música.'
    : 'Nome encontrado. Não achei o artista, digite se quiser.';
  return dados;
}

/* ---------- listas na tela ---------- */
function rotulo(m) { return m.artista ? `${m.titulo} - ${m.artista}` : m.titulo; }

function criarItem(texto, botoes) {
  const li = document.createElement('li');
  li.className = 'lista-faixas__item';
  const nome = document.createElement('span');
  nome.className = 'lista-faixas__nome';
  nome.textContent = texto;
  li.append(nome);
  botoes.forEach(({ rotulo: r, acao }) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--outline btn--small';
    b.textContent = r;
    b.addEventListener('click', acao);
    li.append(b);
  });
  return li;
}

function mostrarBiblioteca() {
  const lista = todas();
  el.biblioteca.replaceChildren(...lista.map((m) => {
    const botoes = [{ rotulo: 'Adicionar ao repertório', acao: () => adicionar(m.id) }];
    if (!ehFixa(m.id)) botoes.push({ rotulo: 'Excluir', acao: () => excluir(m.id) });
    return criarItem(rotulo(m), botoes);
  }));
  el.bibliotecaVazia.hidden = lista.length > 0;
}

function mostrarRepertorio() {
  el.repertorio.replaceChildren(...repertorio.map((id, i) => {
    const li = criarItem(rotulo(buscar(id)), [{ rotulo: 'Remover', acao: () => remover(i) }]);
    if (i === atual) li.classList.add('is-playing');
    li.querySelector('.lista-faixas__nome').addEventListener('click', () => tocar(i));
    return li;
  }));
  el.vazio.hidden = repertorio.length > 0;
}

/* ---------- ações do player ---------- */
function parar() {
  el.audio.pause();
  el.audio.removeAttribute('src');
  el.audio.hidden = true;
  el.quadro.removeAttribute('src');
  el.quadro.hidden = true;
  atual = -1;
  el.agora.textContent = 'Nenhuma faixa selecionada';
}

function adicionar(id) {
  repertorio.push(id);
  gravar(CH_REPERTORIO, repertorio);
  mostrarRepertorio();
  if (atual === -1) tocar(repertorio.length - 1);
}

function remover(i) {
  repertorio.splice(i, 1);
  if (i === atual) parar();
  else if (i < atual) atual--;
  gravar(CH_REPERTORIO, repertorio);
  mostrarRepertorio();
}

function excluir(id) {
  biblioteca = biblioteca.filter((m) => m.id !== id);
  gravar(CH_BIBLIOTECA, biblioteca);
  const tocando = atual >= 0 ? repertorio[atual] : null;
  repertorio = repertorio.filter((x) => x !== id);
  gravar(CH_REPERTORIO, repertorio);
  if (tocando === id) parar(); else atual = repertorio.indexOf(tocando);
  mostrarBiblioteca();
  mostrarRepertorio();
}

function tocar(i) {
  if (!repertorio.length) return;
  atual = (i + repertorio.length) % repertorio.length;
  const m = buscar(repertorio[atual]);
  const midia = interpretarLink(m.url);
  if (!midia) { el.agora.textContent = 'Link inválido nesta música.'; return; }

  if (midia.tipo === 'audio') {
    el.quadro.removeAttribute('src');
    el.quadro.hidden = true;
    el.audio.hidden = false;
    el.audio.src = midia.src;
    el.audio.play();
  } else {
    el.audio.pause();
    el.audio.hidden = true;
    el.quadro.height = midia.altura;
    el.quadro.src = midia.src;
    el.quadro.hidden = false;
  }
  el.agora.textContent = `Tocando: ${rotulo(m)}`;
  mostrarRepertorio();
}

/* ---------- salvar no GitHub (arquivo data/musicas.json) ---------- */
function paraBase64(texto) {
  let bin = '';
  new TextEncoder().encode(texto).forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}
function deBase64(b64) {
  const bin = atob(b64.replace(/\n/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

async function salvarNoGithub(musica) {
  const cfg = lerObjeto(CH_GITHUB);
  if (!cfg || !cfg.repo || !cfg.token) return false;

  const url = `https://api.github.com/repos/${cfg.repo}/contents/${ARQUIVO_MUSICAS}`;
  const cabecalho = { Authorization: `Bearer ${cfg.token}`, Accept: 'application/vnd.github+json' };

  let lista = [];
  let sha;
  const atualResp = await fetch(url, { headers: cabecalho, cache: 'no-store' });
  if (atualResp.ok) {
    const dados = await atualResp.json();
    sha = dados.sha;
    lista = JSON.parse(deBase64(dados.content));
  } else if (atualResp.status !== 404) {
    throw new Error(`o GitHub respondeu ${atualResp.status}`);
  }

  if (!lista.some((m) => m.id === musica.id)) lista.push(musica);
  const corpo = {
    message: `Adiciona música: ${musica.titulo}`,
    content: paraBase64(`${JSON.stringify(lista, null, 2)}\n`),
  };
  if (sha) corpo.sha = sha;

  const envio = await fetch(url, {
    method: 'PUT',
    headers: { ...cabecalho, 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  if (!envio.ok) throw new Error(`o GitHub respondeu ${envio.status}`);
  return true;
}

/* ---------- eventos ---------- */
el.link.addEventListener('change', preencherCampos);
el.link.addEventListener('paste', () => setTimeout(preencherCampos, 0));

el.form.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const url = el.link.value.trim();
  if (!interpretarLink(url)) {
    el.aviso.textContent = 'Link não reconhecido. Use um link do YouTube, do Spotify ou de um arquivo .mp3.';
    return;
  }
  if (!el.titulo.value.trim()) await preencherCampos();
  const titulo = el.titulo.value.trim();
  if (!titulo) {
    el.aviso.textContent = 'Digite o nome da música.';
    el.titulo.focus();
    return;
  }

  const musica = { id: `u${Date.now()}`, titulo, artista: el.artista.value.trim(), url };
  el.aviso.textContent = 'Salvando...';
  try {
    if (await salvarNoGithub(musica)) {
      fixas.push(musica);
      el.aviso.textContent = `"${titulo}" foi salva no código do GitHub. O site publicado pode levar alguns minutos para atualizar.`;
    } else {
      biblioteca.push(musica);
      gravar(CH_BIBLIOTECA, biblioteca);
      el.aviso.textContent = `"${titulo}" foi salva só neste navegador.`;
    }
  } catch (erro) {
    biblioteca.push(musica);
    gravar(CH_BIBLIOTECA, biblioteca);
    el.aviso.textContent = `Não consegui salvar no GitHub (${erro.message}). A música ficou salva só neste navegador.`;
  }
  el.form.reset();
  mostrarBiblioteca();
});

el.formGithub.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const repo = el.ghRepo.value.trim();
  const token = el.ghToken.value.trim();
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !token) {
    el.ghAviso.textContent = 'Preencha o repositório no formato usuario/repositorio e o token.';
    return;
  }
  gravar(CH_GITHUB, { repo, token });
  el.ghToken.value = '';
  el.ghAviso.textContent = 'Configuração salva neste navegador.';
});
document.querySelector('#gh-remover').addEventListener('click', () => {
  localStorage.removeItem(CH_GITHUB);
  el.ghToken.value = '';
  el.ghAviso.textContent = 'Token removido deste navegador.';
});

document.querySelector('#proxima').addEventListener('click', () => tocar(atual + 1));
document.querySelector('#anterior').addEventListener('click', () => tocar(atual - 1));
document.querySelector('#limpar').addEventListener('click', () => {
  parar();
  repertorio = [];
  gravar(CH_REPERTORIO, repertorio);
  mostrarRepertorio();
});
// Só arquivos de áudio avisam quando terminam; YouTube e Spotify usam o botão "Próxima".
el.audio.addEventListener('ended', () => { if (atual < repertorio.length - 1) tocar(atual + 1); });

document.querySelector('#gerar-codigo').addEventListener('click', () => {
  el.codigo.value = JSON.stringify(todas(), null, 2);
  el.areaCodigo.hidden = false;
});
document.querySelector('#copiar-codigo').addEventListener('click', async () => {
  el.codigo.select();
  try { await navigator.clipboard.writeText(el.codigo.value); } catch { document.execCommand('copy'); }
});

/* ---------- painel do GitHub: só aparece em repertorio.html#admin ---------- */
const painelAdmin = document.querySelector('#painel-admin');
function mostrarPainelAdmin() {
  if (!painelAdmin) return;
  painelAdmin.hidden = location.hash !== '#admin';
  if (!painelAdmin.hidden) painelAdmin.open = true;
}
mostrarPainelAdmin();
window.addEventListener('hashchange', mostrarPainelAdmin);

/* ---------- início ---------- */
async function iniciar() {
  const cfg = lerObjeto(CH_GITHUB);
  if (cfg && cfg.repo) el.ghRepo.value = cfg.repo;
  try {
    const resposta = await fetch(ARQUIVO_MUSICAS, { cache: 'no-store' });
    if (resposta.ok) fixas = await resposta.json();
  } catch { /* abrindo direto do arquivo: segue sem as músicas fixas */ }
  repertorio = repertorio.filter((id) => buscar(id));
  mostrarBiblioteca();
  mostrarRepertorio();
}
iniciar();
