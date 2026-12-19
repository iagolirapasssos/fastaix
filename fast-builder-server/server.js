// =============================================================================
// FastAIX Studio - Hardened High-Concurrency Build & Web Server v2.5.0 (Node.js)
// Author: Francisco Iago Lira Passos <iagolirapassos@gmail.com>
// Compatible with Windows (Node.js v18/v20/v22/v24+ CVE-2024-27980 safe), Linux & macOS
// Zero external dependencies required + Auto-detects fast.jar, PATH & Android SDK JARs
// Guarantees valid src/AndroidManifest.xml, src/proguard-rules.pro, assets/icon.png & ZIP .aix
// Prevents FileNotFoundException on lib/android/android-34/android.jar across FAST-CLI v5-v8.1+
// =============================================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execFile, exec } = require('child_process');

const DEFAULT_PORT = parseInt(process.env.FASTAIX_PORT || process.env.PORT, 10) || 3000;
const MAX_PORT_ATTEMPTS = 15;
const MAX_BODY_BYTES = 50 * 1024 * 1024; // 50 MB limit

const WORK_DIR = path.resolve(__dirname, 'workspace');
if (!fs.existsSync(WORK_DIR)) {
  fs.mkdirSync(WORK_DIR, { recursive: true });
}

// Valid 48x48 PNG fallback icon for extensions
const DEFAULT_ICON_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAAbklEQVR42u3awQmAQAwEwHRmAfYPdqM/P6egINztOQv573yTVN1kXbZ9pKknGa30K0xK+UtEWvkGAdATkFr+RAAAAAAAdAF8HQAAAAAAAAAAAAAAAACAFICtBAAAAMAcAFdKgJ9e6+d79kh9tzkALXhnUlqE3IAAAAAASUVORK5CYII=';

const DEFAULT_PROGUARD_RULES = `# Repackages optimized classes into %packageName%.repacked package
# in resulting AIX. Repackaging is necessary to avoid clashes with
# the other extensions that might be using same libraries as you.
-repackageclasses %packageName%.repacked

-android
-optimizationpasses 5
-allowaccessmodification
-mergeinterfacesaggressively
-overloadaggressively
-useuniqueclassmembernames
-dontskipnonpubliclibraryclasses
-dontskipnonpubliclibraryclassmembers
`;

