import { executar } from '../config/database.js';
import { CARREGAR, SAUDE } from './sql/sistema_sql.js';

export class SistemaModel {
  constructor(executarSQL = executar) {
    this.executarSQL = executarSQL;
  }

  carregar() {
    return this.executarSQL(CARREGAR);
  }

  saude() {
    return this.executarSQL(SAUDE);
  }
}
