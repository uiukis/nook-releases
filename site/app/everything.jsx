import { Check } from 'lucide-react';

// A divisão entre grátis e premium foi decidida pelo Wilker em 28/12/2026. `soon` marca o que ainda não está na beta publicada
// (no premium, nada está): quando a versão com essas novidades sair, basta tirar a marca.
const free = [
  ['Seu dia', [['Música com capa e controles'], ['Tela Início com clima', 'soon'], ['Tarefas e hábitos', 'soon'], ['Lembretes e vários timers', 'soon'], ['Notícias dos sites que você escolher', 'soon'], ['Avisos perdidos num lugar só', 'soon']]],
  ['Seu trabalho', [['Agentes de IA em tempo real'], ['Permissões no notch'], ['Cotas e Órbita'], ['Estante de arquivos'], ['Histórico do que você copiou'], ['Timer de foco']]],
  ['Seu computador', [['Memória, processador e programas'], ['Placa de vídeo, discos e rede', 'soon'], ['Volume e modo de energia', 'soon'], ['Modo jogo', 'soon'], ['Desligar ou suspender daqui a pouco', 'soon'], ['Outros formatos e dois temas', 'soon']]],
];
const premium = [
  ['O Nib que escuta', [['Falar com o Nib por atalho'], ['Chamar com “Ei, Nib”'], ['Nib em tela cheia'], ['Conversar com a IA, com memória'], ['Traduzir e explicar o texto selecionado'], ['WhatsApp, também por voz']]],
  ['Menos repetição', [['Rotinas com hora marcada'], ['Mapa mental'], ['Gravação da tela'], ['Menu em volta do mouse']]],
  ['Mais cuidado', [['Limpeza dentro do notch'], ['Saúde e desempenho do computador'], ['Volume de cada programa'], ['Todos os temas e imagem de fundo']]],
];

function Plan({ id, title, text, groups }) {
  return <article className="plan" data-plan={id} aria-labelledby={'plan-' + id}>
    <header><h3 id={'plan-' + id}>{title}</h3><p>{text}</p></header>
    <div className="plan-groups">{groups.map(([name, items]) => <div key={name}>
      <h4>{name}</h4>
      <ul>{items.map(([item, soon]) => <li key={item}><Check size={15} aria-hidden="true" /><span>{item}{soon && <small>em breve</small>}</span></li>)}</ul>
    </div>)}</div>
  </article>;
}

export function Everything({ children }) {
  return <section className="everything shell" id="plans" aria-labelledby="plans-title">
    <div className="everything-heading">{children}<p>O que você usa todo dia não custa nada. O premium é para quem quer que o Nook faça mais sozinho.</p></div>
    <Plan id="free" title="Grátis" text="Tudo o que a beta já tem, e o que chega em breve." groups={free} />
    <Plan id="premium" title="Premium" text="Em breve. O preço ainda não foi definido." groups={premium} />
    <p className="everything-note">O premium e o que está marcado “em breve” chegam na próxima versão, no Mac e no Windows. As respostas da IA usam a sua própria chave, do provedor que você escolher, e é ele quem cobra pelo uso.</p>
  </section>;
}
