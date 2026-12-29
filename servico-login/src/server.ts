import { criarApp } from "./app.js";
import { lerConfig } from "./config.js";
import { RepositorioMongo } from "./dados/mongo.js";

const c = lerConfig();
const repo = await RepositorioMongo.conectar(c.MONGODB_URI, c.MONGODB_DB);
const app = await criarApp(c, repo);

const parar = async () => {
  await app.close();
  await repo.fechar();
  process.exit(0);
};
process.on("SIGTERM", parar);
process.on("SIGINT", parar);

await app.listen({ port: c.PORT, host: c.HOST });
app.log.info(`Pronto. Abra ${c.BASE_URL} e confira se ${c.redirectUri} está cadastrado no app do Spotify.`);
