// O dia da página: cada momento tem uma hora, uma luz (day.css) e os recursos que aparecem nele, em ordem.
export const moments = [
  { id: 'manha', time: '7:40', name: 'Manhã', title: 'O dia já começa arrumado.', text: 'Clima, tarefas e a sua rotina, antes do primeiro café.', features: ['home', 'day', 'make'] },
  { id: 'trabalho', time: '10:20', name: 'Trabalho', title: 'Os agentes trabalham. Você acompanha.', text: 'O notch mostra quem está rodando, quem parou e quanto ainda dá para usar.', features: ['agents', 'approvals', 'usage'] },
  { id: 'tarde', time: '14:30', name: 'Tarde', title: 'Nada se perde no meio do caminho.', text: 'Arquivos, textos copiados e recados ficam a um passar de mouse.', features: ['files', 'clipboard', 'talk'] },
  { id: 'fim', time: '17:45', name: 'Fim de tarde', title: 'Um som, um timer e mais nada.', text: 'Para fechar o que falta sem abrir outra janela.', features: ['music', 'tools'] },
  { id: 'noite', time: '22:10', name: 'Noite', title: 'Antes de dormir, uma faxina.', text: 'Veja o que pesou no computador hoje e libere espaço para amanhã.', features: ['system', 'mole'] },
];
export const momentOf = Object.fromEntries(moments.flatMap(moment => moment.features.map(id => [id, moment.id])));
