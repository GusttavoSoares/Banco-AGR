import { enviarJson } from '../utils/http.js';

export class RelatorioController {
  constructor(model) {
    this.model = model;
  }

  async consultar(req, res, nome, filtros) {
    enviarJson(res, await this.model.consultar(nome, filtros));
  }
}
