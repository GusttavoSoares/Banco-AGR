import { executar } from '../config/database.js';
import { CARREGAR, SAUDE, PAINEL } from './sql/sistema_sql.js';

export class SistemaModel {
  constructor(executarSQL = executar) {
    this.executarSQL = executarSQL;
  }

  carregar() {
    return this.executarSQL(CARREGAR);
  }

  painel() { return this.executarSQL(PAINEL); }

  saude() {
    return this.executarSQL(SAUDE);
  }
}
