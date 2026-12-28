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

`public/preview/index.html` é uma simulação do painel redesenhado, com as telas do app, os estados de cada uma e uma folha de ajustes simplificada. Ela é gerada por `node scripts/build-demo.mjs` a partir de `scripts/demo/`; não edite o HTML gerado. Os estados de erro, carregamento, vazio, permissões e ações são exemplos. Nenhuma conta é conectada e nenhum comando de sistema é executado. As diferenças de disponibilidade entre macOS e Windows estão descritas no site.

A página é um dia. `app/day.jsx` monta um palco do tamanho da janela que fica parado enquanto a rolagem passa: a barra de menus, um único notch com um único iframe, a paisagem e os textos. `app/moments.js` lista os cinco momentos (hora, título e recursos de cada um) e `app/story-features.json` guarda o texto de cada recurso. A trilha invisível `.day-track` dá a altura da rolagem e os endereços `#chapter-*`.

`app/scroll-controller.js` liga a posição da rolagem ao notch, ao momento e às situações do topo. `app/nib-actor.js` é o único Nib da página: sai do topo, pula nas palavras dos títulos e ocupa os lugares das seções seguintes. O desenho dele está em `app/nib-draw.js`, igual ao aprovado na prévia do app.

Um recurso novo precisa de entrada em `story-features.json`, `moments.js`, `FACES` (`scroll-controller.js`) e na lista `DAY` do `nib-actor.js`. O campo `tag` marca o que é premium ou ainda não saiu: quando a versão com essas novidades for publicada, tire as marcas "Na próxima versão", as marcas `soon` de `app/everything.jsx` e a frase sobre a próxima versão.

## Direção visual

A luz muda com a hora. As cores do céu, do sol e das quatro serras são variáveis por `data-moment` em `app/day.css`; as serras estão em `app/ridges.js`. Depois da noite vêm a Órbita (noite), o Nib (lilás `#d6c5f6`), os planos e os sistemas (claro) e o final, que amanhece de novo.

Bricolage Grotesque e Instrument Sans são locais, sob OFL em `public/fonts/`. O logotipo e os desenhos do Nib fazem parte da identidade do Nook. Veja também os avisos de terceiros na raiz.

## Abertura em HyperFrames

A abertura do site é "O Nib nasce do notch": o notch desce, o Nib espia, pula, reage ao notch ganhando vida e voa para o topo da página. O roteiro está em `app/opening.js`, tirado da composição HyperFrames aprovada em `docs/nook-intro-preview` do repositório do app. O projeto anterior, da logo, continua em `nook-intro/` e não é mais carregado pelo site.

`app/opening.js` espera as fontes locais, mede o notch e o Nib reais do topo, e dura cerca de 4,7 s. Pode ser pulada por botão ou Escape; movimento reduzido, economia de dados e deep links entram direto no conteúdo, redimensionar também libera, e há um limite global de 5,2 s. Não há loop.

Para mudar a abertura, edite a composição, confira com `hyperframes check` e leve os tempos para `app/opening.js`.

Todo o material do Nook permanece com os direitos reservados indicados na raiz. A publicação do site e dos instaladores não concede uma licença de código aberto para os aplicativos.

As timelines da landing compartilham `app/nook-motion.js` com o HyperFrames: montagem, voo, abertura e troca de conteúdo do notch, navegação, hover e humores. `npm run build` sincroniza a cópia da composição antes de compilar. Para revisar esses movimentos no HyperFrames, execute `node scripts/prepare-motion-review.mjs`; o projeto de revisão será criado em `.local/nook-motion-review/`, sem alterar a abertura curta do site. A CLI permanece fixada em 0.9.94 para reprodutibilidade; a versão 0.9.96 está disponível.


`app/product-motion.js` guarda o retorno dos botões e a abertura da janela de downloads.

O SVG da abertura é montado após a hidratação em uma região controlada pelo runtime de movimento. O HTML inicial mantém essa região vazia, evitando comparar uma cópia SVG modificada por extensões de tema com a árvore React. O documento e a demonstração incluem `darkreader-lock`, pois já possuem tema próprio. Não se usa `suppressHydrationWarning` para esconder diferenças.