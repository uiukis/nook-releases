# Site do Nook

Landing page e demonstração interativa pública. Os aplicativos nativos são desenvolvidos em um repositório privado separado.

## Desenvolvimento

Requer Node.js 22 ou 24 e npm.

```sh
cd site
npm ci
npm run dev
```

`npm test` verifica a seleção de downloads. `npm run build` gera o site estático em `out/`. O projeto Vercel `nook-site` usa o framework Next.js e a pasta raiz `site`, com publicação de `main` em <https://nook-notch.vercel.app/>. O workflow **Site** verifica testes e build sem consumir armazenamento de artefatos do GitHub.

## Publicar versões

1. Gere os aplicativos no repositório privado e confira os pacotes.
2. Crie uma release neste repositório público, com os binários `Nook-win-x64-Setup.exe`, `Nook-win-arm64-Setup.exe` e/ou `Nook-macOS.dmg`. Inclua `SHA256SUMS.txt` com os hashes dos instaladores anunciados.
3. No rótulo de cada pacote, informe a versão real do aplicativo, por exemplo `macOS 0.12.0-beta`. Isso é obrigatório quando o conteúdo do pacote Mac muda; a versão não é presumida a partir de uma release de Windows.
4. Publique a release. **Sync release downloads** consulta somente os assets públicos deste repositório, valida endereço, tamanho e digest SHA-256, e atualiza `data/releases.json`. A alteração em `main` publica o site pelo vínculo Git da Vercel.

Releases de Windows podem manter o último pacote Mac verificado. Se um pacote Mac for republicado sem mudar, o digest preserva sua versão anterior. Releases incompletas, URLs de outro repositório ou assets sem digest interrompem a sincronização sem modificar os downloads publicados.

Também é possível executar **Sync release downloads → Run workflow** no GitHub ou `npm run sync-releases` localmente. `GH_TOKEN` é opcional para a consulta local e nunca é incluído no site. A sincronização não copia fontes, segredos ou instaladores do repositório privado e não cria novos binários.

## Demonstração

`public/preview/index.html` é o painel do app para Mac refeito em HTML, com as mesmas medidas, cores, ícones e textos das telas em Swift. Ela é gerada por `node scripts/build-demo.mjs` a partir de `scripts/demo/` (`panel.css`, `views.js` com uma função por tela, `panel.js` com a barra, as ações e as mensagens); não edite o HTML gerado. Quando uma tela do app mudar, mude a função dela em `views.js` e a altura em `HEIGHTS`. O painel avisa a página da altura de cada tela, e o notch acompanha.

Os ícones estão em `app/nook-icons.js` e as fontes `Nook Round` e `Inter` (OFL) entram onde não há as da Apple; `Nook Round` é a Inter com as pontas arredondadas, gerada por `scripts/make-round-font.py`. O notch fechado está em `app/notch-faces.js` e `app/notch.css`, em pontos do app, ampliado por `--k`. Os estados de erro, carregamento, vazio, permissões e ações são exemplos. Nenhuma conta é conectada e nenhum comando de sistema é executado. As diferenças de disponibilidade entre macOS e Windows estão descritas no site.

A página é um dia. `app/day.jsx` monta um palco do tamanho da janela que fica parado enquanto a rolagem passa: a barra de menus, um único notch com um único iframe, a paisagem e os textos. `app/moments.js` lista os cinco momentos (hora, título e recursos de cada um) e `app/story-features.json` guarda o texto de cada recurso. A trilha invisível `.day-track` dá a altura da rolagem e os endereços `#chapter-*`.

`app/scroll-controller.js` liga a posição da rolagem ao notch, ao momento e às situações do topo. `app/nib-actor.js` é o único Nib da página: sai do topo, pula nas palavras dos títulos e ocupa os lugares das seções seguintes. O desenho dele está em `app/nib-draw.js`, igual ao aprovado na prévia do app.

Um recurso novo do dia precisa de entrada em `story-features.json`, `moments.js`, `FACES` (`scroll-controller.js`) e na lista `DAY` do `nib-actor.js`. O campo `since` diz em que versão ele sai.

## Todas as funções

`app/catalog.js` lista tudo o que o Nook faz, em seis assuntos. A seção `#tudo` (`app/explorer.jsx`), a busca e as listas Grátis e Premium saem desse arquivo: uma função nova é uma entrada nova nele. O campo `show` diz o que aparece na tela: um painel da demonstração num estado exato, com `mark` apontando o controle (`command: 'open'` em `scripts/demo/panel.js`), uma faixa do notch fechado (`notch-faces.js`) ou uma cena de `explorer-scenes.jsx`, para o que fica fora do painel (formatos, menu do mouse, Órbita, tela cheia e Configurações).

As marcas "em breve", "Mac" e "só no Mac" não são escritas à mão: `since` e `win` são comparados com a versão publicada em `data/releases.json`. Quando a 0.16 for publicada e sincronizada, elas somem do site sozinhas, junto com os avisos sobre a próxima versão.

## Direção visual

A luz muda com a hora. As cores do céu, do sol e das quatro serras são variáveis por `data-moment` em `app/day.css`; as serras estão em `app/ridges.js`. Depois da noite vêm a Órbita (noite), o Nib (lilás `#d6c5f6`), os planos e os sistemas (claro) e o final, que amanhece de novo.

Bricolage Grotesque e Instrument Sans são locais, sob OFL em `public/fonts/`. O logotipo e os desenhos do Nib fazem parte da identidade do Nook. Veja também os avisos de terceiros na raiz.

## Abertura

A página abre às 22:10, de perto: o notch aparece grande, com o Nib dormindo dentro, e a câmera olha para o céu. O relógio corre até 6:50, a lua se põe, a câmera desce até o vale, o sol nasce, o lembrete acorda o Nib e ele pula do notch para o lugar dele na página. O roteiro está em `app/opening.js`.

O céu do amanhecer, o notch e o Nib são os da própria página. A noite é uma camada (`.intro-sky`) que só muda de opacidade, e o resto anda por `transform`, para não repintar a tela inteira. No fim todos já estão no lugar: ao mudar algo aqui, confira que nada se move quando `body[data-intro]` vira `done`. Não aplique `transform` em `.hero-nib-scene`: isso muda a referência de posição do Nib e ele voa para o topo da janela.

Dura 3,6 s, com limite de 5,2 s. Botão, Escape, redimensionar ou começar a rolar encerram, e a cena termina de assentar em meio segundo. Movimento reduzido, economia de dados e deep links entram direto no conteúdo. O painel de demonstração só carrega depois da abertura. As aberturas anteriores continuam em `nook-intro/` e não são carregadas pelo site.

Todo o material do Nook permanece com os direitos reservados indicados na raiz. A publicação do site e dos instaladores não concede uma licença de código aberto para os aplicativos.

As timelines da landing compartilham `app/nook-motion.js` com o HyperFrames: montagem, voo, abertura e troca de conteúdo do notch, navegação, hover e humores. `npm run build` sincroniza a cópia da composição antes de compilar. Para revisar esses movimentos no HyperFrames, execute `node scripts/prepare-motion-review.mjs`; o projeto de revisão será criado em `.local/nook-motion-review/`, sem alterar a abertura curta do site. A CLI permanece fixada em 0.9.94 para reprodutibilidade; a versão 0.9.96 está disponível.


`app/product-motion.js` guarda o retorno dos botões e a abertura da janela de downloads.

O documento e a demonstração incluem `darkreader-lock`, pois já possuem tema próprio. Não se usa `suppressHydrationWarning` para esconder diferenças.