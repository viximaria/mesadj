import { MongoClient, type Collection, type Db } from "mongodb";
import type { DadosMusica, EstadoOAuth, Musica, Repositorio, Sessao, SetDj, TokensSpotify, Usuario } from "./tipos.js";

export class RepositorioMongo implements Repositorio {
  private constructor(
    private readonly cliente: MongoClient,
    private readonly estados: Collection<EstadoOAuth>,
    private readonly usuarios: Collection<Usuario>,
    private readonly tokens: Collection<TokensSpotify>,
    private readonly sessoes: Collection<Sessao>,
    private readonly musicas: Collection<Musica>,
    private readonly sets: Collection<SetDj>,
  ) {}

  static async conectar(uri: string, banco: string): Promise<RepositorioMongo> {
    const cliente = new MongoClient(uri, { appName: "mesadj-servico-login" });
    await cliente.connect();
    const db: Db = cliente.db(banco);
    const r = new RepositorioMongo(
      cliente,
      db.collection("estados_oauth"),
      db.collection("usuarios"),
      db.collection("tokens_spotify"),
      db.collection("sessoes"),
      db.collection("musicas"),
      db.collection("sets"),
    );
    await r.criarIndices();
    return r;
  }

  private async criarIndices(): Promise<void> {
    // o próprio Mongo apaga estados de login esquecidos e sessões vencidas
    await this.estados.createIndex({ criadoEm: 1 }, { expireAfterSeconds: 600 });
    await this.sessoes.createIndex({ venceEm: 1 }, { expireAfterSeconds: 0 });
    await this.sessoes.createIndex({ usuarioId: 1 });
    await this.musicas.createIndex({ usuarioId: 1, adicionadaEm: -1 });
    await this.sets.createIndex({ usuarioId: 1, atualizadoEm: -1 });
  }

  fechar(): Promise<void> {
    return this.cliente.close();
  }

  async salvarEstado(e: EstadoOAuth) {
    await this.estados.insertOne(e);
  }
  async consumirEstado(state: string) {
    return this.estados.findOneAndDelete({ _id: state });
  }

  async salvarUsuario(u: Omit<Usuario, "criadoEm" | "atualizadoEm">) {
    const agora = new Date();
    await this.usuarios.updateOne(
      { _id: u._id },
      { $set: { nome: u.nome, imagem: u.imagem, atualizadoEm: agora }, $setOnInsert: { criadoEm: agora } },
      { upsert: true },
    );
  }
  buscarUsuario(id: string) {
    return this.usuarios.findOne({ _id: id });
  }

  async salvarTokens(t: TokensSpotify) {
    await this.tokens.replaceOne({ _id: t._id }, t, { upsert: true });
  }
  buscarTokens(usuarioId: string) {
    return this.tokens.findOne({ _id: usuarioId });
  }
  async apagarTokens(usuarioId: string) {
    await this.tokens.deleteOne({ _id: usuarioId });
  }

  async criarSessao(s: Sessao) {
    await this.sessoes.insertOne(s);
  }
  buscarSessao(hash: string) {
    return this.sessoes.findOne({ _id: hash, venceEm: { $gt: new Date() } });
  }
  async apagarSessao(hash: string) {
    await this.sessoes.deleteOne({ _id: hash });
  }
  async apagarSessoesDoUsuario(usuarioId: string) {
    await this.sessoes.deleteMany({ usuarioId });
  }

  async juntarMusicas(usuarioId: string, fonte: string, lista: DadosMusica[]) {
    if (!lista.length) return 0;
    const r = await this.musicas.bulkWrite(
      lista.map((m) => ({
        updateOne: {
          filter: { _id: `${usuarioId}:${m.spotifyId}` },
          update: {
            $set: { uri: m.uri, nome: m.nome, artistas: m.artistas, album: m.album, capa: m.capa, duracaoMs: m.duracaoMs },
            $addToSet: { fontes: fonte },
            $setOnInsert: {
              usuarioId,
              spotifyId: m.spotifyId,
              adicionadaEm: m.adicionadaEm,
              bpm: null,
              tom: null,
              energia: null,
              etiquetas: [],
              nota: "",
            },
          },
          upsert: true,
        },
      })),
      { ordered: false },
    );
    return r.upsertedCount;
  }
  listarMusicas(usuarioId: string) {
    return this.musicas.find({ usuarioId }).sort({ adicionadaEm: -1 }).toArray();
  }
  anotarMusica(usuarioId: string, spotifyId: string, a: Partial<Musica>) {
    return this.musicas.findOneAndUpdate({ _id: `${usuarioId}:${spotifyId}`, usuarioId }, { $set: a }, { returnDocument: "after" });
  }

  listarSets(usuarioId: string) {
    return this.sets.find({ usuarioId }).sort({ atualizadoEm: -1 }).toArray();
  }
  buscarSet(usuarioId: string, id: string) {
    return this.sets.findOne({ _id: id, usuarioId });
  }
  async salvarSet(s: SetDj) {
    await this.sets.replaceOne({ _id: s._id, usuarioId: s.usuarioId }, s, { upsert: true });
  }
  async apagarSet(usuarioId: string, id: string) {
    return (await this.sets.deleteOne({ _id: id, usuarioId })).deletedCount === 1;
  }
}
