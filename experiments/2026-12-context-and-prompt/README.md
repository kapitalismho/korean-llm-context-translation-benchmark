# Earlier turns and prompt

> The detailed prompt here is an older version. See the current experiments on the [prompt](../2026-12-30-prompt-comparison/) and on the [earlier turns](../2026-12-31-context-in-real-chat/).

How much do the earlier turns help, and how much does a detailed prompt? Four models translated the 216 messages under different conditions, three times each. Collected and judged in December 2026 with the messages, answer key and judge of the [ranking](../2026-12-mqm-v3-21-system/).

Two prompts are compared:

- **Detailed:** the [prompt](../2026-12-mqm-v3-21-system/inputs/prompts/shared.md) of the ranking, with its [rules for each target language](../2026-12-mqm-v3-21-system/inputs/prompts/rules/). It comes from the chat translation app PuriPuly.
- **Short:** a [few lines](inputs/prompts/short.md) that explain the format and ask for the translation only.

## Part 1: with and without the earlier turns

The settings are those of the ranking, and the last column is its result. Mean penalty per translation; lower is better.

<!-- table:turns-en -->
| Model | Short prompt, message alone | Short prompt, earlier turns | Detailed prompt, message alone | Detailed prompt, earlier turns |
| --- | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash 1017 | 1.53 | 0.68 | 1.54 | 0.66 |
| Gemma 4 26B A4B | 1.29 | 0.74 | 1.62 | 0.79 |
| Index-Translate 35B A3B | 2.52 | 1.35 | 2.60 | 2.11 |
| Gemma 4 E4B QAT Q4_K_XL | 3.67 | 2.13 | 3.84 | 2.58 |
<!-- /table -->

- **The earlier turns lower the penalty of every model with both prompts**, by 19% to 57%.
- **The detailed prompt is not better than the short one.** With the earlier turns, it is clearly worse for Gemma 4 E4B and Index-Translate, and no difference is shown for the other two.
- **For Index-Translate, the detailed prompt takes away part of what the earlier turns bring.** With that prompt, their effect is not confirmed.

The earlier turns are meant to help with 144 messages and to be irrelevant or misleading for 72. With the detailed prompt:

<!-- table:expectation -->
| Model | Needed: message alone | Needed: earlier turns | Misleading: message alone | Misleading: earlier turns |
| --- | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash 1017 | 1.98 | 0.67 | 0.65 | 0.66 |
| Gemma 4 26B A4B | 2.06 | 0.71 | 0.75 | 0.96 |
| Index-Translate 35B A3B | 3.12 | 1.99 | 1.57 | 2.35 |
| Gemma 4 E4B QAT Q4_K_XL | 4.59 | 2.71 | 2.34 | 2.32 |
<!-- /table -->

The gain comes from the messages that need them. On the misleading ones, Index-Translate and Gemma 4 26B get a higher penalty. This split is descriptive.

## Part 2: as the app does it

PuriPuly also shows the model its own translations of the user's earlier turns, and it uses other sampling settings. In this part, the app's own code built every request.

<!-- table:app-en -->
| Model | As in the app | Short prompt instead | Without the earlier translations |
| --- | ---: | ---: | ---: |
| DeepSeek V4.1 Flash 1017 | 0.69 | 0.69 | 0.65 |
| Gemma 4 26B A4B | 0.74 | 0.62 | 0.79 |
| Index-Translate 35B A3B | 1.67 | 1.25 | 2.11 |
| Gemma 4 E4B QAT Q4_K_XL | 2.28 | 1.99 | 2.26 |
<!-- /table -->

- **As in the app:** detailed prompt, earlier turns, and the translations of the user's earlier turns.
- **Short prompt instead:** the same with the short prompt.
- **Without the earlier translations:** the app's request when those translations are not ready yet.

Results:

- **The earlier translations help Index-Translate.** No effect is shown for the other three.
- **No model does better with the detailed prompt than with the short one.** On average over the four models, the short prompt is 0.21 points better (95% interval 0.08 to 0.34), but this average was not planned.
- **For Index-Translate, the prompt difference is a borderline case.** The corrected p value is 0.056 with the resampling used here and 0.044 when calculated without resampling, so it should count as neither shown nor ruled out.

