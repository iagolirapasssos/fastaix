# FastAIX Studio

Editor visual em blocos (Blockly 13 Zelos) e IDE para criar extensões `.aix` para **MIT App Inventor**, **Kodular**, **Niotron** e **AndroidBuilder**, compiladas pelo [FAST-CLI](https://github.com/jewelshkjony/fast-cli) do Jewel.

**Tudo grátis.** O FastAIX roda só no GitHub Pages: não tem servidor, não tem conta, não tem pagamento e não coleta dados. Os projetos ficam no navegador e a compilação roda no **GitHub Actions da conta de cada usuário**, sempre com a versão mais nova do FAST-CLI.

Site: https://iagolirapasssos.github.io/fastaix/ · Página sobre o FAST-CLI: https://iagolirapasssos.github.io/fastaix/fast-cli.html

## Como a compilação funciona

1. O usuário cria um **token clássico** do GitHub com os escopos `repo` e `workflow` ([abrir a tela já com eles marcados](https://github.com/settings/tokens/new?scopes=repo,workflow&description=FastAIX%20Studio)).
2. Na aba **Compilação** do FastAIX, cola o token e clica em **Conectar e testar**. O token fica só no navegador (na aba, ou guardado se marcar "Lembrar") e só é enviado para `api.github.com`.
3. Na primeira compilação, o FastAIX cria o repositório privado `fastaix-builds` na conta do usuário.
4. Cada compilação vira um commit num ramo temporário `fastaix/build/<id>` com:
   - o projeto em `project/`;
   - as escolhas em `.fastaix/` (comando, JDK, versão do FAST-CLI);
   - o workflow atual do FastAIX em `.github/workflows/fastaix-build.yml`.
5. O workflow descobre a versão mais nova do FAST-CLI nos releases oficiais (ou usa a versão fixada), guarda em cache, instala o JDK escolhido (11 por padrão) e roda `fast sync build <args>`.
6. O log e os arquivos de `out/` voltam no ramo `fastaix/result/<id>`. O FastAIX baixa o `.aix`, mostra o log no terminal e apaga os dois ramos.

Como o workflow vai junto em cada compilação, todo usuário usa sempre o workflow mais novo do FastAIX, sem precisar atualizar nada.

O código fica em [`js/fastaix-actions.js`](js/fastaix-actions.js).

### Segurança

- O token nunca passa por servidor do FastAIX (não existe um) e nunca vai para log.
- Só os comandos `build`, `sync`, `clean` e `jetify` rodam no Actions. Os argumentos só aceitam letras, números, espaços e `- . _ =`, e `-dir` é recusado.
- Repositório privado usa os minutos de Actions do plano do usuário (2.000 por mês no plano grátis). Quem quiser minutos ilimitados pode marcar "repositório de builds público", sabendo que o código fica visível.

### FAST-CLI Premium

Quem comprou o Premium do FAST-CLI com o Jewel pode colar o token (ou carregar o arquivo `.license`) em **Compilação > FAST-CLI Premium**. Ele fica salvo no `localStorage` do navegador. Na compilação seguinte, o FastAIX grava o token como segredo criptografado `FAST_PREMIUM_LICENSE` do repositório de builds (com a chave pública do repositório, via libsodium), e o workflow coloca o conteúdo em `FAST_HOME/.license`, mascarado no log e apagado no fim. Se o token for apagado no navegador, o segredo também sai do GitHub na próxima compilação.

A licença do Jewel vale para um dispositivo e cada compilação roda numa máquina nova do GitHub. Se o log mostrar `-free`, o Premium não foi aceito no Actions.

### Servidor local (opcional)

Quem preferir compilar no próprio computador ou numa VPS ainda pode usar o `fast-builder-server` (Node.js). Basta escolher **Servidor local ou VPS** na aba Compilação.

## Rodar e publicar

```bash
# testar no computador
npx serve -l 5000 .

# conferir antes de publicar
node tests/check-site.js
```

O workflow [`pages.yml`](.github/workflows/pages.yml) publica o site no GitHub Pages a cada push na `main` (em Settings > Pages, a fonte deve ser **GitHub Actions**). O workflow [`fast-cli-canary.yml`](.github/workflows/fast-cli-canary.yml) compila uma extensão de exemplo toda segunda-feira com o FAST-CLI mais novo, para avisar se uma versão nova quebrar algo.

## Créditos e licenças

- **FastAIX Studio** © 2026 Francisco Iago Lira Passos. Veja o [LICENSE.md](LICENSE.md). Tudo o que você cria (código e `.aix`) é seu.
- **FAST-CLI** é do [Jewel](https://github.com/jewelshkjony/fast-cli) e tem licença própria: uso pessoal livre; uso comercial, modificação e redistribuição só com permissão dele. O FastAIX não redistribui o FAST-CLI: cada compilação baixa a versão oficial no GitHub Actions do próprio usuário.

Canal: [YouTube @prof.iagolira](https://www.youtube.com/@prof.iagolira)
