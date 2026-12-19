// Checks run before publishing: the build module loads, the workflow is valid text,
// commands are filtered and the pages have no leftovers from the old Firebase version.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.join(__dirname, '..');

require(path.join(root, 'js/fastaix-actions.js'));
const A = globalThis.FASTAIX_ACTIONS;
assert.ok(A.WORKFLOW.includes("branches: ['fastaix/build/**']"));
assert.ok(A.WORKFLOW.includes('jewelshkjony/fast-cli'));
assert.strictEqual(A.normalizeCommand('fast build -r -s'), 'build -r -s');
for (const bad of ['build; rm -rf /', 'build $(id)', 'deploy', 'build -dir /etc', 'build `id`']) {
  assert.throws(() => A.normalizeCommand(bad), 'should refuse: ' + bad);
}

const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const word of ['firebase', 'buy.stripe.com', 'cloudfunctions', 'ipapi.co']) {
  assert.ok(!index.includes(word), 'index.html still mentions ' + word);
}
const scripts = [...index.matchAll(/<script(?![^>]*(?:src=|application\/ld\+json))[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
for (const code of scripts) new Function(code); // syntax check
const page = fs.readFileSync(path.join(root, 'fast-cli.html'), 'utf8');
assert.ok(page.includes('id="versao-viva"'));
console.log('site checks ok');
