# mesadj

Projeto de estudo de DJ em duas partes.

| Pasta | O que é |
|---|---|
| [`cabine/`](cabine) | **Minha cabine**: guia interativo de DJ que roda no navegador. Tem dois decks e mixer, oito transições com demonstração, treino de ouvido, estúdio para montar música e baixar em MP3, estilos e kit para a noite. É JavaScript puro, sem build. |
| [`servico-login/`](servico-login) | Microserviço em TypeScript com login no Spotify, MongoDB, biblioteca anotada com BPM, tom e energia, e sets que viram playlist. Veja o [README dele](servico-login/README.md). |

## Abrir a cabine

Não precisa instalar nada. Sirva a pasta e abra no navegador:

```bash
cd cabine
python3 -m http.server 8000
# abra http://127.0.0.1:8000
```

Fora do Claude, o que você monta fica salvo no próprio navegador, e o botão "Baixar em MP3" usa o download comum. A cabine também pode ser publicada como site estático, por exemplo no GitHub Pages.

Todos os sons da cabine são criados por código. Nenhuma gravação de terceiros está no repositório.
