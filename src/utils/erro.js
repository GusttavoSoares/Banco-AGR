export class Erro extends Error {
  constructor(message, status = 422) {
    super(message);
    this.name = 'Erro';
    this.status = status;
  }
}
