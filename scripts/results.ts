/**
 * Recomputes the current results from the published judgments, without any model call, and writes the numbers, the
 * figure and the tables of the READMEs. With --check nothing is written; it fails if a file differs.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

import { computeFollowUp } from '../src/mqm-v3/follow-up.js';
import { computeResults, loadPublication } from '../src/mqm-v3/publication.js';
import { renderRankingSvg, renderTables } from '../src/mqm-v3/render.js';
import { renderContextTables, renderSpeechTables } from '../src/mqm-v3/render-follow-up.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const experiment = path.join(root, 'experiments/2026-12-mqm-v3-21-system');
const speechExperiment = path.join(root, 'experiments/2026-12-speech-to-translation');
const contextExperiment = path.join(root, 'experiments/2026-12-context-and-prompt');
const readmes = [
  path.join(root, 'README.md'), path.join(root, 'README.ko.md'),
  ...[experiment, speechExperiment, contextExperiment].map((dir) => path.join(dir, 'README.md')),
];

const publication = loadPublication(experiment);
const results = computeResults(publication);
const speech = computeFollowUp(speechExperiment, publication);
const context = computeFollowUp(contextExperiment, publication);
const tables: Record<string, string> = {
  ...renderTables(publication.study, results), ...renderSpeechTables(speech), ...renderContextTables(context),
};

/** Git may check text files out with CRLF line endings on Windows. */
const readText = (filePath: string) => fs.readFileSync(filePath, 'utf8').replaceAll('\r\n', '\n');

function fillTables(filePath: string): string {
  return readText(filePath).replace(/<!-- table:([\w-]+) -->\n[\s\S]*?<!-- \/table -->/g, (_, name: string) => {
    if (!(name in tables)) throw new Error(`${path.relative(root, filePath)} asks for an unknown table: ${name}`);
    return `<!-- table:${name} -->\n${tables[name]}\n<!-- /table -->`;
  });
}

const files = new Map([
  ...([[experiment, results], [speechExperiment, speech.results], [contextExperiment, context.results]] as const).map(([dir, content]) => (
    [path.join(dir, 'reports/results.json'), `${JSON.stringify(content, null, 2)}\n`] as const
  )),
  [path.join(experiment, 'assets/ranking.svg'), renderRankingSvg(publication.study, results)],
  ...readmes.map((filePath) => [filePath, fillTables(filePath)] as const),
]);

if (process.argv.includes('--check')) {
  const stale = [...files].filter(([filePath, content]) => !fs.existsSync(filePath) || readText(filePath) !== content);
  if (stale.length > 0) {
    console.error(`Different from the published judgments: ${stale.map(([filePath]) => path.relative(root, filePath)).join(', ')}`);
    process.exit(1);
  }
  console.log(`All numbers match the ${publication.scores.size + speech.judgments + context.judgments} published judgments.`);
} else {
  for (const [filePath, content] of files) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content);
  }
  console.log(`Wrote ${[...files.keys()].map((filePath) => path.relative(root, filePath)).join(', ')}`);
}
