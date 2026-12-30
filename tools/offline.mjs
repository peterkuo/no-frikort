import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const sha256Csp = content => `'sha256-${createHash('sha256').update(content, 'utf8').digest('base64')}'`;

// Package the original markup with strict SHA-256 CSP hashes (zero 'unsafe-inline'),
// never a visitor's live data or preferences.
export function offlineHTML() {
  const source = read('index.html');
  const cssCode = '\n' + read('style.css');
  const styleHash = sha256Csp(cssCode);
  const scriptBlocks = [];
  const scriptHashes = [];

  for (const match of source.matchAll(/<script defer src="\.\/([^"]+)"><\/script>/g)) {
    const file = match[1];
    if (['site.js', 'download.js', 'versions.js'].includes(file)) continue;
    const code = read(file);
    if (/<\/script/i.test(code)) throw Error('Unsafe inline script in ' + file);
    const body = '\n' + code;
    scriptHashes.push(sha256Csp(body));
    scriptBlocks.push('<script>' + body + '</script>');
  }

  const csp = [
    "default-src 'none'",
    `style-src ${styleHash}`,
    `script-src ${scriptHashes.join(' ')}`,
    "img-src 'self' data:",
    "font-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "object-src 'none'"
  ].join('; ');

  const notice = read('LICENSE').trimEnd().replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return source
    .replace(/<meta\b[^>]*\bname\s*=\s*(?:"robots"|'robots'|robots\b)[^>]*>\s*/gi, '')
    .replace(/<meta\b[^>]*\bhttp-equiv\s*=\s*(?:"Content-Security-Policy"|'Content-Security-Policy')[^>]*>\s*/gi, '')
    .replace(/<!-- web:head -->[\s\S]*?<!-- \/web:head -->/, () =>
      `<meta name="robots" content="noindex">\n  <meta http-equiv="Content-Security-Policy" content="${csp}">\n  <style>${cssCode}</style>`)
    .replace(/ *<!-- web:install -->[\s\S]*?<!-- \/web:install -->\n/, '    <p data-text="fixedVersion"></p>\n')
    .replace(/<a href="\.\/LICENSE" dir="ltr">([^<]+)<\/a>/, (_, label) =>
      '<details dir="ltr" lang="en"><summary>' + label + '</summary><pre>' + notice + '</pre></details>')
    .replace('</body>', () => scriptBlocks.join('\n') + '\n</body>');
}

export function buildOffline() {
  writeFileSync('offline.html', offlineHTML());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) buildOffline();
