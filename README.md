# FastAIX Studio

A visual block IDE (Blockly 13, Zelos renderer) for building `.aix` extensions for **MIT App Inventor**, **Kodular**, **Niotron** and **AndroidBuilder**. FastAIX turns your blocks into Java and Jewel's [FAST-CLI](https://github.com/jewelshkjony/fast-cli) compiles it.

**Free for everyone.** FastAIX is a static site on GitHub Pages: no server, no account, no payment and no data collection. Projects stay in the browser and builds run in **each user's own GitHub Actions**, always with the newest FAST-CLI (8.5.0 at the time of writing).

- Studio: https://iagolirapasssos.github.io/fastaix/
- About FAST-CLI: https://iagolirapasssos.github.io/fastaix/fast-cli.html
- Docs inside the Studio: the **Wiki & Docs** tab.

## What you get

- **Blocks for everything an extension needs:** functions, events, properties, designer properties, fields, lifecycle (resume, pause, stop, destroy), threads, HTTP, JSON, files, sensors, media, notifications, dialogs, timers, text-to-speech, device tools and more.
- **Dynamic components:** create Buttons, Labels, TextBoxes, CheckBoxes, Switches and Images inside any VerticalArrangement or HorizontalArrangement at run time.
- **Chatbot UI:** turn an arrangement into a chat with bubbles, times and a typing indicator.
- **Beautifier:** rounded corners, borders, gradients, shadows, padding, text style, ripple and animations for any visible component.
- **35 block examples and 12 Java examples** in **File → Examples**, all compiled with the newest FAST-CLI before each release.
- **Every FAST-CLI command and argument** in the FAST CLI tab (`build`, `sync`, `check`, `clean`, `jetify`, `create`, `add`, `upgrade`, `copy`, `migrate` and the global flags).
- English by default, with Portuguese, Spanish and Hindi.

## How the IDE compiles an extension

```
 Blocks (Blockly workspace)
   │  js/fastaix-generator.js + js/fastaix-blocks-extra.js
   ▼
 Java source ──► project files (fast.yml, AndroidManifest.xml, proguard-rules.pro,
   │              icon, helpers, assets, deps)     index.html: montarArquivosParaCompilacao()
   ▼
 GitHub Actions in the user's account             js/fastaix-actions.js
   │  private repo "fastaix-builds", branch fastaix/build/<id>
   │  workflow: download newest FAST-CLI → set up JDK → fast sync build <args>
   ▼
 Branch fastaix/result/<id> with log + out/*.aix ──► the Studio downloads the .aix,
                                                      shows the log, deletes both branches
```

1. **Blocks → Java.** `gerarCodigoJavaPrincipal()` in [`js/fastaix-generator.js`](js/fastaix-generator.js) walks the workspace. Top blocks (`@Function`, `@Event`, `@Property`, fields, lifecycle) become class members; every statement and expression block has an entry in the registry `FASTAIX_GEN.stmt` / `FASTAIX_GEN.expr` that returns Java text. The generator keeps a context (fields, helper methods, constructor lines, permissions, declared events), so a block can ask for a shared helper once (`GEN.helper`, `GEN.H.ui`, `GEN.H.view`...) and for a permission (`GEN.perm`), which ends up in the manifest. Events are always fired on the UI thread with typed values (`GEN.disparar`).
2. **Project files.** `sincronizarBlocosComProjeto()` stores the Java in `projetoAtivo`, `gerarFastYml()` writes `fast.yml` in the FAST-CLI 8.5.0 format and `gerarAndroidManifest()` writes the manifest. `montarArquivosParaCompilacao()` builds the same folder layout `fast create` makes (`src/<package>/<Name>.java`, `src/AndroidManifest.xml`, `assets/`, `deps/`).
3. **GitHub Actions.** `FASTAIX_ACTIONS.build()` in [`js/fastaix-actions.js`](js/fastaix-actions.js) uses the user's classic token (scopes `repo` and `workflow`) to create the private repository `fastaix-builds` once, then commits each build to a temporary branch `fastaix/build/<id>` with:
   - the project in `project/`;
   - the choices in `.fastaix/` (command, JDK, FAST-CLI version);
   - the current FastAIX workflow in `.github/workflows/fastaix-build.yml` (the `WORKFLOW` constant), so every user always runs the newest workflow.
4. **The workflow** finds the newest FAST-CLI release (or the version pinned with `fast upgrade -to`), caches it, installs the chosen JDK (11 by default) and runs `fast sync build <args>`. Only `build`, `sync`, `check`, `clean` and `jetify` run there; `normalizeCommand()` refuses any other command, shell characters and `-dir`.
5. **The result** (log and `out/`) comes back on `fastaix/result/<id>`. The Studio downloads the `.aix`, shows the log in its terminal and deletes both branches.

Commands that only change project files (`create`, `add`, `upgrade`) run in the browser (`executarComandoNoNavegador()` in `index.html`). `copy` and `migrate` need FAST-CLI on a computer, so they run on the optional local server.

### Optional local server

[`fast-builder-server/`](fast-builder-server) is a small Node.js server that runs FAST-CLI on your computer or a VPS. Choose **Local server or VPS** in the Build tab. Every FAST-CLI command works there.

