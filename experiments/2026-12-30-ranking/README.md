# Translation quality of 21 systems

Which system translates most accurately, and how natural does it sound? Judged in December 2026. Nine of the systems are language models that were called the way the chat translation app PuriPuly calls them, with its detailed prompt. The [main README](../../README.md) shows the scores by language, and the [method page](../../docs/methodology.md) explains how they were made.

## Results

The rank depends on accuracy alone. Naturalness was measured separately and is not mixed into it.

- **Critical error:** share of translations whose main point is wrong.
- **Error of 5 or more:** share of translations with a wrong detail or a wrong main point.
- **Natural:** mean rating of the wording from 1 to 5; higher is better. At 5, nobody would notice that it is a translation.
- **Stiff or odd:** share of translations rated 3 or lower.
- **†:** one translation per message instead of three.
- **‡:** hears the conversation instead of reading it. Only translations of messages that it heard with at most 5% character errors count.

<!-- table:details -->
| Rank | System | Penalty | 95% interval | Critical error | Error of 5 or more | No error | Natural | Stiff or odd |
| ---: | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | GPT-6 Luna | 0.19 | 0.13–0.26 | 0.0% | 2.7% | 93.0% | 4.55 | 4% |
| 2–4 | Muse Ember 1.1 | 0.47 | 0.29–0.72 | 0.7% | 3.9% | 83.8% | 4.07 | 23% |
| 2–4 | DeepSeek V4.1 Flash 1017 | 0.54 | 0.41–0.70 | 0.5% | 5.5% | 80.6% | 3.94 | 28% |
| 3–5 | DeepSeek V4.1 Flash 1214 | 0.65 | 0.46–0.89 | 1.0% | 5.9% | 81.1% | 3.98 | 25% |
| 3–5 | Gemma 4 26B A4B | 0.76 | 0.50–1.11 | 1.4% | 7.3% | 84.2% | 4.51 | 7% |
| 6–7 | Muse Glimmer 1.5 | 1.27 | 1.00–1.61 | 1.7% | 12.6% | 67.2% | 3.85 | 34% |
| 6–8 | Index-Translate 35B A3B | 1.49 | 1.11–1.96 | 2.1% | 16.7% | 66.5% | 4.16 | 17% |
| 6–10 | Qwen 3.8 Live † ‡ | 1.71 | 1.21–2.24 | 1.7% | 19.2% | 63.3% | 3.53 | 48% |
| 8–12 | Gemma 4 E4B QAT Q4_K_XL | 2.24 | 1.83–2.71 | 3.4% | 22.7% | 54.8% | 3.77 | 36% |
| 8–12 | Index-Translate 9B | 2.29 | 1.79–2.87 | 4.6% | 21.1% | 63.0% | 3.89 | 28% |
| 8–12 | HY-MT3 7B Q4_K_M | 2.29 | 1.76–2.88 | 4.5% | 19.8% | 57.6% | 3.26 | 64% |
| 9–13 | Gemini 4 Live ‡ | 2.47 | 1.95–3.00 | 4.7% | 22.8% | 51.5% | 3.13 | 64% |
| 12–14 | Gemini 3.5 Live ‡ | 3.22 | 2.62–3.81 | 6.6% | 27.9% | 43.0% | 3.09 | 67% |
| 13–14 | PLaMo 3 2B Q4_K_M | 3.46 | 2.78–4.18 | 7.3% | 29.5% | 50.9% | 3.27 | 58% |
| 15–17 | Papago † | 4.56 | 3.90–5.31 | 10.0% | 36.0% | 34.4% | 2.69 | 83% |
| 15–17 | VRCLS † | 4.63 | 3.94–5.42 | 8.6% | 41.8% | 38.1% | 3.05 | 71% |
| 15–18 | Soniox † ‡ | 4.81 | 3.74–5.95 | 8.4% | 43.4% | 31.7% | 2.58 | 80% |
| 17–19 | DeepL † | 5.85 | 4.96–6.74 | 10.9% | 49.5% | 32.8% | 3.20 | 61% |
| 18–21 | PLaMo 3 0.8B Q4_K_M | 6.54 | 5.61–7.50 | 15.2% | 48.0% | 27.7% | 2.78 | 75% |
| 18–21 | HY-MT3 1.8B Q4_K_M | 6.65 | 5.76–7.54 | 15.0% | 47.6% | 25.5% | 2.56 | 86% |
| 20–21 | Google Translate † | 7.45 | 6.64–8.34 | 19.1% | 45.4% | 34.1% | 2.53 | 80% |
<!-- /table -->

