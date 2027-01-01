// Tudo o que o Nook faz, uma entrada por função. A busca, os grupos e os planos da página saem daqui.
//  line   o que a pessoa ganha, em uma frase
//  keys   a letra do atalho global (⌃⌥ no Mac, Ctrl+Alt no Windows)   write / say  o que escrever ou dizer   where  onde fica
//  show   o que a tela mostra: { tab, state, variant, mark } abre o painel e aponta a função; { face } é o notch fechado; { scene } é desenhado em explorer-scenes.jsx
//  views  [nome, show] quando a função tem mais de uma cara
//  since  versão em que chegou ao Mac; win, ao Windows, quando é outra; mac: true é só do Mac
//  plus   o que a função ganha na próxima versão (some sozinho quando ela sai)
//  find   outras palavras que alguém escreveria na busca
// "Em breve" e "só no Mac" saem da comparação com a versão publicada (data/releases.json): não há marca para tirar à mão.
// A divisão entre grátis e premium foi decidida pelo Wilker em 28/12/2026.
const next = '0.16';

export const groups = [
  { id: 'dia', name: 'Seu dia', moment: 'manha', items: [
    { id: 'inicio', name: 'Tela Início', line: 'A hora, o clima, o que vem a seguir, a música e os avisos, tudo na primeira tela que abre.', where: 'Primeira aba do notch', show: { tab: 'home' }, since: next, find: 'resumo painel casa home' },
    { id: 'lembretes', name: 'Lembretes', line: 'Escreva do jeito que você fala. O notch chama na hora certa, e dá para adiar dez minutos.', write: 'Ligar pro João em 20 min', where: 'Ferramentas, em Lembretes', show: { tab: 'tools', state: { agenda: 'reminders' }, mark: '#newReminder' }, views: [['Criar', { tab: 'tools', state: { agenda: 'reminders' }, mark: '#newReminder' }], ['Quando toca', { face: ['reminder', { name: 'Ligar pro João' }] }]], since: next, find: 'lembrar avisar alarme hora compromisso' },
    { id: 'timers', name: 'Vários timers', line: 'O macarrão, a máquina de lavar e a pausa contam ao mesmo tempo. O próximo a acabar fica no notch.', write: 'Macarrão 8 min', where: 'Ferramentas, em Timers', views: [['Todos', { tab: 'tools', state: { side: 'timers' }, mark: '#newTimer' }], ['No notch fechado', { face: 'timer' }]], since: next, find: 'cronometro contagem cozinha tempo relogio' },
    { id: 'foco', name: 'Timer de foco', line: 'Escolha 25, 15 ou 5 minutos e comece. O contador fica no notch, sem outra janela.', where: 'Ferramentas, em Foco', views: [['Começar', { tab: 'tools', mark: '[data-act=focus],[data-act=minutes]' }], ['No notch fechado', { face: 'focus' }]], since: '0.9', find: 'pomodoro concentrar estudar trabalhar' },
    { id: 'tarefas', name: 'Tarefas', line: 'O que precisa sair hoje, a um passar de mouse. Concluiu, é só tocar.', write: 'Responder a proposta', where: 'Mais, em Dia', show: { tab: 'day', mark: '#newTask' }, since: next, find: 'lista afazeres todo pendencia' },
    { id: 'habitos', name: 'Hábitos', line: 'Uma meta por dia e quantos dias seguidos você já cumpriu.', write: 'Beber água 8x', where: 'Mais, em Dia', show: { tab: 'day', mark: '#newHabit,[data-act=habit]' }, since: next, find: 'rotina agua ler meta sequencia' },
    { id: 'clima', name: 'Clima', line: 'As próximas horas e os próximos dias da sua cidade.', where: 'Mais, em Clima', show: { tab: 'weather' }, since: next, find: 'tempo previsao chuva temperatura' },
    { id: 'noticias', name: 'Notícias', line: 'Só os títulos, dos sites que você escolher.', where: 'Mais, em Notícias', show: { tab: 'news' }, since: next, find: 'jornal manchete rss ler' },
    { id: 'avisos', name: 'Avisos perdidos', line: 'O que o Nook avisou enquanto você estava longe fica guardado até você ver.', where: 'Mais, em Avisos', show: { tab: 'notices' }, since: next, find: 'notificacao central historico perdi' },
    { id: 'silencio', name: 'Horário silencioso', line: 'Nas horas que você escolher, o Nook não toca nem abre sozinho. O que você marcou continua tocando.', where: 'Configurações, em Avisos', show: { scene: 'settings', pane: 'avisos' }, since: next, find: 'nao perturbe noite dormir som mudo barulho' },
    { id: 'reunioes', name: 'Reuniões', line: 'Os eventos do calendário, com botão para entrar no Meet, no Zoom ou no Teams e contagem no notch.', where: 'Ferramentas, em Agenda', views: [['Agenda', { tab: 'tools', mark: '.block .pill:has(svg)' }], ['Quando está perto', { face: 'meeting' }]], since: next, mac: true, find: 'calendario agenda chamada video compromisso' },
    { id: 'rotinas', name: 'Rotinas', line: 'Junte passos e deixe rodar na hora certa: abrir o Spotify, baixar o volume, começar o foco.', write: 'Manhã às 9h seg a sex', where: 'Mais, em Rotinas', show: { tab: 'routines' }, since: next, premium: true, find: 'automacao automatizar atalho sequencia manha' },
    { id: 'mapa', name: 'Mapa mental', line: 'Uma ideia puxa a outra. Organize tudo sem abrir outro programa e copie como lista.', where: 'Mais, em Mapa', show: { tab: 'map' }, since: next, premium: true, find: 'ideias brainstorm organizar diagrama' },
  ] },
  { id: 'agentes', name: 'Agentes de IA', moment: 'trabalho', items: [
    { id: 'sessoes', name: 'Sessões ao vivo', line: 'O que cada agente está fazendo agora, em qual projeto e há quanto tempo. Claude Code, Codex, Grok Build e Antigravity.', where: 'Aba Agentes', views: [['Lista', { tab: 'sessions' }], ['No notch fechado', { face: 'agent' }], ['Quando termina', { face: 'done' }]], since: '0.9', find: 'claude codex grok antigravity programar codigo terminal' },
    { id: 'permissoes', name: 'Permissões', line: 'O agente pediu? Leia o que ele quer fazer e responda ali mesmo. Cada tipo de pedido tem o seu cartão.', keys: 'Y', keysFor: 'permite', keysAlso: ['N', 'nega'], views: [['O aviso', { face: 'ask' }], ['Comando', { tab: 'approvals' }], ['Pedido sensível', { tab: 'approvals', variant: 'risk' }], ['Edição', { tab: 'approvals', variant: 'edit' }], ['Pergunta', { tab: 'approvals', variant: 'question' }]], since: '0.9', plus: 'um cartão para cada tipo de pedido e os pedidos do Codex', find: 'aprovar negar permitir comando seguranca' },
    { id: 'precisa', name: 'Precisa de você', line: 'Só o que está parado esperando uma resposta sua, com botão para ir direto ao terminal.', where: 'Agentes, em Precisa de você', show: { tab: 'sessions', state: { agentsPage: 'needs' } }, since: '0.15', win: next, find: 'esperando pendente resposta' },
    { id: 'hoje', name: 'Resumo e custo do dia', line: 'Quantas tarefas ficaram prontas, quantos tokens foram e uma estimativa em dólar.', where: 'Agentes, em Hoje', show: { tab: 'sessions', state: { agentsPage: 'today' } }, since: next, find: 'gasto dinheiro token preco quanto custou' },
    { id: 'historico', name: 'Histórico de sessões', line: 'Ache um trabalho antigo pelo projeto e retome de onde parou.', where: 'Agentes, em Histórico', show: { tab: 'sessions', state: { agentsPage: 'history' } }, since: '0.15', win: next, find: 'retomar antiga continuar passado' },
    { id: 'cotas', name: 'Cotas', line: 'Quanto ainda dá para usar em cada conta, quando renova e se vai acabar antes.', where: 'Aba Cotas', views: [['Todas as contas', { tab: 'usage' }], ['Acabando', { tab: 'usage', variant: 'warning', state: { quota: 'codex' } }], ['O aviso', { face: ['quota', { low: true }] }]], since: '0.9', find: 'limite uso restante consumo plano renovar' },
    { id: 'orbita', name: 'Órbita', line: 'As cotas numa aba na beirada da tela, sempre à vista. Passe o mouse e ela abre.', where: 'Borda da tela; arraste para mudar', show: { scene: 'orbit' }, since: '0.14', find: 'lateral borda aneis uso' },
    { id: 'comandos', name: 'Fim de comando longo', line: 'Deixou algo rodando no terminal e foi fazer outra coisa? O notch avisa quando acaba.', where: 'Configurações, em Agentes', views: [['Deu certo', { face: 'command' }], ['Deu erro', { face: ['command', { failed: true }] }]], since: '0.15', win: next, find: 'terminal build compilar demorado terminou' },
    { id: 'integracoes', name: 'Saúde das integrações', line: 'Se um agente parar de falar com o Nook, aparece o motivo e um botão para reparar.', where: 'Configurações, em Agentes', show: { scene: 'settings', pane: 'agentes' }, since: next, find: 'consertar reparar hooks instalar conexao problema' },
  ] },
  { id: 'nib', name: 'Nib, voz e IA', moment: 'noite', items: [
    { id: 'voz', name: 'Falar com o Nib', line: 'Peça em voz alta: música, volume, timer, lembrete, abrir um app. A fala é entendida no seu computador.', keys: 'F', say: 'Timer de 8 minutos para o macarrão', views: [['Ouvindo', { tab: 'voice', state: { voice: 'listening' } }], ['Feito', { tab: 'voice' }]], since: next, premium: true, find: 'comando microfone assistente pedir voz' },
    { id: 'einib', name: '“Ei, Nib”', line: 'Chame sem tocar em nada. Começa desligado, e nenhum áudio é guardado.', say: 'Ei, Nib, toca a próxima', where: 'Mais, em Nib', show: { tab: 'voice', state: { wake: true, voice: 'listening' }, mark: '[data-id=wake]' }, since: next, premium: true, find: 'hey siri alexa maos livres chamar voz' },
    { id: 'telacheia', name: 'Nib em tela cheia', line: 'O Nib no centro, com o computador, a música, o que vem a seguir e os agentes em volta.', keys: 'J', say: 'Modo Nib', show: { scene: 'full' }, since: next, premium: true, find: 'jarvis painel grande descanso' },
    { id: 'conversar', name: 'Conversar com a IA', line: 'Pergunte e leia a resposta no notch, sem abrir o navegador.', where: 'Mais, em IA', show: { tab: 'assistant', mark: '#ask' }, since: next, premium: true, find: 'chat gpt claude gemini perguntar responder' },
    { id: 'chave', name: 'IA com a sua chave', line: 'Anthropic, OpenAI, Google, NVIDIA e outros, ou um modelo no seu próprio computador. Quem cobra o uso é o provedor.', where: 'IA, no botão do modelo', show: { tab: 'assistant', state: { choosing: true, looking: 'NVIDIA' }, mark: '[data-act=company]' }, since: next, premium: true, find: 'provedor modelo api openai google groq mistral deepseek ollama openrouter' },
    { id: 'memoria', name: 'Memória', line: 'O Nib lembra do que você pediu para guardar. Dá para ver e apagar tudo.', say: 'Guarda que eu sou vegetariano', where: 'IA, em Memória', show: { tab: 'assistant', state: { turns: [['me', 'Guarda que eu sou vegetariano'], ['nib', 'Guardado. Vou lembrar disso nas próximas conversas.']] }, mark: '.pill:has(svg):nth-of-type(2)' }, since: next, premium: true, find: 'lembrar guardar sobre mim' },
    { id: 'traduzir', name: 'Traduzir e explicar texto', line: 'Selecione um texto em qualquer programa e aperte o atalho. Também resume e corrige.', keys: 'T', show: { tab: 'assistant', state: { picked2: true, turns: [] }, mark: '[data-act=ask]' }, since: next, premium: true, find: 'ingles idioma lingua resumir corrigir portugues selecionado' },
    { id: 'whatsapp', name: 'WhatsApp', line: 'O WhatsApp Web no Nook. O Nib deixa a mensagem escrita, e quem envia é você.', say: 'Manda mensagem pro João dizendo que já saí', where: 'Mais, em WhatsApp', show: { tab: 'whatsapp' }, since: next, premium: true, find: 'zap mensagem conversa recado' },
  ] },
  { id: 'arquivos', name: 'Arquivos e música', moment: 'tarde', items: [
    { id: 'estante', name: 'Estante', line: 'Solte um arquivo no notch e pegue depois, em outra janela. O original não sai do lugar.', where: 'Aba Estante', views: [['Guardados', { tab: 'shelf' }], ['Soltando', { tab: 'shelf', variant: 'drop' }]], since: '0.9', find: 'arrastar arquivo pdf guardar pasta airdrop' },
    { id: 'capturas', name: 'Capturas de tela', line: 'Tirou uma captura? Ela já aparece na Estante, pronta para arrastar.', where: 'Aba Estante', show: { tab: 'shelf', state: { files: [['Nova captura.png', 'PNG', 'sai em 24 h'], ['proposta.pdf', 'PDF', ''], ['dados.csv', 'CSV', '']] }, mark: '.tile:first-child' }, since: '0.15', win: next, find: 'print screenshot imagem foto' },
    { id: 'copias', name: 'Histórico de cópias', line: 'Tudo o que você copiou, com busca e prévia. Senhas ficam de fora.', keys: 'V', show: { tab: 'clipboard' }, since: '0.9', find: 'copiar colar area de transferencia clipboard ctrl c' },
    { id: 'colar', name: 'Colar pelo número', line: 'Os nove últimos itens colam direto, sem abrir o notch.', keys: '1…9', show: { tab: 'clipboard', mark: '#cliplist .c3.no' }, since: '0.15', win: next, find: 'atalho teclado rapido copiar' },
    { id: 'colarjuntos', name: 'Colar vários de uma vez', line: 'Escolha os itens na ordem que quiser e cole todos juntos, um por linha.', where: 'Histórico, em Selecionar', show: { tab: 'clipboard', state: { picking: true, picks: [1, 0, 3] } }, since: '0.15', win: next, find: 'copiar multiplos lista juntos' },
    { id: 'musica', name: 'Música', line: 'Capa, faixa e volume à mão, sem caçar a janela do player.', where: 'Aba Música', views: [['Player', { tab: 'music' }], ['No notch fechado', { face: 'music' }]], since: '0.9', find: 'ouvir spotify youtube apple tocar pausar volume som player' },
    { id: 'letra', name: 'Letra da música', line: 'O verso de agora e o próximo, acompanhando a voz.', where: 'Música, no botão de aspas', show: { tab: 'music', state: { lyrics: true }, mark: '[data-act=lyrics]' }, since: '0.15', win: next, find: 'karaoke cantar verso lyrics' },
    { id: 'troca', name: 'Cartão da faixa nova', line: 'Quando a música troca, a capa e o nome descem do notch por alguns segundos.', show: { face: 'track' }, since: next, find: 'mudou musica tocando agora capa' },
    { id: 'airplay', name: 'Saída de áudio', line: 'Mande o som para a caixa ou para a TV sem abrir os Ajustes.', where: 'Música, no botão AirPlay', show: { tab: 'music', mark: '[aria-label^="Saída de áudio"]' }, since: '0.15', mac: true, find: 'airplay caixa de som fone tv bluetooth' },
    { id: 'gravar', name: 'Gravar a tela', line: 'Com o som do computador, o microfone e o ponteiro, se você quiser. O vídeo vai para a Estante.', where: 'Mais, em Gravar', views: [['Antes', { tab: 'record' }], ['Gravando', { face: 'recording' }]], since: next, premium: true, find: 'video filmar captura tela' },
  ] },
  { id: 'computador', name: 'Seu computador', moment: 'fim', items: [
    { id: 'uso', name: 'Memória e processador', line: 'O que está pesando agora, sem abrir o monitor do sistema.', where: 'Mais, em Sistema', views: [['Tranquilo', { tab: 'system' }], ['Memória cheia', { tab: 'system', variant: 'warning' }]], since: '0.9', find: 'cpu ram lento travando desempenho uso' },
    { id: 'encerrar', name: 'Pausar ou encerrar programas', line: 'Ache quem mais usa o computador e pause ou feche na hora.', where: 'Sistema, na lista de programas', show: { tab: 'system', mark: '#proclist [data-act=pauseProc],#proclist [data-act=quit]' }, since: '0.15', win: next, find: 'fechar matar travado processo app lento' },
    { id: 'discos', name: 'Discos, placa de vídeo e rede', line: 'O espaço de cada disco, o uso da placa de vídeo, a velocidade da internet e a bateria do notebook.', where: 'Mais, em Sistema', show: { tab: 'system', mark: '.row.no>.block:has(>svg:not(.sf)),.row.no>.block:has(+.block>svg:not(.sf))' }, since: next, find: 'gpu hd ssd espaco internet velocidade download bateria temperatura' },
    { id: 'volume', name: 'Volume do computador', line: 'Aumente, diminua ou silencie sem sair do que está fazendo.', say: 'Volume 30%', where: 'Sistema, em Controles', show: { tab: 'system', state: { sysPage: 'controls' }, mark: '[data-vol=master]' }, since: next, find: 'som mudo alto baixo audio' },
    { id: 'volumeapp', name: 'Volume de cada programa', line: 'A música mais baixa, a chamada mais alta. No Mac, vale para o Spotify e o Música.', where: 'Sistema, em Controles', show: { tab: 'system', state: { sysPage: 'controls' }, mark: '[data-vol]:not([data-vol=master])' }, since: next, premium: true, find: 'som mixer audio separado app' },
    { id: 'energia', name: 'Modo de energia', line: 'Gaste menos bateria e esquente menos, com um botão.', where: 'Sistema, em Controles', show: { tab: 'system', state: { sysPage: 'controls' }, mark: '[data-act=low]' }, since: next, find: 'bateria economia pouca energia esquentando' },
    { id: 'desligar', name: 'Desligar daqui a pouco', line: 'Desligue, suspenda ou reinicie depois de 15 minutos ou de algumas horas. O notch avisa antes.', where: 'Sistema, em Controles', views: [['Marcar', { tab: 'system', state: { sysPage: 'controls' }, mark: '[data-act=power],[data-act=later]' }], ['O aviso', { face: 'power' }]], since: next, find: 'suspender reiniciar dormir programar hora' },
    { id: 'jogo', name: 'Modo jogo', line: 'O Nook não abre sozinho nem toca sons até você desligar.', where: 'Sistema, em Controles', show: { tab: 'system', state: { sysPage: 'controls' }, mark: '[data-act=game]' }, since: next, find: 'game jogar silencio fps' },
    { id: 'saude', name: 'Saúde do computador', line: 'Uma nota de 0 a 100, o que fazer para melhorar e quanto tempo você usou por dia.', where: 'Sistema, em Saúde e uso do dia', show: { tab: 'system', state: { sysPage: 'care' } }, since: next, premium: true, find: 'nota diagnostico tempo de uso tela' },
    { id: 'limpeza', name: 'Limpeza', line: 'Veja o que sai e quanto espaço volta. Só apaga depois que você confirma.', where: 'Mais, em Limpeza', views: [['Escolher', { tab: 'mole' }], ['Prévia', { tab: 'mole', state: { mole: 'review' }, mark: '[data-act=clean]' }], ['Projetos', { tab: 'mole', state: { mole: 'projects' } }]], since: next, premium: true, find: 'limpar cache lixo apagar liberar faxina desinstalar mole' },
    { id: 'espaco', name: 'O que ocupa espaço', line: 'Suas pastas da maior para a menor, para achar o que encheu o disco.', where: 'Limpeza, em O que ocupa espaço', show: { tab: 'mole', state: { mole: 'disk' } }, since: next, premium: true, find: 'disco cheio pasta grande armazenamento' },
  ] },
  { id: 'jeito', name: 'Do seu jeito', moment: 'trabalho', items: [
    { id: 'formatos', name: 'Cinco formatos', line: 'Preso ao topo, solto, só uma linha, na lateral ou uma barra larga. Serve em tela com e sem notch.', where: 'Configurações, em Aparência', views: [['Notch', { scene: 'form', form: 'notch' }], ['Ilha', { scene: 'form', form: 'island' }], ['Linha fina', { scene: 'form', form: 'line' }], ['Barra lateral', { scene: 'form', form: 'dock' }], ['Barra', { scene: 'form', form: 'bar' }]], since: next, find: 'forma ilha barra lateral linha visual posicao' },
    { id: 'tema', name: 'Temas', line: 'Troque a cor do painel e dos destaques. Dois são grátis, e os outros quatro são do premium.', where: 'Configurações, em Aparência', views: [['Obsidiana', { tab: 'home' }], ['Oceano', { tab: 'home', theme: 'oceano' }], ['Floresta', { tab: 'home', theme: 'floresta' }], ['Brasa', { tab: 'home', theme: 'brasa' }], ['Rosa', { tab: 'home', theme: 'rosa' }], ['Grafite', { tab: 'home', theme: 'grafite' }]], since: next, find: 'cor cores personalizar azul verde rosa escuro' },
    { id: 'fundo', name: 'Imagem de fundo', line: 'Uma foto sua atrás do painel, escurecida para o texto continuar fácil de ler.', where: 'Configurações, em Aparência', show: { tab: 'home', picture: true }, since: next, premium: true, find: 'foto papel de parede wallpaper personalizar' },
    { id: 'fileira', name: 'Atalhos ao passar o mouse', line: 'Passe o mouse no notch e escolha para onde ir. A fileira mostra só as telas que você usa.', where: 'Configurações, em Notch', show: { face: 'shortcuts' }, since: next, find: 'icones botoes rapido hover' },
    { id: 'roda', name: 'Menu em volta do mouse', line: 'Um atalho, e até oito opções aparecem onde o mouse está. Aponte e clique.', keys: 'M', show: { scene: 'radial' }, since: next, premium: true, find: 'radial roda circulo atalho' },
    { id: 'barraviva', name: 'Hora e uso em repouso', line: 'Com nada acontecendo, o notch mostra a hora, o processador e a memória.', where: 'Configurações, em Notch', show: { face: 'idle' }, since: next, find: 'relogio cpu memoria fechado barra viva' },
    { id: 'reacoes', name: 'Nib que reage', line: 'Ele dança com a música, trabalha com os agentes e se preocupa quando a cota acaba.', where: 'No canto do notch', views: [['Música', { face: 'music' }], ['Agente', { face: 'agent' }], ['Pedido', { face: 'waits' }], ['Pronto', { face: 'done' }], ['Cota baixa', { face: ['quota', { low: true }] }], ['Dormindo', { face: 'asleep' }]], since: '0.9', find: 'mascote personagem bichinho carinha animacao' },
    { id: 'borrar', name: 'Borrar o painel', line: 'Alguém chegou perto? Um clique no olho esconde o que está no notch.', where: 'No olho, no alto do painel', show: { tab: 'home', state: { blur: true } }, since: next, find: 'esconder privacidade ocultar compartilhar tela' },
    { id: 'teclado', name: 'Atalhos do seu jeito', line: 'Troque qualquer atalho global por uma combinação que você prefira.', where: 'Configurações, em Atalhos', show: { scene: 'settings', pane: 'atalhos' }, since: '0.15', win: next, find: 'tecla teclado personalizar mudar' },
    { id: 'desempenho', name: 'Modo de desempenho', line: 'Mais fluidez ou menos bateria: escolha quanto o próprio Nook pode gastar.', where: 'Configurações, em Geral', show: { scene: 'settings', pane: 'geral' }, since: '0.15', win: next, find: 'bateria leve fps animacao economico' },
    { id: 'ajustes', name: 'Configurações com busca', line: 'Escreva o que quer mudar e vá direto à opção.', where: 'Na engrenagem do painel', show: { scene: 'settings', pane: 'busca' }, since: next, find: 'ajustes opcoes preferencias procurar' },
  ] },
].map(group => ({ ...group, items: group.items.map(item => ({ ...item, group: group.id, views: item.views || [['', item.show]] })) }));

