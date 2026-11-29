import { modelos } from "/modelo.js";

const $ = selector =>
  document.querySelector(selector);

const escape = value =>
  String(value ?? "").replace(
    /[&<>"']/g,
    character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[character])
  );

const moeda = value =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(Number(value) || 0);

const state = {
  page: "inicio",
  data: null,
  search: "",
  visible: []
};

let toastTimer;

async function api(
  path,
  method = "GET",
  body
) {
  const response = await fetch(
    "/api/" + path,
    {
      method,
      headers:
        method === "GET"
          ? {}
          : {
              "Content-Type":
                "application/json"
            },
      body:
        body === undefined
          ? undefined
          : JSON.stringify(body)
    }
  );

  const value = await response.json();

  if (!response.ok) {
    throw new Error(
      value.error || "Falha na operação."
    );
  }

  return value;
}

function toast(text) {
  $("#toast").textContent = text;
  $("#toast").hidden = false;

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    $("#toast").hidden = true;
  }, 5000);
}

function open(title, html) {
  $("#modal-title").textContent = title;
  $("#modal-body").innerHTML = html;

  if (!$("#modal").open) {
    $("#modal").showModal();
  }
}

const close = () =>
  $("#modal").close();

async function load() {
  state.data = await api("dados");
  render();
}

function table(headers, rows) {
  return `
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            ${headers.map(
              header =>
                `<th>${escape(header)}</th>`
            ).join("")}
          </tr>
        </thead>

        <tbody>
          ${rows.join("")}
        </tbody>
      </table>

      ${
        rows.length
          ? ""
          : `
            <p class="empty">
              Nenhum registro encontrado.
            </p>
          `
      }
    </div>
  `;
}

function keyOf(resource, row) {
  return modelos[resource].keys.map(
    key => row[key]
  );
}

function pathOf(resource, key) {
  return resource + "/" + key.map(
    value => encodeURIComponent(value)
  ).join("/");
}

function moneyField(name) {
  return /^(renda_mensal|valor_|limite_aprovado)/
    .test(name);
}

function display(field, value) {
  if (
    value === null ||
    value === undefined
  ) {
    return "—";
  }

  if (field.type === "boolean") {
    return value ? "Sim" : "Não";
  }

  if (field.type === "date") {
    return /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? value.split("-").reverse().join("/")
      : escape(value);
  }

  if (moneyField(field.name)) {
    return moeda(value);
  }

  return escape(value);
}

