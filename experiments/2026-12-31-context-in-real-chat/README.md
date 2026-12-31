# With and without context

How much better do translations of real chat get when the model also sees the lines before the message, and how often do they get worse? Four models translated 406 messages from a public Korean chat channel, three times from the message alone and three times with context. Judged on December 31, 2026.

- **Message alone:** the request holds only the message, as in the chat translation app PuriPuly when a conversation begins.
- **With context:** the request also holds the three lines before the message, and the model's own translations of the writer's lines.

Everything else is the same: the app's code built every request, with the [detailed prompt](../2026-12-30-ranking/inputs/prompts/puripuly.md) of the [ranking](../2026-12-30-ranking/).

## Results

Mean penalty; lower is better.

<!-- table:context-en -->
| Model | Message alone | With context |
| --- | ---: | ---: |
| DeepSeek V4.1 Flash 1214 | 2.25 | 1.08 |
| Gemma 4 26B A4B | 1.86 | 1.09 |
| Index-Translate 35B A3B | 3.10 | 2.33 |
| Gemma 4 E4B QAT Q4_K_XL | 3.41 | 2.66 |
| **Average** | 2.65 | 1.79 |
<!-- /table -->

- **Context helps.** The mean penalty falls by 0.86 points (95% interval 0.60 to 1.13). It falls for every model and every language, and by about as much for the 206 messages that no earlier run had used.
- **It can also hurt, but less often.** 5.2% of the combinations of message, model and language go from three wrong translations to three right ones, and 1.3% the other way.
- **The second share may be too high.** A native speaker of Korean agreed with only one of five such cases. [Human check](#human-check)

## Difference

The difference is the penalty with context minus the penalty without it, so a negative one speaks for context. In brackets: 95% intervals.

<!-- table:groups -->
|  | Messages | Message alone | With context | Difference |
| --- | ---: | ---: | ---: | ---: |
| **All** | 406 | 2.65 | 1.79 | -0.86 (-1.13 to -0.60) |
| English | 406 | 2.80 | 1.77 | -1.03 (-1.42 to -0.67) |
| Japanese | 406 | 2.47 | 1.72 | -0.75 (-1.04 to -0.47) |
| Chinese | 406 | 2.70 | 1.89 | -0.81 (-1.15 to -0.48) |
| DeepSeek V4.1 Flash 1214 | 406 | 2.25 | 1.08 | -1.17 (-1.56 to -0.79) |
| Gemma 4 26B A4B | 406 | 1.86 | 1.09 | -0.77 (-1.17 to -0.41) |
| Index-Translate 35B A3B | 406 | 3.10 | 2.33 | -0.77 (-1.19 to -0.35) |
| Gemma 4 E4B QAT Q4_K_XL | 406 | 3.41 | 2.66 | -0.74 (-1.14 to -0.35) |
| New messages | 206 | 2.39 | 1.55 | -0.84 (-1.26 to -0.47) |
| Messages of the trial run | 200 | 2.93 | 2.04 | -0.88 (-1.25 to -0.54) |
<!-- /table -->

The last two rows split the messages. 200 of them were in a [trial run](#earlier-versions) whose results were known when this experiment was planned; the others are new.

<!-- table:errors -->
| Per 100 translations | Message alone | With context |
| --- | ---: | ---: |
| Critical errors | 7.5 | 4.8 |
| Errors of 5 points | 13.3 | 9.7 |
| Errors of 1 point | 10.3 | 10.5 |
| Translations with an error of 5 points or more | 19.9 | 13.9 |
| Translations without any error | 71.2 | 76.9 |
<!-- /table -->

## Better or worse three times out of three

A single translation can turn out right or wrong by luck, with or without context. So this part counts the combinations of message, language and model in which all three translations change. "Became right" means wrong three times without context and right three times with it; "became wrong" is the opposite. A translation counts as wrong if it has an error of 5 points or more.

<!-- table:changes -->
|  | Became right | Became wrong |
| --- | ---: | ---: |
| **All** | 5.2% (4.2% to 6.1%) | 1.3% (0.9% to 1.6%) |
| English | 6.1% (4.6% to 7.6%) | 1.2% (0.7% to 1.8%) |
| Japanese | 4.9% (3.8% to 6.0%) | 1.2% (0.7% to 1.7%) |
| Chinese | 4.5% (3.4% to 5.7%) | 1.4% (0.9% to 2.0%) |
| DeepSeek V4.1 Flash 1214 | 4.6% (3.1% to 6.2%) | 0.2% (0.0% to 0.6%) |
| Gemma 4 26B A4B | 4.4% (3.0% to 6.0%) | 1.3% (0.7% to 2.1%) |
| Index-Translate 35B A3B | 8.0% (6.3% to 9.9%) | 2.1% (1.3% to 3.0%) |
| Gemma 4 E4B QAT Q4_K_XL | 3.5% (2.4% to 4.8%) | 1.4% (0.7% to 2.1%) |
| New messages | 4.9% (3.6% to 6.4%) | 1.4% (0.8% to 1.9%) |
| Messages of the trial run | 5.4% (4.1% to 6.8%) | 1.2% (0.7% to 1.6%) |
<!-- /table -->

Index-Translate ran at temperature 0 and often gives the same text three times. So its results change completely more often, in both directions. Do not compare these shares between models.

Such changes also happen by chance. If context had no effect, a combination with three wrong translations out of six would have all three on the same side in 1 of 10 cases, half of them without context and half with it.

<!-- table:chance -->
| Of 4872 combinations | Became right | Became wrong | Expected by chance, each |
| --- | ---: | ---: | ---: |
| An error of 5 points or more counts as wrong | 251 (5.2%), in 125 messages | 62 (1.3%), in 52 messages | 19.1 |
| Only a critical error (25 points) counts as wrong | 136 (2.8%), in 62 messages | 41 (0.8%), in 29 messages | 9.8 |
<!-- /table -->

All combinations:

<!-- table:counts -->
| Wrong from the message alone | 0 of 3 wrong with context | 1 of 3 wrong with context | 2 of 3 wrong with context | 3 of 3 wrong with context |
| --- | ---: | ---: | ---: | ---: |
| 0 of 3 | 3436 | 105 | 52 | 62 |
| 1 of 3 | 161 | 49 | 24 | 21 |
| 2 of 3 | 112 | 46 | 31 | 37 |
| 3 of 3 | 251 | 65 | 66 | 354 |
<!-- /table -->

Both changes are more frequent than chance, and both ways of counting give the same picture. Of the 62 combinations that became wrong, 38 have no critical error in any translation, only smaller ones.

Claude Opus 5.6 also read all 62. In a few, the translation clearly takes something from the lines before. In most, no such link is visible: the wording just comes out differently, and worse.

## Examples

All in English, the first of three translations each. The first two became right, the last two became wrong.

| Model | Before the message | Message | Message alone | With context |
| --- | --- | --- | --- | --- |
| Index-Translate | "It's time to go home!" | 넘었는데요 | I fell over. | It's already past that time~ |
| Gemma 4 26B | "Thanks. Today was a very happy day" | 저 쓰라고 놋북 하나 사줬거든요 | I actually bought them a laptop to use. | They actually bought me a laptop to use. |
| Index-Translate | "There were tens of thousands of casualties" | 그래도 다행입니다 무사하셔서 | Well, at least I'm glad you're safe. | Well, at least it's a relief that everyone's safe. |
| Index-Translate | A joke about a heart transplant | 파워 갈아 끼웠습니다. | I've swapped in the power unit. | I've powered it up. |

## Human check

The maintainer of this repository, a native speaker of Korean, saw ten cases: five that became right and five that became wrong, drawn at random among those in English. They saw the lines before the message, the message, and both translations put into Korean by Claude Opus 5.6, in random order, but not which one had context or how it was judged. They said which one has the meaning of the message.

| The judge says | Cases | Same answer | Other answer | Not sure |
| --- | ---: | ---: | ---: | ---: |
| Became right | 5 | 4 | 1 | 0 |
| Became wrong | 5 | 1 | 3 | 1 |

In two of the three cases judged worse with another answer, they preferred the translation with context. The judge had taken 5 points from it, for a detail. So the judge seems stricter than a reader with such details, and context may do less harm than the numbers above say. Ten cases are too few to correct them. [All cases](evidence/human-check.json)

## Messages

The messages come from the public logs of the Korean Ubuntu channels. They were drawn at random, one per day, without looking at whether they need context. [How they were drawn](../../docs/dataset.md#real-chat) Nicknames in them were masked for publication, after the judging.

GPT-6.3 Astra wrote an answer key for each message, from a longer part of the log, and Claude Opus 5.6 reviewed it. A native speaker of Korean checked 30 keys drawn at random, in a Korean version, before anything was translated, and agreed with all of them.

## Limits

- **One chat channel is not everyday chat.** The messages come from Ubuntu users who type, in a channel with several people, between 2011 and 2020. Voice chat or a talk between friends may differ.
- **Very short messages are missing.** Every message has at least 5 Korean characters. Answers such as "네" or "그거요" may depend more on context.
- **Some people wrote several of the messages.** They were drawn from different days, but the channel is small. The intervals treat all messages as independent.
- **Hardly any human checks.** One model judged all translations. One person checked 30 answer keys and ten cases, always in Korean, and never the Japanese and Chinese translations.
- **The context holds two things:** the earlier lines and the model's own translations of them. This experiment does not say what each of them adds.
- The results by language and model look at many numbers at once, so a single one may be chance.
- Only accuracy was judged, not how natural the translations sound.

## Earlier versions

This experiment replaces two earlier ones.

- **Written messages:** the [first version](https://github.com/kapitalismho/korean-llm-context-translation-benchmark/tree/c995ac9/experiments/2026-12-31-earlier-turns) used the messages of the benchmark. Two thirds of them were written so that they need context, so its large gain said little about everyday chat.
- **Trial run:** 200 of the messages above, translated once per condition. One translation cannot tell a wrong turn caused by context from bad luck. A part of the answer keys had also been written by one of the tested models, by mistake. All keys, translations and judgments here are new.

The trial run had a second part, whose data are not published. It put 158 messages, written by GPT-6.3 Astra, after conversations that use the same word in another meaning, to see whether context can mislead a model. It can: the mean penalty rose from 2.40 to 3.83, by 1.44 points (95% interval 0.86 to 2.07). With a conversation that fits, it fell by 1.05 (0.54 to 1.64), and with a conversation from another message no difference was shown. Those conversations were built to mislead, some of them change the topic in a way that people hardly would, and nobody knows how often such a case occurs. So they say nothing about everyday chat.

## Files

| File | Content |
| --- | --- |
| [`inputs/messages.json`](inputs/messages.json) | The messages, the three lines before each and the answer key. `inTrial` marks those of the trial run |
| [`evidence/translations.jsonl`](evidence/translations.jsonl) | All 29,232 translations |
| [`evidence/earlier-turns.jsonl`](evidence/earlier-turns.jsonl) | The models' translations of the writer's earlier lines. `turn` counts from 0 |
| [`evidence/judgments.jsonl`](evidence/judgments.jsonl) | The problems found in every translation. The same text is judged once |
| [`evidence/human-check.json`](evidence/human-check.json) | The ten cases of the human check, with the Korean versions and the answers |
| [`study.json`](study.json) | The models, runs and settings |
| [`reports/results.json`](reports/results.json) | All results as numbers |

`npm run results:check` recomputes every number in the tables.
