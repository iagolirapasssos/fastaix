/*
 * FastAIX Studio - compilacao com o FAST-CLI do Jewel no GitHub Actions do proprio usuario.
 *
 * Como funciona:
 *  1. O usuario cola um token classico do GitHub (escopos "repo" e "workflow").
 *     O token fica so neste navegador e so e enviado para https://api.github.com.
 *  2. O FastAIX cria (uma vez) um repositorio privado "fastaix-builds" na conta do usuario.
 *  3. Cada compilacao vira um commit num ramo temporario "fastaix/build/<id>" com:
 *       - o projeto em project/
 *       - as configuracoes em .fastaix/ (comando, JDK, versao do Fast CLI)
 *       - o workflow mais novo do FastAIX em .github/workflows/
 *  4. O workflow baixa a versao mais nova do Fast CLI (ou a fixada), compila e grava
 *     o resultado no ramo "fastaix/result/<id>". O FastAIX le o .aix e o log e apaga os ramos.
 *
 * Autor: Francisco Iago Lira Passos.
 */
(function (root) {
  'use strict';

  const API = 'https://api.github.com';
  const DEFAULT_REPO = 'fastaix-builds';
  const WORKFLOW_PATH = '.github/workflows/fastaix-build.yml';
  const WORKFLOW_VERSION = '1.1.0';
  const BRANCH_PREFIX = 'fastaix/build/';
  const RESULT_PREFIX = 'fastaix/result/';
  const ALLOWED_COMMANDS = ['build', 'sync', 'clean', 'jetify', 'check'];
  const ALLOWED_JDKS = ['8', '11', '17', '21', '24', '25'];
  const TOKEN_KEY = 'FASTAIX_GH_TOKEN';
  const SETTINGS_KEY = 'FASTAIX_GH_SETTINGS';
  const PREMIUM_KEY = 'FASTAIX_FAST_PREMIUM';
  const PREMIUM_SYNC_KEY = 'FASTAIX_FAST_PREMIUM_SYNC';
  const PREMIUM_SECRET = 'FAST_PREMIUM_LICENSE';
  const SODIUM_URLS = [
    'https://cdn.jsdelivr.net/npm/libsodium@0.7.15/dist/modules/libsodium.js',
    'https://cdn.jsdelivr.net/npm/libsodium-wrappers@0.7.15/dist/modules/libsodium-wrappers.js',
  ];

  // ---------------------------------------------------------------------------
  // Workflow que roda no GitHub Actions do usuario
  // ---------------------------------------------------------------------------
  const WORKFLOW = [
    '# FastAIX Studio ' + WORKFLOW_VERSION + ' - compila extensoes com o FAST-CLI (github.com/jewelshkjony/fast-cli).',
    '# Este arquivo e enviado pelo FastAIX a cada compilacao, entao esta sempre atualizado.',
    'name: FastAIX build',
    'run-name: FastAIX ${{ github.ref_name }}',
    'on:',
    '  push:',
    "    branches: ['fastaix/build/**']",
    'permissions:',
    '  contents: write',
    'jobs:',
    '  build:',
    '    runs-on: ubuntu-latest',
    '    timeout-minutes: 30',
    '    steps:',
    '      - uses: actions/checkout@v7',
    '',
    '      - name: Read FastAIX settings',
    '        id: cfg',
    '        env:',
    '          GH_TOKEN: ${{ github.token }}',
    '        run: |',
    '          set -euo pipefail',
    '          JDK=$(head -n1 .fastaix/jdk 2>/dev/null | tr -cd "0-9" || true)',
    '          case "$JDK" in 8|11|17|21|24|25) ;; *) JDK=11 ;; esac',
    '          WANT=$(head -n1 .fastaix/fast-version 2>/dev/null | tr -d "[:space:]" || true)',
    '          if [ -z "$WANT" ] || [ "$WANT" = "latest" ]; then',
    '            TAG=$(gh release view -R jewelshkjony/fast-cli --json tagName -q .tagName 2>/dev/null || true)',
    '            if [ -z "$TAG" ]; then',
    "              TAG=$(curl -fsS -o /dev/null -w '%{redirect_url}' https://github.com/jewelshkjony/fast-cli/releases/latest/download/fast.zip | sed 's#.*/releases/download/##; s#/fast.zip$##')",
    '            fi',
    '          else',
    '            TAG="$WANT"',
    '          fi',
    '          if ! [[ "$TAG" =~ ^v?[0-9][0-9A-Za-z._-]*$ ]]; then echo "Versao do Fast CLI invalida: $TAG"; exit 1; fi',
    '          echo "jdk=$JDK" >> "$GITHUB_OUTPUT"',
    '          echo "tag=$TAG" >> "$GITHUB_OUTPUT"',
    '          echo "Fast CLI $TAG com JDK $JDK"',
    '',
    '      - uses: actions/setup-java@v6',
    '        with:',
    '          distribution: temurin',
    '          java-version: ${{ steps.cfg.outputs.jdk }}',
    '',
    '      - name: Cache Fast CLI ${{ steps.cfg.outputs.tag }}',
    '        id: cache',
    '        uses: actions/cache@v6',
    '        with:',
    '          path: ~/Fast',
    '          key: fast-cli-${{ steps.cfg.outputs.tag }}',
    '',
    '      - name: Install Fast CLI ${{ steps.cfg.outputs.tag }}',
    "        if: steps.cache.outputs.cache-hit != 'true'",
    '        env:',
    '          TAG: ${{ steps.cfg.outputs.tag }}',
    '          GH_TOKEN: ${{ github.token }}',
    '        run: |',
    '          set -euo pipefail',
    '          rm -rf "$HOME/Fast" /tmp/fastdl && mkdir -p "$HOME/Fast" /tmp/fastdl',
    '          gh release download "$TAG" -R jewelshkjony/fast-cli -p fast.zip -D /tmp/fastdl \\',
    '            || curl -fsSL -o /tmp/fastdl/fast.zip "https://github.com/jewelshkjony/fast-cli/releases/download/$TAG/fast.zip"',
    '          unzip -q /tmp/fastdl/fast.zip -d "$HOME/Fast"',
    '          rm -rf /tmp/fastdl "$HOME/Fast/fast.bat"',
    '',
    '      - name: FAST-CLI Premium',
    '        env:',
    '          FAST_PREMIUM_LICENSE: ${{ secrets.FAST_PREMIUM_LICENSE }}',
    '        run: |',
    '          set -euo pipefail',
    '          rm -f "$HOME/Fast/.license"',
    '          if [ -z "${FAST_PREMIUM_LICENSE:-}" ]; then echo "Sem token Premium: FAST-CLI no modo gratis."; exit 0; fi',
    '          printf \'%s\' "$FAST_PREMIUM_LICENSE" | base64 -d > "$HOME/Fast/.license"',
    '          while IFS= read -r l || [ -n "$l" ]; do [ -n "$l" ] && echo "::add-mask::$l"; done < "$HOME/Fast/.license"',
    '          echo "Token Premium do FAST-CLI instalado em FAST_HOME/.license"',
    '',
    '      - name: Fast CLI',
    '        id: build',
    '        working-directory: project',
    '        run: |',
    '          set -uo pipefail',
    '          export FAST_HOME="$HOME/Fast"',
    '          CMD=$(head -n1 ../.fastaix/command 2>/dev/null || echo build)',
    "          RE='^[A-Za-z0-9._=:/?&%+~@, -]*$'",
    "          if ! [[ \"$CMD\" =~ $RE ]]; then echo \"Comando recusado: caracteres nao permitidos\" | tee ../build.log; exit 2; fi",
    '          read -ra ARGS <<< "$CMD"',
    '          [ ${#ARGS[@]} -eq 0 ] && ARGS=(build)',
    '          case "${ARGS[0]}" in build|sync|clean|jetify|check) ;; *) echo "Comando nao suportado: ${ARGS[0]}" | tee ../build.log; exit 2 ;; esac',
    '          for a in "${ARGS[@]}"; do [ "$a" = "-dir" ] && { echo "O argumento -dir nao e permitido" | tee ../build.log; exit 2; }; done',
    '          if [ "${ARGS[0]}" = "build" ]; then ARGS=(sync "${ARGS[@]}"); fi',
    '          if [ "${ARGS[0]}" = "check" ] && [ ${#ARGS[@]} -eq 1 ]; then',
    '            echo "> fast sync build (to check the new extension)" | tee ../build.log',
    '            java -jar "$FAST_HOME/fast.jar" sync build 2>&1 | tee -a ../build.log',
    '            AIX=$(ls out/*.aix 2>/dev/null | head -n1 || true)',
    '            if [ -z "$AIX" ]; then echo "No .aix to check" | tee -a ../build.log; exit 1; fi',
    '            ARGS=(check "$PWD/$AIX")',
    '          fi',
    '          java -jar "$FAST_HOME/fast.jar" -v 2>/dev/null | grep -i "version" | head -n1 > ../fast-version.txt || true',
    '          echo "> fast ${ARGS[*]}" | tee -a ../build.log',
    '          java -jar "$FAST_HOME/fast.jar" "${ARGS[@]}" 2>&1 | tee -a ../build.log',
    '          STATUS=${PIPESTATUS[0]}',
    '          if [ "$STATUS" -eq 0 ] && grep -q "BUILD FAILED" ../build.log; then STATUS=1; fi',
    '          exit "$STATUS"',
    '',
    '      - name: Save result',
    '        if: always()',
    '        env:',
    '          OUTCOME: ${{ steps.build.outcome }}',
    '          TAG: ${{ steps.cfg.outputs.tag }}',
    '          BRANCH: ${{ github.ref_name }}',
    '          TOKEN: ${{ github.token }}',
    '        run: |',
    '          set -euo pipefail',
    '          mkdir -p /tmp/result/out',
    '          cp build.log /tmp/result/ 2>/dev/null || echo "Sem log de compilacao" > /tmp/result/build.log',
    '          cp fast-version.txt /tmp/result/ 2>/dev/null || true',
    '          if [ -d project/out ]; then cp -r project/out/. /tmp/result/out/; fi',
    '          rm -f "$HOME/Fast/.license"',
    '          echo "$OUTCOME" > /tmp/result/status.txt',
    '          echo "$TAG" > /tmp/result/fast-tag.txt',
    '          cd /tmp/result',
    '          git init -q',
    '          git add -A',
    '          git -c user.name=fastaix -c user.email=fastaix@users.noreply.github.com commit -qm "FastAIX result"',
    '          git push -qf "https://x-access-token:${TOKEN}@github.com/${GITHUB_REPOSITORY}.git" "HEAD:refs/heads/fastaix/result/${BRANCH#fastaix/build/}"',
    '',
  ].join('\n');

  // ---------------------------------------------------------------------------
  // Configuracoes e token (so no navegador)
  // ---------------------------------------------------------------------------
  function getToken() {
    try {
      return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || '';
    } catch (e) { return ''; }
  }

  function isTokenRemembered() {
    try { return !!localStorage.getItem(TOKEN_KEY); } catch (e) { return false; }
  }

  function setToken(token, remember) {
    token = String(token || '').trim();
    try {
      sessionStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_KEY);
      if (!token) return;
      if (remember) localStorage.setItem(TOKEN_KEY, token);
      else sessionStorage.setItem(TOKEN_KEY, token);
    } catch (e) { /* armazenamento bloqueado */ }
  }

  /** Token ou licenca Premium do FAST-CLI, guardado em base64 no localStorage deste navegador. */
  function getPremium() {
    try { return localStorage.getItem(PREMIUM_KEY) || ''; } catch (e) { return ''; }
  }

  function setPremium(base64) {
    try {
      if (base64) localStorage.setItem(PREMIUM_KEY, base64);
      else localStorage.removeItem(PREMIUM_KEY);
    } catch (e) { /* armazenamento bloqueado */ }
  }

  function getSettings() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {}; } catch (e) { s = {}; }
    return {
      mode: s.mode === 'local' ? 'local' : 'github',
      repo: (s.repo || DEFAULT_REPO).trim() || DEFAULT_REPO,
      jdk: ALLOWED_JDKS.includes(String(s.jdk)) ? String(s.jdk) : '11',
      fastVersion: /^(latest|v?[0-9][0-9A-Za-z._-]*)$/.test(String(s.fastVersion || '')) ? String(s.fastVersion) : 'latest',
      publicRepo: !!s.publicRepo,
    };
  }

  function saveSettings(patch) {
    const s = Object.assign(getSettings(), patch || {});
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
    return s;
  }

  /** Link que abre a tela de token classico do GitHub com os escopos certos marcados. */
  const NEW_TOKEN_URL = 'https://github.com/settings/tokens/new?scopes=repo,workflow&description=FastAIX%20Studio';

  // ---------------------------------------------------------------------------
  // API do GitHub
  // ---------------------------------------------------------------------------
  class GitHubError extends Error {
    constructor(status, message, path) {
      super(message);
      this.status = status;
      this.path = path;
    }
  }

  function GitHub(token) {
    this.token = token;
    this.scopes = null;
  }

  GitHub.prototype.req = async function (method, path, body, allow404) {
    const res = await fetch(API + path, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: 'Bearer ' + this.token,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
    const sc = res.headers.get('x-oauth-scopes');
    if (sc != null) this.scopes = sc.split(',').map((x) => x.trim()).filter(Boolean);
    if (allow404 && res.status === 404) return null;
    if (res.status === 204) return {};
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) throw new GitHubError(res.status, (data && data.message) || res.statusText, path);
    return data;
  };

  function b64ToBytes(b64) {
    const bin = atob(String(b64).replace(/\s/g, ''));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function bytesToB64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  function utf8ToB64(text) {
    return bytesToB64(new TextEncoder().encode(text));
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function sha256Hex(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = src;
      el.async = false;
      el.onload = resolve;
      el.onerror = () => reject(new Error('sodium_load_failed'));
      document.head.appendChild(el);
    });
  }

  /** libsodium so e carregado quando o usuario tem token Premium (para criptografar o segredo). */
  async function loadSodium() {
    if (!(root.sodium && root.sodium.crypto_box_seal)) {
      for (const u of SODIUM_URLS) {
        if (u.includes('libsodium-wrappers') && root.sodium && root.sodium.crypto_box_seal) break;
        await loadScript(u);
      }
    }
    await root.sodium.ready;
    return root.sodium;
  }

  /** Grava o token Premium como segredo criptografado do repositorio de builds (ou apaga). */
  async function syncPremiumSecret(gh, full, premiumB64, step) {
    let sync = {};
    try { sync = JSON.parse(localStorage.getItem(PREMIUM_SYNC_KEY) || '{}') || {}; } catch (e) { sync = {}; }
    if (!premiumB64) {
      if (sync.repo === full) {
        await gh.req('DELETE', '/repos/' + full + '/actions/secrets/' + PREMIUM_SECRET, null, true).catch(() => {});
        try { localStorage.removeItem(PREMIUM_SYNC_KEY); } catch (e) {}
        step('premium_removed');
      }
      return false;
    }
    const hash = await sha256Hex(full + ':' + premiumB64);
    if (sync.repo === full && sync.hash === hash) return true;
    step('premium_secret');
    const key = await gh.req('GET', '/repos/' + full + '/actions/secrets/public-key');
    const s = await loadSodium();
    // premiumB64 e ASCII; bytes montados aqui para funcionar em qualquer navegador
    const msg = new Uint8Array(premiumB64.length);
    for (let i = 0; i < premiumB64.length; i++) msg[i] = premiumB64.charCodeAt(i) & 0xff;
    const sealed = s.crypto_box_seal(msg, s.from_base64(key.key, s.base64_variants.ORIGINAL));
    await gh.req('PUT', '/repos/' + full + '/actions/secrets/' + PREMIUM_SECRET, {
      encrypted_value: s.to_base64(sealed, s.base64_variants.ORIGINAL),
      key_id: key.key_id,
    });
    try { localStorage.setItem(PREMIUM_SYNC_KEY, JSON.stringify({ repo: full, hash })); } catch (e) {}
    return true;
  }

  /**
   * Confere o token: quem e o usuario e se o token tem os escopos "repo" e "workflow".
   * Resolve para {login, name, avatar, scopes, missing: [...], classic: bool}
   */
  async function checkToken(token) {
    const gh = new GitHub(token);
    const user = await gh.req('GET', '/user');
    const scopes = gh.scopes || [];
    const classic = /^ghp_/.test(String(token || '').trim());
    const missing = [];
    if (!scopes.includes('repo')) missing.push('repo');
    if (!scopes.includes('workflow')) missing.push('workflow');
    return { login: user.login, name: user.name || user.login, avatar: user.avatar_url, scopes, missing, classic };
  }

  /** Um repositorio novo pode demorar alguns segundos para aceitar commits. */
  async function ensureGitReady(gh, full) {
    for (let i = 0; i < 10; i++) {
      let branches = null;
      try {
        branches = await gh.req('GET', '/repos/' + full + '/branches?per_page=1');
      } catch (e) {
        if (!(e instanceof GitHubError) || (e.status !== 404 && e.status !== 409)) throw e;
      }
      if (branches && branches.length) return;
      if (branches) {
        try {
          await gh.req('PUT', '/repos/' + full + '/contents/README.md', {
            message: 'Start FastAIX build repository',
            content: utf8ToB64('# FastAIX builds\n\nRamos temporarios usados pelo FastAIX Studio para compilar extensoes com o FAST-CLI.\n'),
          });
        } catch (e) {
          if (!(e instanceof GitHubError) || e.status !== 422) throw e;
        }
      }
      await sleep(1500);
    }
  }

  async function retryNew(fn) {
    for (let i = 0; ; i++) {
      try {
        return await fn();
      } catch (e) {
        if (i >= 6 || !(e instanceof GitHubError) || (e.status !== 409 && e.status !== 404)) throw e;
        await sleep(1500);
      }
    }
  }

  /** Apaga ramos de compilacoes antigas (mais de 1 hora) que ficaram para tras. */
  async function cleanupOldBranches(gh, full) {
    try {
      const refs = await gh.req('GET', '/repos/' + full + '/git/matching-refs/heads/fastaix/', null, true);
      if (!Array.isArray(refs)) return;
      const limit = Date.now() - 60 * 60 * 1000;
      for (const r of refs) {
        const m = r.ref.match(/^refs\/heads\/fastaix\/(?:build|result)\/([0-9a-z]+)-/);
        if (!m) continue;
        const ts = parseInt(m[1], 36);
        if (ts && ts < limit) {
          await gh.req('DELETE', '/repos/' + full + '/git/' + r.ref, null, true).catch(() => {});
        }
      }
    } catch (e) { /* limpeza e opcional */ }
  }

  /** Transforma "fast build -r -s" em "build -r -s" e confere os caracteres. */
  function normalizeCommand(cmd) {
    let c = String(cmd || 'build').trim().replace(/^fast\s+/i, '').replace(/\s+/g, ' ');
    if (!c) c = 'build';
    if (!/^[A-Za-z0-9._=:/?&%+~@, -]*$/.test(c)) throw new Error('bad_command');
    const parts = c.split(' ');
    if (!ALLOWED_COMMANDS.includes(parts[0])) throw new Error('unsupported_command:' + parts[0]);
    if (parts.includes('-dir')) throw new Error('bad_command');
    if (parts[0] === 'check' && parts[1] && !/^https:\/\//.test(parts[1])) throw new Error('bad_command');
    return c;
  }

  /**
   * Faz uma compilacao inteira.
   * opts: {token, repo, files:[{path, content}|{path, base64}], command, jdk, fastVersion, publicRepo, onStep(key, info), signal}
   * Resolve para {ok, log, aix:{name, base64, size}|null, files:[{name, base64}], runUrl, fastVersion, conclusion}
   */
  async function build(opts) {
    const gh = new GitHub(opts.token);
    const step = opts.onStep || (() => {});
    const cancelled = () => opts.signal && opts.signal.aborted;
    const command = normalizeCommand(opts.command);
    const jdk = ALLOWED_JDKS.includes(String(opts.jdk)) ? String(opts.jdk) : '11';
    const fastVersion = /^(latest|v?[0-9][0-9A-Za-z._-]*)$/.test(String(opts.fastVersion || '')) ? String(opts.fastVersion) : 'latest';

    step('auth');
    const user = await gh.req('GET', '/user');
    if (gh.scopes && (!gh.scopes.includes('repo') || !gh.scopes.includes('workflow'))) {
      const missing = ['repo', 'workflow'].filter((s) => !gh.scopes.includes(s));
      const err = new Error('missing_scopes:' + missing.join(','));
      err.missing = missing;
      throw err;
    }
    let full = (opts.repo || '').trim() || (user.login + '/' + DEFAULT_REPO);
    if (!full.includes('/')) full = user.login + '/' + full;
    if (!/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(full)) throw new Error('bad_repo');

    step('repo', { repo: full });
    let repo = await gh.req('GET', '/repos/' + full, null, true);
    if (!repo) {
      const [owner, name] = full.split('/');
      const path = owner.toLowerCase() === user.login.toLowerCase() ? '/user/repos' : '/orgs/' + owner + '/repos';
      repo = await gh.req('POST', path, {
        name,
        private: !opts.publicRepo,
        auto_init: true,
        description: 'Builds of App Inventor / Kodular extensions made with FastAIX Studio and FAST-CLI',
      });
      step('repo_created', { repo: full, private: !opts.publicRepo });
      await sleep(2500);
    }
    await ensureGitReady(gh, full);
    cleanupOldBranches(gh, full);
    const premiumOn = await syncPremiumSecret(gh, full, opts.premium || '', step);

    step('upload', { count: opts.files.length });
    const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
    const tree = [
      { path: WORKFLOW_PATH, mode: '100644', type: 'blob', content: WORKFLOW },
      { path: '.fastaix/command', mode: '100644', type: 'blob', content: command + '\n' },
      { path: '.fastaix/jdk', mode: '100644', type: 'blob', content: jdk + '\n' },
      { path: '.fastaix/fast-version', mode: '100644', type: 'blob', content: fastVersion + '\n' },
    ];
    for (const f of opts.files) {
      if (cancelled()) throw new Error('cancelled');
      const p = String(f.path || '').replace(/^\/+/, '');
      if (!p || p.split('/').includes('..')) continue;
      if (f.base64 != null) {
        const blob = await retryNew(() => gh.req('POST', '/repos/' + full + '/git/blobs', { content: f.base64, encoding: 'base64' }));
        tree.push({ path: 'project/' + p, mode: '100644', type: 'blob', sha: blob.sha });
      } else {
        tree.push({ path: 'project/' + p, mode: '100644', type: 'blob', content: String(f.content == null ? '' : f.content) });
      }
    }
    const t = await retryNew(() => gh.req('POST', '/repos/' + full + '/git/trees', { tree }));
    const commit = await gh.req('POST', '/repos/' + full + '/git/commits', { message: 'FastAIX build ' + id, tree: t.sha, parents: [] });
    const branch = BRANCH_PREFIX + id;
    await gh.req('POST', '/repos/' + full + '/git/refs', { ref: 'refs/heads/' + branch, sha: commit.sha });

    const cleanup = async () => {
      await gh.req('DELETE', '/repos/' + full + '/git/refs/heads/' + branch, null, true).catch(() => {});
      await gh.req('DELETE', '/repos/' + full + '/git/refs/heads/' + RESULT_PREFIX + id, null, true).catch(() => {});
    };

    try {
      step('queue');
      let run = null;
      const started = Date.now();
      while (!run) {
        if (cancelled()) throw new Error('cancelled');
        if (Date.now() - started > 150000) throw new Error('no_run');
        await sleep(3000);
        const runs = await gh.req('GET', '/repos/' + full + '/actions/runs?branch=' + encodeURIComponent(branch) + '&per_page=5');
        run = runs.workflow_runs && runs.workflow_runs.find((r) => r.head_sha === commit.sha);
      }
      step('running', { runUrl: run.html_url });
      let lastSteps = '';
      while (run.status !== 'completed') {
        if (cancelled()) {
          await gh.req('POST', '/repos/' + full + '/actions/runs/' + run.id + '/cancel').catch(() => {});
          throw new Error('cancelled');
        }
        if (Date.now() - started > 35 * 60000) throw new Error('timeout');
        await sleep(4000);
        run = await gh.req('GET', '/repos/' + full + '/actions/runs/' + run.id);
        try {
          const jobs = await gh.req('GET', '/repos/' + full + '/actions/runs/' + run.id + '/jobs');
          const job = jobs.jobs && jobs.jobs[0];
          if (job && job.steps) {
            const st = job.steps.map((s) => ({ name: s.name, status: s.status, conclusion: s.conclusion }));
            const key = JSON.stringify(st);
            if (key !== lastSteps) {
              lastSteps = key;
              step('progress', { steps: st, runUrl: run.html_url });
            }
          }
        } catch (e) { /* progresso e opcional */ }
      }

      step('download', { runUrl: run.html_url });
      let ref = null;
      for (let i = 0; i < 8 && !ref; i++) {
        ref = await gh.req('GET', '/repos/' + full + '/git/ref/heads/' + RESULT_PREFIX + id, null, true);
        if (!ref) await sleep(2500);
      }
      if (!ref) return { ok: false, log: '', aix: null, files: [], runUrl: run.html_url, conclusion: run.conclusion, fastVersion: '' };
      const c = await gh.req('GET', '/repos/' + full + '/git/commits/' + ref.object.sha);
      const treeRes = await gh.req('GET', '/repos/' + full + '/git/trees/' + c.tree.sha + '?recursive=1');
      let log = '';
      let status = '';
      let version = '';
      let tag = '';
      let aix = null;
      const files = [];
      for (const e of treeRes.tree) {
        if (e.type !== 'blob') continue;
        const wanted = e.path === 'build.log' || e.path === 'status.txt' || e.path === 'fast-version.txt' || e.path === 'fast-tag.txt' ||
          (/^out\//.test(e.path) && /\.(aix|sha256|md|txt|png|json)$/i.test(e.path));
        if (!wanted) continue;
        const blob = await gh.req('GET', '/repos/' + full + '/git/blobs/' + e.sha);
        const b64 = String(blob.content || '').replace(/\s/g, '');
        if (e.path === 'build.log') log = new TextDecoder().decode(b64ToBytes(b64));
        else if (e.path === 'status.txt') status = new TextDecoder().decode(b64ToBytes(b64)).trim();
        else if (e.path === 'fast-version.txt') version = new TextDecoder().decode(b64ToBytes(b64)).trim();
        else if (e.path === 'fast-tag.txt') tag = new TextDecoder().decode(b64ToBytes(b64)).trim();
        else {
          const name = e.path.replace(/^out\//, '');
          files.push({ name, base64: b64, size: e.size || 0 });
          if (/\.aix$/i.test(name) && !aix) aix = { name: name.split('/').pop(), base64: b64, size: e.size || 0 };
        }
      }
      const okCommand = command.split(' ')[0] !== 'build' || !!aix;
      return {
        ok: status === 'success' && okCommand,
        log, aix, files,
        runUrl: run.html_url,
        conclusion: run.conclusion,
        fastVersion: version.replace(/^.*?version\s*:\s*/i, '').trim() || tag,
        fastTag: tag,
        premiumSent: premiumOn,
        premiumActive: premiumOn ? !/\(v[0-9.]+-free\)/.test(log) : false,
      };
    } finally {
      await cleanup();
    }
  }

  root.FASTAIX_ACTIONS = {
    API, DEFAULT_REPO, WORKFLOW, WORKFLOW_VERSION, WORKFLOW_PATH, NEW_TOKEN_URL, ALLOWED_JDKS, ALLOWED_COMMANDS,
    getToken, setToken, isTokenRemembered, getSettings, saveSettings, checkToken, normalizeCommand, build, GitHubError,
    getPremium, setPremium, PREMIUM_SECRET,
  };
})(typeof window !== 'undefined' ? window : globalThis);
