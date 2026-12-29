// Lists every fact the restaurant still has to give. The site is not ready for the public while one is left
const { readdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');

const folder = join(__dirname, '../web/src');
let left = 0;
for (const file of readdirSync(folder, { recursive: true })) {
  if (!/\.tsx?$/.test(file) || /\.test\./.test(file)) continue;
  const lines = readFileSync(join(folder, file), 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const [, fact] of line.matchAll(/\[PLACEHOLDER: ([^\]]+)\]/g)) {
      console.log(`web/src/${file}:${i + 1}  ${fact}`);
      left++;
    }
  });
}
console.log(left ? `\n${left} facts missing` : 'No facts missing');
process.exitCode = left ? 1 : 0;
