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
    const valores=validarFiltros(filtros);
    if(nome==='ranking')valores.referencia=valores.fim;
    return this.executarSQL(relatorios[nome],valores);
  }
}
