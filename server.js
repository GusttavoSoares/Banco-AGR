import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { executar, BancoError } from "./banco.js";
import { modelos } from "./modelo.js";
import { consultas, CARREGAR, SAUDE } from "./consultas.js";

class Erro extends Error {
  constructor(message, status = 422) {
    super(message);
    this.status = status;
  }
}

function campoValor(field, value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    if (field.required) {
      throw new Erro(
        field.label + ": campo obrigatório."
      );
    }

    return null;
  }

  if (
    field.type === "integer" ||
    field.type === "number"
  ) {
    if (
      !["string", "number"].includes(typeof value) ||
      String(value).trim() === ""
    ) {
      throw new Erro(
        field.label + ": número inválido."
      );
    }

    const n = Number(value);

    if (
      !Number.isFinite(n) ||
      (
        field.type === "integer" &&
        (
          !Number.isInteger(n) ||
          n < -2147483648 ||
          n > 2147483647
        )
      )
    ) {
      throw new Erro(
        field.label + ": número inválido."
      );
    }

    return n;
  }

  if (field.type === "boolean") {
    if (value === true || value === "true") {
      return true;
    }

    if (value === false || value === "false") {
      return false;
    }

    throw new Erro(
      field.label + ": selecione Sim ou Não."
    );
  }

  if (
    typeof value !== "string" ||
    value.includes("\0")
  ) {
    throw new Erro(
      field.label + ": texto inválido."
    );
  }

  if (field.type === "date") {
    const d = new Date(value + "T00:00:00Z");

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      Number.isNaN(d.getTime()) ||
      d.toISOString().slice(0, 10) !== value
    ) {
      throw new Erro(
        field.label + ": data inválida."
      );
    }

    return value;
  }

  if (field.max && value.length > field.max) {
    throw new Erro(
      field.label +
      ": use até " +
      field.max +
      " caracteres."
    );
  }

  if (
    field.choices &&
    !field.choices.includes(value)
  ) {
    throw new Erro(
      field.label + ": opção inválida."
    );
  }

  return value;
}

export function validar(modelo, body) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new Erro("Envie um objeto JSON.");
  }

  const result = {};

  for (const name of Object.keys(body)) {
    if (
      !modelo.fields.some(
        field => field.name === name
      )
    ) {
      throw new Erro(
        "Campo inexistente na tabela: " + name
      );
    }
  }

  for (const field of modelo.fields) {
    result[field.name] = campoValor(
      field,
      body[field.name]
    );
  }

  return result;
}

async function corpo(req) {
  const chunks = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;

    if (size > 1000000) {
      throw new Erro(
        "Requisição muito grande.",
        413
      );
    }

    chunks.push(chunk);
  }

  try {
    return JSON.parse(
      Buffer.concat(chunks).toString("utf8")
    );
  } catch {
    throw new Erro("JSON inválido.", 400);
  }
}

const arquivos = {
  "/": [
    "./public/index.html",
    "text/html; charset=utf-8"
  ],

  "/app.js": [
    "./public/app.js",
    "text/javascript; charset=utf-8"
  ],

  "/styles.css": [
    "./public/styles.css",
    "text/css; charset=utf-8"
  ],

  "/modelo.js": [
    "./modelo.js",
    "text/javascript; charset=utf-8"
  ]
};

export function criarServidor(run = executar) {
  return createServer(async (req, res) => {
    const enviar = (value, status = 200) => {
      res.writeHead(status, {
        "Content-Type":
          "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      });

      res.end(JSON.stringify(value));
    };

    try {
      const host = req.headers.host || "";

      if (
        !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
      ) {
        throw new Erro(
          "Host não permitido.",
          403
        );
      }

      const url = new URL(
        req.url,
        "http://" + host
      );

      const method = req.method;

      if (url.pathname.startsWith("/api/")) {
        if (method !== "GET") {
          if (
            req.headers.origin &&
            req.headers.origin !== url.origin
          ) {
            throw new Erro(
              "Origem não permitida.",
              403
            );
          }

          if (
            !(req.headers["content-type"] || "")
              .includes("application/json")
          ) {
            throw new Erro(
              "Envie JSON.",
              415
            );
          }
        }

        const [resource, ...ids] = url.pathname
          .slice(5)
          .split("/")
          .filter(Boolean)
          .map(decodeURIComponent);

        if (
          method === "GET" &&
          resource === "dados"
        ) {
          return enviar(
            await run(CARREGAR)
          );
        }

        if (
          method === "GET" &&
          resource === "saude"
        ) {
          return enviar(
            await run(SAUDE)
          );
        }

        if (!Object.hasOwn(modelos, resource)) {
          throw new Erro(
            "Rota não encontrada.",
            404
          );
        }

        const model = modelos[resource];
        const sql = consultas[resource];
        const values = {};

        if (ids.length) {
          if (
            ids.length !== model.keys.length
          ) {
            throw new Erro(
              "Chave incompleta.",
              400
            );
          }

          model.keys.forEach((key, index) => {
            const field = model.fields.find(
              field => field.name === key
            );

            values[key] = campoValor(
              field,
              ids[index]
            );
          });
        }

        if (method === "GET") {
          const result = await run(
            ids.length
              ? sql.buscar
              : sql.listar,
            values
          );

          if (ids.length && !result) {
            throw new Erro(
              "Registro não encontrado.",
              404
            );
          }

          return enviar(result);
        }

        if (
          method === "POST" &&
          !ids.length
        ) {
          const body = validar(
            model,
            await corpo(req)
          );

          const result = await run(
            sql.inserir,
            body,
            { transaction: true }
          );

          return enviar(result, 201);
        }

        if (
          method === "PUT" &&
          ids.length
        ) {
          const body = validar(
            model,
            await corpo(req)
          );

          const mudouChave = model.keys.some(
            key =>
              String(body[key]).trim() !==
              String(values[key]).trim()
          );

          if (mudouChave) {
            throw new Erro(
              "A chave primária não pode ser alterada."
            );
          }

          const result = await run(
            sql.atualizar,
            body,
            { transaction: true }
          );

          if (!result) {
            throw new Erro(
              "Registro não encontrado.",
              404
            );
          }

          return enviar(result);
        }

        if (
          method === "DELETE" &&
          ids.length
        ) {
          const result = await run(
            sql.excluir,
            values,
            { transaction: true }
          );

          if (!result) {
            throw new Erro(
              "Registro não encontrado.",
              404
            );
          }

          return enviar({ ok: true });
        }

        throw new Erro(
          "Operação não permitida.",
          405
        );
      }

      const file = arquivos[url.pathname];

      if (
        !file ||
        !["GET", "HEAD"].includes(method)
      ) {
        throw new Erro(
          "Página não encontrada.",
          404
        );
      }

      const bytes = await readFile(
        new URL(file[0], import.meta.url)
      );

      res.writeHead(200, {
        "Content-Type": file[1],
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'self'; " +
          "script-src 'self'; " +
          "style-src 'self'; " +
          "frame-ancestors 'none'"
      });

      res.end(
        method === "HEAD" ? "" : bytes
      );
    } catch (error) {
      enviar(
        {
          error:
            error instanceof Erro ||
            error instanceof BancoError
              ? error.message
              : "Não foi possível concluir a operação."
        },
        error.status || 500
      );
    }
  });
}

if (process.env.NODE_ENV !== "test") {
  const port = Number(
    process.env.PORT || 3000
  );

  criarServidor().listen(
    port,
    "127.0.0.1",
    () => {
      console.log(
        "AGR disponível em http://localhost:" +
        port
      );
    }
  );
}