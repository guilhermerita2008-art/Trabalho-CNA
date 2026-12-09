# Ritmo Vivo

Site de músicas feito com HTML5 semântico, CSS e um pouco de JavaScript. Os rankings vêm do Spotify Wrapped 2026 (Brasil).

## Páginas
| Arquivo | Conteúdo |
|---|---|
| `index.html` | Início: destaque, álbuns da semana, playlist |
| `artistas.html` | Top 10 artistas |
| `albuns.html` | Top 10 álbuns e top 10 músicas |
| `generos.html` | Guia de gêneros (funk, sertanejo, pagode, pop) |
| `contato.html` | Formulário de contato |

## Estrutura de arquivos
```
ritmo-vivo/
├── index.html
├── artistas.html
├── albuns.html
├── generos.html
├── contato.html
├── css/style.css     # variáveis, base, layout, componentes
├── js/main.js        # menu responsivo e formulário de contato
├── js/player.js      # repertório e player
├── data/musicas.json # músicas fixas do repertório
├── assets/           # imagens (reservado)
└── README.md
```

## Tags semânticas usadas
`header`, `nav`, `main`, `section`, `article`, `aside`, `figure`, `figcaption`, `footer`, `address`, `time`, `table` (`caption`, `thead`, `tbody`), `form`, `fieldset`, `label`.

## Padrão de classes (BEM)
`bloco__elemento--modificador`. Exemplos: `.site-header__logo`, `.main-nav__link`, `.card__title`, `.btn--primary`, `.cover--a`.

## Como rodar
Abra o `index.html` no navegador. Não precisa instalar nada.

## Publicar no GitHub
```bash
git init
git add .
git commit -m "Primeira versão do site Ritmo Vivo"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/ritmo-vivo.git
git push -u origin main
```
Para colocar no ar: *Settings > Pages > Deploy from a branch > main*.
