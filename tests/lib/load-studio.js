// Loads index.html inside jsdom (no browser needed) so tests can call the
// Studio's own functions: block registration, Java generation, examples, etc.
// External scripts are inlined from node_modules (Blockly, JSZip) or from js/.
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const ROOT = path.join(__dirname, '..', '..');

function pkgFile(pkg, rel) {
  for (const base of require.resolve.paths(pkg) || []) {
    const f = path.join(base, pkg, rel);
    if (fs.existsSync(f)) return f;
  }
  throw new Error('Run npm install first: missing ' + pkg + '/' + rel);
}

function localFor(src) {
  if (/blockly@[^/]+\/blockly\.min\.js/.test(src)) return pkgFile('blockly', 'blockly.min.js');
  if (/jszip@[^/]+\/dist\/jszip\.min\.js/.test(src)) return pkgFile('jszip', 'dist/jszip.min.js');
  if (/^js\/[\w.-]+\.js$/.test(src)) return path.join(ROOT, src);
  return null;
}

function inlineScripts(html) {
  return html.replace(/<script\s+src="([^"]+)"[^>]*><\/script>/g, (tag, src) => {
    const file = localFor(src);
    if (!file) return '';
    const code = fs.readFileSync(file, 'utf8').replace(/<\/script/gi, '<\\/script');
    return `<script>${code}\n</script>`;
  });
}

async function loadStudio({ quiet = true, layout = false } = {}) {
  const html = inlineScripts(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'));
  const virtualConsole = new VirtualConsole();
  const errors = [];
  virtualConsole.on('jsdomError', (e) => errors.push(e));
  if (!quiet) virtualConsole.forwardTo ? virtualConsole.forwardTo(console) : virtualConsole.sendTo(console, { omitJSDOMErrors: true });
  const dom = new JSDOM(html, {
    url: 'https://studio.local/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole,
    beforeParse(window) {
      // Offline: every request answers 503 so nothing leaves the machine.
      window.fetch = () => Promise.resolve({ ok: false, status: 503, headers: new Map(), json: async () => ({}), text: async () => '', arrayBuffer: async () => new ArrayBuffer(0) });
      window.matchMedia = window.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
      window.scrollTo = () => {};
      if (layout) {
        // jsdom has no layout engine: give elements a size so Blockly can inject.
        const P = window.HTMLElement.prototype;
        Object.defineProperty(P, 'clientWidth', { configurable: true, get() { return 900; } });
        Object.defineProperty(P, 'clientHeight', { configurable: true, get() { return 700; } });
        Object.defineProperty(P, 'offsetWidth', { configurable: true, get() { return 900; } });
        Object.defineProperty(P, 'offsetHeight', { configurable: true, get() { return 700; } });
        const S = window.SVGElement.prototype;
        S.getBBox = function () { return { x: 0, y: 0, width: 40, height: 20 }; };
        S.getComputedTextLength = function () { return 40; };
        S.getScreenCTM = function () { return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse() { return this; }, multiply() { return this; } }; };
        window.SVGSVGElement && (window.SVGSVGElement.prototype.createSVGMatrix = function () { return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse() { return this; }, multiply() { return this; }, translate() { return this; }, scale() { return this; } }; });
        window.SVGSVGElement && (window.SVGSVGElement.prototype.createSVGPoint = function () { return { x: 0, y: 0, matrixTransform() { return this; } }; });
        window.ResizeObserver = window.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
      }
    },
  });
  await new Promise((resolve) => {
    if (dom.window.document.readyState === 'complete') resolve();
    else dom.window.addEventListener('load', () => resolve());
  });
  await new Promise((r) => setTimeout(r, 50));
  return { dom, window: dom.window, errors };
}

module.exports = { loadStudio, ROOT };
