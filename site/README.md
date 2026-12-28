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

`app/notch-hero.jsx` é o Mac do topo: um notch que muda de largura conforme a situação e abre na demonstração. O desenho do Nib está em `app/nib-draw.js`, igual ao aprovado na prévia do app. `app/landing.jsx` contém a landing e seus capítulos, um por item de `app/story-features.json`. O texto rola de um lado e uma tela de Mac fica parada do outro (`app/story.css`), com um único notch e um único iframe que nunca mudam de lugar. `app/nib-actor.js` é o único Nib da página: sai do topo, pula nas palavras dos títulos, abre o notch ao chegar e ocupa os lugares das seções seguintes. `app/scroll-controller.js` liga o capítulo na tela ao notch.


## Direção visual e recursos

O design aprovado combina a composição da primeira proposta com o fundo carvão da terceira e o lilás `#d6c5f6` da primeira. O Nib pequeno ocupa o palco inicial; as funcionalidades aparecem no notch dentro de cada seção conforme a página é percorrida. Cada capítulo tem situações de exemplo e controles reais da simulação.

Bricolage Grotesque e Instrument Sans são locais, sob OFL em `public/fonts/`. Manrope e o papel de parede anterior permanecem como recursos do projeto. O logotipo e os desenhos do Nib fazem parte da identidade do Nook. Veja também os avisos de terceiros na raiz.

## Abertura em HyperFrames

A abertura do site é "O Nib nasce do notch": o notch desce, o Nib espia, pula, reage ao notch ganhando vida e voa para o topo da página. O roteiro está em `app/opening.js`, tirado da composição HyperFrames aprovada em `docs/nook-intro-preview` do repositório do app. O projeto anterior, da logo, continua em `nook-intro/` e não é mais carregado pelo site.

`app/opening.js` espera as fontes locais, mede o notch e o Nib reais do topo, e dura cerca de 4,7 s. Pode ser pulada por botão ou Escape; movimento reduzido, economia de dados e deep links entram direto no conteúdo, redimensionar também libera, e há um limite global de 5,2 s. Não há loop.

Para mudar a abertura, edite a composição, confira com `hyperframes check` e leve os tempos para `app/opening.js`.

Todo o material do Nook permanece com os direitos reservados indicados na raiz. A publicação do site e dos instaladores não concede uma licença de código aberto para os aplicativos.

As timelines da landing compartilham `app/nook-motion.js` com o HyperFrames: montagem, voo, abertura e troca de conteúdo do notch, navegação, hover e humores. `npm run build` sincroniza a cópia da composição antes de compilar. Para revisar esses movimentos no HyperFrames, execute `node scripts/prepare-motion-review.mjs`; o projeto de revisão será criado em `.local/nook-motion-review/`, sem alterar a abertura curta do site. A CLI permanece fixada em 0.9.94 para reprodutibilidade; a versão 0.9.96 está disponível.


`app/product-motion.js` guarda o retorno dos botões e a abertura da janela de downloads.

O SVG da abertura é montado após a hidratação em uma região controlada pelo runtime de movimento. O HTML inicial mantém essa região vazia, evitando comparar uma cópia SVG modificada por extensões de tema com a árvore React. O documento e a demonstração incluem `darkreader-lock`, pois já possuem tema próprio. Não se usa `suppressHydrationWarning` para esconder diferenças.