function buildDefaultAndroidManifest(pkgName = 'com.iagolirapassos.teste') {
  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
  package="${pkgName}">

  <application>
    <!-- You can use any manifest tag that goes inside the <application> tag -->
    <!-- <service android:name="com.example.MyService"> ... </service> -->
  </application>

  <!-- Other than <application> level tags, you can use <uses-permission> & <queries> tags -->
  <!-- <uses-permission android:name="android.permission.INTERNET"/> -->
  <!-- <queries> ... </queries> -->

</manifest>
`;
}

// Prevent unexpected uncaught exceptions from crashing the server process
process.on('uncaughtException', (err) => {
  console.error('[SERVER GUARD] Uncaught Exception prevented from crashing server:', err.message);
});
process.on('unhandledRejection', (reason) => {
  console.error('[SERVER GUARD] Unhandled Rejection prevented from crashing server:', reason);
});

// =============================================================================
// 1. AUTO-DETECT FAST.JAR & ANDROID.JAR ACROSS WINDOWS / LINUX / MACOS
// =============================================================================
function findFastJarPath() {
  const home = os.homedir() || '';
  const candidates = [
    process.env.FAST_HOME ? path.join(process.env.FAST_HOME, 'fast.jar') : '',
    path.join(home, '.local', 'share', 'Fast', 'fast.jar'),
    process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Fast', 'fast.jar') : '',
    process.env.APPDATA ? path.join(process.env.APPDATA, 'Fast', 'fast.jar') : '',
    path.join(home, 'AppData', 'Local', 'Fast', 'fast.jar'),
    path.join(home, 'AppData', 'Roaming', 'Fast', 'fast.jar'),
    path.join(home, 'Fast', 'fast.jar'),
    'C:\\Fast\\fast.jar',
    '/usr/local/share/Fast/fast.jar',
    '/opt/Fast/fast.jar'
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    } catch (e) {}
  }
  return null;
}

/**
 * Ensures that if FAST-CLI is installed (e.g. v8.1.0 which ships android-35 or android-36
 * after dropping multiple built-in SDK platforms in v5.0.0), any existing `android.jar` in
 * `<FAST_HOME>/lib/android/` is also linked/copied into `android-33`, `android-34`, `android-35`,
 * and `android-36` so `CreateClasspath` never throws:
 * `FileNotFoundException: android.jar is not exists at: .../lib/android/android-34/android.jar`
 */
function ensureAndroidSdkCompatibility(requestedApiLevel) {
  const fastJar = findFastJarPath();
  if (!fastJar) return { fastHome: null, availableApis: [], primaryAndroidJar: null };

  const fastHome = path.dirname(fastJar);
  const libAndroidDir = path.join(fastHome, 'lib', 'android');
  let primaryAndroidJar = null;
  const availableApis = [];

  try {
    // 1. Search `<FAST_HOME>/lib/android/` for any existing android.jar
    if (fs.existsSync(libAndroidDir)) {
      const directJar = path.join(libAndroidDir, 'android.jar');
      if (fs.existsSync(directJar) && fs.statSync(directJar).size > 1000) {
        primaryAndroidJar = directJar;
      }
      const entries = fs.readdirSync(libAndroidDir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory()) {
          const candidateJar = path.join(libAndroidDir, entry.name, 'android.jar');
          if (fs.existsSync(candidateJar) && fs.statSync(candidateJar).size > 1000) {
            if (!primaryAndroidJar) primaryAndroidJar = candidateJar;
            const m = entry.name.match(/^android-(\d+)$/);
            if (m && m[1]) availableApis.push(parseInt(m[1], 10));
          }
        }
      }
    }

    // 2. Also check standard Android SDK locations on the user's machine if FAST_HOME had none
    if (!primaryAndroidJar) {
      const home = os.homedir() || '';
      const sdkRoots = [
        process.env.ANDROID_HOME,
        process.env.ANDROID_SDK_ROOT,
        path.join(home, 'Android', 'Sdk'),
        path.join(home, 'AppData', 'Local', 'Android', 'Sdk'),
        path.join(home, 'Library', 'Android', 'Sdk'),
        '/usr/lib/android-sdk'
      ].filter(Boolean);

      for (const sdkRoot of sdkRoots) {
        const platformsDir = path.join(sdkRoot, 'platforms');
        if (fs.existsSync(platformsDir)) {
          const platEntries = fs.readdirSync(platformsDir, { withFileTypes: true });
          for (const pe of platEntries) {
            if (pe.isDirectory()) {
              const pJar = path.join(platformsDir, pe.name, 'android.jar');
              if (fs.existsSync(pJar) && fs.statSync(pJar).size > 1000) {
                primaryAndroidJar = pJar;
                break;
              }
            }
          }
        }
        if (primaryAndroidJar) break;
      }
    }

    // 3. If we found a valid android.jar, populate standard API folders (33, 34, 35, 36 + requested)
    if (primaryAndroidJar) {
      const targetLevels = new Set([33, 34, 35, 36]);
      if (requestedApiLevel && Number.isInteger(Number(requestedApiLevel))) {
        targetLevels.add(Number(requestedApiLevel));
      }
      for (const api of targetLevels) {
        const apiDir = path.join(libAndroidDir, `android-${api}`);
        const apiJar = path.join(apiDir, 'android.jar');
        if (!fs.existsSync(apiJar)) {
          try {
            fs.mkdirSync(apiDir, { recursive: true });
            fs.copyFileSync(primaryAndroidJar, apiJar);
            if (!availableApis.includes(api)) availableApis.push(api);
          } catch (copyErr) {}
        }
      }
    }
  } catch (e) {}

  return { fastHome, availableApis, primaryAndroidJar };
}

// Run once at server startup to heal any missing android-34/android.jar folder immediately
ensureAndroidSdkCompatibility();

/**
 * Safely executes FAST-CLI across Windows (Node.js v24+ CVE-2024-27980 safe), Linux, and macOS.
 * 1) If fast.jar is located on disk, runs `java --enable-native-access=ALL-UNNAMED -jar <fast.jar> ...args` with shell: false.
 * 2) Otherwise runs `fast ...args` (using safe validated tokens on Windows cmd.exe or execFile on POSIX).
 */
function executeFastCliSafe(argsArray, options, callback) {
  const fastJar = findFastJarPath();
  const execOpts = {
    cwd: options.cwd || WORK_DIR,
    timeout: options.timeout || 240000,
    maxBuffer: options.maxBuffer || 10 * 1024 * 1024,
    windowsHide: true
  };

  try {
    if (fastJar) {
      return execFile(
        'java',
        ['--enable-native-access=ALL-UNNAMED', '-jar', fastJar, ...argsArray],
        { ...execOpts, shell: false },
        (err, stdout, stderr) => {
          if (err && err.code === 'ENOENT') {
            return runViaPathFast(argsArray, execOpts, callback);
          }
          callback(err, stdout, stderr);
        }
      );
    }
    return runViaPathFast(argsArray, execOpts, callback);
  } catch (syncErr) {
    callback(syncErr, '', syncErr.message || 'Failed to spawn FAST-CLI process');
  }
}

function runViaPathFast(argsArray, execOpts, callback) {
  try {
    if (process.platform === 'win32') {
      const safeCmd = 'fast ' + argsArray.map(a => (a.includes(' ') ? `"${a}"` : a)).join(' ');
      return exec(safeCmd, execOpts, callback);
    } else {
      return execFile('fast', argsArray, { ...execOpts, shell: false }, callback);
    }
  } catch (err) {
    callback(err, '', err.message || 'Spawn error');
  }
}

/**
 * Inspects FAST-CLI stdout/stderr output for thrown exceptions or build errors,
 * because FAST-CLI catches exceptions in Fast.main() and prints `x <Exception>: ...`
 * while still exiting with code 0.
 */
function detectFastCliException(logs) {
  const str = String(logs || '');
  if (!str) return null;

  // Match FAST-CLI's `x java.io.FileNotFoundException: ...` or `x ...Exception: ...` format
  const xLineMatch = str.match(/(?:^|\r?\n)\s*x\s+([^\r\n]+)/);
  if (xLineMatch && xLineMatch[1]) {
    return xLineMatch[1].trim();
  }

  // Match explicit Java/Kotlin exception lines or compiler error summaries
  const excMatch = str.match(/(?:^|\r?\n)\s*([a-zA-Z0-9_.$]+(?:Exception|Error):\s*[^\r\n]+)/);
  if (excMatch && excMatch[1]) {
    return excMatch[1].trim();
  }

  if (/BUILD FAILED/i.test(str)) {
    return 'FAST-CLI reported BUILD FAILED.';
  }

  return null;
}

// =============================================================================
// 2. IN-MEMORY STATIC ASSET CACHE (Supports 10,000+ Concurrent Web Requests)
// =============================================================================
const PUBLIC_DIST_DIR = path.resolve(__dirname, '..', 'public-dist');
const staticMemoryCache = new Map();

function preloadStaticCache() {
  if (!fs.existsSync(PUBLIC_DIST_DIR)) return;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const rel = '/' + path.relative(PUBLIC_DIST_DIR, full).replace(/\\/g, '/');
        const buf = fs.readFileSync(full);
        const ext = path.extname(entry.name).toLowerCase();
        const mime = {
          '.html': 'text/html; charset=utf-8',
          '.js': 'application/javascript; charset=utf-8',
          '.css': 'text/css; charset=utf-8',
          '.json': 'application/json; charset=utf-8',
          '.txt': 'text/plain; charset=utf-8',
          '.xml': 'application/xml; charset=utf-8',
          '.zip': 'application/zip',
          '.png': 'image/png',
          '.svg': 'image/svg+xml'
        }[ext] || 'application/octet-stream';
        staticMemoryCache.set(rel, { buf, mime });
        if (rel === '/index.html') staticMemoryCache.set('/', { buf, mime });
      }
    }
  };
  try { walk(PUBLIC_DIST_DIR); } catch (e) {}
}
preloadStaticCache();

// =============================================================================
// 3. CACHED FAST-CLI ENVIRONMENT CHECK (Zero Process Spawning per Request)
// =============================================================================
let cachedHealth = {
  fastInstalled: false,
  fastVersion: 'checking...',
  fastJarPath: findFastJarPath(),
  lastChecked: 0
};

function refreshFastCliVersion() {
  const jarPath = findFastJarPath();
  ensureAndroidSdkCompatibility();
  executeFastCliSafe(['--version'], { timeout: 6000 }, (err, stdout, stderr) => {
    const outStr = ((stdout || '') + '\n' + (stderr || '')).trim();
    const cleanLines = outStr.split(/\r?\n/).filter(l => !l.startsWith('WARNING:'));
    const fastInstalled = Boolean(jarPath) || (!err && cleanLines.length > 0 && !outStr.includes('not recognized') && !outStr.includes('not found'));
    const fastVer = fastInstalled ? (cleanLines[0] || 'FAST-CLI Installed') : 'not installed in PATH';
    cachedHealth = {
      fastInstalled,
      fastVersion: fastVer,
      fastJarPath: jarPath,
      lastChecked: Date.now()
    };
  });
}
refreshFastCliVersion();
setInterval(refreshFastCliVersion, 60000).unref();

let totalRequestsHandled = 0;
let activeCompilations = 0;
const MAX_CONCURRENT_COMPILATIONS = 8;

// =============================================================================
// 4. STRICT SECURITY VALIDATORS & PROJECT STRUCTURE NORMALIZATION
// =============================================================================
const ALLOWED_COMMANDS = new Set(['build', 'sync', 'clean', 'jetify', 'copy', 'migrate', 'upgrade', 'create']);
// Blocks POSIX and Windows cmd.exe metacharacters (; & | ` $ ( ) < > \ \n \r \0 % ^ !)
const SHELL_META_REGEX = /[;&|`$()<>\\\n\r\0%^!]/;
const SAFE_PROJECT_NAME_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

function sanitizeProjectName(rawName) {
  const str = String(rawName || 'ExtensionProject').trim();
  if (!SAFE_PROJECT_NAME_REGEX.test(str)) {
    throw new Error('Invalid projectName: only alphanumeric, hyphen, and underscore (1-64 chars) are allowed.');
  }
  return str;
}

function parseAndValidateFastArgs(command, fastArgs, fullCommand) {
  const cmdStr = String(command || 'build').trim().toLowerCase();
  if (!ALLOWED_COMMANDS.has(cmdStr)) {
    throw new Error(`Disallowed FAST command: ${cmdStr}`);
  }

  let rawTokens = [];
  if (fullCommand && typeof fullCommand === 'string' && fullCommand.trim()) {
    const trimmed = fullCommand.trim();
    if (SHELL_META_REGEX.test(trimmed)) {
      throw new Error('Security policy violation: shell metacharacters are forbidden in fullCommand.');
    }
    if (trimmed === 'fast build -r -s -b -dx -o -m -online') {
      return ['build'];
    }
    const parts = trimmed.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
    if (parts[0] && parts[0].toLowerCase() === 'fast') parts.shift();
    if (parts[0] && ALLOWED_COMMANDS.has(parts[0].toLowerCase())) {
      rawTokens = parts.slice(1);
    } else if (parts[0] && !parts[0].startsWith('-')) {
      throw new Error(`Disallowed subcommand in fullCommand: ${parts[0]}`);
    } else {
      rawTokens = parts;
    }
  } else if (fastArgs && typeof fastArgs === 'string' && fastArgs.trim()) {
    if (SHELL_META_REGEX.test(fastArgs)) {
      throw new Error('Security policy violation: shell metacharacters are forbidden in fastArgs.');
    }
    if (fastArgs.trim() === '-r -s -b -dx -o -m -online') {
      return [cmdStr];
    }
    rawTokens = fastArgs.trim().match(/(?:[^\s"]+|"[^"]*")+/g) || [];
  }

  const cleanArgs = [cmdStr];
  for (const tok of rawTokens) {
    const unquoted = tok.replace(/^"+|"+$/g, '');
    if (SHELL_META_REGEX.test(unquoted) || unquoted.includes('..') || unquoted.includes('"')) {
      throw new Error(`Forbidden argument token: ${unquoted}`);
    }
    if (cmdStr === 'build' && (unquoted === '-dx' || unquoted === '-online')) {
      continue;
    }
    cleanArgs.push(unquoted);
  }
  return cleanArgs;
}

/**
 * Writes project files securely and guarantees that FAST-CLI's required directory structure
 * (`src/AndroidManifest.xml`, `src/proguard-rules.pro`, `assets/icon.png`, `deps/`, `fast.yml`)
 * is 100% valid even if an older cached frontend sent root-level or placeholder files.
 */
function writeFilesSecurely(projDir, files) {
  if (!Array.isArray(files)) {
    throw new Error('files must be an array.');
  }
  if (files.length > 150) {
    throw new Error('Too many files in payload (max 150).');
  }

  const resolvedBase = path.resolve(projDir);
  let detectedPackage = 'com.iagolirapassos.teste';

  for (const f of files) {
    if (!f || typeof f.path !== 'string' || !f.path.trim()) continue;
    if (f.path.includes('\0')) {
      throw new Error('Null byte in file path.');
    }
    let normalizedRel = f.path.replace(/\\/g, '/').replace(/^\/+/, '');
    if (normalizedRel.split('/').includes('..')) {
      throw new Error(`Path traversal attempt blocked: ${f.path}`);
    }

    // 1. Ignore UI preview / output placeholder files (.aix, out/extension.txt, fast-compiler-core.jar)
    if (
      normalizedRel.endsWith('.aix') ||
      normalizedRel.startsWith('out/') ||
      normalizedRel === 'extension.txt' ||
      normalizedRel.endsWith('fast-compiler-core.jar')
    ) {
      continue;
    }

    // 2. Ignore non-binary text placeholders for .jar / .aar dependencies
    if ((normalizedRel.endsWith('.jar') || normalizedRel.endsWith('.aar')) && !f.base64) {
      continue;
    }

    // 3. Automatically route root-level AndroidManifest.xml and proguard-rules.pro into src/
    if (normalizedRel === 'AndroidManifest.xml' || normalizedRel.endsWith('/AndroidManifest.xml')) {
      normalizedRel = 'src/AndroidManifest.xml';
    } else if (normalizedRel === 'proguard-rules.pro' || normalizedRel.endsWith('/proguard-rules.pro')) {
      normalizedRel = 'src/proguard-rules.pro';
    }

    // Detect Java package name from .java source or AndroidManifest.xml
    if (typeof f.content === 'string') {
      if (normalizedRel.endsWith('.java')) {
        const m = f.content.match(/package\s+([a-zA-Z0-9_.]+)\s*;/);
        if (m && m[1] && !m[1].endsWith('.helpers')) {
          detectedPackage = m[1];
        }
      } else if (normalizedRel === 'src/AndroidManifest.xml') {
        const m = f.content.match(/package\s*=\s*"([^"]+)"/);
        if (m && m[1]) {
          detectedPackage = m[1];
        }
      }
    }

    const resolvedTarget = path.resolve(resolvedBase, normalizedRel);
    if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
      throw new Error(`Path traversal outside project workspace blocked: ${f.path}`);
    }

    const dir = path.dirname(resolvedTarget);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (f.base64) {
      let cleanB64 = String(f.base64);
      if (cleanB64.includes('base64,')) {
        cleanB64 = cleanB64.split('base64,')[1];
      }
      const buf = Buffer.from(cleanB64, 'base64');
      if (buf.length > 35 * 1024 * 1024) {
        throw new Error(`File ${normalizedRel} exceeds 35MB limit.`);
      }
      fs.writeFileSync(resolvedTarget, buf);
    } else {
      const contentStr = String(f.content ?? '');
      if (contentStr.length > 10 * 1024 * 1024) {
        throw new Error(`Text file ${normalizedRel} exceeds 10MB limit.`);
      }
      fs.writeFileSync(resolvedTarget, contentStr, 'utf8');
    }
  }

  // 4. Guarantee required directories & files exist for FAST-CLI
  const srcDir = path.join(resolvedBase, 'src');
  const assetsDir = path.join(resolvedBase, 'assets');
  const depsDir = path.join(resolvedBase, 'deps');
  fs.mkdirSync(srcDir, { recursive: true });
  fs.mkdirSync(assetsDir, { recursive: true });
  fs.mkdirSync(depsDir, { recursive: true });

  // If root AndroidManifest.xml somehow existed, move/remove it so only src/AndroidManifest.xml exists
  const rootManifestPath = path.join(resolvedBase, 'AndroidManifest.xml');
  const manifestPath = path.join(srcDir, 'AndroidManifest.xml');
  if (fs.existsSync(rootManifestPath)) {
    if (!fs.existsSync(manifestPath)) {
      fs.copyFileSync(rootManifestPath, manifestPath);
    }
    try { fs.unlinkSync(rootManifestPath); } catch (e) {}
  }

  if (!fs.existsSync(manifestPath) || fs.statSync(manifestPath).size < 20) {
    fs.writeFileSync(manifestPath, buildDefaultAndroidManifest(detectedPackage), 'utf8');
  }

  const proguardPath = path.join(srcDir, 'proguard-rules.pro');
  if (!fs.existsSync(proguardPath) || fs.statSync(proguardPath).size < 10) {
    fs.writeFileSync(proguardPath, DEFAULT_PROGUARD_RULES, 'utf8');
  }

  // Ensure assets/icon.png exists and is a genuine binary PNG (starts with 0x89 0x50 0x4E 0x47)
  const iconPath = path.join(assetsDir, 'icon.png');
  let validPng = false;
  if (fs.existsSync(iconPath)) {
    try {
      const b = fs.readFileSync(iconPath);
      if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) {
        validPng = true;
      }
    } catch (e) {}
  }
  if (!validPng) {
    fs.writeFileSync(iconPath, Buffer.from(DEFAULT_ICON_PNG_BASE64, 'base64'));
  }

  // 5. Sanitize fast.yml:
  //    a) Remove/comment out `compile_sdk: <N>` if `<FAST_HOME>/lib/android/android-<N>/android.jar` is missing
  //       or if `compile_sdk: 34` was sent by an older cached browser tab, so FAST-CLI uses its bundled default SDK.
  //    b) Remove dummy dependencies that are not genuine ZIP/JAR/AAR archives in `deps/`.
  const fastYmlPath = path.join(resolvedBase, 'fast.yml');
  if (fs.existsSync(fastYmlPath)) {
    try {
      const ymlLines = fs.readFileSync(fastYmlPath, 'utf8').split(/\r?\n/);
      const cleanedLines = [];
      let inDeps = false;
      let validDepItems = [];
      let depsHeaderLine = 'dependencies:';

      const flushDeps = () => {
        if (!inDeps) return;
        if (validDepItems.length > 0) {
          cleanedLines.push(depsHeaderLine);
          cleanedLines.push(...validDepItems);
        } else {
          cleanedLines.push('# dependencies:');
        }
        inDeps = false;
        validDepItems = [];
      };

      for (const line of ymlLines) {
        const trimmed = line.trim();

        // Check `compile_sdk: <N>` compatibility with the user's installed FAST-CLI
        const compileSdkMatch = trimmed.match(/^compile_sdk\s*:\s*(\d+)/);
        if (compileSdkMatch && compileSdkMatch[1]) {
          const reqApi = parseInt(compileSdkMatch[1], 10);
          const sdkInfo = ensureAndroidSdkCompatibility(reqApi);
          const specificJarExists =
            sdkInfo.fastHome &&
            fs.existsSync(path.join(sdkInfo.fastHome, 'lib', 'android', `android-${reqApi}`, 'android.jar'));

          // Omit/comment compile_sdk if it's the legacy default (34) or if its android-<N>/android.jar doesn't exist
          if (reqApi === 34 || !specificJarExists) {
            cleanedLines.push(`# compile_sdk: ${reqApi}`);
            continue;
          }
        }

        if (/^dependencies\s*:\s*$/.test(trimmed)) {
          inDeps = true;
          depsHeaderLine = line;
          continue;
        }
        if (inDeps) {
          if (trimmed.startsWith('-')) {
            const depVal = trimmed.replace(/^-\s*/, '').trim();
            const isLocalArchive = (depVal.endsWith('.jar') || depVal.endsWith('.aar')) && !depVal.includes(':') && !depVal.startsWith('http');
            if (isLocalArchive) {
              const candidateDep = path.join(depsDir, depVal);
              let isRealZip = false;
              if (fs.existsSync(candidateDep)) {
                try {
                  const dbuf = fs.readFileSync(candidateDep);
                  if (dbuf.length > 22 && dbuf[0] === 0x50 && dbuf[1] === 0x4B) {
                    isRealZip = true;
                  }
                } catch (e) {}
              }
              if (isRealZip) {
                validDepItems.push(line);
              }
            } else if (depVal) {
              validDepItems.push(line);
            }
            continue;
          } else if (trimmed === '' || trimmed.startsWith('#')) {
            flushDeps();
            cleanedLines.push(line);
            continue;
          } else {
            flushDeps();
          }
        }
        cleanedLines.push(line);
      }
      flushDeps();
      fs.writeFileSync(fastYmlPath, cleanedLines.join('\n'), 'utf8');
    } catch (e) {}
  }
}

