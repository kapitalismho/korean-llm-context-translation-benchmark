import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CURRENT_FULLSTACK_EXPERIMENT, importSavedExperiments, rebuildSavedExperiments, SAVED_EXPERIMENTS, verifySavedExperiments } from '../src/saved-experiments.js';

const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [command, ...argv] = process.argv.slice(2);
let root = defaultRoot;
let sourceRoot: string | undefined;
for (let index = 0; index < argv.length; index += 1) {
  const flag = argv[index];
  if (flag !== '--root' && flag !== '--source-root') throw new Error(`Unknown option: ${flag}`);
  const value = argv[++index];
  if (!value || value.startsWith('--')) throw new Error(`${flag} requires a value`);
  if (flag === '--root') root = path.resolve(value);
  else sourceRoot = path.resolve(value);
}
// This command deliberately has no provider imports, shell subprocesses or network code.
globalThis.fetch = async () => { throw new Error('Saved experiment publication prohibits network calls'); };
if (command === 'import') {
  if (!sourceRoot) throw new Error('import requires --source-root <saved-source-repository>');
  importSavedExperiments(root, sourceRoot);
} else if (command === 'rebuild' || command === 'verify') {
  if (sourceRoot) throw new Error('--source-root is only valid for import; rebuild/verify use bundled evidence');
  if (command === 'rebuild') rebuildSavedExperiments(root);
  else verifySavedExperiments(root);
} else throw new Error('Expected command: import | rebuild | verify');
console.log(JSON.stringify({
  command,
  currentComposedPublication: { ...CURRENT_FULLSTACK_EXPERIMENT, publicationOwnedIdentity: true, upstreamCollectionRun: false },
  importedSourceSnapshots: SAVED_EXPERIMENTS.map(({ directory, runId, assessed, expected, common }) => ({ directory, runId, assessed, expected, common })),
  newProviderCalls: 0,
}, null, 2));
