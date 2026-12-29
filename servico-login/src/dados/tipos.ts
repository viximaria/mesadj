/** Formato dos dados guardados. Os tokens do Spotify ficam sempre cifrados. */
export interface Usuario {
  _id: string; // id do Spotify
  nome: string;
  imagem: string | null;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface TokensSpotify {
  _id: string; // id do usuário
  access: string; // cifrado
  refresh: string; // cifrado
  venceEm: Date; // quando o access token vence
  escopos: string[];
  autorizadoEm: Date; // o refresh token vale 6 meses a partir daqui
}

export interface Sessao {
  _id: string; // sha256 do token da sessão (o token em si só existe no cookie)
  usuarioId: string;
  criadaEm: Date;
  venceEm: Date;
}

export interface EstadoOAuth {
  _id: string; // state
  verificador: string; // PKCE
  criadoEm: Date;
}

export type Tom = string; // Camelot: 1A a 12B

export interface Musica {
  _id: string; // `${usuarioId}:${spotifyId}`
  usuarioId: string;
  spotifyId: string;
  uri: string;
  nome: string;
  artistas: string[];
  album: string;
  capa: string | null;
  duracaoMs: number;
  adicionadaEm: Date;
  fontes: string[]; // "curtidas" ou o id da playlist
  // o que a DJ anota
  bpm: number | null;
  tom: Tom | null;
  energia: number | null;
  etiquetas: string[];
  nota: string;
}

export type Anotacao = Partial<Pick<Musica, "bpm" | "tom" | "energia" | "etiquetas" | "nota">>;

export interface SetDj {
  _id: string;
  usuarioId: string;
  nome: string;
  musicas: string[]; // spotifyIds, em ordem
  playlistUrl: string | null;
  criadoEm: Date;
  atualizadoEm: Date;
}

export type DadosMusica = Omit<Musica, "_id" | "usuarioId" | "bpm" | "tom" | "energia" | "etiquetas" | "nota" | "fontes" | "adicionadaEm"> & { adicionadaEm: Date };

/** Tudo que o serviço precisa do banco. O Mongo implementa; os testes usam uma versão em memória. */
export interface Repositorio {
  salvarEstado(e: EstadoOAuth): Promise<void>;
  consumirEstado(state: string): Promise<EstadoOAuth | null>;

  salvarUsuario(u: Omit<Usuario, "criadoEm" | "atualizadoEm">): Promise<void>;
  buscarUsuario(id: string): Promise<Usuario | null>;

  salvarTokens(t: TokensSpotify): Promise<void>;
  buscarTokens(usuarioId: string): Promise<TokensSpotify | null>;
  apagarTokens(usuarioId: string): Promise<void>;

  criarSessao(s: Sessao): Promise<void>;
  buscarSessao(hash: string): Promise<Sessao | null>;
  apagarSessao(hash: string): Promise<void>;
  apagarSessoesDoUsuario(usuarioId: string): Promise<void>;

  /** Insere ou atualiza o que vem do Spotify sem apagar as anotações. Devolve quantas eram novas. */
  juntarMusicas(usuarioId: string, fonte: string, lista: DadosMusica[]): Promise<number>;
  listarMusicas(usuarioId: string): Promise<Musica[]>;
  anotarMusica(usuarioId: string, spotifyId: string, a: Anotacao): Promise<Musica | null>;

  listarSets(usuarioId: string): Promise<SetDj[]>;
  buscarSet(usuarioId: string, id: string): Promise<SetDj | null>;
  salvarSet(s: SetDj): Promise<void>;
  apagarSet(usuarioId: string, id: string): Promise<boolean>;
}
