import type { FollowUp, FollowUpSystemResult } from './follow-up.js';
import { LANGUAGE_LABELS, percent, score, signed, table, type Locale } from './render.js';
import type { ContrastResult } from './score.js';

export const interval = ({ ciLow, ciHigh }: { ciLow: number; ciHigh: number }) => `${signed(ciLow)} to ${signed(ciHigh)}`;

const tests = (family: readonly ContrastResult[]) => table(
  ['Comparison', '>Difference', '95% interval', '>p (Holm)', 'Different'],
  family.map((result) => [
    result.name, signed(result.difference), interval(result),
    result.adjustedP < 0.001 ? '<0.001' : result.adjustedP.toFixed(3), result.different ? 'Yes' : 'Not shown',
  ]),
);

function resultLookup({ results }: FollowUp): (id: string) => FollowUpSystemResult {
  const byId = new Map(results.systems.map((result) => [result.id, result]));
  return (id) => {
    const result = byId.get(id);
    if (!result) throw new Error(`No result for ${id}`);
    return result;
  };
}

const exploratoryTable = ({ study, results }: FollowUp) => table(
  ['Comparison', '>Difference', '95% interval'],
  study.exploratory.map(({ name }) => {
    const result = results.exploratory.find((entry) => entry.name === name);
    if (!result) throw new Error(`No result for ${name}`);
    return [name, signed(result.difference), interval(result)];
  }),
);

const details = (followUp: FollowUp, results: readonly FollowUpSystemResult[], heading: string) => {
  const names = new Map(followUp.study.systems.map((system) => [system.id, system.name]));
  return table(
    [heading, '>Penalty', '95% interval', '>EN', '>JA', '>ZH', '>Critical error', '>No error'],
    results.map((result) => [
      `${names.get(result.id)}${result.draws === 1 ? ' †' : ''}`, score(result.mean), `${score(result.ciLow)}–${score(result.ciHigh)}`,
      ...Object.keys(LANGUAGE_LABELS.en).map((language) => score(result.languageMeans[language])),
      percent(result.criticalShare), percent(result.cleanShare),
    ]),
  );
};

export function renderSpeechTables(followUp: FollowUp): Record<string, string> {
  const { study, results } = followUp;
  const resultOf = resultLookup(followUp);
  const recognizers = study.recognizers ?? [];
  const names = new Map(study.systems.map((system) => [system.id, system.name]));
  const pipelines = (locale: Locale) => table(
    [locale === 'en' ? 'Speech recognizer' : '음성 인식', ...study.translators.map(({ name }) => `>${name}`)],
    [
      [locale === 'en' ? '*None: reads the exact text*' : '*없음: 정확한 글을 읽음*', ...study.translators.map(({ id }) => `*${score(resultOf(id).mean)}*`)],
      ...recognizers.filter(({ translated }) => translated !== false)
        .map(({ id, name }) => [name, ...study.translators.map((translator) => score(resultOf(`${id}/${translator.id}`).mean))]),
    ],
  );
  const endToEnd = (locale: Locale) => table(
    locale === 'en' ? ['One model from speech to translation', '>Penalty'] : ['음성을 바로 번역하는 모델', '>벌점'],
    (study.endToEnd ?? []).map((id) => [`${names.get(id)}${resultOf(id).draws === 1 ? ' †' : ''}`, score(resultOf(id).mean)]),
  );
  const { hearing } = results;
  return {
    ...(hearing && {
      hearing: table(
        ['System', ...(['all', 'some', 'none'] as const).map((group) => `>${{ all: 'Easy', some: 'Medium', none: 'Hard' }[group]} (${hearing.messages[group]})`)],
        hearing.systems.map(({ id, means }) => [names.get(id) as string, score(means.all), score(means.some), score(means.none)]),
      ),
    }),
    'speech-exploratory': exploratoryTable(followUp),
    'pipelines-en': pipelines('en'),
    'pipelines-ko': pipelines('ko'),
    'end-to-end-en': endToEnd('en'),
    'end-to-end-ko': endToEnd('ko'),
    'speech-details': details(followUp, results.systems, 'System'),
    'speech-planned': tests(results.planned[0]),
    recognizers: table(
      ['Recognizer', 'Runs on', '>Character errors'],
      recognizers.map(({ id, name, deployment }) => [name, deployment, percent(results.recognizers.find((result) => result.id === id)?.errorRate ?? null, 2)]),
    ),
  };
}

const BENCHMARK_CONDITIONS = ['short-none', 'short-turns', 'full-none', 'full-turns'];
const APP_CONDITIONS = ['app-full', 'app-short', 'app-turns-only'];

export function renderContextTables(followUp: FollowUp): Record<string, string> {
  const { study, results } = followUp;
  const resultOf = resultLookup(followUp);
  const matrix = (headings: readonly string[], conditions: readonly string[]) => table(
    headings,
    study.translators.map(({ id, name }) => [name, ...conditions.map((condition) => score(resultOf(`${condition}/${id}`).mean))]),
  );
  const byCondition = (conditions: readonly string[]) => details(
    followUp,
    study.translators.flatMap(({ id }) => conditions.map((condition) => resultOf(`${condition}/${id}`))),
    'Model and condition',
  );
  return {
    'turns-en': matrix(['Model', '>Short prompt, message alone', '>Short prompt, earlier turns', '>Detailed prompt, message alone', '>Detailed prompt, earlier turns'], BENCHMARK_CONDITIONS),
    'turns-ko': matrix(['모델', '>짧은 프롬프트, 메시지만', '>짧은 프롬프트, 앞선 말 포함', '>자세한 프롬프트, 메시지만', '>자세한 프롬프트, 앞선 말 포함'], BENCHMARK_CONDITIONS),
    'app-en': matrix(['Model', '>As in the app', '>Short prompt instead', '>Without the earlier translations'], APP_CONDITIONS),
    'app-ko': matrix(['모델', '>앱 그대로', '>프롬프트만 짧게', '>이전 번역문 없이'], APP_CONDITIONS),
    'turns-details': byCondition(BENCHMARK_CONDITIONS),
    'app-details': byCondition(APP_CONDITIONS),
    'turns-planned-first': tests(results.planned[0]),
    'turns-planned-second': tests(results.planned[1]),
    'app-planned': tests(results.planned[2]),
    'context-exploratory': exploratoryTable(followUp),
    expectation: table(
      ['Model', '>Needed: message alone', '>Needed: earlier turns', '>Misleading: message alone', '>Misleading: earlier turns'],
      study.translators.map(({ id, name }) => [
        name,
        ...(['use', 'ignore'] as const).flatMap((expectation) => ['full-none', 'full-turns'].map((condition) => score(resultOf(`${condition}/${id}`).expectationMeans[expectation]))),
      ]),
    ),
  };
}
