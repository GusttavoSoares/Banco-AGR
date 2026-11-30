import { executar } from '../config/database.js';
import { modelos,chavesAutomaticas } from '../shared/campos.js';
import { consultas } from './sql/cadastros_sql.js';
import { gravacaoSQL } from './sql/gravacao_sql.js';
import { campoValor, validar } from '../utils/validacao.js';
import { Erro } from '../utils/erro.js';

export class CadastroModel {
  constructor(executarSQL = executar) {
    this.executarSQL = executarSQL;
  }

  recurso(nome) {
    if (!Object.hasOwn(modelos, nome)) {
      throw new Erro('Rota não encontrada.', 404);
    }
    return { modelo: modelos[nome], sql: consultas[nome] };
  }

  chave(modelo, ids) {
    if (ids.length !== modelo.keys.length) {
      throw new Erro('Chave incompleta.', 400);
    }
    return Object.fromEntries(modelo.keys.map((name, index) => [
      name,
      campoValor(modelo.fields.find(field => field.name === name), ids[index])
    ]));
  }

  permitir(modelo, sql, operacao) {
    if (modelo.apenasConsulta ||
        (modelo.semInserir && operacao === 'inserir') ||
        (modelo.historico && operacao !== 'inserir') ||
        (modelo.semExcluir && operacao === 'excluir') ||
        !Object.hasOwn(sql, operacao)) {
      throw new Erro(
        'Operação não permitida para preservar os vínculos e o histórico.',
        405
      );
    }
  }

  async listar(nome) {
    const { sql } = this.recurso(nome);
    return this.executarSQL(sql.listar);
  }

  async buscar(nome, ids) {
    const { modelo, sql } = this.recurso(nome);
    const result = await this.executarSQL(sql.buscar, this.chave(modelo, ids));
    if (!result) throw new Erro('Registro não encontrado.', 404);
    return result;
  }

  async criar(nome, dados) {
    const { modelo, sql } = this.recurso(nome);
    this.permitir(modelo, sql, 'inserir');
    const automatico=chavesAutomaticas[nome];
    const entrada={...dados};if(automatico)delete entrada[automatico];
    const body = validar(automatico?{...modelo,fields:modelo.fields.filter(f=>f.name!==automatico)}:modelo, entrada);
    return this.executarSQL(
      gravacaoSQL(nome, 'inserir', sql.inserir),
      { ...body, dados: JSON.stringify(body) },
      { transaction: true }
    );
  }

  async atualizar(nome, ids, dados) {
    const { modelo, sql } = this.recurso(nome);
    this.permitir(modelo, sql, 'atualizar');
    const values = this.chave(modelo, ids);
    const body = validar(modelo, dados);
    if (modelo.keys.some(name =>
      String(body[name]).trim() !== String(values[name]).trim())) {
      throw new Erro('A chave primária não pode ser alterada.');
    }

    if (modelo.editaveis) {
      const current = await this.executarSQL(sql.buscar, values);
      if (!current) throw new Erro('Registro não encontrado.', 404);
      for (const field of modelo.fields) {
        if (!modelo.editaveis.includes(field.name) &&
            !modelo.keys.includes(field.name) &&
            field.name !== 'primeiro_vencimento' &&
            String(body[field.name] ?? '') !== String(current[field.name] ?? '')) {
          throw new Erro('Campo fixado na criação: ' + field.label);
        }
      }
    }

    const result = await this.executarSQL(
      gravacaoSQL(nome, 'atualizar', sql.atualizar),
      { ...body, dados: JSON.stringify({ ...body, _editar: true }) },
      { transaction: true }
    );
    if (!result) throw new Erro('Registro não encontrado.', 404);
    return result;
  }

  async excluir(nome, ids) {
    const { modelo, sql } = this.recurso(nome);
    this.permitir(modelo, sql, 'excluir');
    const values = this.chave(modelo, ids);
    const result = await this.executarSQL(
      gravacaoSQL(nome, 'excluir', sql.excluir),
      { ...values, dados: JSON.stringify(values) },
      { transaction: true }
    );
    if (!result) throw new Erro('Registro não encontrado.', 404);
    return { ok: true };
  }
}
