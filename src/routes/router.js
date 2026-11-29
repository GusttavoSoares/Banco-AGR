import { Erro } from '../utils/erro.js';

export function criarRouter({ cadastro, relatorio, sistema, view }) {
  return async function rotear(req, res, url) {
    if (!url.pathname.startsWith('/api/')) {
      return view.exibir(req, res, url.pathname);
    }

    let partes;
    try {
      partes = url.pathname.slice(5).split('/').filter(Boolean)
        .map(decodeURIComponent);
    } catch {
      throw new Erro('Endereço inválido.', 400);
    }

    const [recurso, ...ids] = partes;
    const metodo = req.method;

    if (recurso === 'dados' || recurso === 'saude' || recurso === 'painel') {
      if (metodo !== 'GET' || ids.length !== 0) {
        throw new Erro('Operação não permitida.', 405);
      }
      if(recurso==='painel')return sistema.painel(req,res);
      return recurso === 'dados'
        ? sistema.carregar(req, res)
        : sistema.saude(req, res);
    }

    if (recurso === 'relatorios') {
      if (metodo !== 'GET' || ids.length !== 1) {
        throw new Erro('Operação não permitida.', 405);
      }
      return relatorio.consultar(req, res, ids[0], url.searchParams);
    }

    if (metodo === 'GET') {
      return ids.length === 0
        ? cadastro.listar(req, res, recurso)
        : cadastro.buscar(req, res, recurso, ids);
    }
    if (metodo === 'POST' && ids.length === 0) {
      return cadastro.criar(req, res, recurso);
    }
    if (metodo === 'PUT' && ids.length > 0) {
      return cadastro.atualizar(req, res, recurso, ids);
    }
    if (metodo === 'DELETE' && ids.length > 0) {
      return cadastro.excluir(req, res, recurso, ids);
    }
    throw new Erro('Operação não permitida.', 405);
  };
}
