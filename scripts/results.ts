/**
 * Recomputes all results from the published judgments, without any model call, and writes the numbers, the figures and
 * the tables of the READMEs. With --check nothing is written; it fails if a file differs.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

import { computeAppRanking } from '../src/mqm-v3/app-ranking.js';
import { computeContextComparison } from '../src/mqm-v3/context-comparison.js';
import { computeFollowUp } from '../src/mqm-v3/follow-up.js';
import { computePromptComparison } from '../src/mqm-v3/prompt-comparison.js';
import { computeResults, loadPublication } from '../src/mqm-v3/publication.js';
import { rankingRows, renderRankingSvg, renderTables } from '../src/mqm-v3/render.js';
import { appRankingRows, renderAppRankingTables } from '../src/mqm-v3/render-app-ranking.js';
import { renderContextComparisonTables } from '../src/mqm-v3/render-context-comparison.js';
import { renderContextTables, renderSpeechTables } from '../src/mqm-v3/render-follow-up.js';
import { renderPromptTables } from '../src/mqm-v3/render-prompt-comparison.js';

type Tables = Readonly<Record<string, string>>;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const experiment = (name: string) => path.join(root, 'experiments', name);

/** Git may check text files out with CRLF line endings on Windows. */
const readText = (filePath: string) => fs.readFileSync(filePath, 'utf8').replaceAll('\r\n', '\n');

function fillTables(filePath: string, tables: Tables): string {
  return readText(filePath).replace(/<!-- table:([\w-]+) -->\n[\s\S]*?<!-- \/table -->/g, (_, name: string) => {
    if (!(name in tables)) throw new Error(`${path.relative(root, filePath)} asks for an unknown table: ${name}`);
    return `<!-- table:${name} -->\n${tables[name]}\n<!-- /table -->`;
  });
}

// The first round, with another prompt. The current ranking takes the messages, the answer key and ten systems from it.
const firstDir = experiment('2026-12-mqm-v3-21-system');
const firstSpeechDir = experiment('2026-12-speech-to-translation');
const contextDir = experiment('2026-12-context-and-prompt');
const first = loadPublication(firstDir);
const firstResults = computeResults(first);
const firstSpeech = computeFollowUp(firstSpeechDir, first);
const context = computeFollowUp(contextDir, first);

// The current experiments.
const rankingDir = experiment('2026-12-30-ranking');
const speechDir = experiment('2026-12-30-speech-to-translation');
const promptDir = experiment('2026-12-30-prompt-comparison');
const chatContextDir = experiment('2026-12-31-context-in-real-chat');
const ranking = computeAppRanking(rankingDir, first);
const speech = computeFollowUp(speechDir, ranking.base);
const prompt = computePromptComparison(promptDir, ranking);
const chatContext = computeContextComparison(chatContextDir);

const pages: Array<{ dir: string; results: object; tables: Tables }> = [
  { dir: firstDir, results: firstResults, tables: renderTables(first.study, firstResults) },
  { dir: firstSpeechDir, results: firstSpeech.results, tables: renderSpeechTables(firstSpeech) },
  { dir: contextDir, results: context.results, tables: renderContextTables(context) },
  { dir: rankingDir, results: ranking.results, tables: renderAppRankingTables(ranking) },
  { dir: speechDir, results: speech.results, tables: renderSpeechTables(speech) },
  { dir: promptDir, results: prompt.results, tables: renderPromptTables(prompt) },
  { dir: chatContextDir, results: chatContext.results, tables: renderContextComparisonTables(chatContext) },
];
const tablesOf = (dir: string): Tables => pages.find((page) => page.dir === dir)?.tables ?? {};
/** The main pages show the current experiments. */
const mainTables: Tables = { ...tablesOf(chatContextDir), ...tablesOf(promptDir), ...tablesOf(speechDir), ...tablesOf(rankingDir) };

const files = new Map([
  ...pages.flatMap(({ dir, results, tables }) => {
    const readme = path.join(dir, 'README.md');
    return [[path.join(dir, 'reports/results.json'), `${JSON.stringify(results, null, 2)}\n`], [readme, fillTables(readme, tables)]] as const;
  }),
  ...['README.md', 'README.ko.md'].map((name) => path.join(root, name)).map((filePath) => [filePath, fillTables(filePath, mainTables)] as const),
  [path.join(firstDir, 'assets/ranking.svg'), renderRankingSvg(
    rankingRows(first.study, firstResults), '† One translation per message. ‡ Only messages it heard with at most 5% character errors.',
  )],
  [path.join(rankingDir, 'assets/ranking.svg'), renderRankingSvg(
    appRankingRows(ranking), '† One translation per message. ‡ Hears the conversation instead of reading it, so mishearing counts too.',
  )],
]);

if (process.argv.includes('--check')) {
  const stale = [...files].filter(([filePath, content]) => !fs.existsSync(filePath) || readText(filePath) !== content);
  if (stale.length > 0) {
    console.error(`Different from the published judgments: ${stale.map(([filePath]) => path.relative(root, filePath)).join(', ')}`);
    process.exit(1);
  }
  const judgments = [first.scores.size, ...[firstSpeech, context, ranking, speech, prompt, chatContext].map((part) => part.judgments)].reduce((sum, count) => sum + count, 0);
  console.log(`All numbers match the ${judgments} published judgments.`);
} else {
  for (const [filePath, content] of files) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content);
  }
  console.log(`Wrote ${[...files.keys()].map((filePath) => path.relative(root, filePath)).join(', ')}`);
}
