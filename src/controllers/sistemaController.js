import { enviarJson } from '../utils/http.js';

export class SistemaController {
  constructor(model) {
    this.model = model;
  }

  async carregar(req, res) {
    enviarJson(res, await this.model.carregar());
  }

  async painel(req,res) { enviarJson(res,await this.model.painel()); }

  async saude(req, res) {
    enviarJson(res, await this.model.saude());
  }
}
