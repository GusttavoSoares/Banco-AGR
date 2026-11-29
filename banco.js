import { spawn } from "node:child_process";

export class BancoError extends Error {
  constructor(message, status = 503) {
    super(message);
    this.status = status;
  }
}

export function argumentosPSQL(
  values = {},
  transaction = false
) {
  const args = [
    "-X",
    "-A",
    "-t",
    "-q",
    "--no-password",
    "--set=ON_ERROR_STOP=on",
    "--set=VERBOSITY=sqlstate"
  ];

  if (transaction) {
    args.push("--single-transaction");
  }

  for (const [name, value] of Object.entries(values)) {
    if (!/^[a-z_][a-z0-9_]*$/.test(name)) {
      throw new BancoError("Parâmetro interno inválido.", 500);
    }

    const text =
      value === null || value === undefined
        ? ""
        : String(value);

    if (text.includes("\0")) {
      throw new BancoError(
        "O texto contém um caractere inválido.",
        422
      );
    }

    args.push("--set=" + name + "=" + text);
  }

  args.push("--file=-");

  return args;
}

export function executar(
  sql,
  values = {},
  { transaction = false } = {}
) {
  return new Promise((resolve, reject) => {
    const args = argumentosPSQL(values, transaction);

    const child = spawn(
      process.env.PSQL_PATH || "psql",
      args,
      {
        shell: false,
        windowsHide: true,
        env: {
          ...process.env,
          PGCLIENTENCODING: "UTF8",
          PGCONNECT_TIMEOUT: "8",
          PGAPPNAME: "agr-aplicacao"
        }
      }
    );

    let stdout = "";
    let stderr = "";
    let settled = false;

    const finish = (error, data) => {
      if (settled) return;

      settled = true;
      clearTimeout(timer);

      if (error) {
        reject(error);
      } else {
        resolve(data);
      }
    };

    const timer = setTimeout(() => {
      finish(
        new BancoError(
          "O PostgreSQL demorou para responder."
        )
      );

      child.kill();
    }, 15000);

    child.on("error", error => {
      finish(
        new BancoError(
          error.code === "ENOENT"
            ? "psql não encontrado. Configure PSQL_PATH no .env."
            : "Não foi possível iniciar o psql."
        )
      );
    });

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");

    child.stdout.on("data", chunk => {
      stdout += chunk;

      if (stdout.length > 16000000) {
        finish(
          new BancoError("Resposta grande demais.", 413)
        );

        child.kill();
      }
    });

    child.stderr.on("data", chunk => {
      stderr += chunk;
    });

    child.stdin.on("error", () => {});

    child.on("close", code => {
      if (code !== 0) {
        const state = stderr.match(
          /\b(23505|23503|23502|23514|22001|22007|22008|22P02|42P01|42703|28P01|3D000)\b/
        )?.[1];

        const messages = {
          "23505":
            "Já existe um registro com essa chave.",
          "23503":
            "O registro está relacionado a outro cadastro ou a referência não existe.",
          "23502":
            "Preencha os campos obrigatórios.",
          "23514":
            "O valor não é aceito pelas regras do seu banco.",
          "22001":
            "Um texto excedeu o tamanho definido na sua tabela.",
          "22007":
            "Data inválida.",
          "22008":
            "Data inválida.",
          "22P02":
            "Um campo tem valor incompatível com seu tipo.",
          "42P01":
            "Uma tabela do seu script não foi encontrada no banco configurado.",
          "42703":
            "Um campo do seu script não foi encontrado.",
          "28P01":
            "Confira o usuário e a senha do PostgreSQL.",
          "3D000":
            "O banco configurado não existe."
        };

        const status = state?.startsWith("23")
          ? 409
          : state?.startsWith("22")
            ? 422
            : 503;

        return finish(
          new BancoError(
            messages[state] ||
              "Não foi possível executar o comando no PostgreSQL.",
            status
          )
        );
      }

      try {
        const text = stdout.trim();

        finish(
          null,
          text ? JSON.parse(text) : null
        );
      } catch {
        finish(
          new BancoError(
            "O PostgreSQL retornou uma resposta inesperada.",
            500
          )
        );
      }
    });

    child.stdin.end(sql + "\n");
  });
}