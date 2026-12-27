/**
 * Recomputes the current results from the published judgments, without any model call, and writes the numbers, the
 * figure and the tables of the READMEs. With --check nothing is written; it fails if a file differs.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

import { computeResults, loadPublication } from '../src/mqm-v3/publication.js';
import { renderRankingSvg, renderTables } from '../src/mqm-v3/render.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const experiment = path.join(root, 'experiments/2026-12-mqm-v3-21-system');
const readmes = [path.join(root, 'README.md'), path.join(root, 'README.ko.md'), path.join(experiment, 'README.md')];

const publication = loadPublication(experiment);
const results = computeResults(publication);
const tables = renderTables(publication.study, results);

/** Git may check text files out with CRLF line endings on Windows. */
const readText = (filePath: string) => fs.readFileSync(filePath, 'utf8').replaceAll('\r\n', '\n');

function fillTables(filePath: string): string {
  return readText(filePath).replace(/<!-- table:([\w-]+) -->\n[\s\S]*?<!-- \/table -->/g, (_, name: string) => {
    if (!(name in tables)) throw new Error(`${path.relative(root, filePath)} asks for an unknown table: ${name}`);
    return `<!-- table:${name} -->\n${tables[name]}\n<!-- /table -->`;
  });
}

const files = new Map([
  [path.join(experiment, 'reports/results.json'), `${JSON.stringify(results, null, 2)}\n`],
  [path.join(experiment, 'assets/ranking.svg'), renderRankingSvg(publication.study, results)],
  ...readmes.map((filePath) => [filePath, fillTables(filePath)] as const),
]);

if (process.argv.includes('--check')) {
  const stale = [...files].filter(([filePath, content]) => !fs.existsSync(filePath) || readText(filePath) !== content);
  if (stale.length > 0) {
    console.error(`Different from the published judgments: ${stale.map(([filePath]) => path.relative(root, filePath)).join(', ')}`);
    process.exit(1);
  }
  console.log(`All numbers match the ${publication.scores.size} published judgments.`);
} else {
  for (const [filePath, content] of files) fs.writeFileSync(filePath, content);
  console.log(`Wrote ${[...files.keys()].map((filePath) => path.relative(root, filePath)).join(', ')}`);
}