### Security

- The token never passes through a FastAIX server (there is none) and never goes into a log. It only talks to `api.github.com`.
- A private builds repository uses the user's Actions minutes (2,000 a month on the free plan). Users can choose a public builds repository for unlimited minutes, knowing the code becomes visible.

### FAST-CLI Premium

Users who bought FAST-CLI Premium from Jewel can paste the token (or load the `.license` file) in **Build → FAST-CLI Premium**. It is kept in `localStorage`. On the next build the Studio saves it as the encrypted secret `FAST_PREMIUM_LICENSE` of the builds repository (sealed with the repository public key through libsodium) and the workflow writes it to `FAST_HOME/.license`, masked in the log and deleted at the end. Removing the token in the browser also removes the secret on the next build. If the log still says `-free`, the license was not accepted on GitHub machines.

## Code map

| File | What it does |
|------|--------------|
| `index.html` | The Studio: layout, i18n texts, toolbox, base blocks, project tree, editor, fast.yml tab, Build tab, terminal, File menu. |
| `js/fastaix-generator.js` | Blocks → Java: registry `FASTAIX_GEN`, type inference, helpers, `gerarCodigoJavaPrincipal()`. |
| `js/fastaix-blocks-extra.js` | Extra blocks and their Java: fields, dynamic components, beautifier, chatbot, async HTTP, timers, dialogs, device and utility blocks. |
| `js/fastaix-examples.js` | The block examples, written with a small DSL that produces Blockly JSON. `gerarProjetoDoExemplo(id)` builds one without the UI. |
| `js/fastaix-fastcli.js` | FAST-CLI version check (newest release on GitHub, cached for 6 hours) and the spec of every command and argument, used by the FAST CLI panel and the docs. |
| `js/fastaix-actions.js` | GitHub Actions build: token, repository, workflow, branches, Premium secret. |
| `js/fastaix-wiki.js` | The Wiki & Docs tab (en, pt, es, hi). |
| `fast-cli.html` | Public page about FAST-CLI. |
| `fast-builder-server/` | Optional local build server. |
| `tests/` | The checks described below. |

## Contributing

### Run it

```bash
npm install          # jsdom, blockly and jszip, only for the tests
npx serve -l 5000 .  # open http://localhost:5000
```

### Test it

```bash
npm test                                          # page checks + full UI test in jsdom
node tests/build-examples.js                      # generate every block example
FAST_HOME=~/Fast node tests/build-examples.js     # generate and compile each one with FAST-CLI
FAST_HOME=~/Fast node tests/build-examples.js ChatbotUI Counter   # only some
```

`tests/ui.js` loads the whole Studio in jsdom, renders the docs and the FAST CLI panel, loads every example into the workspace and checks the generated Java. `tests/build-examples.js` writes each example as a FAST project in your temp folder and runs `fast sync build`.

### Add a block

1. Define the block in `EXTRA_BLOCKS` in `js/fastaix-blocks-extra.js` (Blockly JSON) and add it to a category in `categoriasExtrasToolbox()`.
2. Register its Java in `FASTAIX_GEN.stmt` or `FASTAIX_GEN.expr` in the same file. Read inputs with `GEN.valor`, `GEN.texto`, `GEN.numero` or `GEN.logico`, add shared code with `GEN.helper`, permissions with `GEN.perm`, and fire events with `GEN.disparar`.
3. Use it in an example and run the build test.

### Add an example

Add an entry to `js/fastaix-examples.js` with `id`, `cat`, `icon`, `pacote`, `desc` and `howto` (English and Portuguese) and the blocks built with the DSL helpers (`fn`, `ev`, `field`, `set`, `fire`...). It shows up in **File → Examples**, in the gallery and in the docs.

### Keep FAST-CLI current

- The Studio checks the newest FAST-CLI release every time it opens, and the build workflow always downloads it.
- [`fast-cli-canary.yml`](.github/workflows/fast-cli-canary.yml) runs every Monday and on each change: it builds a sample with the newest FAST-CLI, runs `npm test` and compiles every block example. A red run means a new FAST-CLI changed something.
- When FAST-CLI adds a command or argument, add it to `FAST_CLI_SPEC` in `js/fastaix-fastcli.js` and, if it should run on Actions, to `ALLOWED_COMMANDS` in `js/fastaix-actions.js`.

### Publish

[`pages.yml`](.github/workflows/pages.yml) publishes the site on every push to `main` (Settings → Pages → Source: **GitHub Actions**).

## Credits and licenses

- **FastAIX Studio** © 2026 Francisco Iago Lira Passos. See [LICENSE.md](LICENSE.md). Everything you create (code and `.aix`) is yours. Bug reports and pull requests are welcome; read the license before reusing the code.
- **FAST-CLI** belongs to [Jewel](https://github.com/jewelshkjony/fast-cli) and has its own license: free personal use; commercial use, modification and redistribution only with his permission. FastAIX does not redistribute FAST-CLI: each build downloads the official release in the user's own GitHub Actions.

Channel: [YouTube @prof.iagolira](https://www.youtube.com/@prof.iagolira)
