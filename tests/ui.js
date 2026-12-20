// Loads the whole Studio in jsdom and exercises the UI: language, File menu
// examples, the examples gallery, the FAST CLI panel, the Wiki & Docs tab and
// loading every block example into the workspace.
const assert = require('assert');
const { loadStudio } = require('./lib/load-studio');

(async () => {
  const { window: w, errors } = await loadStudio({ layout: true });
  const d = w.document;
  const fail = (m) => { console.error('FAIL', m); process.exitCode = 1; };

  assert.strictEqual(d.documentElement.lang || 'en', 'en');
  // Wiki & Docs
  const wiki = d.getElementById('aba-wiki');
  assert.ok(wiki.textContent.includes('FastAIX Studio Docs'), 'wiki not rendered in English');
  assert.ok(wiki.querySelectorAll('section').length >= 10, 'wiki sections missing');
  assert.ok(wiki.textContent.includes('fast migrate'), 'commands table missing');
  assert.ok(!/8\.1\.0/.test(d.body.innerHTML), 'old 8.1.0 text still on the page');

  // FAST CLI panel
  const painel = d.getElementById('painel-fast-cli');
  assert.ok(painel && painel.textContent.length > 100, 'FAST CLI panel empty');
  let textoPainel = '';
  for (const cmd of Object.keys(w.FAST_CLI_SPEC.commands)) {
    w.FAST_CLI_ESTADO.comando = cmd; w.FAST_CLI_ESTADO.valores = {};
    w.renderizarPainelFastCli();
    textoPainel += painel.textContent + ' ';
  }
  w.FAST_CLI_ESTADO.comando = 'build'; w.renderizarPainelFastCli();
  for (const cmd of ['create', 'sync', 'build', 'add', 'copy', 'clean', 'jetify', 'migrate', 'upgrade', 'check']) {
    if (!textoPainel.includes(cmd)) fail('panel lacks command ' + cmd);
  }
  for (const flag of ['-d', '-dir', '-r', '-s', '-b', '-o', '-m', '-f', '-a', '-p', '-l', '-all', '-mini', '-dx', '-kt', '--core-lib', '--non-class', '-shadow', '-online', '--del-remote', '--del-local', '-mani', '-self', '-case', '-to', '-type', '-maven', '-gradle', '-target', '-yml', '-minSdk']) {
    if (!textoPainel.includes(flag)) fail('panel lacks ' + flag);
  }

  // File menu examples
  const lista = d.getElementById('menu-lista-exemplos');
  assert.ok(lista, 'examples list missing in File menu');
  const n = lista.querySelectorAll('[data-exemplo],[data-ex],button,li').length;
  assert.ok(n >= 30, 'File menu shows only ' + n + ' examples');

  // Every block example loads into the workspace without errors
  const ids = w.FASTAIX_EXEMPLOS_BLOCOS.map((e) => e.id);
  for (const id of ids) {
    try {
      w.carregarExemploBlocos(id);
      const ws = w.Blockly.getMainWorkspace();
      if (!ws || ws.getAllBlocks(false).length < 2) fail(id + ' loaded no blocks');
      const java = w.gerarCodigoJavaPrincipal({ workspace: ws, projeto: w.projetoAtivo });
      if (!java.includes('class ')) fail(id + ' produced no Java');
      if (/\/\/ fast_/.test(java)) fail(id + ' has unknown blocks');
    } catch (e) { fail(id + ': ' + e.message); }
  }

  // Java examples open in manual mode
  for (const chave of w.eval('Object.keys(EXEMPLOS)')) {
    try {
      w.carregarExemplo(chave);
      if (!w.projetoAtivo || !String(w.projetoAtivo.java || '').includes('@Component')) fail('Java example ' + chave + ' has no @Component');
    } catch (e) { fail('Java example ' + chave + ': ' + e.message); }
  }

  // Languages
  for (const lang of ['pt', 'es', 'hi', 'en']) {
    w.aplicarIdioma(lang, false);
    if (!wiki.querySelectorAll('section').length) fail('wiki empty in ' + lang);
  }
  w.localStorage.removeItem('FASTAIX_LANG');

  // Gallery
  if (typeof w.abrirModalExemplos === 'function') {
    w.abrirModalExemplos();
    if (!/Counter|ChatbotUI/.test(d.body.textContent)) fail('gallery did not open');
  }

  const real = errors.filter((e) => !/offline test|Not implemented/.test(String(e.message || e)));
  real.forEach((e) => fail('page error: ' + (e.detail && e.detail.stack || e.message || e)));
  if (!process.exitCode) console.log(`ui ok: ${ids.length} examples, wiki, panel, menu`);
  w.close();
})().catch((e) => { console.error(e); process.exit(1); });