Do not compare the numbers of the two parts with each other: the temperature differs too.

**What this does not measure:** each conversation ends with one judged message. Whether politeness and names stay consistent over a long chat, which some rules of the detailed prompt are about, was not tested.

## Comparisons

Chosen before the translations in question were judged. A negative difference means a lower penalty for the first condition or a gain from the earlier turns. The p values are corrected within each table (Holm).

Part 1, first two models:

<!-- table:turns-planned-first -->
| Comparison | Difference | 95% interval | p (Holm) | Different |
| --- | ---: | --- | ---: | --- |
| Gemma 4 E4B QAT Q4_K_XL: effect of the earlier turns, detailed prompt | -1.26 | -1.83 to -0.73 | <0.001 | Yes |
| DeepSeek V4.1 Flash 1017: effect of the earlier turns, detailed prompt | -0.87 | -1.30 to -0.49 | <0.001 | Yes |
| Gemma 4 E4B QAT Q4_K_XL: detailed minus short prompt, with earlier turns | 0.45 | 0.17 to 0.73 | 0.006 | Yes |
| Gemma 4 E4B QAT Q4_K_XL: extra effect of the earlier turns under the detailed prompt | 0.28 | -0.16 to 0.72 | 0.624 | Not shown |
| DeepSeek V4.1 Flash 1017: extra effect of the earlier turns under the detailed prompt | -0.03 | -0.26 to 0.19 | 1.000 | Not shown |
| DeepSeek V4.1 Flash 1017: detailed minus short prompt, with earlier turns | -0.02 | -0.21 to 0.19 | 1.000 | Not shown |
<!-- /table -->

Part 1, two models added after the results of the first two were known:

<!-- table:turns-planned-second -->
| Comparison | Difference | 95% interval | p (Holm) | Different |
| --- | ---: | --- | ---: | --- |
| Index-Translate 35B A3B: detailed minus short prompt, with earlier turns | 0.76 | 0.37 to 1.12 | <0.001 | Yes |
| Gemma 4 26B A4B: effect of the earlier turns, detailed prompt | -0.83 | -1.33 to -0.39 | 0.003 | Yes |
| Index-Translate 35B A3B: extra effect of the earlier turns under the detailed prompt | 0.68 | 0.19 to 1.14 | 0.021 | Yes |
| Gemma 4 26B A4B: extra effect of the earlier turns under the detailed prompt | -0.28 | -0.64 to 0.08 | 0.381 | Not shown |
| Index-Translate 35B A3B: effect of the earlier turns, detailed prompt | -0.49 | -1.17 to 0.08 | 0.381 | Not shown |
| Gemma 4 26B A4B: detailed minus short prompt, with earlier turns | 0.05 | -0.08 to 0.20 | 0.461 | Not shown |
<!-- /table -->

Part 2:

<!-- table:app-planned -->
| Comparison | Difference | 95% interval | p (Holm) | Different |
| --- | ---: | --- | ---: | --- |
| Index-Translate 35B A3B: with minus without the earlier translations | -0.44 | -0.73 to -0.14 | 0.029 | Yes |
| Index-Translate 35B A3B: detailed minus short prompt | 0.42 | 0.11 to 0.73 | 0.056 | Not shown |
| Gemma 4 E4B QAT Q4_K_XL: detailed minus short prompt | 0.28 | 0.00 to 0.56 | 0.272 | Not shown |
| Gemma 4 26B A4B: detailed minus short prompt | 0.12 | -0.02 to 0.28 | 0.572 | Not shown |
| Gemma 4 26B A4B: with minus without the earlier translations | -0.05 | -0.14 to 0.03 | 0.981 | Not shown |
| DeepSeek V4.1 Flash 1017: with minus without the earlier translations | 0.03 | -0.08 to 0.15 | 1.000 | Not shown |
| Gemma 4 E4B QAT Q4_K_XL: with minus without the earlier translations | 0.02 | -0.18 to 0.22 | 1.000 | Not shown |
| DeepSeek V4.1 Flash 1017: detailed minus short prompt | 0.00 | -0.17 to 0.20 | 1.000 | Not shown |
<!-- /table -->

