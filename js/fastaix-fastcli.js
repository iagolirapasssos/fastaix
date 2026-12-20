/*
 * FastAIX Studio - FAST-CLI commands, arguments and version.
 *
 * FAST_CLI_SPEC describes every command and argument of FAST-CLI 8.5.0
 * (output of `fast` with no arguments, plus the official wiki). The "FAST CLI"
 * panel, the command line builder and the docs are all built from it, so a new
 * FAST-CLI argument only needs a new line here.
 *
 * "where" says how FastAIX runs the command:
 *   actions - in the user's GitHub Actions (or the local server)
 *   browser - done by FastAIX itself in the browser (same result as FAST-CLI)
 *   local   - needs FAST-CLI on the user's own computer (or the local server)
 *
 * Author: Francisco Iago Lira Passos.
 */
(function (root) {
  'use strict';

  const VERSAO_CONHECIDA = '8.5.0';
  const CHAVE_CACHE = 'FASTAIX_FAST_CLI_LATEST';

  const FAST_CLI_VERSAO = root.FAST_CLI_VERSAO = {
    conhecida: VERSAO_CONHECIDA,
    atual: VERSAO_CONHECIDA,
    data: '2026-12-14',
    url: 'https://github.com/jewelshkjony/fast-cli/releases/latest',
    fonte: 'built-in',
  };

  const L = (en, pt, es, hi) => ({ en, pt, es: es || en, hi: hi || en });

  const FAST_CLI_SPEC = root.FAST_CLI_SPEC = {
    global: [
      { flag: '-d', kind: 'bool', desc: L('Verbose logging (debug build).', 'Log detalhado (build de depuração).', 'Registro detallado (build de depuración).', 'विस्तृत लॉग (डिबग बिल्ड)।') },
      { flag: '-dir', kind: 'text', placeholder: '/path/to/project', actions: false, desc: L('Project directory (not used in GitHub Actions, FastAIX sends the project).', 'Pasta do projeto (não usada no GitHub Actions, o FastAIX envia o projeto).', 'Carpeta del proyecto (no se usa en GitHub Actions).', 'प्रोजेक्ट फ़ोल्डर (GitHub Actions में नहीं)।') },
      { flag: '-yml', kind: 'text', placeholder: 'kodular.yml', desc: L('Use another config file for this build/sync.', 'Usa outro arquivo de configuração neste build/sync.', 'Usa otro archivo de configuración.', 'इस बिल्ड के लिए दूसरी config फ़ाइल।') },
      { flag: '-minSdk', kind: 'number', placeholder: '14', desc: L('Override the minimum Android SDK API.', 'Troca o SDK mínimo do Android.', 'Cambia el SDK mínimo de Android.', 'न्यूनतम Android SDK बदलें।') },
      { flag: '-target', kind: 'select', options: ['', 'appinventor', 'kodular', 'niotron', 'androidbuilder'], desc: L('Target builder platform.', 'Plataforma de destino.', 'Plataforma de destino.', 'लक्ष्य प्लेटफ़ॉर्म।') },
      { flag: '-gradle', kind: 'bool', group: 'resolver', desc: L('Use Gradle as dependency resolver (premium).', 'Usa o Gradle para baixar dependências (premium).', 'Usa Gradle como resolvedor (premium).', 'Gradle resolver (प्रीमियम)।') },
      { flag: '-maven', kind: 'bool', group: 'resolver', desc: L('Use Maven as dependency resolver (premium).', 'Usa o Maven para baixar dependências (premium).', 'Usa Maven como resolvedor (premium).', 'Maven resolver (प्रीमियम)।') },
    ],
    commands: {
      build: {
        where: 'actions',
        desc: L('Builds the extension (.aix in out/). FastAIX runs "fast sync build".', 'Compila a extensão (.aix em out/). O FastAIX roda "fast sync build".', 'Compila la extensión (.aix en out/).', 'एक्सटेंशन बनाता है (.aix)।'),
        args: [
          { flag: '-r', kind: 'bool', desc: L('Run ProGuard (release build, smaller).', 'Roda o ProGuard (versão final, menor).', 'Ejecuta ProGuard.', 'ProGuard चलाएं।') },
          { flag: '-s', kind: 'bool', desc: L('Run the R8 shrinker.', 'Roda o R8 para encolher.', 'Ejecuta R8.', 'R8 श्रिंकर चलाएं।') },
          { flag: '-b', kind: 'bool', desc: L('Generate blocks as PNGs.', 'Gera os blocos em PNG.', 'Genera bloques PNG.', 'ब्लॉक PNG बनाएं।') },
          { flag: '-mini', kind: 'bool', desc: L('Run the minimizer (premium).', 'Roda o minimizador (premium).', 'Minimizador (premium).', 'मिनिमाइज़र (प्रीमियम)।') },
          { flag: '-dx', kind: 'bool', desc: L('DEX bytecode with the R8 dexer.', 'Bytecode DEX com o dexer do R8.', 'DEX con el dexer de R8.', 'R8 dexer से DEX।') },
          { flag: '-o', kind: 'bool', desc: L('Optimize size with zip compression.', 'Diminui o tamanho com compressão zip.', 'Optimiza tamaño con zip.', 'zip से आकार घटाएं।') },
          { flag: '-m', kind: 'bool', desc: L('Keep activity/service/receiver/provider classes from the manifest.', 'Mantém as classes declaradas no manifest.', 'Mantiene clases del manifest.', 'manifest की क्लास रखें।') },
          { flag: '-kt', kind: 'bool', desc: L('Keep Kotlin module & metadata while merging.', 'Mantém módulo e metadados do Kotlin.', 'Mantiene metadatos de Kotlin.', 'Kotlin मेटाडेटा रखें।') },
          { flag: '--core-lib', kind: 'bool', desc: L('Run coreLibraryDesugaring (premium).', 'Roda o coreLibraryDesugaring (premium).', 'coreLibraryDesugaring (premium).', 'coreLibraryDesugaring (प्रीमियम)।') },
          { flag: '--non-class', kind: 'bool', desc: L('Allow non-class resources while merging dependencies.', 'Aceita recursos que não são classes ao juntar dependências.', 'Permite recursos no-clase.', 'non-class संसाधन।') },
          { flag: '-shadow', kind: 'bool', desc: L('Run the blocks generator with shadow blocks (premium).', 'Gera os blocos com blocos sombra (premium).', 'Bloques sombra (premium).', 'शैडो ब्लॉक (प्रीमियम)।') },
          { flag: '-online', kind: 'bool', desc: L('Run the Gradle resolver with internet access.', 'Roda o resolvedor Gradle com internet.', 'Gradle con internet.', 'इंटरनेट के साथ Gradle।') },
        ],
      },
      sync: {
        where: 'actions',
        desc: L('Downloads and prepares dependencies and resources.', 'Baixa e prepara dependências e recursos.', 'Sincroniza dependencias.', 'डिपेंडेंसी सिंक करें।'),
        args: [
          { flag: '-f', kind: 'bool', desc: L('Clear caches before parsing AARs.', 'Limpa caches antes de ler os AARs.', 'Limpia cachés de AAR.', 'AAR कैश साफ़ करें।') },
          { flag: '-mani', kind: 'bool', desc: L('Merge manifests from AARs into src/AndroidManifest.xml (premium).', 'Junta os manifests dos AARs (premium).', 'Combina manifests (premium).', 'manifest मर्ज (प्रीमियम)।') },
          { flag: '-self', kind: 'bool', desc: L('Resolve tools from outside the project directory.', 'Busca as ferramentas fora da pasta do projeto.', 'Herramientas fuera del proyecto.', 'प्रोजेक्ट के बाहर से टूल।') },
          { flag: '-ns', kind: 'bool', desc: L('Resolve dependencies with sources.jar.', 'Baixa as dependências com sources.jar.', 'Con sources.jar.', 'sources.jar के साथ।') },
          { flag: '--del-remote', kind: 'bool', desc: L('Clear caches of downloaded dependencies.', 'Apaga o cache das dependências baixadas.', 'Borra caché remota.', 'डाउनलोड कैश हटाएं।') },
          { flag: '--del-local', kind: 'bool', desc: L('Clear caches of parsed local AARs.', 'Apaga o cache dos AARs locais.', 'Borra caché local.', 'लोकल AAR कैश हटाएं।') },
        ],
      },
      check: {
        where: 'actions',
        positional: [{ name: 'url', placeholder: 'https://.../extension.aix (empty = the extension you are building)' }],
        desc: L('Prints extension metadata and SHA-256. Empty = builds and checks your project.', 'Mostra os dados da extensão e o SHA-256. Vazio = compila e confere o seu projeto.', 'Muestra metadatos y SHA-256.', 'मेटाडेटा और SHA-256।'),
        args: [{ flag: '_t', kind: 'text', placeholder: 'token', desc: L('Community session token, to download from the MIT community.', 'Token da sessão da comunidade, para baixar da comunidade do MIT.', 'Token de sesión de la comunidad.', 'कम्युनिटी सेशन टोकन।') }],
      },
      clean: {
        where: 'actions',
        desc: L('Cleans build caches.', 'Limpa os caches de compilação.', 'Limpia cachés.', 'कैश साफ़ करें।'),
        args: [{ flag: '-x', kind: 'bool', desc: L('Also delete the out/ directory.', 'Apaga também a pasta out/.', 'Borra también out/.', 'out/ भी हटाएं।') }],
      },
      jetify: {
        where: 'actions',
        desc: L('Migrates Android support libraries to AndroidX.', 'Migra bibliotecas de suporte para AndroidX.', 'Migra a AndroidX.', 'AndroidX में बदलें।'),
        args: [],
      },
      create: {
        where: 'browser',
        positional: [{ name: 'ComponentName', placeholder: 'MyExtension' }],
        desc: L('Creates a new project (FastAIX makes it here, with the same files).', 'Cria um projeto novo (o FastAIX cria aqui, com os mesmos arquivos).', 'Crea un proyecto nuevo.', 'नया प्रोजेक्ट।'),
        args: [
          { flag: '-p', kind: 'text', placeholder: 'com.example', desc: L('Package name.', 'Nome do pacote.', 'Paquete.', 'पैकेज।') },
          { flag: '-a', kind: 'text', placeholder: 'Author', desc: L('Author name.', 'Nome do autor.', 'Autor.', 'लेखक।') },
          { flag: '-l', kind: 'select', options: ['java', 'kotlin', 'xtend'], desc: L('Language.', 'Linguagem.', 'Lenguaje.', 'भाषा।') },
          { flag: '-case', kind: 'bool', desc: L('Keep the package name case sensitive.', 'Mantém maiúsculas no nome do pacote.', 'Respeta mayúsculas.', 'केस सेंसिटिव।') },
          { flag: '-all', kind: 'bool', desc: L('Write every available attribute in fast.yml.', 'Escreve todos os atributos no fast.yml.', 'Todos los atributos.', 'सभी एट्रिब्यूट।') },
        ],
      },
      add: {
        where: 'browser',
        positional: [{ name: 'kind', options: ['helper', 'component'] }, { name: 'Name', placeholder: 'Colors' }],
        desc: L('Adds a helper enum (drop-down blocks) or another component class to the project.', 'Adiciona um helper enum (blocos de lista) ou outra classe de componente ao projeto.', 'Añade un helper o componente.', 'helper या कंपोनेंट जोड़ें।'),
        args: [
          { flag: '-l', kind: 'select', options: ['java', 'kotlin'], desc: L('Language of the new class.', 'Linguagem da classe nova.', 'Lenguaje.', 'भाषा।') },
          { flag: '-type', kind: 'select', options: ['String', 'Integer'], desc: L('Underlying value type of the helper enum.', 'Tipo do valor do helper enum.', 'Tipo del helper.', 'helper का टाइप।') },
        ],
      },
      upgrade: {
        where: 'browser',
        desc: L('Chooses the FAST-CLI version. In GitHub Actions FastAIX always downloads the one you choose (latest by default).', 'Escolhe a versão do FAST-CLI. No GitHub Actions o FastAIX baixa sempre a escolhida (a mais nova por padrão).', 'Elige la versión de FAST-CLI.', 'FAST-CLI संस्करण चुनें।'),
        args: [
          { flag: '-f', kind: 'bool', desc: L('Force a clean download (back to latest).', 'Força baixar de novo (volta para a mais nova).', 'Fuerza descarga.', 'फ़ोर्स डाउनलोड।') },
          { flag: '-to', kind: 'text', placeholder: '8.5.0', desc: L('Use a specific version.', 'Usa uma versão específica.', 'Versión específica.', 'विशेष संस्करण।') },
          { flag: '-type', kind: 'text', placeholder: 'type', desc: L('Download a specific type (local install only).', 'Baixa um tipo específico (só na instalação local).', 'Tipo específico.', 'विशेष प्रकार।') },
        ],
      },
      copy: {
        where: 'local',
        desc: L('Copies selected blocks to the clipboard (interactive, run it on your computer).', 'Copia blocos para a área de transferência (interativo, rode no seu computador).', 'Copia bloques (interactivo).', 'ब्लॉक कॉपी (इंटरैक्टिव)।'),
        args: [],
      },
      migrate: {
        where: 'local',
        positional: [{ name: 'build.xml', placeholder: '/path/build.xml' }, { name: 'extension.aix', placeholder: '/path/extension.aix' }],
        desc: L('Migrates Rush, extension-template or AI2 source projects to FAST (on your computer).', 'Migra projetos Rush, extension-template ou do código do AI2 para o FAST (no seu computador).', 'Migra proyectos a FAST.', 'FAST में माइग्रेट।'),
        args: [],
      },
    },
  };

  // ---------------------------------------------------------------------------
  // Latest FAST-CLI version (GitHub API, cached for 6 hours)
  // ---------------------------------------------------------------------------
  function aplicarVersao(v) {
    if (!v) return;
    FAST_CLI_VERSAO.atual = String(v).replace(/^v/, '');
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.fast-cli-versao').forEach((el) => { el.textContent = FAST_CLI_VERSAO.atual; });
  }

  root.atualizarVersaoFastCli = async function atualizarVersaoFastCli() {
    aplicarVersao(FAST_CLI_VERSAO.atual);
    try {
      const c = JSON.parse(localStorage.getItem(CHAVE_CACHE) || 'null');
      if (c && c.v && Date.now() - c.t < 6 * 3600 * 1000) {
        FAST_CLI_VERSAO.fonte = 'cache';
        FAST_CLI_VERSAO.data = c.d || FAST_CLI_VERSAO.data;
        aplicarVersao(c.v);
        return FAST_CLI_VERSAO.atual;
      }
    } catch (e) { /* ignore */ }
    try {
      const r = await fetch('https://api.github.com/repos/jewelshkjony/fast-cli/releases/latest', { headers: { Accept: 'application/vnd.github+json' } });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      const v = String(j.tag_name || '').replace(/^v/, '');
      if (/^\d+\.\d+/.test(v)) {
        FAST_CLI_VERSAO.fonte = 'github';
        FAST_CLI_VERSAO.data = (j.published_at || '').slice(0, 10) || FAST_CLI_VERSAO.data;
        try { localStorage.setItem(CHAVE_CACHE, JSON.stringify({ v, d: FAST_CLI_VERSAO.data, t: Date.now() })); } catch (e) { /* ignore */ }
        aplicarVersao(v);
      }
    } catch (e) { /* offline or rate limited: keep the known version */ }
    return FAST_CLI_VERSAO.atual;
  };

  // ---------------------------------------------------------------------------
  // Command builder state
  // ---------------------------------------------------------------------------
  const estado = root.FAST_CLI_ESTADO = { comando: 'build', valores: {} };
  const chave = (cmd, flag) => cmd + ' ' + flag;

  function lang() { return (typeof idiomaAtual !== 'undefined' && idiomaAtual) || 'en'; }
  function tr(obj) { return (obj && (obj[lang()] || obj.en)) || ''; }
  function escHtml(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function quote(v) { v = String(v); return /[\s"']/.test(v) ? '"' + v.replace(/"/g, '') + '"' : v; }

  root.construirComandoFastCli = function construirComandoFastCli() {
    const cmd = estado.comando;
    const spec = FAST_CLI_SPEC.commands[cmd] || { args: [] };
    const parts = ['fast', cmd];
    (spec.positional || []).forEach((p, i) => {
      const v = estado.valores[chave(cmd, '#' + i)];
      if (v != null && String(v).trim() !== '') parts.push(quote(String(v).trim()));
    });
    const add = (scope, a) => {
      const v = estado.valores[chave(scope, a.flag)];
      if (a.kind === 'bool') { if (v) parts.push(a.flag); return; }
      if (v == null || String(v).trim() === '') return;
      if (a.flag === '-minSdk' && String(v).trim() === '14') return;
      parts.push(a.flag, quote(String(v).trim()));
    };
    (spec.args || []).forEach((a) => add(cmd, a));
    FAST_CLI_SPEC.global.forEach((a) => add('global', a));
    return parts.join(' ');
  };

  function onde(cmd) {
    const w = (FAST_CLI_SPEC.commands[cmd] || {}).where;
    if (w === 'actions') return { icon: 'cloud', txt: { en: 'Runs in GitHub Actions or the local server', pt: 'Roda no GitHub Actions ou no servidor local', es: 'Se ejecuta en GitHub Actions o el servidor local', hi: 'GitHub Actions या लोकल सर्वर में' } };
    if (w === 'browser') return { icon: 'web', txt: { en: 'Done by FastAIX here in the browser', pt: 'Feito pelo FastAIX aqui no navegador', es: 'Lo hace FastAIX en el navegador', hi: 'FastAIX ब्राउज़र में करता है' } };
    return { icon: 'computer', txt: { en: 'Needs FAST-CLI on your computer or the local server', pt: 'Precisa do FAST-CLI no seu computador ou do servidor local', es: 'Necesita FAST-CLI en tu computadora', hi: 'आपके कंप्यूटर पर FAST-CLI चाहिए' } };
  }

  function campoHtml(scope, a) {
    const id = 'fcli-' + scope + '-' + a.flag.replace(/[^a-zA-Z0-9]/g, '_');
    const v = estado.valores[chave(scope, a.flag)];
    const title = escHtml(tr(a.desc));
    const base = 'padding:3px 6px;border:1px solid #475569;border-radius:5px;background:#0F172A;color:#fff;font-size:11px';
    if (a.kind === 'bool') {
      return `<label class="fcli-arg" title="${title}" style="display:flex;align-items:flex-start;gap:5px;font-size:11px;color:#CBD5E1;line-height:1.3"><input type="checkbox" data-scope="${scope}" data-flag="${escHtml(a.flag)}" id="${id}" ${v ? 'checked' : ''} style="margin-top:1px"><span><b style="font-family:'JetBrains Mono',monospace;color:#F8FAFC">${escHtml(a.flag)}</b> <span style="color:#94A3B8">${title}</span></span></label>`;
    }
    let input;
    if (a.kind === 'select') {
      input = `<select data-scope="${scope}" data-flag="${escHtml(a.flag)}" id="${id}" style="${base}">${a.options.map((o) => `<option value="${escHtml(o)}" ${String(v || '') === o ? 'selected' : ''}>${escHtml(o || 'default')}</option>`).join('')}</select>`;
    } else {
      input = `<input type="${a.kind === 'number' ? 'number' : 'text'}" data-scope="${scope}" data-flag="${escHtml(a.flag)}" id="${id}" value="${escHtml(v || '')}" placeholder="${escHtml(a.placeholder || '')}" style="${base};width:100%">`;
    }
    return `<label class="fcli-arg" title="${title}" style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:#CBD5E1"><span><b style="font-family:'JetBrains Mono',monospace;color:#F8FAFC">${escHtml(a.flag)}</b> <span style="color:#94A3B8">${title}</span></span>${input}</label>`;
  }

  root.renderizarPainelFastCli = function renderizarPainelFastCli() {
    const box = document.getElementById('painel-fast-cli');
    if (!box) return;
    const cmds = Object.keys(FAST_CLI_SPEC.commands);
    const cmd = estado.comando;
    const spec = FAST_CLI_SPEC.commands[cmd];
    const w = onde(cmd);
    const T = (en, pt, es, hi) => tr({ en, pt, es, hi });
    const pos = (spec.positional || []).map((p, i) => {
      const v = estado.valores[chave(cmd, '#' + i)] || '';
      const st = 'padding:4px 6px;border:1px solid #475569;border-radius:5px;background:#0F172A;color:#fff;font-size:11px;width:100%';
      const inp = p.options
        ? `<select data-pos="${i}" style="${st}">${p.options.map((o) => `<option ${v === o ? 'selected' : ''}>${escHtml(o)}</option>`).join('')}</select>`
        : `<input type="text" data-pos="${i}" value="${escHtml(v)}" placeholder="${escHtml(p.placeholder || p.name)}" style="${st}">`;
      return `<label style="display:flex;flex-direction:column;gap:3px;font-size:11px;color:#CBD5E1"><b style="font-family:'JetBrains Mono',monospace">&lt;${escHtml(p.name)}&gt;</b>${inp}</label>`;
    }).join('');
    box.innerHTML = `
      <div style="background:#182030;border:1px solid #334155;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px">
        <b style="font-size:12.5px;color:#67E8F9;display:flex;align-items:center;gap:6px"><span class="ms">terminal</span>${T('FAST-CLI commands', 'Comandos do FAST-CLI', 'Comandos de FAST-CLI', 'FAST-CLI कमांड')} <span style="margin-left:auto;font-size:10.5px;color:#94A3B8;font-family:'JetBrains Mono',monospace">v<span class="fast-cli-versao">${escHtml(FAST_CLI_VERSAO.atual)}</span></span></b>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${cmds.map((c) => `<button type="button" class="btn pequeno btn-cmd-fast ${c === cmd ? 'ativo primario' : ''}" data-cmd="${c}">${c}</button>`).join('')}</div>
        <div style="font-size:11.5px;color:#E2E8F0;line-height:1.4">${escHtml(tr(spec.desc))}</div>
        <div style="font-size:10.5px;color:#94A3B8;display:flex;align-items:center;gap:4px"><span class="ms" style="font-size:14px">${w.icon}</span>${escHtml(tr(w.txt))}</div>
      </div>
      ${pos ? `<div style="background:#182030;border:1px solid #334155;border-radius:12px;padding:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px">${pos}</div>` : ''}
      ${spec.args.length ? `<div style="background:#182030;border:1px solid #334155;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px"><b style="font-size:12px;color:#FDE047">${T('Arguments of', 'Argumentos de', 'Argumentos de', 'के आर्गुमेंट')} fast ${cmd}</b><div style="display:grid;grid-template-columns:1fr;gap:7px">${spec.args.map((a) => campoHtml(cmd, a)).join('')}</div></div>` : ''}
      <div style="background:#182030;border:1px solid #334155;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px"><b style="font-size:12px;color:#86EFAC">${T('Global arguments', 'Argumentos globais', 'Argumentos globales', 'ग्लोबल आर्गुमेंट')}</b><div style="display:grid;grid-template-columns:1fr;gap:7px">${FAST_CLI_SPEC.global.map((a) => campoHtml('global', a)).join('')}</div></div>
    `;
    box.querySelectorAll('.btn-cmd-fast').forEach((b) => {
      b.onclick = () => { estado.comando = b.dataset.cmd; renderizarPainelFastCli(); atualizar(true); };
    });
    box.querySelectorAll('[data-flag]').forEach((el) => {
      const ev = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(ev, () => {
        const scope = el.dataset.scope;
        const flag = el.dataset.flag;
        estado.valores[chave(scope, flag)] = el.type === 'checkbox' ? el.checked : el.value;
        if (el.checked && scope === 'global' && (flag === '-gradle' || flag === '-maven')) {
          const other = flag === '-gradle' ? '-maven' : '-gradle';
          estado.valores[chave('global', other)] = false;
          const o = box.querySelector(`[data-scope="global"][data-flag="${other}"]`);
          if (o) o.checked = false;
        }
        atualizar(true);
      });
    });
    box.querySelectorAll('[data-pos]').forEach((el) => {
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
        estado.valores[chave(cmd, '#' + el.dataset.pos)] = el.value;
        atualizar(true);
      });
    });
    atualizar(false);
  };

  function atualizar(force) {
    if (typeof root.atualizarComandoFastCliPreview === 'function') root.atualizarComandoFastCliPreview(force);
  }

  // Splits a typed command like: fast build -r "-yml" kodular.yml
  root.dividirComandoFast = function dividirComandoFast(txt) {
    const out = [];
    String(txt || '').replace(/"([^"]*)"|'([^']*)'|(\S+)/g, (m, a, b, c) => { out.push(a != null ? a : (b != null ? b : c)); return m; });
    if (out[0] === 'fast') out.shift();
    return out;
  };

  root.FAST_CLI_ONDE = (cmd) => (FAST_CLI_SPEC.commands[cmd] || {}).where || 'local';
})(typeof window !== 'undefined' ? window : globalThis);