- **GPT-6 Luna is the most accurate.** None of its 1,944 translations gets the main point wrong.
- **Places 2 to 5 are not clearly separated.** Muse Ember, both DeepSeek models and Gemma 4 26B have overlapping ranges.
- **Among those four, Gemma 4 26B sounds the most natural**, almost as natural as GPT-6 Luna.
- **The nine models with the detailed prompt are all in the first ten rows.** The only other system there is Qwen 3.8 Live, scored on the messages that it heard well. The last two of the nine, Gemma 4 E4B and Index-Translate 9B, are not clearly separated from it or from HY-MT3 7B.
- **HY-MT3 7B is about as accurate as Gemma 4 E4B, but sounds less natural:** 3.26 against 3.77. Both run on the user's own computer.

If a critical error counted 10 or 15 points instead of 25, places one to eight would stay the same.

## By language

Compare systems within a language, not languages with each other.

<!-- table:languages -->
| System | Penalty EN | Penalty JA | Penalty ZH | Natural EN | Natural JA | Natural ZH |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| GPT-6 Luna | 0.25 | 0.16 | 0.17 | 4.60 | 4.62 | 4.42 |
| Muse Ember 1.1 | 0.50 | 0.36 | 0.54 | 4.09 | 4.05 | 4.07 |
| DeepSeek V4.1 Flash 1017 | 0.52 | 0.73 | 0.38 | 3.88 | 3.81 | 4.13 |
| DeepSeek V4.1 Flash 1214 | 0.53 | 0.95 | 0.47 | 3.92 | 3.80 | 4.22 |
| Gemma 4 26B A4B | 0.76 | 0.68 | 0.83 | 4.65 | 4.46 | 4.41 |
| Muse Glimmer 1.5 | 1.04 | 1.44 | 1.33 | 4.17 | 3.46 | 3.94 |
| Index-Translate 35B A3B | 1.49 | 1.70 | 1.30 | 4.17 | 3.92 | 4.40 |
| Qwen 3.8 Live † ‡ | 1.73 | 2.02 | 1.40 | 3.61 | 3.16 | 3.81 |
| Gemma 4 E4B QAT Q4_K_XL | 2.00 | 2.07 | 2.65 | 3.94 | 3.77 | 3.62 |
| Index-Translate 9B | 2.84 | 1.96 | 2.08 | 4.07 | 3.68 | 3.94 |
| HY-MT3 7B Q4_K_M | 2.69 | 1.86 | 2.33 | 3.18 | 3.42 | 3.19 |
| Gemini 4 Live ‡ | 4.22 | 1.20 | 2.07 | 2.95 | 3.30 | 3.13 |
| Gemini 3.5 Live ‡ | 5.28 | 1.22 | 3.02 | 2.94 | 3.27 | 3.09 |
| PLaMo 3 2B Q4_K_M | 4.05 | 2.48 | 3.85 | 3.41 | 3.53 | 2.89 |
| Papago † | 6.03 | 3.08 | 4.57 | 2.65 | 2.74 | 2.69 |
| VRCLS † | 3.68 | 5.46 | 4.75 | 3.45 | 2.74 | 2.97 |
| Soniox † ‡ | 4.65 | 4.22 | 5.59 | 2.60 | 2.68 | 2.46 |
| DeepL † | 6.43 | 3.42 | 7.71 | 3.56 | 2.95 | 3.10 |
| PLaMo 3 0.8B Q4_K_M | 7.48 | 4.69 | 7.46 | 2.86 | 3.13 | 2.37 |
| HY-MT3 1.8B Q4_K_M | 7.31 | 6.78 | 5.85 | 2.45 | 2.58 | 2.66 |
| Google Translate † | 2.86 | 15.13 | 4.37 | 3.29 | 1.33 | 2.97 |
<!-- /table -->

