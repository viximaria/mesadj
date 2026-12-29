# Serviço de login com Spotify

Microserviço em TypeScript que faz o login com o Spotify, guarda os dados no MongoDB e serve a tela de **Biblioteca** e **Sets** no visual da Minha cabine.

O que dá para fazer na tela:

- Entrar com o Spotify.
- Importar as músicas curtidas e as suas playlists.
- Anotar BPM, tom (Camelot), energia e etiquetas em cada música.
- Montar sets e ver a curva de energia e a dificuldade de cada passagem.
- Mandar o set de volta para o Spotify como playlist privada.

O serviço não toca nem mixa as músicas do Spotify. As regras do Spotify proíbem isso em apps próprios. Para mixar o catálogo, use o rekordbox, o Serato ou o djay.

## Como funciona o login

```
navegador ── /auth/login ──▶ serviço ── redireciona ──▶ Spotify (você autoriza)
navegador ◀── cookie de sessão ── serviço ◀── /auth/callback?code&state ── Spotify
```

1. **`/auth/login`**: cria um `state` e um verificador PKCE, guarda os dois no Mongo por 10 minutos, põe o `state` num cookie curto e manda você para o Spotify.
2. **`/auth/callback`**: confere se o `state` da URL é igual ao do cookie e ao do banco (cada um vale uma vez só). Depois troca o código pelos tokens, usando o Client Secret e o verificador PKCE.
3. **Os tokens do Spotify ficam só no servidor.** O banco guarda o access token e o refresh token cifrados com AES-256-GCM. O navegador nunca vê nenhum dos dois.
4. **Sessão própria.** O navegador recebe um cookie `HttpOnly` e `SameSite=Lax` com um token aleatório. O banco guarda só o hash dele.
5. **Renovação automática.** Antes de cada chamada, o serviço renova o access token se faltar menos de 1 minuto para vencer. Chamadas simultâneas esperam a mesma renovação. Se o Spotify recusar o token, o serviço renova e tenta de novo uma vez.
6. **Limite de 6 meses.** O refresh token vence 6 meses depois da autorização. Quando o Spotify responde `invalid_grant`, o serviço apaga os tokens e a tela mostra "Entrar de novo".
7. **Limite de chamadas.** Se o Spotify responder 429 pedindo até 10 segundos de espera, o serviço espera e tenta uma vez. Acima disso, avisa para tentar depois.

Outras proteções: os pedidos de escrita (`POST`, `PUT`, `PATCH`, `DELETE`) só são aceitos se vierem do próprio site. Há também Content Security Policy, limite de pedidos por minuto e validação de tudo que chega, com zod.

## Rodar sem Spotify e sem Mongo

```bash
npm install
npm run demo
```

Abre em http://127.0.0.1:3100 com um Spotify simulado de 60 músicas. Nada é salvo.

## Rodar de verdade

1. **App no Spotify.** Em https://developer.spotify.com/dashboard, crie um app com a Web API marcada.
   - Em *Redirect URIs*, cadastre exatamente `http://127.0.0.1:3000/auth/callback` para testar local, e o endereço do servidor (`https://.../auth/callback`) para produção.
   - Apps novos ficam no nível *Personal*, que permite até 5 usuários e exige Premium de quem criou o app. Em *User Management*, adicione o e-mail da sua conta do Spotify.
2. **Banco.** Crie um cluster grátis no MongoDB Atlas e copie a connection string.
3. **Configuração.**
   ```bash
   cp .env.example .env
   npm run chave        # cole o resultado em CHAVE_TOKENS
   ```
   Preencha o resto do `.env`.
4. **Rodar.**
   ```bash
   npm run dev          # desenvolvimento, recarrega sozinho
   npm run build && npm start   # produção
   ```
   Abra o endereço de `BASE_URL`. Use `127.0.0.1`, não `localhost`, senão o cookie e o callback não batem.

### Publicar (Render, Railway, Fly.io…)

- Build: `npm install && npm run build`. Start: `npm start`. Node 20 ou mais novo.
- Cadastre no servidor as mesmas variáveis do `.env`, com `BASE_URL` igual ao endereço HTTPS final.
- Cadastre `https://SEU-ENDERECO/auth/callback` no painel do Spotify.
- Com `BASE_URL` em HTTPS, os cookies passam a ser `Secure` sozinhos.

## Rotas

| Rota | O que faz |
|---|---|
| `GET /auth/login` | Começa o login |
| `GET /auth/callback` | Volta do Spotify |
| `POST /auth/sair` | Encerra a sessão deste navegador |
| `POST /auth/desconectar` | Apaga os tokens do Spotify e encerra todas as sessões |
| `GET /api/eu` | Nome, foto e se a autorização ainda vale |
| `GET /api/playlists` | Suas playlists; `minha: false` quer dizer que o Spotify não libera os itens |
| `POST /api/biblioteca/importar` | `{ "fonte": "curtidas" }` ou `{ "fonte": "playlist", "playlistId": "…" }` |
| `GET /api/biblioteca` | Suas músicas com as anotações |
| `PATCH /api/musicas/:id` | `bpm`, `tom` (1A a 12B), `energia` (1 a 10), `etiquetas`, `nota` |
| `GET/POST /api/sets` · `PUT/DELETE /api/sets/:id` | Sets |
| `POST /api/sets/:id/spotify` | Cria a playlist privada do set |
| `GET /saude` | Para o servidor checar se está de pé |

## Coleções no MongoDB

| Coleção | Conteúdo |
|---|---|
| `usuarios` | id do Spotify, nome, foto |
| `tokens_spotify` | access e refresh tokens **cifrados**, vencimento, permissões |
| `sessoes` | hash da sessão; somem sozinhas ao vencer |
| `estados_oauth` | `state` e verificador PKCE; somem em 10 minutos |
| `musicas` | dados do Spotify mais as suas anotações (reimportar não apaga as anotações) |
| `sets` | nome, ordem das músicas, link da playlist criada |

## Testes

```bash
npm test
```

Os testes cobrem o fluxo inteiro contra um Spotify simulado:
- recusa de `state` falso e de cancelamento;
- tokens cifrados;
- importação sem duplicar;
- validação dos dados;
- bloqueio de outro site;
- uma única renovação com chamadas simultâneas;
- espera no 429;
- criação da playlist na ordem;
- refresh token vencido;
- saída da sessão.
