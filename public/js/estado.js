import { modelos,chavesAutomaticas } from '/js/campos.js';
export { modelos,chavesAutomaticas };
export const reports={credito:'Crédito concedido',atrasos:'Parcelas em atraso',devedores:'Atrasos por cliente',ranking:'Maiores devedores',tramitacao:'Tramitação',historico:'Histórico técnico',carteira:'Carteira de imóveis',capacidade:'Capacidade de pagamento',situacao:'Situação contratual',extrato:'Extrato financeiro'};
export const state={page:document.body.dataset.pagina||'inicio',data:null,search:'',visible:[],overview:null,pagination:1,view:'cards'};