Not planned, so descriptive:

<!-- table:context-exploratory -->
| Comparison | Difference | 95% interval |
| --- | ---: | --- |
| Mean of the four models: detailed minus short prompt, as in the app | 0.21 | 0.08 to 0.34 |
| DeepSeek V4.1 Flash 1017: effect of the earlier turns, short prompt | -0.85 | -1.27 to -0.51 |
| Gemma 4 26B A4B: effect of the earlier turns, short prompt | -0.55 | -0.99 to -0.17 |
| Index-Translate 35B A3B: effect of the earlier turns, short prompt | -1.18 | -1.81 to -0.66 |
| Gemma 4 E4B QAT Q4_K_XL: effect of the earlier turns, short prompt | -1.54 | -2.07 to -1.02 |
<!-- /table -->

## Setup

| | Part 1 | Part 2 |
| --- | --- | --- |
| Requests | Built by the benchmark | Built by the app's code, version of December 26, 2026 |
| Earlier turns | Original text | Original text, with the model's translation after each turn of the user |
| Temperature | Provider's default; 1 for Gemma 4 E4B; 0 for Index-Translate | 0.6; 0 for Index-Translate |
| Hosting | As in the ranking | As in the ranking |

Two things differ from the app in part 2. The app stops a translation at 100 tokens and reports an error; here the limit was 400, so that long messages could be judged. The app uses the 1214 version of DeepSeek V4.1 Flash; here it is 1017.

The other person's turns carry no translation, because the app translates those into the user's language, not into the target language.