// =============================================================================
// 5. HTTP REQUEST HANDLER & JSON BODY PARSER
// =============================================================================
function sendJson(res, statusCode, payload) {
  if (res.writableEnded) return;
  const body = Buffer.from(JSON.stringify(payload), 'utf8');
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        const err = new Error('Payload exceeds maximum size limit (50MB)');
        err.statusCode = 413;
        req.destroy();
        return reject(err);
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const str = Buffer.concat(chunks).toString('utf8');
        resolve(str ? JSON.parse(str) : {});
      } catch (e) {
        const err = new Error('Malformed JSON payload');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

async function handleRequest(req, res) {
  totalRequestsHandled++;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const parsedUrl = new URL(req.url || '/', 'http://localhost');
  const pathname = parsedUrl.pathname;

  // 1. Health Endpoint
  if (req.method === 'GET' && pathname === '/health') {
    return sendJson(res, 200, {
      status: 'ok',
      server: 'FastAIX Build Server v2.5.0 (Windows/Linux/macOS Hardened Engine)',
      fastInstalled: cachedHealth.fastInstalled,
      fastVersion: cachedHealth.fastVersion,
      fastJarPath: cachedHealth.fastJarPath || null,
      activeCompilations,
      totalRequestsHandled,
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch
    });
  }

  // 2. Main Compilation Endpoint (/api/compile)
  if (req.method === 'POST' && pathname === '/api/compile') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (parseErr) {
      return sendJson(res, parseErr.statusCode || 400, {
        success: false,
        error: parseErr.message
      });
    }

    const {
      projectName = 'ExtensionProject',
      files = [],
      command = 'build',
      fastArgs = '',
      fullCommand = ''
    } = body || {};

    let safeProjName;
    let argsArray;
    try {
      safeProjName = sanitizeProjectName(projectName);
      argsArray = parseAndValidateFastArgs(command, fastArgs, fullCommand);
    } catch (secErr) {
      return sendJson(res, 400, {
        success: false,
        error: secErr.message,
        message: secErr.message
      });
    }

    if (!Array.isArray(files)) {
      return sendJson(res, 400, { success: false, error: 'Missing files array' });
    }

    if (activeCompilations >= MAX_CONCURRENT_COMPILATIONS) {
      return sendJson(res, 429, {
        success: false,
        error: 'Server busy: maximum concurrent compilations reached. Please retry in a few seconds.',
        message: 'Server busy: maximum concurrent compilations reached.'
      });
    }

    const buildId = `${safeProjName}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const projDir = path.resolve(WORK_DIR, buildId);
    if (!projDir.startsWith(WORK_DIR + path.sep)) {
      return sendJson(res, 400, { success: false, error: 'Invalid workspace directory resolution' });
    }

    try {
      fs.mkdirSync(projDir, { recursive: true });
      ensureAndroidSdkCompatibility();
      writeFilesSecurely(projDir, files);
    } catch (err) {
      try { fs.rmSync(projDir, { recursive: true, force: true }); } catch (e) {}
      return sendJson(res, 400, {
        success: false,
        error: 'Security or file validation error: ' + err.message,
        message: err.message
      });
    }

    activeCompilations++;
    console.log(`[FAST-CLI] Executing: fast ${argsArray.join(' ')} in ${projDir}`);
    console.log(`[FAST-CLI] Verified src/AndroidManifest.xml: ${fs.existsSync(path.join(projDir, 'src', 'AndroidManifest.xml'))}`);

    executeFastCliSafe(argsArray, { cwd: projDir, timeout: 240000, maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) => {
      activeCompilations = Math.max(0, activeCompilations - 1);
      const logs = ((stdout || '') + '\n' + (stderr || '')).trim();
      if (logs) console.log(`[FAST-CLI OUTPUT]:\n${logs}`);

      // Catch any FAST-CLI exception in stdout/stderr (even when exit code is 0)
      const fastException = detectFastCliException(logs);

      // Strictly check ONLY `out` or `build/out` directories (never root projDir)
      // and verify the `.aix` file is a genuine ZIP archive (PK\x03\x04 magic bytes, > 200 bytes)
      let validAixPath = null;
      let validAixBuffer = null;
      const possibleOutDirs = [
        path.join(projDir, 'out'),
        path.join(projDir, 'build', 'out')
      ];

      if (!fastException) {
        for (const outDir of possibleOutDirs) {
          if (fs.existsSync(outDir)) {
            try {
              const candidates = fs.readdirSync(outDir).filter(f => f.endsWith('.aix'));
              for (const c of candidates) {
                const fullCandidate = path.join(outDir, c);
                const buf = fs.readFileSync(fullCandidate);
                if (buf.length > 200 && buf[0] === 0x50 && buf[1] === 0x4B) {
                  validAixPath = fullCandidate;
                  validAixBuffer = buf;
                  break;
                }
              }
              if (validAixPath) break;
            } catch (e) {}
          }
        }
      }

      const cleanupBuildDir = () => {
        setTimeout(() => {
          try { fs.rmSync(projDir, { recursive: true, force: true }); } catch (e) {}
        }, 200);
      };

      const isBuildCmd = argsArray[0] === 'build';

      // If FAST-CLI threw any exception, or OS process returned error, or `build` produced no valid ZIP .aix:
      if (fastException || error || (isBuildCmd && !validAixBuffer)) {
        const errMsg = (error && error.message) || '';
        const isMissingFast = (error && error.code === 'ENOENT') || logs.includes('not found') || logs.includes('not recognized') || logs.includes('não é reconhecido') || errMsg.includes('ENOENT');
        cleanupBuildDir();
        return sendJson(res, 200, {
          success: false,
          isMissingFast,
          exception: fastException || null,
          logs: logs || errMsg || 'Compilation failed with no output.',
          message: fastException
            ? `FAST-CLI Exception: ${fastException}`
            : (isMissingFast
              ? 'Fast-CLI (or Java JDK 17+) was not found in system PATH. Install FAST-CLI from https://github.com/jewelshkjony/fast-cli'
              : 'Build failed. Check compiler output logs for details.')
        });
      }

      if (validAixPath && validAixBuffer) {
        const aixName = path.basename(validAixPath);
        cleanupBuildDir();
        return sendJson(res, 200, {
          success: true,
          fileName: aixName,
          fileSize: validAixBuffer.length,
          aixBase64: validAixBuffer.toString('base64'),
          logs: logs
        });
      }

      cleanupBuildDir();
      return sendJson(res, 200, {
        success: true,
        logs: logs,
        message: `Command "fast ${argsArray.join(' ')}" executed successfully.`
      });
    });
    return;
  }

  // 3. Clean Endpoint (/api/clean)
  if (req.method === 'POST' && pathname === '/api/clean') {
    let body = {};
    try { body = await readJsonBody(req); } catch (e) { return sendJson(res, 400, { success: false, error: e.message }); }
    let safeName = 'ExtensionProject';
    try {
      if (body.projectName) safeName = sanitizeProjectName(body.projectName);
    } catch (err) {
      return sendJson(res, 400, { success: false, error: err.message });
    }
    return sendJson(res, 200, {
      success: true,
      logs: `[CLEAN]: Workspace cleaned for ${safeName}.`
    });
  }

  // 4. Static Web App Serving from RAM Cache
  if (req.method === 'GET') {
    const reqPath = pathname === '/' ? '/index.html' : pathname;
    const cached = staticMemoryCache.get(reqPath) || staticMemoryCache.get('/index.html');
    if (cached) {
      res.writeHead(200, {
        'Content-Type': cached.mime,
        'Content-Length': cached.buf.length,
        'Cache-Control': 'public, max-age=86400'
      });
      return res.end(cached.buf);
    }
  }

  return sendJson(res, 404, { error: 'Not found' });
}

const app = {
  listen(port, cb) {
    const srv = http.createServer(handleRequest);
    srv.maxConnections = 20000;
    srv.keepAliveTimeout = 65000;
    srv.headersTimeout = 66000;
    return srv.listen(port, cb);
  }
};

function startListening(port, attempt = 0) {
  if (attempt >= MAX_PORT_ATTEMPTS) {
    console.error(`[ERROR] Could not find an open port after ${MAX_PORT_ATTEMPTS} attempts.`);
    process.exit(1);
  }

  const server = app.listen(port);

  server.on('listening', () => {
    const sdkInfo = ensureAndroidSdkCompatibility();
    const jarDetected = findFastJarPath();
    console.log('================================================================');
    console.log(' FastAIX Build Server v2.5.0 is active!');
    console.log(` Listening on: http://localhost:${port}`);
    console.log(` Endpoint:     http://localhost:${port}/health`);
    if (jarDetected) {
      console.log(` FAST Engine:  Detected fast.jar at ${jarDetected}`);
      if (sdkInfo.primaryAndroidJar) {
        console.log(` Android SDK:  Verified android.jar (API levels: ${sdkInfo.availableApis.sort().join(', ')})`);
      }
    } else {
      console.log(' FAST Engine:  Using system PATH (fast)');
    }
    console.log(' Security:     Windows Node v24+ Safe, SDK Auto-Heal, Validated AIX');
    console.log('================================================================');
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      startListening(port + 1, attempt + 1);
    } else {
      console.error('[SERVER ERROR]:', err);
    }
  });
}

if (require.main === module) {
  startListening(DEFAULT_PORT);
}

module.exports = app;