export const catalog = groups.flatMap(group => group.items);

const number = version => { const [major, minor] = version.replace(/^v/, '').split('.').map(Number); return major * 1000 + minor; };
export const reached = (releases, version, system = 'macos') => number(releases[system].version) >= number(version);

export const waiting = releases => !reached(releases, next);

// Onde a função já está, conferindo cada sistema com a versão dele que está publicada.
export function availability(item, releases) {
  const mac = reached(releases, item.since), windows = !item.mac && reached(releases, item.win || item.since, 'windows');
  return { mac, windows, soon: !mac && !windows,
    tag: !mac && !windows ? 'em breve' : item.mac ? 'só no Mac' : !windows ? 'Mac' : '',
    note: item.mac ? (mac ? 'Só no Mac.' : 'Em breve, só no Mac.') : mac && windows ? 'No Mac e no Windows.' : mac ? 'No Mac. No Windows, em breve.' : 'Em breve, no Mac e no Windows.' };
}

const plain = text => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9…]+/g, ' ').trim();
const small = new Set('a o e de do da um uma no na em com para pra os as que meu minha quero como'.split(' '));
const indexed = catalog.map(item => ({ item, name: plain(item.name), rest: plain([item.line, item.find, item.where, item.write, item.say, groups.find(group => group.id === item.group).name].filter(Boolean).join(' ')) }));
// "limpando", "limpar" e "limpo" precisam achar "limpeza": palavras longas comparam só o começo.
const stem = word => word.length > 5 ? word.slice(0, Math.max(4, word.length - 3)) : word.length > 4 ? word.slice(0, 4) : word;
const starts = (text, word) => (' ' + text).includes(' ' + word);
export function search(query) {
  const all = plain(query).split(' ').filter(Boolean), words = all.filter(word => !small.has(word));
  if (!(words.length ? words : all).length) return [];
  const used = words.length ? words : all;
  const score = entry => used.reduce((sum, word) => sum + (starts(entry.name, word) ? 9 : starts(entry.name, stem(word)) ? 6 : starts(entry.rest, word) ? 3 : starts(entry.rest, stem(word)) ? 2 : -miss), 0);
  // primeiro o que tem todas as palavras; se nada tiver, o que tem alguma
  let miss = 20;
  let found = indexed.map(entry => [score(entry), entry.item]).filter(([value]) => value > 0);
  if (!found.length) { miss = 0; found = indexed.map(entry => [score(entry), entry.item]).filter(([value]) => value > 0); }
  return found.sort((a, b) => b[0] - a[0]).map(([, item]) => item);
}
