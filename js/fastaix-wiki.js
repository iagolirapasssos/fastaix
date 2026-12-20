/*
 * FastAIX Studio - "Wiki & Docs" tab.
 * Text in English (default), Portuguese, Spanish and Hindi. The commands table
 * is built from FAST_CLI_SPEC, so it always matches the FAST CLI panel.
 * Inline marks: `code` and **bold**.
 * Author: Francisco Iago Lira Passos.
 */
(function (root) {
  'use strict';

  const WIKI = {
    en: {
      titulo: 'FastAIX Studio Docs',
      sub: 'Build App Inventor, Kodular, Niotron and AndroidBuilder extensions with blocks. FastAIX writes the Java and Jewel\'s FAST-CLI compiles it in your own GitHub Actions, for free.',
      indice: 'On this page',
      secoes: [
        { id: 'how', icon: 'account_tree', t: 'How FastAIX builds your extension', p: [
          'Everything happens in your browser and in your own GitHub account. There is no FastAIX server and no account to create.',
        ], passos: [
          '**Blocks → Java.** The generator turns each block into Java: `@Function`, `@Event`, `@Property` and the helper code the blocks need. Open the Generated Java tab to read it.',
          '**Project files.** FastAIX adds `fast.yml`, `src/AndroidManifest.xml` (with the permissions your blocks need), `proguard-rules.pro`, the icon, helpers and assets, the same layout as `fast create`.',
          '**GitHub Actions.** The project goes to a private repository called `fastaix-builds` in your account. A workflow downloads the newest FAST-CLI, installs the JDK you chose and runs `fast sync build`.',
          '**Your .aix.** FastAIX reads the result, shows the log in the terminal and gives you the `.aix` to import in App Inventor or Kodular. The temporary branches are deleted.',
        ] },
        { id: 'start', icon: 'rocket_launch', t: 'Quick start', passos: [
          'Open **File → Examples** and pick one, or start with **File → New Project**.',
          'Click **Connect GitHub** and paste a classic token with the `repo` and `workflow` scopes. The token stays in this browser and only talks to api.github.com.',
          'Press **Compile AIX** (Ctrl+B). The first build takes about two minutes, the next ones are faster because FAST-CLI is cached.',
          'Download the `.aix` and import it in App Inventor (Extension → Import extension).',
        ] },
        { id: 'blocks', icon: 'extension', t: 'Writing extensions with blocks', p: [
          '**@Function** blocks become the purple method blocks in App Inventor. Use the gear to add arguments; each argument has a name and a type (`String`, `int`, `double`, `boolean`, `YailList`, `YailDictionary`, `AndroidViewComponent`, `Component`, `Object`).',
          '**@Event** blocks declare events. Fire them with "trigger event": FastAIX always calls them on the screen thread, even from a background block, so App Inventor never crashes.',
          '**Fields** keep values between calls. Tick "@Property" to read and change them from App Inventor and "Designer" to show them in the Properties panel.',
          '**Permissions** are automatic: blocks that use the internet, vibration or notifications add the permission to the manifest by themselves.',
          'Blocks you are not sure about? The Generated Java tab shows exactly what each block becomes.',
        ] },
        { id: 'dynamic', icon: 'dashboard_customize', t: 'Dynamic components, chatbot and beautifier', p: [
          'Add an `AndroidViewComponent` argument to a function and pass a VerticalArrangement, HorizontalArrangement or their Scroll versions. Dynamic component blocks create Buttons, Labels, TextBoxes, CheckBoxes, Switches and Images inside it at run time; each one has an id you choose.',
          'Clicks fire the @Event you name in the block (with the id as a String parameter). Read what the user typed with "text of dynamic".',
          'The Chatbot blocks turn the arrangement into a chat with bubbles, time and a "typing..." indicator. The ChatbotUI example shows how to connect it to any AI: answer the MessageSent event and call AddBotReply.',
          'Beautifier blocks work with any visible component or dynamic id: rounded corners, borders, gradients, shadows, padding, text style, ripple, opacity, rotation and animations. Colors can be App Inventor colors or text like `#4B3FD8`.',
        ] },
        { id: 'examples', icon: 'apps', t: 'Examples', p: [
          '**Block examples** generate all their Java from the blocks: change anything and build again. All of them are compiled with the newest FAST-CLI before each release (see `tests/build-examples.js`).',
          '**Java examples** open in manual mode: edit the code in the Tree tab. Click "Blocks" mode again to go back to the blocks.',
        ], lista: 'examples' },
        { id: 'cli', icon: 'terminal', t: 'FAST-CLI commands and arguments', p: [
          'The FAST CLI tab builds the command for you. Commands marked GitHub Actions run there (or on the local server); create, add and upgrade are done by FastAIX in the browser; copy and migrate need FAST-CLI on your computer.',
          '`fast upgrade -to 8.4.0` pins that version for your builds; `fast upgrade` goes back to the newest one. FastAIX checks the newest release on GitHub every time you open it.',
        ], tabela: 'cli' },
        { id: 'yml', icon: 'settings', t: 'fast.yml in short', itens: [
          '`author`, `min_sdk` (14+), `compile_sdk` (36 by default) and `target_platform` (appinventor, kodular, niotron, androidbuilder).',
          '`dependencies` and `compile_time`: local `.jar`/`.aar` files in `deps/` (remote `group:artifact:version` is premium).',
          '`assets`: extra files in `assets/` (your extension icon is added automatically).',
          '`R8`, `R8_fullMode`, `proguard`, `desugar_dex`, `gen_docs`, `deannonate`, `omit_provided_classes`: build switches, also in the fast.yml tab.',
          'Premium: `repositories`, `shared_deps`, `aars`, `override`, `manifests`, `xmls`, `shader`, `jni_libs`, `fastguard`, `minimizer`, `desugar_core`, `syntax` (Java 9-28), `java_home`, `default_args`.',
        ] },
        { id: 'annotations', icon: 'code', t: 'FAST annotations', p: [
          'FAST needs only one class annotation, `@Component`. The short names below are what the generator writes; the classic App Inventor names still work.',
        ], anotacoes: true },
        { id: 'premium', icon: 'workspace_premium', t: 'FAST-CLI Premium', p: [
          'If you bought FAST-CLI Premium from Jewel, paste the token (or load the `.license` file) in the Build tab. It is saved only in this browser and goes to GitHub as an encrypted repository secret. If the build log still says `-free`, the license was not accepted on GitHub machines: talk to Jewel.',
        ] },
        { id: 'server', icon: 'dns', t: 'Optional: your own build server', p: [
          'Prefer to compile on your computer or a VPS? Download the local server (File → Download Local Server), install JDK 11+ and Node.js, run `npm install` and `node server.js`, then choose "Local server" in the Build tab. Every FAST-CLI command, including copy and migrate, runs there.',
        ] },
        { id: 'help', icon: 'help', t: 'Troubleshooting', itens: [
          '**The token is missing scopes:** create a classic token with `repo` and `workflow` checked.',
          '**Actions did not start:** open the `fastaix-builds` repository on GitHub, go to Actions and enable workflows.',
          '**BUILD FAILED:** the terminal shows the Java error with the line number. Open the Generated Java tab to see that line.',
          '**Nothing happens with a dynamic component:** pass an arrangement (not a Button) to the AndroidViewComponent argument, and use a Scroll arrangement for long lists.',
          '**Notifications on Android 13+:** call the permission request block once before showing notifications.',
        ] },
        { id: 'contribute', icon: 'volunteer_activism', t: 'Contributing', p: [
          'The FastAIX source code is on GitHub. Bug reports and pull requests are welcome; read LICENSE.md first. The README explains the architecture (generator, blocks, examples, Actions workflow) and how to run the tests that compile every example.',
        ], link: true },
      ],
      thCmd: 'Command', thOnde: 'Runs on', thArgs: 'Arguments', onde: { actions: 'GitHub Actions / server', browser: 'FastAIX (browser)', local: 'your computer / server' },
      thNovo: 'FAST (short)', thVelho: 'Classic App Inventor', repo: 'Open the repository on GitHub',
    },
    pt: {
      titulo: 'Documentação do FastAIX Studio',
      sub: 'Crie extensões para App Inventor, Kodular, Niotron e AndroidBuilder com blocos. O FastAIX escreve o Java e o FAST-CLI do Jewel compila no seu próprio GitHub Actions, de graça.',
      indice: 'Nesta página',
      secoes: [
        { id: 'how', icon: 'account_tree', t: 'Como o FastAIX compila sua extensão', p: [
          'Tudo acontece no seu navegador e na sua própria conta do GitHub. Não existe servidor do FastAIX nem conta para criar.',
        ], passos: [
          '**Blocos → Java.** O gerador transforma cada bloco em Java: `@Function`, `@Event`, `@Property` e o código auxiliar que os blocos precisam. Abra a aba Java Gerado para ler.',
          '**Arquivos do projeto.** O FastAIX acrescenta `fast.yml`, `src/AndroidManifest.xml` (com as permissões que seus blocos usam), `proguard-rules.pro`, o ícone, helpers e assets, no mesmo formato do `fast create`.',
          '**GitHub Actions.** O projeto vai para um repositório privado `fastaix-builds` na sua conta. Um workflow baixa o FAST-CLI mais novo, instala o JDK escolhido e roda `fast sync build`.',
          '**Seu .aix.** O FastAIX lê o resultado, mostra o log no terminal e entrega o `.aix` para importar no App Inventor ou no Kodular. Os ramos temporários são apagados.',
        ] },
        { id: 'start', icon: 'rocket_launch', t: 'Começo rápido', passos: [
          'Abra **Arquivo → Exemplos** e escolha um, ou comece em **Arquivo → Novo Projeto**.',
          'Clique em **Conectar GitHub** e cole um token clássico com os escopos `repo` e `workflow`. O token fica só neste navegador e só conversa com api.github.com.',
          'Aperte **Compilar AIX** (Ctrl+B). A primeira compilação leva uns dois minutos; as próximas são mais rápidas porque o FAST-CLI fica em cache.',
          'Baixe o `.aix` e importe no App Inventor (Extension → Import extension).',
        ] },
        { id: 'blocks', icon: 'extension', t: 'Escrevendo extensões com blocos', p: [
          'Blocos **@Function** viram os blocos roxos de método no App Inventor. Use a engrenagem para pôr argumentos; cada um tem nome e tipo (`String`, `int`, `double`, `boolean`, `YailList`, `YailDictionary`, `AndroidViewComponent`, `Component`, `Object`).',
          'Blocos **@Event** declaram eventos. Dispare com "trigger event": o FastAIX sempre chama na thread da tela, mesmo de dentro de um bloco em segundo plano, então o App Inventor não trava.',
          '**Campos** guardam valores entre chamadas. Marque "@Property" para ler e mudar pelo App Inventor e "Designer" para aparecer no painel de Propriedades.',
          '**Permissões** são automáticas: blocos que usam internet, vibração ou notificações colocam a permissão no manifest sozinhos.',
          'Na dúvida sobre um bloco? A aba Java Gerado mostra exatamente o que cada bloco vira.',
        ] },
        { id: 'dynamic', icon: 'dashboard_customize', t: 'Componentes dinâmicos, chatbot e embelezador', p: [
          'Ponha um argumento `AndroidViewComponent` numa função e passe uma VerticalArrangement, HorizontalArrangement ou as versões Scroll. Os blocos de componentes dinâmicos criam Botões, Legendas, Caixas de texto, Caixas de seleção, Interruptores e Imagens dentro dela durante a execução; cada um tem um id escolhido por você.',
          'Os cliques disparam o @Event que você escreve no bloco (com o id como parâmetro String). Leia o que a pessoa digitou com "text of dynamic".',
          'Os blocos de Chatbot transformam a organização num chat com balões, horário e indicador "digitando...". O exemplo ChatbotUI mostra como ligar a qualquer IA: responda o evento MessageSent e chame AddBotReply.',
          'Os blocos do Embelezador funcionam com qualquer componente visível ou id dinâmico: cantos arredondados, bordas, degradês, sombras, espaçamento, estilo do texto, toque animado, transparência, rotação e animações. As cores podem ser do App Inventor ou texto como `#4B3FD8`.',
        ] },
        { id: 'examples', icon: 'apps', t: 'Exemplos', p: [
          '**Exemplos de blocos** geram todo o Java pelos blocos: mude o que quiser e compile de novo. Todos são compilados com o FAST-CLI mais novo antes de cada versão (veja `tests/build-examples.js`).',
          '**Exemplos em Java** abrem no modo manual: edite o código na aba Árvore. Volte ao modo Blocos quando quiser.',
        ], lista: 'examples' },
        { id: 'cli', icon: 'terminal', t: 'Comandos e argumentos do FAST-CLI', p: [
          'A aba FAST CLI monta o comando para você. Os comandos marcados GitHub Actions rodam lá (ou no servidor local); create, add e upgrade são feitos pelo FastAIX no navegador; copy e migrate precisam do FAST-CLI no seu computador.',
          '`fast upgrade -to 8.4.0` fixa essa versão nas suas compilações; `fast upgrade` volta para a mais nova. O FastAIX confere a versão mais nova no GitHub toda vez que abre.',
        ], tabela: 'cli' },
        { id: 'yml', icon: 'settings', t: 'fast.yml resumido', itens: [
          '`author`, `min_sdk` (14+), `compile_sdk` (36 por padrão) e `target_platform` (appinventor, kodular, niotron, androidbuilder).',
          '`dependencies` e `compile_time`: arquivos `.jar`/`.aar` em `deps/` (remotos `grupo:artefato:versão` são premium).',
          '`assets`: arquivos extras em `assets/` (o ícone da extensão entra sozinho).',
          '`R8`, `R8_fullMode`, `proguard`, `desugar_dex`, `gen_docs`, `deannonate`, `omit_provided_classes`: chaves de compilação, também na aba fast.yml.',
          'Premium: `repositories`, `shared_deps`, `aars`, `override`, `manifests`, `xmls`, `shader`, `jni_libs`, `fastguard`, `minimizer`, `desugar_core`, `syntax` (Java 9-28), `java_home`, `default_args`.',
        ] },
        { id: 'annotations', icon: 'code', t: 'Anotações do FAST', p: [
          'O FAST precisa só de uma anotação de classe, `@Component`. Os nomes curtos abaixo são os que o gerador escreve; os nomes clássicos do App Inventor também funcionam.',
        ], anotacoes: true },
        { id: 'premium', icon: 'workspace_premium', t: 'FAST-CLI Premium', p: [
          'Se você comprou o FAST-CLI Premium do Jewel, cole o token (ou carregue o arquivo `.license`) na aba Compilação. Ele fica salvo só neste navegador e vai para o GitHub como segredo criptografado do repositório. Se o log ainda mostrar `-free`, a licença não foi aceita nas máquinas do GitHub: fale com o Jewel.',
        ] },
        { id: 'server', icon: 'dns', t: 'Opcional: seu próprio servidor de compilação', p: [
          'Prefere compilar no seu computador ou numa VPS? Baixe o servidor local (Arquivo → Baixar Servidor Local), instale JDK 11+ e Node.js, rode `npm install` e `node server.js`, e escolha "Servidor local" na aba Compilação. Todos os comandos do FAST-CLI, incluindo copy e migrate, rodam lá.',
        ] },
        { id: 'help', icon: 'help', t: 'Problemas comuns', itens: [
          '**O token não tem os escopos:** crie um token clássico com `repo` e `workflow` marcados.',
          '**O Actions não começou:** abra o repositório `fastaix-builds` no GitHub, vá em Actions e ative os workflows.',
          '**BUILD FAILED:** o terminal mostra o erro do Java com o número da linha. Abra a aba Java Gerado para ver essa linha.',
          '**Componente dinâmico não aparece:** passe uma organização (não um Botão) no argumento AndroidViewComponent e use uma organização Scroll para listas longas.',
          '**Notificações no Android 13+:** chame o bloco que pede a permissão uma vez antes de mostrar notificações.',
        ] },
        { id: 'contribute', icon: 'volunteer_activism', t: 'Como contribuir', p: [
          'O código do FastAIX está no GitHub. Relatos de erro e pull requests são bem-vindos; leia o LICENSE.md antes. O README explica a arquitetura (gerador, blocos, exemplos, workflow do Actions) e como rodar os testes que compilam todos os exemplos.',
        ], link: true },
      ],
      thCmd: 'Comando', thOnde: 'Roda em', thArgs: 'Argumentos', onde: { actions: 'GitHub Actions / servidor', browser: 'FastAIX (navegador)', local: 'seu computador / servidor' },
      thNovo: 'FAST (curto)', thVelho: 'App Inventor clássico', repo: 'Abrir o repositório no GitHub',
    },
    es: {
      titulo: 'Documentación de FastAIX Studio',
      sub: 'Crea extensiones para App Inventor, Kodular, Niotron y AndroidBuilder con bloques. FastAIX escribe el Java y FAST-CLI de Jewel lo compila en tu propio GitHub Actions, gratis.',
      indice: 'En esta página',
      secoes: [
        { id: 'how', icon: 'account_tree', t: 'Cómo FastAIX compila tu extensión', p: ['Todo ocurre en tu navegador y en tu propia cuenta de GitHub. No hay servidor de FastAIX ni cuenta que crear.'], passos: [
          '**Bloques → Java.** El generador convierte cada bloque en Java: `@Function`, `@Event`, `@Property` y el código auxiliar necesario.',
          '**Archivos del proyecto.** FastAIX añade `fast.yml`, `src/AndroidManifest.xml` (con los permisos que usan tus bloques), `proguard-rules.pro`, el icono, helpers y assets.',
          '**GitHub Actions.** El proyecto va a un repositorio privado `fastaix-builds` en tu cuenta. Un workflow descarga el FAST-CLI más nuevo y ejecuta `fast sync build`.',
          '**Tu .aix.** FastAIX lee el resultado, muestra el log y te da el `.aix` para importar.',
        ] },
        { id: 'start', icon: 'rocket_launch', t: 'Inicio rápido', passos: [
          'Abre **Archivo → Ejemplos** o **Archivo → Nuevo Proyecto**.',
          'Pulsa **Conectar GitHub** y pega un token clásico con `repo` y `workflow`. El token queda solo en este navegador.',
          'Pulsa **Compilar AIX** (Ctrl+B).',
          'Descarga el `.aix` e impórtalo en App Inventor.',
        ] },
        { id: 'blocks', icon: 'extension', t: 'Extensiones con bloques', p: [
          'Los bloques **@Function** son métodos; usa el engranaje para añadir argumentos con nombre y tipo.',
          'Los bloques **@Event** declaran eventos; FastAIX siempre los llama en el hilo de la pantalla.',
          'Los **campos** guardan valores; marca "@Property" y "Designer" para usarlos desde App Inventor.',
          'Los **permisos** se añaden solos al manifest.',
        ] },
        { id: 'dynamic', icon: 'dashboard_customize', t: 'Componentes dinámicos, chatbot y embellecedor', p: [
          'Añade un argumento `AndroidViewComponent` y pasa una organización (VerticalArrangement, HorizontalArrangement o Scroll). Los bloques dinámicos crean Botones, Etiquetas, Cajas de texto, Casillas, Interruptores e Imágenes con un id.',
          'Los clics disparan el @Event que nombras en el bloque. El chatbot convierte la organización en un chat con burbujas y "escribiendo...".',
          'El embellecedor da esquinas redondeadas, bordes, degradados, sombras, estilo de texto, ripple y animaciones a cualquier componente.',
        ] },
        { id: 'examples', icon: 'apps', t: 'Ejemplos', p: ['Los **ejemplos de bloques** generan todo el Java; los **ejemplos Java** se abren en modo manual.'], lista: 'examples' },
        { id: 'cli', icon: 'terminal', t: 'Comandos y argumentos de FAST-CLI', p: ['La pestaña FAST CLI construye el comando. create, add y upgrade los hace FastAIX en el navegador; copy y migrate necesitan FAST-CLI en tu computadora.'], tabela: 'cli' },
        { id: 'yml', icon: 'settings', t: 'fast.yml en breve', itens: [
          '`author`, `min_sdk`, `compile_sdk`, `target_platform`.', '`dependencies`, `compile_time`, `assets`.', '`R8`, `R8_fullMode`, `proguard`, `desugar_dex`, `gen_docs`, `deannonate`, `omit_provided_classes`.',
        ] },
        { id: 'annotations', icon: 'code', t: 'Anotaciones de FAST', p: ['FAST solo necesita `@Component` en la clase.'], anotacoes: true },
        { id: 'premium', icon: 'workspace_premium', t: 'FAST-CLI Premium', p: ['Pega tu token en la pestaña Compilación. Se guarda solo en este navegador y va a GitHub como secreto cifrado.'] },
        { id: 'server', icon: 'dns', t: 'Opcional: tu propio servidor', p: ['Descarga el servidor local, instala JDK 11+ y Node.js, ejecuta `npm install` y `node server.js` y elige "Servidor local".'] },
        { id: 'help', icon: 'help', t: 'Problemas comunes', itens: ['**Token sin permisos:** usa un token clásico con `repo` y `workflow`.', '**BUILD FAILED:** mira la línea del error en la pestaña Java Generado.'] },
        { id: 'contribute', icon: 'volunteer_activism', t: 'Contribuir', p: ['El código de FastAIX está en GitHub. Lee LICENSE.md antes de contribuir. El README explica la arquitectura y las pruebas.'], link: true },
      ],
      thCmd: 'Comando', thOnde: 'Se ejecuta en', thArgs: 'Argumentos', onde: { actions: 'GitHub Actions / servidor', browser: 'FastAIX (navegador)', local: 'tu computadora / servidor' },
      thNovo: 'FAST (corto)', thVelho: 'App Inventor clásico', repo: 'Abrir el repositorio en GitHub',
    },
    hi: {
      titulo: 'FastAIX Studio दस्तावेज़',
      sub: 'ब्लॉक से App Inventor, Kodular, Niotron और AndroidBuilder एक्सटेंशन बनाएं। FastAIX Java लिखता है और Jewel का FAST-CLI उसे आपके GitHub Actions में मुफ़्त कंपाइल करता है।',
      indice: 'इस पेज पर',
      secoes: [
        { id: 'how', icon: 'account_tree', t: 'FastAIX एक्सटेंशन कैसे बनाता है', p: ['सब कुछ आपके ब्राउज़र और आपके GitHub खाते में होता है।'], passos: [
          '**ब्लॉक → Java.** जनरेटर हर ब्लॉक को Java में बदलता है।',
          '**प्रोजेक्ट फ़ाइलें.** `fast.yml`, `AndroidManifest.xml`, आइकन और helpers जोड़े जाते हैं।',
          '**GitHub Actions.** प्रोजेक्ट आपके निजी `fastaix-builds` रिपॉजिटरी में जाता है और `fast sync build` चलता है।',
          '**आपकी .aix.** FastAIX नतीजा पढ़कर `.aix` देता है।',
        ] },
        { id: 'start', icon: 'rocket_launch', t: 'जल्दी शुरुआत', passos: ['**File → Examples** खोलें।', '`repo` और `workflow` स्कोप वाला क्लासिक टोकन जोड़ें।', '**Compile AIX** (Ctrl+B) दबाएं।', '`.aix` App Inventor में इम्पोर्ट करें।'] },
        { id: 'blocks', icon: 'extension', t: 'ब्लॉक से एक्सटेंशन', p: ['**@Function** मेथड बनाते हैं, **@Event** इवेंट, और **फ़ील्ड** मान रखते हैं। अनुमतियाँ अपने आप जुड़ती हैं।'] },
        { id: 'dynamic', icon: 'dashboard_customize', t: 'डायनेमिक कंपोनेंट, चैटबॉट और ब्यूटीफायर', p: ['`AndroidViewComponent` आर्गुमेंट में एक arrangement पास करें; ब्लॉक उसमें बटन, लेबल, टेक्स्टबॉक्स आदि बनाते हैं। चैटबॉट और स्टाइल ब्लॉक किसी भी कंपोनेंट पर काम करते हैं।'] },
        { id: 'examples', icon: 'apps', t: 'उदाहरण', p: ['ब्लॉक उदाहरण पूरा Java बनाते हैं; Java उदाहरण मैनुअल मोड में खुलते हैं।'], lista: 'examples' },
        { id: 'cli', icon: 'terminal', t: 'FAST-CLI कमांड और आर्गुमेंट', p: ['FAST CLI टैब कमांड बनाता है।'], tabela: 'cli' },
        { id: 'annotations', icon: 'code', t: 'FAST एनोटेशन', p: ['FAST को क्लास पर केवल `@Component` चाहिए।'], anotacoes: true },
        { id: 'premium', icon: 'workspace_premium', t: 'FAST-CLI प्रीमियम', p: ['Build टैब में अपना टोकन चिपकाएं। वह केवल इस ब्राउज़र में रहता है।'] },
        { id: 'contribute', icon: 'volunteer_activism', t: 'योगदान', p: ['FastAIX का कोड GitHub पर है। योगदान से पहले LICENSE.md पढ़ें। README आर्किटेक्चर समझाता है।'], link: true },
      ],
      thCmd: 'कमांड', thOnde: 'कहाँ चलता है', thArgs: 'आर्गुमेंट', onde: { actions: 'GitHub Actions / सर्वर', browser: 'FastAIX (ब्राउज़र)', local: 'आपका कंप्यूटर / सर्वर' },
      thNovo: 'FAST (छोटा)', thVelho: 'क्लासिक App Inventor', repo: 'GitHub पर रिपॉजिटरी खोलें',
    },
  };
  root.FASTAIX_WIKI = WIKI;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inline = (s) => esc(s)
    .replace(/`([^`]+)`/g, '<code style="background:#EEF2FF;color:#3730A3;padding:1px 5px;border-radius:5px;font-family:\'JetBrains Mono\',monospace;font-size:.92em">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

  const ANOTACOES = [
    ['@Component(versionName, description, iconName)', '@DesignerComponent + @SimpleObject(external = true)'],
    ['@Function("...")', '@SimpleFunction(description = "...")'],
    ['@Event("...")', '@SimpleEvent(description = "...")'],
    ['@Property(description = "...")', '@SimpleProperty(description = "...")'],
    ['@Designer(editorType, defaultValue)', '@DesignerProperty(editorType, defaultValue)'],
    ['fast.yml + AndroidManifest.xml', '@UsesPermissions, @UsesLibraries, @UsesAssets'],
  ];

  function tabelaCli(t) {
    const spec = root.FAST_CLI_SPEC;
    if (!spec) return '';
    const lang = t === WIKI.pt ? 'pt' : (t === WIKI.es ? 'es' : (t === WIKI.hi ? 'hi' : 'en'));
    const tr = (o) => (o && (o[lang] || o.en)) || '';
    const linhas = Object.keys(spec.commands).map((c) => {
      const s = spec.commands[c];
      const args = (s.args || []).map((a) => `<code>${esc(a.flag)}</code>`).join(' ');
      return `<tr><td style="padding:7px;border-top:1px solid #E2E8F0;font-family:'JetBrains Mono',monospace;font-weight:800;white-space:nowrap">fast ${esc(c)}</td><td style="padding:7px;border-top:1px solid #E2E8F0">${esc(tr(s.desc))}</td><td style="padding:7px;border-top:1px solid #E2E8F0;white-space:nowrap;color:#475569">${esc(t.onde[s.where] || s.where)}</td><td style="padding:7px;border-top:1px solid #E2E8F0">${args || '-'}</td></tr>`;
    }).join('');
    const globais = spec.global.map((a) => `<code>${esc(a.flag)}</code>`).join(' ');
    return `<div style="overflow-x:auto;margin-top:10px"><table style="width:100%;border-collapse:collapse;font-size:12px;background:#fff;border:1px solid #E2E8F0;border-radius:10px"><thead><tr style="background:#F1F5F9;text-align:left"><th style="padding:7px">${esc(t.thCmd)}</th><th style="padding:7px"></th><th style="padding:7px">${esc(t.thOnde)}</th><th style="padding:7px">${esc(t.thArgs)}</th></tr></thead><tbody>${linhas}<tr><td style="padding:7px;border-top:1px solid #E2E8F0;font-weight:800">global</td><td colspan="3" style="padding:7px;border-top:1px solid #E2E8F0">${globais}</td></tr></tbody></table></div>`;
  }

  function listaExemplos() {
    const ex = root.FASTAIX_EXEMPLOS_BLOCOS || [];
    return `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">${ex.map((e) => `<button type="button" class="btn pequeno wiki-ex" data-ex="${esc(e.id)}" style="background:#fff"><span class="ms" style="font-size:16px">${esc(e.icon || 'extension')}</span>${esc(e.nome)}</button>`).join('')}</div>`;
  }

  root.renderizarTutoriaisWiki = function renderizarTutoriaisWiki(lang) {
    const cx = document.getElementById('aba-wiki');
    if (!cx) return;
    const t = WIKI[lang] || WIKI.en;
    const versao = (root.FAST_CLI_VERSAO && root.FAST_CLI_VERSAO.atual) || '8.5.0';
    const sec = t.secoes.map((s) => {
      let h = `<section id="wiki-${s.id}" style="background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:18px;scroll-margin-top:10px">
        <h3 style="margin:0 0 10px;font-size:16px;color:#1E1B4B;display:flex;align-items:center;gap:8px"><span class="ms" style="color:#4B3FD8">${s.icon}</span>${esc(s.t)}</h3>`;
      (s.p || []).forEach((p) => { h += `<p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#334155">${inline(p)}</p>`; });
      if (s.passos) h += `<ol style="margin:4px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:7px;font-size:13px;line-height:1.55;color:#334155">${s.passos.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`;
      if (s.itens) h += `<ul style="margin:4px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:13px;line-height:1.55;color:#334155">${s.itens.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`;
      if (s.tabela === 'cli') h += tabelaCli(t);
      if (s.lista === 'examples') h += listaExemplos();
      if (s.anotacoes) h += `<div style="overflow-x:auto;margin-top:8px"><table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr style="background:#F1F5F9;text-align:left"><th style="padding:7px">${esc(t.thNovo)}</th><th style="padding:7px">${esc(t.thVelho)}</th></tr></thead><tbody>${ANOTACOES.map(([a, b]) => `<tr><td style="padding:7px;border-top:1px solid #E2E8F0"><code>${esc(a)}</code></td><td style="padding:7px;border-top:1px solid #E2E8F0;color:#64748B"><code>${esc(b)}</code></td></tr>`).join('')}</tbody></table></div>`;
      if (s.link) h += `<a href="https://github.com/iagolirapasssos/fastaix#readme" target="_blank" rel="noopener" class="btn pequeno primario" style="margin-top:6px;text-decoration:none;display:inline-flex"><span class="ms">open_in_new</span>${esc(t.repo)}</a>`;
      return h + '</section>';
    }).join('');
    cx.innerHTML = `<div style="max-width:900px;margin:0 auto;display:flex;flex-direction:column;gap:16px">
      <div style="background:linear-gradient(135deg,#1E1B4B,#312E81);color:#fff;border-radius:16px;padding:22px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <h2 style="margin:0;font-size:21px;font-weight:900">${esc(t.titulo)}</h2>
          <span style="font-size:11px;font-weight:800;background:#10B981;color:#fff;padding:3px 10px;border-radius:12px;font-family:'JetBrains Mono',monospace">FAST-CLI v<span class="fast-cli-versao">${esc(versao)}</span></span>
        </div>
        <p style="margin:8px 0 0;color:#CBD5E1;font-size:13.5px;line-height:1.55">${esc(t.sub)}</p>
        <nav style="display:flex;flex-wrap:wrap;gap:6px;margin-top:14px" aria-label="${esc(t.indice)}">${t.secoes.map((s) => `<a href="#wiki-${s.id}" data-wiki-ir="${s.id}" style="color:#E0E7FF;background:rgba(255,255,255,.1);padding:4px 10px;border-radius:99px;font-size:11.5px;text-decoration:none">${esc(s.t)}</a>`).join('')}</nav>
      </div>
      ${sec}
    </div>`;
    cx.querySelectorAll('[data-wiki-ir]').forEach((a) => {
      a.onclick = (ev) => {
        ev.preventDefault();
        const alvo = cx.querySelector('#wiki-' + a.dataset.wikiIr);
        if (alvo) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
    cx.querySelectorAll('.wiki-ex').forEach((bt) => {
      bt.onclick = () => { if (typeof root.carregarExemploBlocos === 'function') root.carregarExemploBlocos(bt.dataset.ex); };
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
