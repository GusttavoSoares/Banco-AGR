import { executar } from "../src/config/database.js";

async function testar() {
  try {
    const resultado = await executar(`
      SELECT json_build_object(
        'database', current_database(),
        'usuario', current_user,
        'schema', current_schema(),
        'servidor', inet_server_addr()::text
      );
    `);

    console.log("Conexão confirmada:");
    console.log(resultado);

  } catch (erro) {
    console.error("Erro:", erro);
  }
}

testar();