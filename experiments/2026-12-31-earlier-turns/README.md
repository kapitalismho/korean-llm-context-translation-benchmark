# With and without the earlier turns

How much more accurate and natural do translations become when the model also sees the earlier turns of the conversation? Four models translated the same messages with and without them. Judged on December 31, 2026.

- **Message alone:** the request holds only the message, as in the chat translation app PuriPuly when a conversation begins.
- **With earlier turns:** the request also holds the one to three earlier turns, and the model's own translations of the user's turns. These are the translations of the [ranking](../2026-12-30-ranking/).

Everything else is the same: the app's code built every request, with the [detailed prompt](../2026-12-30-ranking/inputs/prompts/puripuly.md) of the ranking.

## Results

The main result comes from the [second set of 144 messages](../../docs/dataset.md#second-set), which was never used for writing a prompt. Lower penalties and higher naturalness ratings (1 to 5) are better.

<!-- table:earlier-turns-en -->
| Model | Penalty: message alone | Penalty: with earlier turns | Natural: message alone | Natural: with earlier turns |
| --- | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash 1214 | 4.99 | 0.99 | 3.78 | 4.23 |
| Gemma 4 26B A4B | 3.65 | 1.19 | 4.19 | 4.48 |
| Index-Translate 35B A3B | 6.77 | 2.51 | 3.74 | 4.14 |
| Gemma 4 E4B QAT Q4_K_XL | 6.77 | 3.89 | 3.28 | 3.63 |
<!-- /table -->

- **The earlier turns make the translations of all four models more accurate**, in all three languages. The mean penalty falls from 5.55 to 2.14.
- **They also make them more natural**, again for every model and language.
- **The gain comes from the messages that need the earlier turns.** For the others, no difference was shown.

Two examples in English by Gemma 4 26B:

| Earlier turns | Message | Message alone | With earlier turns |
| --- | --- | --- | --- |
| The speaker is knitting a scarf and sees a hole in it | 알고 보니까 코가 하나 빠졌더라고요. 다시 풀어야 돼요. | Turns out one of the noses was missing. I have to redo it. | Turns out I dropped a stitch. I have to unravel it and start over. |
| The speaker only ever draws apples in art class | 근데 제가 옆 분 물통을 엎어서 사과부터 드렸어요. | But I accidentally knocked over the person next to me's water bottle, so I apologized first. | But I spilled the person next to me's water cup, so I gave them an apple first. |

In the first one, the earlier turns are needed: "코" is a stitch here, not a nose. The second one is built to mislead: "사과" means an apology here, but the earlier turns are about apples.

## Accuracy

The difference is the penalty with the earlier turns minus the penalty without them, so a negative one speaks for the earlier turns. In brackets: 95% intervals.

<!-- table:penalty -->
|  | Message alone | With earlier turns | Difference |
| --- | ---: | ---: | ---: |
| **All** | 5.55 | 2.14 | -3.40 (-4.58 to -2.25) |
| English | 5.62 | 1.63 | -3.99 (-5.34 to -2.69) |
| Japanese | 4.76 | 2.46 | -2.30 (-3.41 to -1.22) |
| Chinese | 6.26 | 2.35 | -3.91 (-5.33 to -2.52) |
| DeepSeek V4.1 Flash 1214 | 4.99 | 0.99 | -4.00 (-5.38 to -2.69) |
| Gemma 4 26B A4B | 3.65 | 1.19 | -2.46 (-3.75 to -1.19) |
| Index-Translate 35B A3B | 6.77 | 2.51 | -4.26 (-5.60 to -2.91) |
| Gemma 4 E4B QAT Q4_K_XL | 6.77 | 3.89 | -2.88 (-4.34 to -1.45) |
| Messages that need the earlier turns | 6.90 | 1.81 | -5.10 (-6.56 to -3.74) |
| Messages that do not | 2.83 | 2.82 | -0.01 (-1.73 to 1.57) |
<!-- /table -->

<!-- table:errors -->
| Per 100 translations | Message alone | With earlier turns |
| --- | ---: | ---: |
| Critical errors | 17.1 | 5.6 |
| Errors of 5 points | 21.5 | 12.5 |
| Errors of 1 point | 18.6 | 13.0 |
| Translations with an error of 5 points or more | 33.9 | 16.0 |
| Translations without any error | 51.4 | 73.0 |
<!-- /table -->

## Naturalness

A positive difference speaks for the earlier turns.

<!-- table:natural -->
|  | Message alone | With earlier turns | Difference |
| --- | ---: | ---: | ---: |
| **All** | 3.74 | 4.12 | +0.38 (0.30 to 0.46) |
| English | 3.89 | 4.24 | +0.35 (0.24 to 0.46) |
| Japanese | 3.65 | 3.98 | +0.32 (0.23 to 0.43) |
| Chinese | 3.69 | 4.14 | +0.46 (0.35 to 0.57) |
| DeepSeek V4.1 Flash 1214 | 3.78 | 4.23 | +0.45 (0.35 to 0.56) |
| Gemma 4 26B A4B | 4.19 | 4.48 | +0.29 (0.18 to 0.40) |
| Index-Translate 35B A3B | 3.74 | 4.14 | +0.41 (0.30 to 0.51) |
| Gemma 4 E4B QAT Q4_K_XL | 3.28 | 3.63 | +0.35 (0.23 to 0.48) |
| Messages that need the earlier turns | 3.61 | 4.15 | +0.53 (0.44 to 0.63) |
| Messages that do not | 4.01 | 4.06 | +0.06 (-0.05 to 0.18) |
<!-- /table -->

The judge was told to ignore wrong meanings. To see whether they still play a part, this table keeps only the pairs in which neither translation has any error. The gain is smaller there, but it remains. This was looked at after the results were known.

<!-- table:both-right -->
| Messages | Pairs without any error | Message alone | With earlier turns | Difference |
| --- | ---: | ---: | ---: | ---: |
| 144 | 784 | 4.21 | 4.38 | +0.17 (0.10 to 0.25) |
| 216 | 1408 | 3.93 | 4.07 | +0.14 (0.09 to 0.19) |
<!-- /table -->

These ratings cannot be compared with those of the ranking or of the [prompt comparison](../2026-12-30-prompt-comparison/), because the translations beside them differ.

## On the 216 messages of the ranking

For reference, because the detailed prompt was chosen with English translations of these messages, made with the earlier turns. Three translations each for accuracy, the first one for naturalness.

<!-- table:penalty-benchmark -->
|  | Message alone | With earlier turns | Difference |
| --- | ---: | ---: | ---: |
| **All** | 2.25 | 1.29 | -0.97 (-1.36 to -0.60) |
| English | 2.64 | 1.20 | -1.45 (-2.10 to -0.84) |
| Japanese | 1.96 | 1.35 | -0.61 (-0.99 to -0.26) |
| Chinese | 2.15 | 1.31 | -0.84 (-1.28 to -0.41) |
| DeepSeek V4.1 Flash 1214 | 1.47 | 0.65 | -0.82 (-1.25 to -0.42) |
| Gemma 4 26B A4B | 1.54 | 0.76 | -0.78 (-1.32 to -0.28) |
| Index-Translate 35B A3B | 2.67 | 1.49 | -1.18 (-1.82 to -0.60) |
| Gemma 4 E4B QAT Q4_K_XL | 3.32 | 2.24 | -1.08 (-1.56 to -0.63) |
| Messages that need the earlier turns | 2.73 | 1.27 | -1.47 (-2.01 to -0.98) |
| Messages that do not | 1.28 | 1.32 | +0.04 (-0.33 to 0.45) |
<!-- /table -->

<!-- table:errors-benchmark -->
| Per 100 translations | Message alone | With earlier turns |
| --- | ---: | ---: |
| Critical errors | 4.9 | 2.0 |
| Errors of 5 points | 16.1 | 11.9 |
| Errors of 1 point | 21.3 | 19.0 |
| Translations with an error of 5 points or more | 19.3 | 13.1 |
| Translations without any error | 64.3 | 71.6 |
<!-- /table -->

<!-- table:natural-benchmark -->
|  | Message alone | With earlier turns | Difference |
| --- | ---: | ---: | ---: |
| **All** | 3.58 | 3.82 | +0.24 (0.19 to 0.29) |
| English | 3.65 | 3.92 | +0.28 (0.21 to 0.35) |
| Japanese | 3.48 | 3.67 | +0.18 (0.11 to 0.26) |
| Chinese | 3.61 | 3.86 | +0.25 (0.18 to 0.32) |
| DeepSeek V4.1 Flash 1214 | 3.48 | 3.67 | +0.19 (0.11 to 0.28) |
| Gemma 4 26B A4B | 4.08 | 4.29 | +0.21 (0.13 to 0.29) |
| Index-Translate 35B A3B | 3.61 | 3.88 | +0.27 (0.19 to 0.35) |
| Gemma 4 E4B QAT Q4_K_XL | 3.16 | 3.43 | +0.27 (0.19 to 0.36) |
| Messages that need the earlier turns | 3.57 | 3.88 | +0.32 (0.25 to 0.39) |
| Messages that do not | 3.61 | 3.68 | +0.07 (0.01 to 0.14) |
<!-- /table -->

The direction is the same, but the gain is smaller. The two sets differ in style and length, so do not compare their scores.

## Checks

**Accuracy.** The translations with the earlier turns were judged on December 30, the others one day later. So the judge took its [test](../../docs/methodology.md#checking-the-judge) again: 96% of the 674 texts got the same score as the day before, and the mean score differed by 0.01 points. It found all planted errors and took no points from the 60 correct translations. Harmless changes in spelling or punctuation changed the verdict in 9.0% of the cases.

**Naturalness.** Every deck hid a natural translation and a stiff version of it. GPT-6 Astra rated a sample of the decks too.

<!-- table:checks -->
| Check | Result |
| --- | ---: |
| Hidden texts: mean rating of the natural and of the stiff version | 4.90 and 1.63 |
| GPT-6 Astra with the same rating, of 1866 texts | 57.6% |
| GPT-6 Astra at most one point apart | 97.3% |
| Effect of the earlier turns by Claude Opus 5.6, on the 984 pairs that both judges rated | +0.28 (0.21 to 0.36) |
| The same by GPT-6 Astra | +0.19 (0.12 to 0.26) |
<!-- /table -->

## Limits

- Two thirds of the messages were written so that they need the earlier turns. In everyday chat, where fewer messages do, the average gain is probably smaller.
- The earlier turns and the model's own translations of them were given together. This experiment does not say what each of them adds.
- The interval for the messages that do not need the earlier turns is wide. A clear loss or gain there cannot be ruled out.
- The results by language and model look at many numbers at once, so a single one may be chance.
- One model wrote the second set of messages and judged everything. No native speaker has checked how natural the Japanese and Chinese translations are.
- Naturalness was added to the plan while the translations were being collected, before any of them was judged.

## Files

| File | Content |
| --- | --- |
| [`evidence/translations.jsonl`](evidence/translations.jsonl) | The translations of the message alone. Messages whose name starts with `vc-` belong to the second set |
| [`evidence/judgments.jsonl`](evidence/judgments.jsonl) | The problems found in each distinct translation |
| [`evidence/naturalness.jsonl`](evidence/naturalness.jsonl) | The ratings from 1 to 5 of the translations in both conditions, by both judges |
| [`reports/results.json`](reports/results.json) | All computed numbers |
| [`study.json`](study.json) | Models and collection runs |

The translations with the earlier turns are in the [ranking](../2026-12-30-ranking/), and the instructions for the ratings are in its [`inputs/`](../2026-12-30-ranking/inputs/rating-prompt.md). `npm run results:check` recomputes every number in the tables.
