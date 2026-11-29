import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

async function runLint() {
  const errors = [];

  // 1. Verify no leftover TypeScript source files exist in frontend/ or backend/
  const allProjectFiles = [
    ...walkFiles(path.join(ROOT_DIR, 'frontend')),
    ...walkFiles(path.join(ROOT_DIR, 'backend')),
  ];

  for (const file of allProjectFiles) {
    if (/\.(ts|tsx)$/.test(file)) {
      errors.push(`Leftover TypeScript file found: ${path.relative(ROOT_DIR, file)}`);
    }
  }

  // 2. Validate backend & scripts pure Node.js syntax
  const backendJsFiles = [
    ...walkFiles(path.join(ROOT_DIR, 'backend')),
    ...walkFiles(path.join(ROOT_DIR, 'scripts')),
  ].filter((f) => f.endsWith('.js'));

  for (const file of backendJsFiles) {
    try {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (err) {
      errors.push(`Syntax error in ${path.relative(ROOT_DIR, file)}: ${err.stderr?.toString() || err.message}`);
    }
  }

  // 3. Validate frontend JS/JSX syntax via esbuild and check no backend secrets leak into frontend
  const frontendCodeFiles = walkFiles(path.join(ROOT_DIR, 'frontend')).filter((f) =>
    /\.(js|jsx)$/.test(f)
  );
  const forbiddenFrontendPatterns = [
    /MONGODB_URI/,
    /SESSION_SECRET/,
    /(^|[^a-zA-Z0-9])sk-[A-Za-z0-9]{20,}/,
    /AIza[0-9A-Za-z_-]{20,}/,
    /ghp_[0-9A-Za-z]{20,}/,
  ];

  for (const file of frontendCodeFiles) {
    const code = fs.readFileSync(file, 'utf8');
    const loader = file.endsWith('.jsx') ? 'jsx' : 'js';
    try {
      await transform(code, { loader, jsx: 'automatic', sourcefile: file });
    } catch (err) {
      errors.push(`Syntax error in ${path.relative(ROOT_DIR, file)}: ${err.message}`);
    }
    if (file.includes(`${path.sep}src${path.sep}`)) {
      for (const pattern of forbiddenFrontendPatterns) {
        if (pattern.test(code)) {
          errors.push(`Potential secret reference in frontend file ${path.relative(ROOT_DIR, file)}`);
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error('Lint failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }

  console.log(
    `Lint passed: verified ${backendJsFiles.length} backend/script JS files and ${frontendCodeFiles.length} frontend JS/JSX files with 0 errors.`
  );
}

runLint().catch((err) => {
  console.error(err);
  process.exit(1);
});
