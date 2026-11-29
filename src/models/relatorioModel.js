import { executar } from '../config/database.js';
import { relatorios } from './sql/relatorios_sql.js';
import { validarFiltros } from '../utils/validacao.js';
import { Erro } from '../utils/erro.js';

export class RelatorioModel {
  constructor(executarSQL = executar) {
    this.executarSQL = executarSQL;
  }

  async consultar(nome, filtros) {
    if (!Object.hasOwn(relatorios, nome)) {
      throw new Erro('Relatório inexistente.', 404);
    }
    return this.executarSQL(relatorios[nome], validarFiltros(filtros));
  }
}