function render() {
  const page = state.page;
  const data = state.data;

  $("#nav").innerHTML = `
    <button
      data-page="inicio"
      class="${page === "inicio" ? "active" : ""}"
    >
      Visão geral
    </button>

    ${Object.entries(modelos).map(
      ([id, model]) => `
        <button
          data-page="${id}"
          class="${page === id ? "active" : ""}"
        >
          ${escape(model.label)}
        </button>
      `
    ).join("")}
  `;

  $("#title").textContent =
    page === "inicio"
      ? "Tudo sob controle."
      : modelos[page].label;

  $("#subtitle").textContent =
    page === "inicio"
      ? "Acompanhe os registros do seu financiamento imobiliário."
      : "Cadastre, consulte e atualize os registros.";

  $("#filters").hidden =
    page === "inicio";

  $("#new").hidden =
    page === "inicio";

  $("#export").hidden =
    page === "inicio";

  if (!data) return;

  if (page === "inicio") {
    const cards = [
      ["Clientes", data.clientes.length],
      ["Propostas", data.propostas.length],
      ["Contratos", data.contratos.length],
      [
        "Volume contratado",
        moeda(
          data.contratos.reduce(
            (sum, row) =>
              sum + (row.valor_contratado || 0),
            0
          )
        )
      ]
    ];

    const rows = data.propostas.map(row => {
      const cliente = data.clientes.find(
        cliente =>
          cliente.cpf.trim() ===
          row.cpf_cliente?.trim()
      );

      const imovel = data.imoveis.find(
        imovel =>
          imovel.matricula ===
          row.matricula_imovel
      );

      return `
        <tr>
          <td>${row.id}</td>

          <td>
            ${escape(
              cliente?.nome ||
              row.cpf_cliente ||
              "—"
            )}
          </td>

          <td>
            ${escape(
              imovel?.endereco ||
              row.matricula_imovel ||
              "—"
            )}
          </td>

          <td>
            ${moeda(row.valor_solicitado)}
          </td>

          <td>
            ${escape(row.situacao || "—")}
          </td>
        </tr>
      `;
    });

    $("#content").innerHTML = `
      <div class="stats">
        ${cards.map(
          ([label, value]) => `
            <article class="stat">
              <p>${label}</p>
              <strong>${value}</strong>
            </article>
          `
        ).join("")}
      </div>

      <section class="card">
        <div class="section-title">
          <h2>Propostas cadastradas</h2>
        </div>

        ${table(
          [
            "ID",
            "Cliente",
            "Imóvel",
            "Valor solicitado",
            "Situação"
          ],
          rows
        )}
      </section>
    `;

    return;
  }

  const model = modelos[page];

  const rows = data[page].filter(row =>
    !state.search ||
    Object.values(row).some(
      value =>
        String(value ?? "")
          .toLowerCase()
          .includes(state.search)
    )
  );

  state.visible = rows;

  const preferred = {
    clientes: [
      "cpf",
      "nome",
      "email",
      "renda_mensal"
    ],

    imoveis: [
      "matricula",
      "endereco",
      "area_construida",
      "condicao"
    ],

    contratos: [
      "numero",
      "valor_contratado",
      "qtd_parcelas",
      "sistema_mortizacao",
      "situacao_formal"
    ],

    propostas: [
      "id",
      "cpf_cliente",
      "valor_solicitado",
      "prazo_desejado",
      "situacao"
    ],

    avaliacoes: [
      "id",
      "id_proposta",
      "valor_avaliado",
      "resultado"
    ],

    analises: [
      "id",
      "numero_contrato",
      "limite_aprovado",
      "resultado"
    ],

    parcelas: [
      "numero",
      "numero_contrato",
      "data_vencimento",
      "valor_base",
      "encargos"
    ],

    pagamentos: [
      "id",
      "numero_contrato",
      "data",
      "valor_total",
      "forma_pagamento"
    ]
  }[page];

  const fields = preferred
    ? preferred.map(name =>
        model.fields.find(
          field => field.name === name
        )
      )
    : model.fields.slice(0, 5);

  const body = rows.map(row => {
    const key = escape(
      JSON.stringify(
        keyOf(page, row)
      )
    );

    return `
      <tr>
        ${fields.map(
          field => `
            <td>
              ${display(
                field,
                row[field.name]
              )}
            </td>
          `
        ).join("")}

        <td>
          <div class="record-actions">
            <button
              class="secondary"
              data-action="view"
              data-key="${key}"
            >
              Detalhes
            </button>

            <button
              class="secondary"
              data-action="edit"
              data-key="${key}"
            >
              Editar
            </button>

            <button
              class="danger"
              data-action="delete"
              data-key="${key}"
            >
              Excluir
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  $("#content").innerHTML = `
    <section class="card">
      ${table(
        [
          ...fields.map(field => field.label),
          "Ações"
        ],
        body
      )}
    </section>
  `;
}

function optionLabel(resource, row) {
  const model = modelos[resource];

  const key = model.keys.map(
    key => row[key]
  ).join(" / ");

  const name =
    row.nome ||
    row.endereco ||
    row.nome_condominio;

  return key + (name ? " · " + name : "");
}

function fieldHtml(
  field,
  value,
  keyLocked = false
) {
  let control;

  const required =
    field.required ? "required" : "";

  const current = value ?? "";

  if (keyLocked) {
    control = `
      <input
        name="${field.name}"
        value="${escape(current)}"
        readonly
        required
      >
    `;
  } else if (field.ref) {
    const refKey =
      modelos[field.ref].keys[0];

    const options = state.data[
      field.ref
    ].map(row => {
      const selected =
        String(row[refKey]).trim() ===
        String(current).trim();

      return `
        <option
          value="${escape(row[refKey])}"
          ${selected ? "selected" : ""}
        >
          ${escape(
            optionLabel(
              field.ref,
              row
            )
          )}
        </option>
      `;
    });

    control = `
      <select
        name="${field.name}"
        ${required}
      >
        <option value="">
          Selecione…
        </option>

        ${options.join("")}
      </select>
    `;
  } else if (field.type === "boolean") {
    control = `
      <select
        name="${field.name}"
        ${required}
      >
        <option value="">
          Selecione…
        </option>

        <option
          value="true"
          ${current === true ? "selected" : ""}
        >
          Sim
        </option>

        <option
          value="false"
          ${current === false ? "selected" : ""}
        >
          Não
        </option>
      </select>
    `;
  } else if (field.choices) {
    control = `
      <select
        name="${field.name}"
        ${required}
      >
        <option value="">
          Selecione…
        </option>

        ${field.choices.map(option => `
          <option
            value="${escape(option)}"
            ${
              option === current
                ? "selected"
                : ""
            }
          >
            ${escape(option)}
          </option>
        `).join("")}
      </select>
    `;
  } else {
    const type =
      field.type === "integer" ||
      field.type === "number"
        ? "number"
        : field.type === "date"
          ? "date"
          : "text";

    const numberAttributes =
      field.type === "number"
        ? 'step="any"'
        : field.type === "integer"
          ? 'step="1" min="-2147483648" max="2147483647"'
          : "";

    const maxLength =
      field.type === "text" &&
      field.max
        ? `maxlength="${field.max}"`
        : "";

    control = `
      <input
        name="${field.name}"
        type="${type}"
        value="${escape(current)}"
        ${required}
        ${numberAttributes}
        ${maxLength}
      >
    `;
  }

  return `
    <label>
      <span>
        ${escape(field.label)}
        ${field.required ? " *" : ""}
      </span>

      ${control}
    </label>
  `;
}

function form(record = null) {
  const resource = state.page;
  const model = modelos[resource];

  const hint =
    resource === "contratos"
      ? "Selecione um registro e um funcionário já cadastrados."
      : resource === "analises"
        ? "Selecione o contrato, a avaliação e o funcionário já cadastrados."
        : (
            resource === "casas" ||
            resource === "apartamentos"
          )
          ? "Cadastre primeiro o imóvel com a mesma matrícula."
          : "";

  open(
    (record ? "Editar: " : "Novo cadastro: ") +
      model.label,

    `
      ${
        hint
          ? `<p class="notice">${hint}</p>`
          : ""
      }

      <form id="record-form">
        <div class="form-grid">
          ${model.fields.map(
            field =>
              fieldHtml(
                field,
                record?.[field.name],
                !!record &&
                model.keys.includes(field.name)
              )
          ).join("")}
        </div>

        <p
          class="form-error"
          role="alert"
        ></p>

        <div class="form-footer">
          <small>
            * Campos obrigatórios
          </small>

          <button
            type="submit"
            class="primary"
          >
            Salvar
          </button>
        </div>
      </form>
    `
  );

  const formElement = $("#record-form");

  formElement.onsubmit = async event => {
    event.preventDefault();

    const submit =
      formElement.querySelector(
        "[type=submit]"
      );

    submit.disabled = true;

    try {
      const values = {};

      for (const field of model.fields) {
        const value =
          formElement.elements
            .namedItem(field.name)
            .value;

        values[field.name] =
          value === ""
            ? null
            : (
                field.type === "integer" ||
                field.type === "number"
              )
              ? Number(value)
              : field.type === "boolean"
                ? value === "true"
                : value;
      }

      const path = record
        ? pathOf(
            resource,
            keyOf(resource, record)
          )
        : resource;

      await api(
        path,
        record ? "PUT" : "POST",
        values
      );

      close();
      await load();
      toast("Registro salvo.");
    } catch (error) {
      formElement.querySelector(
        ".form-error"
      ).textContent = error.message;
    } finally {
      submit.disabled = false;
    }
  };
}

function details(record) {
  const model = modelos[state.page];

  open(
    "Detalhes: " + model.label,

    `
      <div class="details">
        ${model.fields.map(
          field => `
            <span>
              ${escape(field.label)}

              <b>
                ${display(
                  field,
                  record[field.name]
                )}
              </b>
            </span>
          `
        ).join("")}
      </div>
    `
  );
}

function deletion(record) {
  const resource = state.page;

  open(
    "Excluir registro",

    `
      <p class="notice">
        Confirma a exclusão do registro

        ${escape(
          keyOf(
            resource,
            record
          ).join(" / ")
        )}?

        O PostgreSQL manterá as restrições de
        relacionamento das suas tabelas.
      </p>

      <p
        class="form-error"
        role="alert"
      ></p>

      <div class="form-footer">
        <button
          id="confirm"
          class="danger"
        >
          Excluir
        </button>
      </div>
    `
  );

  $("#confirm").onclick = async () => {
    const button = $("#confirm");
    button.disabled = true;

    try {
      await api(
        pathOf(
          resource,
          keyOf(resource, record)
        ),
        "DELETE",
        {}
      );

      close();
      await load();
      toast("Registro excluído.");
    } catch (error) {
      $("#modal-body .form-error")
        .textContent = error.message;
    } finally {
      button.disabled = false;
    }
  };
}

$("#nav").onclick = event => {
  const page = event.target
    .closest("[data-page]")
    ?.dataset.page;

  if (!page) return;

  state.page = page;
  state.search = "";

  $("#search").value = "";

  render();
};

$("#content").onclick = event => {
  const button = event.target.closest(
    "[data-action]"
  );

  if (!button) return;

  const key = JSON.parse(
    button.dataset.key
  );

  const record = state.data[
    state.page
  ].find(row =>
    JSON.stringify(
      keyOf(state.page, row)
    ) === JSON.stringify(key)
  );

  if (button.dataset.action === "edit") {
    form(record);
  }

  if (button.dataset.action === "view") {
    details(record);
  }

  if (button.dataset.action === "delete") {
    deletion(record);
  }
};

$("#search").oninput = event => {
  state.search =
    event.target.value.toLowerCase();

  render();
};

$("#new").onclick = () => form();

$("#close").onclick = close;

$("#reload").onclick = () => {
  load()
    .then(() =>
      toast("Dados atualizados.")
    )
    .catch(error =>
      toast(error.message)
    );
};

$("#export").onclick = () => {
  const rows = state.visible;

  const fields =
    modelos[state.page].fields;

  if (!rows.length) {
    return toast(
      "Não há registros para exportar."
    );
  }

  const quote = value => {
    let text = String(value ?? "");

    if (/^[=+\-@\t\r]/.test(text)) {
      text = "'" + text;
    }

    return (
      '"' +
      text.replaceAll('"', '""') +
      '"'
    );
  };

  const csv = [
    fields.map(
      field => quote(field.name)
    ).join(";"),

    ...rows.map(row =>
      fields.map(
        field => quote(row[field.name])
      ).join(";")
    )
  ].join("\r\n");

  const url = URL.createObjectURL(
    new Blob(
      ["\uFEFF" + csv],
      {
        type:
          "text/csv;charset=utf-8"
      }
    )
  );

  const link =
    document.createElement("a");

  link.href = url;
  link.download =
    state.page + ".csv";

  link.click();

  setTimeout(
    () => URL.revokeObjectURL(url),
    1000
  );
};

load().catch(error => {
  $("#content").innerHTML = `
    <section class="card">
      <p class="empty">
        ${escape(error.message)}
      </p>

      <p class="notice">
        Confira o .env, o caminho do psql
        e se o banco original está disponível.
      </p>
    </section>
  `;
});