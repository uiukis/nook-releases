# Nook

Uma pequena central de comando no topo da tela para música, arquivos, agentes de IA e ferramentas do dia a dia.

[Conhecer e experimentar o Nook](https://nook-notch.vercel.app/) · [Todas as versões](https://github.com/uiukis/nook-releases/releases)

## Baixar a beta

Os instaladores são públicos: não é necessário entrar no GitHub para baixar.

| Sistema | Download | Versão do app |
| --- | --- | --- |
| Windows 10 (2004+) ou Windows 11, Intel/AMD | [Instalador x64](https://github.com/uiukis/nook-releases/releases/download/v0.14.0-beta/Nook-win-x64-Setup.exe) | 0.14.0-beta |
| Windows em ARM64 | [Instalador ARM64](https://github.com/uiukis/nook-releases/releases/download/v0.14.0-beta/Nook-win-arm64-Setup.exe) | 0.14.0-beta |
| macOS 14+, Apple Silicon ou Intel | [Nook-macOS.dmg](https://github.com/uiukis/nook-releases/releases/download/v0.14.0-beta/Nook-macOS.dmg) | 0.14.0-beta |

[O que mudou nesta versão](https://github.com/uiukis/nook-releases/releases/tag/v0.14.0-beta) · [Somas SHA-256 dos downloads](https://github.com/uiukis/nook-releases/releases/download/v0.14.0-beta/SHA256SUMS.txt)

## Instalar no Windows

1. Confira **Configurações → Sistema → Sobre → Tipo de sistema**. Escolha x64 para Intel/AMD ou ARM64 para um PC com processador ARM.
2. Execute o instalador e siga o assistente. Os componentes necessários vêm no pacote; a instalação é para sua conta e cria um atalho no menu Iniciar.
3. Abra o Nook pelo menu Iniciar. O notch aparece no topo da tela e o ícone fica na bandeja, perto do relógio.

**Atualizar:** encerre o Nook pela bandeja e execute o novo instalador. **Desinstalar:** use Configurações → Aplicativos → Aplicativos instalados.

A beta ainda não tem assinatura de distribuição. Alguns PCs gerenciados e configurações do Windows podem bloquear apps sem assinatura. [Informações da Microsoft](https://support.microsoft.com/en-us/windows/security/threat-malware-protection/smart-app-control-frequently-asked-questions).

## Instalar no macOS

1. Abra o arquivo `.dmg` e arraste o Nook para Aplicativos.
2. Ejete a imagem de disco e abra o Nook em Aplicativos.
3. **Só na primeira instalação:** a beta não tem a assinatura de distribuição da Apple (assinatura local, sem notarização), então o Mac pode dizer que não consegue verificar o Nook ou que o app está danificado. Abra o **Terminal**, rode esta linha e depois abra o Nook:

   ```bash
   xattr -dr com.apple.quarantine /Applications/Nook.app
   ```

   Ela só retira a marca de "baixado da internet" do Nook e não pede senha. Use apenas com o Nook baixado das releases deste projeto. Sem Terminal: feche o aviso, vá em **Ajustes do Sistema → Privacidade e Segurança** e escolha **Abrir Mesmo Assim**. [Guia da Apple para a primeira abertura](https://support.apple.com/pt-br/102445)

Para atualizar, encerre o Nook antes de substituir a cópia em Aplicativos.

## Sobre este repositório

Este repositório reúne os instaladores, notas de versão, documentação e o [site público](site/README.md). O código-fonte dos aplicativos macOS e Windows continua privado. A demonstração do site usa dados de exemplo e não executa comandos no computador de quem visita.

O site é publicado a partir de `main`, na pasta `site`. Ao publicar ou editar uma release, o workflow **Sync release downloads** atualiza os links e versões disponíveis. O processo é descrito em [site/README.md](site/README.md).

Encontrou um problema? [Abra uma issue](https://github.com/uiukis/nook-releases/issues), informando a versão do Nook, o sistema e como reproduzir. Não inclua senhas, credenciais ou arquivos pessoais.

© 2026 Wilker Quirino. Todos os direitos reservados. Avisos de componentes de terceiros estão em [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).
