// Generates every block example with the Studio's own generator and, when
// FAST_HOME points to a FAST-CLI install, compiles each one with `fast sync build`.
//   npm install
//   node tests/build-examples.js            -> generate only (checks the generator)
//   FAST_HOME=~/Fast node tests/build-examples.js [ExampleId ...]  -> generate and build
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { loadStudio, ROOT } = require('./lib/load-studio');

const ICON = fs.readFileSync(path.join(ROOT, 'tests/sample-project/assets/icon.png'));
const PROGUARD = fs.readFileSync(path.join(ROOT, 'tests/sample-project/src/proguard-rules.pro'), 'utf8');

function writeProject(dir, p) {
  fs.rmSync(dir, { recursive: true, force: true });
  const src = path.join(dir, 'src', ...p.pacote.split('.'));
  fs.mkdirSync(src, { recursive: true });
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'deps'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'fast.yml'), p.fastYml);
  fs.writeFileSync(path.join(dir, 'src', 'AndroidManifest.xml'), p.manifest);
  fs.writeFileSync(path.join(dir, 'src', 'proguard-rules.pro'), PROGUARD);
  fs.writeFileSync(path.join(dir, 'assets', 'icon.png'), ICON);
  fs.writeFileSync(path.join(src, p.nome + '.java'), p.java);
  for (const h of p.helpers || []) {
    fs.mkdirSync(path.join(src, 'helpers'), { recursive: true });
    fs.writeFileSync(path.join(src, 'helpers', h.nome + '.java'), h.codigo);
  }
}

(async () => {
  const { window, errors } = await loadStudio();
  if (errors.length) { console.error(errors.map(String).join('\n')); process.exit(1); }
  const only = process.argv.slice(2);
  const list = window.FASTAIX_EXEMPLOS_BLOCOS.filter((e) => !only.length || only.includes(e.id));
  const out = path.join(os.tmpdir(), 'fastaix-examples');
  const fastHome = process.env.FAST_HOME;
  let failed = 0;
  for (const e of list) {
    const p = window.gerarProjetoDoExemplo(e.id);
    const dir = path.join(out, e.id);
    writeProject(dir, p);
    if (/\/\/ fast_|\/\/ (yail|text|math|logic|controls)_/.test(p.java)) {
      console.log(`WARN ${e.id}: a block has no generator`);
    }
    if (!fastHome) { console.log(`generated ${e.id} -> ${dir}`); continue; }
    try {
      const log = execFileSync('java', ['-jar', path.join(fastHome, 'fast.jar'), 'sync', 'build'], { cwd: dir, env: { ...process.env, FAST_HOME: fastHome }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      const ok = /BUILD SUCCESSFUL/.test(log) && fs.readdirSync(path.join(dir, 'out')).some((f) => f.endsWith('.aix'));
      if (!ok) throw Object.assign(new Error('no aix'), { stdout: log });
      const size = fs.readdirSync(path.join(dir, 'out')).filter((f) => f.endsWith('.aix')).map((f) => fs.statSync(path.join(dir, 'out', f)).size)[0];
      console.log(`ok   ${e.id} (${(size / 1024).toFixed(1)} KB)`);
    } catch (err) {
      failed++;
      console.log(`FAIL ${e.id}`);
      console.log(String(err.stdout || '').split('\n').filter((l) => /error|Error|\.java:\d+|BUILD|x /.test(l)).slice(0, 30).join('\n'));
    }
  }
  console.log(`${list.length - failed}/${list.length} examples ${fastHome ? 'built' : 'generated'}`);
  process.exit(failed ? 1 : 0);
})();
