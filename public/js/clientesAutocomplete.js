import { escape } from './ui.js';
import { cpf } from './numeros.js';

export const normalizarBusca = value => String(value ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .trim().toLocaleLowerCase('pt-BR');

export const rotuloCliente = cliente => cliente.nome + ' · ' + cpf(cliente.cpf);

export function campoClienteComAtraso(value = '') {
  return '<div class="field" data-field="cliente">'
    + '<label for="cliente-atraso-busca">Cliente</label>'
    + '<div class="cliente-combobox">'
    + '<input id="cliente-atraso-busca" name="cliente_busca" type="text"'
    + ' role="combobox" aria-autocomplete="list" aria-expanded="false"'
    + ' aria-controls="clientes-atraso-list" value="' + escape(value) + '"'
    + ' placeholder="Carregando clientes com atraso…" autocomplete="off" maxlength="280" disabled>'
    + '<button type="button" class="cliente-toggle" aria-label="Mostrar clientes com atraso"'
    + ' aria-controls="clientes-atraso-list" aria-expanded="false"><span aria-hidden="true">▾</span></button>'
    + '<ul id="clientes-atraso-list" class="clientes-opcoes" role="listbox" aria-label="Clientes com atraso" hidden></ul>'
    + '</div></div>';
}

export function criarListaClientes(form) {
  if (!document.getElementById('css-clientes-autocomplete')) {
    const estilo = document.createElement('link');
    estilo.id = 'css-clientes-autocomplete';
    estilo.rel = 'stylesheet';
    estilo.href = '/css/clientes-autocomplete.css';
    document.head.append(estilo);
  }
  const input = form.elements.namedItem('cliente_busca');
  const caixa = input.closest('.cliente-combobox');
  const botao = caixa.querySelector('.cliente-toggle');
  const lista = caixa.querySelector('.clientes-opcoes');
  let clientes = [], visiveis = [], ativo = -1, mostrarTodos = false;

  function fechar() {
    lista.hidden = true;
    ativo = -1;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    botao.setAttribute('aria-expanded', 'false');
  }

  function marcar(index) {
    ativo = index;
    const opcoes = [...lista.querySelectorAll('[role="option"]')];
    opcoes.forEach((opcao, i) => {
      opcao.classList.toggle('ativa', i === ativo);
      opcao.setAttribute('aria-selected', String(i === ativo));
    });
    if (opcoes[ativo]) {
      input.setAttribute('aria-activedescendant', opcoes[ativo].id);
      opcoes[ativo].scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }

  function renderizar() {
    const termo = mostrarTodos ? '' : normalizarBusca(input.value);
    visiveis = clientes.filter(c => normalizarBusca(rotuloCliente(c)).includes(termo));
    lista.replaceChildren();
    visiveis.forEach((cliente, index) => {
      const opcao = document.createElement('li');
      opcao.id = 'cliente-atraso-opcao-' + index;
      opcao.className = 'cliente-opcao';
      opcao.dataset.indice = String(index);
      opcao.setAttribute('role', 'option');
      opcao.setAttribute('aria-selected', 'false');
      opcao.title = rotuloCliente(cliente);
      const nome = document.createElement('span');
      nome.className = 'cliente-nome';
      nome.textContent = cliente.nome;
      const documento = document.createElement('span');
      documento.className = 'cliente-cpf';
      documento.textContent = cpf(cliente.cpf);
      opcao.append(nome, documento);
      lista.append(opcao);
    });
    if (!visiveis.length) {
      const vazio = document.createElement('li');
      vazio.className = 'cliente-lista-vazia';
      vazio.setAttribute('role', 'presentation');
      vazio.textContent = 'Nenhum cliente com atraso encontrado.';
      lista.append(vazio);
    }
    marcar(-1);
  }

  function abrir(todos = false) {
    if (input.disabled) return;
    mostrarTodos = todos;
    renderizar();
    lista.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    botao.setAttribute('aria-expanded', 'true');
  }

  function escolher(index) {
    if (!visiveis[index]) return;
    input.value = rotuloCliente(visiveis[index]);
    fechar();
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function sincronizarEstado() {
    botao.disabled = input.disabled;
    if (input.disabled) fechar();
  }

  input.addEventListener('focus', () => abrir(true));
  input.addEventListener('input', () => abrir(false));
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (lista.hidden) abrir(true);
      if (visiveis.length) {
        const proximo = event.key === 'ArrowDown'
          ? (ativo + 1) % visiveis.length
          : (ativo <= 0 ? visiveis.length - 1 : ativo - 1);
        marcar(proximo);
      }
    } else if (event.key === 'Enter' && !lista.hidden && ativo >= 0) {
      event.preventDefault();
      escolher(ativo);
    } else if (event.key === 'Escape') {
      if (!lista.hidden) event.preventDefault();
      fechar();
    } else if (event.key === 'Tab') fechar();
  });
  botao.addEventListener('pointerdown', event => event.preventDefault());
  botao.addEventListener('click', () => {
    const estavaAberta = !lista.hidden;
    input.focus();
    if (estavaAberta) fechar(); else abrir(true);
  });
  lista.addEventListener('pointerdown', event => event.preventDefault());
  lista.addEventListener('pointermove', event => {
    const opcao = event.target.closest('[data-indice]');
    if (opcao) marcar(Number(opcao.dataset.indice));
  });
  lista.addEventListener('click', event => {
    const opcao = event.target.closest('[data-indice]');
    if (opcao) escolher(Number(opcao.dataset.indice));
  });
  caixa.addEventListener('focusout', event => {
    if (!caixa.contains(event.relatedTarget)) fechar();
  });
  sincronizarEstado();
  return {
    sincronizarEstado,
    atualizar(rows) {
      clientes = rows.filter(c => Number(c.parcelas_em_atraso) > 0 && Number(c.valor_total) > 0)
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR') || cpf(a.cpf).localeCompare(cpf(b.cpf)));
      if (!lista.hidden) renderizar();
    }
  };
}
