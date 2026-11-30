export const sections=[
 {label:'PRINCIPAL',items:[['inicio','Visão geral','grid']]},
 {label:'OPERAÇÕES',items:[['propostas','Propostas','file'],['clientes','Clientes','users'],['imoveis','Imóveis','home'],['contratos','Contratos','shield'],['pagamentos','Pagamentos','wallet']]},
 {label:'ANÁLISE & CONTROLE',items:[['analises','Análises de crédito','chart'],['avaliacoes','Avaliações','layers'],['relatorios','Relatórios','chart']]},
 {label:'ADMINISTRAÇÃO',items:[['agencias','Agências','bank'],['funcionarios','Funcionários','briefcase'],['cartorios','Cartórios','building']]}
];
export const parent={participantes:'propostas',casas:'imoveis',apartamentos:'imoveis',parcelas:'contratos',registros:'contratos',distribuicoes:'pagamentos'};
export const tabs={propostas:[['propostas','Solicitações'],['participantes','Composição de renda']],imoveis:[['imoveis','Todos os imóveis'],['casas','Casas'],['apartamentos','Apartamentos']],contratos:[['contratos','Contratos'],['parcelas','Parcelas'],['registros','Registros']],pagamentos:[['pagamentos','Recebimentos'],['distribuicoes','Alocações']]};
export const descriptions={
 clientes:'Pessoas, informações cadastrais e vínculos com as agências.',imoveis:'Acompanhe os imóveis e suas características.',propostas:'Da solicitação à aprovação, cada etapa em um só lugar.',
 analises:'Histórico de decisões e condições de crédito aprovadas.',avaliacoes:'Pareceres técnicos e valores dos imóveis avaliados.',contratos:'Condições, assinatura e acompanhamento dos financiamentos.',pagamentos:'Recebimentos, pagamentos parciais e alocações por parcela.',
 agencias:'Unidades responsáveis pelos cadastros e pelas operações.',funcionarios:'Profissionais e responsáveis por cada operação.',cartorios:'Cartórios responsáveis pelas matrículas e pelos registros.',
 parcelas:'Cronograma dos contratos e lançamento de encargos.',registros:'Formalização dos contratos no cartório do imóvel.',participantes:'Titulares, coproponentes e composição de renda das propostas.',casas:'Características específicas dos imóveis do tipo casa.',apartamentos:'Unidades, condomínios e características dos apartamentos.',distribuicoes:'Como cada recebimento foi distribuído entre as parcelas.'
};
export const singular={clientes:'cliente',imoveis:'imóvel',propostas:'proposta',analises:'análise',avaliacoes:'avaliação',contratos:'contrato',pagamentos:'pagamento',agencias:'agência',funcionarios:'funcionário',cartorios:'cartório',registros:'registro'};
export const reportInfo={
 credito:['Crédito concedido','Volume de contratos assinados no período.','wallet'],atrasos:['Parcelas em atraso','Vencimentos, valores devidos e contatos dos titulares.','clock'],devedores: [
  'Atrasos por cliente',
  'Selecione um cliente para consultar quantidade, valor total em atraso e telefone.',
  'users'
],ranking:['Maiores devedores','Ranking por valor ou quantidade em um intervalo.','chart'],tramitacao:['Tramitação','Pendências técnicas e contratos aguardando registro.','file'],historico:['Histórico técnico','Decisões, pareceres e documentos utilizados.','layers'],carteira:['Carteira de imóveis','Filtre por tipo, área, condição e cartório.','home'],capacidade:['Capacidade de pagamento','Compare a renda com as condições de crédito.','chart'],situacao:['Situação contratual','Situação formal, registro e saldos dos contratos.','shield'],extrato:['Extrato financeiro','Parcelas, pagamentos e saldos de um contrato.','file']
};
