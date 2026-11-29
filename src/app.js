import { createServer } from 'node:http';
import { executar, BancoError } from './config/database.js';
import { CadastroModel } from './models/cadastroModel.js';
import { RelatorioModel } from './models/relatorioModel.js';
import { SistemaModel } from './models/sistemaModel.js';
import { CadastroController } from './controllers/cadastroController.js';
import { RelatorioController } from './controllers/relatorioController.js';
import { SistemaController } from './controllers/sistemaController.js';
import { ViewController } from './controllers/viewController.js';
import { criarRouter } from './routes/router.js';
import { enviarJson } from './utils/http.js';
import { Erro } from './utils/erro.js';

export function criarServidor(executarSQL = executar) {
  const rotear = criarRouter({
    cadastro: new CadastroController(new CadastroModel(executarSQL)),
    relatorio: new RelatorioController(new RelatorioModel(executarSQL)),
    sistema: new SistemaController(new SistemaModel(executarSQL)),
    view: new ViewController()
  });

  return createServer(async (req, res) => {
    try {
      const host = req.headers.host || '';
      if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) {
        throw new Erro('Host não permitido.', 403);
      }
      const url = new URL(req.url, 'http://' + host);
      if (url.pathname.startsWith('/api/') && req.method !== 'GET') {
        if (req.headers.origin && req.headers.origin !== url.origin) {
          throw new Erro('Origem não permitida.', 403);
        }
        if (!(req.headers['content-type'] || '').includes('application/json')) {
          throw new Erro('Envie JSON.', 415);
        }
      }
      await rotear(req, res, url);
    } catch (error) {
      enviarJson(res, {
        error: error instanceof Erro || error instanceof BancoError
          ? error.message
          : 'Não foi possível concluir a operação.'
      }, error.status || 500);
    }
  });
}
