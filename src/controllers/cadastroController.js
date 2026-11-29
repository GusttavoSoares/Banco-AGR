import { enviarJson, lerCorpo } from '../utils/http.js';

export class CadastroController {
  constructor(model) {
    this.model = model;
  }

  async listar(req, res, recurso) {
    enviarJson(res, await this.model.listar(recurso));
  }

  async buscar(req, res, recurso, ids) {
    enviarJson(res, await this.model.buscar(recurso, ids));
  }

  async criar(req, res, recurso) {
    enviarJson(res, await this.model.criar(recurso, await lerCorpo(req)), 201);
  }

  async atualizar(req, res, recurso, ids) {
    enviarJson(res, await this.model.atualizar(recurso, ids, await lerCorpo(req)));
  }

  async excluir(req, res, recurso, ids) {
    enviarJson(res, await this.model.excluir(recurso, ids));
  }
}