The [method page](../../docs/methodology.md#earlier-turns-and-prompt) has the format of the requests.

## All conditions

Part 1:

<!-- table:turns-details -->
| Model and condition | Penalty | 95% interval | EN | JA | ZH | Critical error | No error |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash 1017: Short prompt, no earlier turns | 1.53 | 1.18–1.95 | 2.39 | 1.23 | 0.97 | 3.0% | 63.7% |
| DeepSeek V4.1 Flash 1017: Short prompt, earlier turns | 0.68 | 0.51–0.87 | 0.74 | 0.89 | 0.42 | 0.7% | 74.5% |
| DeepSeek V4.1 Flash 1017: Detailed prompt, no earlier turns | 1.54 | 1.14–1.98 | 2.20 | 1.10 | 1.32 | 3.4% | 68.7% |
| DeepSeek V4.1 Flash 1017: Detailed prompt, earlier turns | 0.66 | 0.49–0.88 | 0.63 | 0.92 | 0.45 | 0.9% | 78.4% |
| Gemma 4 26B A4B: Short prompt, no earlier turns | 1.29 | 0.88–1.74 | 1.63 | 1.03 | 1.20 | 2.8% | 73.4% |
| Gemma 4 26B A4B: Short prompt, earlier turns | 0.74 | 0.53–1.01 | 0.76 | 0.74 | 0.71 | 1.1% | 80.2% |
| Gemma 4 26B A4B: Detailed prompt, no earlier turns | 1.62 | 1.15–2.15 | 2.24 | 1.18 | 1.45 | 3.8% | 73.1% |
| Gemma 4 26B A4B: Detailed prompt, earlier turns | 0.79 | 0.54–1.10 | 0.74 | 0.83 | 0.80 | 1.4% | 82.0% |
| Index-Translate 35B A3B: Short prompt, no earlier turns | 2.52 | 1.93–3.21 | 2.84 | 2.60 | 2.13 | 5.4% | 59.9% |
| Index-Translate 35B A3B: Short prompt, earlier turns | 1.35 | 0.96–1.79 | 1.30 | 1.83 | 0.91 | 2.4% | 71.0% |
| Index-Translate 35B A3B: Detailed prompt, no earlier turns | 2.60 | 2.01–3.29 | 3.05 | 2.49 | 2.27 | 5.6% | 60.6% |
| Index-Translate 35B A3B: Detailed prompt, earlier turns | 2.11 | 1.65–2.60 | 2.98 | 2.02 | 1.33 | 4.8% | 69.3% |
| Gemma 4 E4B QAT Q4_K_XL: Short prompt, no earlier turns | 3.67 | 3.05–4.34 | 3.89 | 3.28 | 3.83 | 7.5% | 41.3% |
| Gemma 4 E4B QAT Q4_K_XL: Short prompt, earlier turns | 2.13 | 1.75–2.56 | 1.89 | 2.14 | 2.36 | 2.7% | 51.9% |
| Gemma 4 E4B QAT Q4_K_XL: Detailed prompt, no earlier turns | 3.84 | 3.17–4.56 | 4.14 | 3.02 | 4.35 | 8.2% | 42.6% |
| Gemma 4 E4B QAT Q4_K_XL: Detailed prompt, earlier turns | 2.58 | 2.16–3.04 | 2.44 | 2.69 | 2.60 | 4.0% | 51.6% |
<!-- /table -->

Part 2:

<!-- table:app-details -->
| Model and condition | Penalty | 95% interval | EN | JA | ZH | Critical error | No error |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash 1017: As in the app | 0.69 | 0.49–0.92 | 0.65 | 0.94 | 0.47 | 1.1% | 78.5% |
| DeepSeek V4.1 Flash 1017: As in the app, short prompt | 0.69 | 0.51–0.89 | 0.64 | 0.97 | 0.46 | 0.7% | 72.9% |
| DeepSeek V4.1 Flash 1017: As in the app, no earlier translations | 0.65 | 0.49–0.85 | 0.61 | 0.97 | 0.38 | 0.8% | 78.0% |
| Gemma 4 26B A4B: As in the app | 0.74 | 0.50–1.04 | 0.71 | 0.71 | 0.79 | 1.3% | 82.4% |
| Gemma 4 26B A4B: As in the app, short prompt | 0.62 | 0.45–0.83 | 0.63 | 0.59 | 0.63 | 1.0% | 81.7% |
| Gemma 4 26B A4B: As in the app, no earlier translations | 0.79 | 0.56–1.09 | 0.86 | 0.77 | 0.73 | 1.2% | 81.1% |
| Index-Translate 35B A3B: As in the app | 1.67 | 1.25–2.14 | 1.62 | 2.11 | 1.28 | 3.0% | 68.3% |
| Index-Translate 35B A3B: As in the app, short prompt | 1.25 | 0.90–1.66 | 1.22 | 1.63 | 0.89 | 1.9% | 71.0% |
| Index-Translate 35B A3B: As in the app, no earlier translations | 2.11 | 1.65–2.60 | 2.98 | 2.02 | 1.33 | 4.8% | 69.3% |
| Gemma 4 E4B QAT Q4_K_XL: As in the app | 2.28 | 1.83–2.79 | 1.82 | 2.47 | 2.55 | 3.4% | 55.0% |
| Gemma 4 E4B QAT Q4_K_XL: As in the app, short prompt | 1.99 | 1.62–2.43 | 1.82 | 1.99 | 2.18 | 2.5% | 53.2% |
| Gemma 4 E4B QAT Q4_K_XL: As in the app, no earlier translations | 2.26 | 1.85–2.71 | 2.08 | 2.29 | 2.40 | 3.0% | 52.4% |
<!-- /table -->

## Files

| File | Content |
| --- | --- |
| [`evidence/translations.jsonl`](evidence/translations.jsonl) | Every translation that is not in the ranking |
| [`evidence/earlier-turns.jsonl`](evidence/earlier-turns.jsonl) | Part 2: the models' translations of the user's earlier turns. `turn` counts from 0 |
| [`evidence/judgments.jsonl`](evidence/judgments.jsonl) | The problems found in each distinct translation, by scoring run |
| [`inputs/prompts/short.md`](inputs/prompts/short.md) | The short prompt |
| [`reports/results.json`](reports/results.json) | All computed numbers |
| [`study.json`](study.json) | Conditions, collection runs and comparisons |

The ranking holds the condition "detailed prompt, earlier turns" of part 1, which also serves as "without the earlier translations" for Index-Translate in part 2, because the requests are the same. `npm run results:check` recomputes every number.
