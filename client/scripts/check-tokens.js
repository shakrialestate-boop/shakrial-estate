// Fails when a raw colour or an arbitrary Tailwind value slips into src (outside tokens.css).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Structural, not a size or colour: an attribute selector.
const allowed = [/aria-\[[a-z]+=[a-z]+\]/g];
const rules = [
  [/#[0-9a-fA-F]{3,8}\b(?![\w-])/, 'raw hex colour'],
  [/\brgba?\(/, 'raw rgb colour'],
  [/[a-z]-\[[^\]]+\]/, 'arbitrary Tailwind value'],
  [/style=\{\{/, 'inline style'],
];

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });

let problems = 0;
for (const file of files('src').filter((f) => /\.jsx?$/.test(f))) {
  readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
    const clean = allowed.reduce((text, pattern) => text.replace(pattern, ''), line);
    for (const [pattern, label] of rules) {
      if (pattern.test(clean)) {
        problems += 1;
        console.log(`${file}:${index + 1}  ${label}: ${line.trim()}`);
      }
    }
  });
}
console.log(problems ? `${problems} token problem(s)` : 'Tokens OK');
process.exit(problems ? 1 : 0);