## On a second set of messages

The detailed prompt was chosen by looking at English translations of the 216 messages by DeepSeek 1214, Gemma 4 26B, Index-Translate 35B and Gemma 4 E4B. That could favor these four. So the nine models also translated a [second set of 144 messages](../../docs/dataset.md#second-set) that was never used for a prompt, once each.

<!-- table:second-set -->
| Rank | System | Penalty | 95% interval | Critical error | Error of 5 or more | No error | Natural | Stiff or odd |
| ---: | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 1–3 | GPT-6 Luna | 0.65 | 0.24–1.22 | 1.9% | 4.9% | 92.8% | 4.52 | 6% |
| 1–5 | Muse Ember 1.1 | 0.76 | 0.38–1.27 | 1.9% | 6.0% | 87.5% | 4.12 | 19% |
| 1–5 | DeepSeek V4.1 Flash 1214 | 0.99 | 0.55–1.52 | 2.5% | 7.4% | 85.0% | 4.09 | 20% |
| 2–6 | DeepSeek V4.1 Flash 1017 | 1.09 | 0.59–1.69 | 3.0% | 7.4% | 84.0% | 4.07 | 25% |
| 2–6 | Gemma 4 26B A4B | 1.19 | 0.60–1.89 | 3.0% | 9.3% | 83.6% | 4.38 | 13% |
| 4–6 | Muse Glimmer 1.5 | 1.53 | 0.97–2.23 | 3.2% | 13.7% | 70.6% | 3.75 | 38% |
| 7 | Index-Translate 35B A3B | 2.51 | 1.72–3.47 | 6.7% | 18.5% | 70.6% | 4.01 | 25% |
| 8–9 | Gemma 4 E4B QAT Q4_K_XL | 3.89 | 2.92–4.96 | 10.0% | 28.9% | 53.0% | 3.50 | 48% |
| 8–9 | Index-Translate 9B | 4.51 | 3.33–5.80 | 14.1% | 25.5% | 62.0% | 3.71 | 38% |
<!-- /table -->

The order is nearly the same; only the two DeepSeek models change places. With fewer messages and one translation each, the ranges are wider. Do not compare these scores with the table above, because the messages differ in difficulty.

## HY-MT3 with and without context

HY-MT3 is made for translation and has its own prompts instead of the detailed one. One of them has a field for background information, which holds the earlier turns here. The same models also translated all messages three times with the default prompt, which has no such field.

<!-- table:context-effect -->
| System | Penalty without | Penalty with | Difference | 95% interval | Different |
| --- | ---: | ---: | ---: | --- | --- |
| HY-MT3 7B Q4_K_M | 3.12 | 2.29 | -0.82 | -1.34 to -0.34 | Yes |
| HY-MT3 1.8B Q4_K_M | 7.15 | 6.65 | -0.50 | -1.22 to 0.18 | Not shown |
<!-- /table -->

- **The 7B model gains clearly.** When someone offers to carry boxes and the user answers "아, 됐어요.", it wrote "Ah, okay." without context and "Ah, no need." with it, three times out of three.
- **For the 1.8B model, a gain is not shown.** In 49 of its 1,944 translations with context, it translated the earlier turns instead of the message or mixed them into it. The 7B model lost no 25 points that way.

HY-MT3 was first ranked without context, in the larger Q8_0 format: 3.04 for 7B and 6.80 for 1.8B. It was decided before the new translations that the version with context would replace them, better or worse.

## Comparisons

These pairs were chosen before the ranking was judged. Some scores were already known then: those of four models from the [prompt comparison](../2026-12-30-prompt-comparison/), and those of a [first round](../2026-12-mqm-v3-21-system/) with an older prompt. The p values are corrected for testing several pairs (Holm).

<!-- table:planned -->
| Better | Worse | Difference | 95% interval | p (Holm) | Different |
| --- | --- | ---: | --- | ---: | --- |
| GPT-6 Luna | DeepSeek V4.1 Flash 1017 | 0.35 | 0.22 to 0.50 | <0.001 | Yes |
| Index-Translate 35B A3B | Index-Translate 9B | 0.80 | 0.36 to 1.27 | 0.002 | Yes |
| Muse Ember 1.1 | Gemma 4 26B A4B | 0.29 | 0.00 to 0.62 | 0.132 | Not shown |
| DeepSeek V4.1 Flash 1017 | DeepSeek V4.1 Flash 1214 | 0.11 | -0.05 to 0.29 | 0.204 | Not shown |
<!-- /table -->

## Setup

<!-- table:systems -->
| System | Model and deployment | Earlier turns | Prompt |
| --- | --- | --- | --- |
| GPT-6 Luna | gpt-6-luna, OpenAI API, reasoning effort none, temperature 0.6 | Text | [puripuly.md](inputs/prompts/puripuly.md) |
| DeepSeek V4.1 Flash 1017 | deepseek-v4.1-flash-1017, OpenRouter (DeepInfra fp8), thinking off, temperature 0.6 | Text | [puripuly.md](inputs/prompts/puripuly.md) |
| Muse Ember 1.1 | muse-ember-1.1, OpenRouter, reasoning effort minimal, temperature 0.6 | Text | [puripuly.md](inputs/prompts/puripuly.md) |
| Gemma 4 26B A4B | gemma-4-26b-a4b-it, OpenRouter (DeepInfra fp8), temperature 0.6 | Text | [puripuly.md](inputs/prompts/puripuly.md) |
| DeepSeek V4.1 Flash 1214 | deepseek-v4.1-flash-1214, OpenRouter (DeepInfra fp8), thinking off, temperature 0.6 | Text | [puripuly.md](inputs/prompts/puripuly.md) |
| Muse Glimmer 1.5 | muse-glimmer-1.5, OpenRouter, reasoning effort low, temperature 0.6 | Text | [puripuly.md](inputs/prompts/puripuly.md) |
| Index-Translate 9B | Index-Translate-9B, official free API, temperature 0 | Text | [puripuly.md](inputs/prompts/puripuly.md) |
| Index-Translate 35B A3B | Index-Translate-35B-A3B, official free API, temperature 0 | Text | [puripuly.md](inputs/prompts/puripuly.md) |
| Gemma 4 E4B QAT Q4_K_XL | gemma-4-E4B-it-qat-UD-Q4_K_XL, llama.cpp, temperature 0.6 | Text | [puripuly.md](inputs/prompts/puripuly.md) |
| Qwen 3.8 Live | qwen3.8-livetranslate-flash-realtime | Speech | Target language only |
| HY-MT3 7B Q4_K_M | Hy-MT3-7B-Q4_K_M, llama.cpp, model-card sampling | Text | [hy-mt3-background.md](inputs/prompts/hy-mt3-background.md) |
| PLaMo 3 2B Q4_K_M | plamo-3-translate-2b-Q4_K_M, llama.cpp, temperature 0 | Text | The model's own format |
| Gemini 4 Live | gemini-4-live-translate | Speech | One line naming the two languages |
| Papago | Papago web | None | None |
| VRCLS | VRCLS developer server | None | None |
| Gemini 3.5 Live | gemini-3.5-live-translate-preview | Speech | Target language only |
| DeepL | DeepL API | Text | None |
| PLaMo 3 0.8B Q4_K_M | plamo-3-translate-0.8b-Q4_K_M, llama.cpp, temperature 0 | Text | The model's own format |
| HY-MT3 1.8B Q4_K_M | Hy-MT3-1.8B-Q4_K_M, llama.cpp, model-card sampling | Text | [hy-mt3-background.md](inputs/prompts/hy-mt3-background.md) |
| Soniox | stt-rt-v5 one-way translation | Speech | Language settings only |
| Google Translate | Google Cloud Translation Basic | None | None |
<!-- /table -->

The [method page](../../docs/methodology.md#translation) describes the requests, settings and dates, and where they differ from the app.

**Speech systems:** only messages heard with at most 5% character errors count, for accuracy and naturalness. That leaves 44% to 68% of the message and language pairs, a different selection for each system, while the other systems are scored on all of them. With every message counted, the penalties are [higher](../2026-12-mqm-v3-21-system/#speech-systems-on-all-messages): 2.69 instead of 1.71 for Qwen 3.8 Live. [How the limit works](../../docs/methodology.md#speech). Four of the 648 speech recordings are broken. No system heard the one scored message among them well enough, so it does not count; the other three hold earlier turns. The [speech experiment](../2026-12-30-speech-to-translation/) replaced all four and counts every message, so its scores for these systems are higher.

## Judge checks

Accuracy, by test translations with known answers:

<!-- table:checks -->
| Check | Cases | Result |
| --- | ---: | ---: |
| Planted errors found | 206 | 99.5% |
| Points added by a confirmed critical error, as a share of 25 | 84 | 98.3% |
| Points added by a confirmed major error, as a share of 5 | 41 | 100.0% |
| Correct translations that lost points | 60 | 0.0% |
| Translations of another message rejected | 24 | 100.0% |
| Harmless spelling or punctuation changes that changed the verdict | 67 | 7.5% |
<!-- /table -->

The last check missed its target of less than 6%. All of those changes were one point.

Naturalness. In every deck, the judge also had to rate a natural translation and a stiff version of it, without knowing about it:

<!-- table:naturalness-hidden -->
| Hidden texts | Mean rating |
| --- | ---: |
| Natural translations | 4.91 |
| The same translations, made stiff on purpose | 1.73 |
<!-- /table -->

A model from another vendor rated a sample again:

<!-- table:naturalness-checks -->
| Check | 216 messages | 144 messages |
| --- | ---: | ---: |
| Texts also rated by GPT-6.3 Astra | 1583 | 1155 |
| Same rating | 63% | 57% |
| At most one point apart | 97% | 97% |
| Rank correlation of the systems | 0.98 | 0.97 |
<!-- /table -->

## Limits

- One model judges everything. It also wrote the second set of messages. No native speaker has checked the scores in Japanese and Chinese.
- The rules for naturalness were compared with the maintainer's own judgment, on translations from English into Korean: of 29 answers, 20 were the same, in 6 one side saw a tie, and only 3 were opposite. [Details](../../docs/methodology.md#comparison-with-a-person)
- The messages are invented and hard on purpose. Do not read the shares as error rates of everyday chat.
- The systems were collected on different [dates](../../docs/methodology.md#draws).
- Speed and price are not compared.

## Files

| File | Content |
| --- | --- |
| [`evidence/translations.jsonl`](evidence/translations.jsonl) | The translations of the nine models with the detailed prompt, and of HY-MT3 with context (`context`) and without (`default`). Messages whose name starts with `vc-` belong to the second set |
| [`evidence/earlier-turns.jsonl`](evidence/earlier-turns.jsonl) | How the nine models translated the user's earlier turns. `turn` counts from 0 |
| [`evidence/judgments.jsonl`](evidence/judgments.jsonl) | The problems found in each distinct translation, and in the test translations |
| [`evidence/naturalness.jsonl`](evidence/naturalness.jsonl) | The naturalness ratings of all 21 systems by both judges |
| [`inputs/`](inputs/) | The detailed prompt, the prompt of HY-MT3 and the instructions for rating naturalness |
| [`reports/results.json`](reports/results.json) | All computed numbers |
| [`study.json`](study.json) | Systems, collection runs and comparisons |
| [`2026-12-mqm-v3-21-system/`](../2026-12-mqm-v3-21-system/) | The translations and judgments of the other ten systems, the messages, the answer key and the judge instructions |

`npm run results:check` recomputes every number, table and figure.
