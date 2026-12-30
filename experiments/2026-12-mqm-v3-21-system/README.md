# Translation quality of 21 systems

> This is the first round, with an older prompt. See the [current ranking](../2026-12-30-ranking/).

Translated and judged on December 26 and 27, 2026. The [method page](../../docs/methodology.md) explains how, and [what differs](../../docs/methodology.md#first-round) from the current ranking.

## Results

- **Critical error:** share of translations whose main point is wrong.
- **In any draw:** share of message and language pairs where that happened in at least one of three translations.
- **†:** one translation per message instead of three.
- **‡:** listens to the message. Only translations of messages that it heard with at most 5% character errors count.

<!-- table:details -->
| Rank | System | Penalty | 95% interval | Critical error | In any draw | No error | Draw 1 | Draw 2 | Draw 3 |
| ---: | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | GPT-6 Luna | 0.20 | 0.14–0.28 | 0.2% | 0.5% | 92.7% | 0.23 | 0.19 | 0.19 |
| 2–4 | DeepSeek V4.1 Flash 1017 | 0.66 | 0.49–0.88 | 0.9% | 1.5% | 78.4% | 0.70 | 0.68 | 0.61 |
| 2–4 | Muse Ember 1.1 | 0.69 | 0.48–0.94 | 1.2% | 2.5% | 80.1% | 0.75 | 0.67 | 0.64 |
| 2–5 | Gemma 4 26B A4B | 0.79 | 0.54–1.10 | 1.4% | 2.2% | 82.0% | 0.77 | 0.80 | 0.80 |
| 4–6 | DeepSeek V4.1 Flash 1214 | 0.99 | 0.68–1.38 | 2.3% | 3.4% | 78.5% | 1.01 | 1.10 | 0.88 |
| 5–7 | Muse Glimmer 1.5 | 1.20 | 0.94–1.52 | 1.5% | 3.2% | 66.7% | 1.18 | 1.04 | 1.39 |
| 6–9 | Qwen 3.8 Live † ‡ | 1.71 | 1.21–2.24 | 1.7% | – | 63.3% | 1.71 | – | – |
| 7–10 | Index-Translate 9B | 2.01 | 1.56–2.51 | 3.2% | 3.2% | 65.5% | 1.98 | 2.03 | 2.02 |
| 7–10 | Index-Translate 35B A3B | 2.11 | 1.65–2.60 | 4.8% | 6.2% | 69.3% | 2.10 | 2.06 | 2.17 |
| 8–12 | Gemini 4 Live ‡ | 2.47 | 1.95–3.00 | 4.7% | – | 51.5% | 2.47 | 2.65 | 2.51 |
| 10–12 | Gemma 4 E4B QAT Q4_K_XL | 2.58 | 2.16–3.04 | 4.0% | 8.2% | 51.6% | 2.58 | 2.45 | 2.70 |
| 11–14 | HY-MT3 7B Q8_0 | 3.04 | 2.42–3.69 | 6.4% | 8.8% | 47.3% | 3.18 | 2.96 | 2.97 |
| 11–14 | Gemini 3.5 Live ‡ | 3.22 | 2.62–3.81 | 6.6% | – | 43.0% | 3.71 | 3.44 | 2.55 |
| 12–14 | PLaMo 3 2B Q4_K_M | 3.46 | 2.78–4.18 | 7.3% | 7.3% | 50.9% | 3.44 | 3.47 | 3.47 |
| 15–17 | Papago † | 4.56 | 3.90–5.31 | 10.0% | – | 34.4% | 4.56 | – | – |
| 15–17 | VRCLS † | 4.63 | 3.94–5.42 | 8.6% | – | 38.1% | 4.63 | – | – |
| 15–18 | Soniox † ‡ | 4.81 | 3.74–5.95 | 8.4% | – | 31.7% | 4.81 | – | – |
| 17–20 | DeepL † | 5.85 | 4.96–6.74 | 10.9% | – | 32.8% | 5.85 | – | – |
| 18–21 | PLaMo 3 0.8B Q4_K_M | 6.54 | 5.61–7.50 | 15.2% | 15.6% | 27.7% | 6.57 | 6.53 | 6.53 |
| 18–21 | HY-MT3 1.8B Q8_0 | 6.80 | 5.88–7.78 | 15.6% | 20.7% | 23.7% | 6.81 | 7.02 | 6.56 |
| 20–21 | Google Translate † | 7.45 | 6.64–8.34 | 19.1% | – | 34.1% | 7.45 | – | – |
<!-- /table -->

By language:

<!-- table:ranking-en -->
| Rank | System | Type | **Penalty** | EN | JA | ZH |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 1 | GPT-6 Luna | Cloud model | **0.20** | 0.27 | 0.19 | 0.15 |
| 2–4 | DeepSeek V4.1 Flash 1017 | Cloud model | **0.66** | 0.63 | 0.92 | 0.45 |
| 2–4 | Muse Ember 1.1 | Cloud model | **0.69** | 0.79 | 0.68 | 0.59 |
| 2–5 | Gemma 4 26B A4B | Cloud model | **0.79** | 0.74 | 0.83 | 0.80 |
| 4–6 | DeepSeek V4.1 Flash 1214 | Cloud model | **0.99** | 0.92 | 1.28 | 0.79 |
| 5–7 | Muse Glimmer 1.5 | Cloud model | **1.20** | 1.13 | 1.44 | 1.04 |
| 6–9 | Qwen 3.8 Live † ‡ | Speech translation | **1.71** | 1.73 | 2.02 | 1.40 |
| 7–10 | Index-Translate 9B | Cloud model | **2.01** | 2.46 | 1.84 | 1.74 |
| 7–10 | Index-Translate 35B A3B | Cloud model | **2.11** | 2.98 | 2.02 | 1.33 |
| 8–12 | Gemini 4 Live ‡ | Speech translation | **2.47** | 4.22 | 1.20 | 2.07 |
| 10–12 | Gemma 4 E4B QAT Q4_K_XL | Local model | **2.58** | 2.44 | 2.69 | 2.60 |
| 11–14 | HY-MT3 7B Q8_0 | Local model | **3.04** | 4.10 | 1.95 | 3.05 |
| 11–14 | Gemini 3.5 Live ‡ | Speech translation | **3.22** | 5.28 | 1.22 | 3.02 |
| 12–14 | PLaMo 3 2B Q4_K_M | Local model | **3.46** | 4.05 | 2.48 | 3.85 |
| 15–17 | Papago † | Translation service | **4.56** | 6.03 | 3.08 | 4.57 |
| 15–17 | VRCLS † | Translation service | **4.63** | 3.68 | 5.46 | 4.75 |
| 15–18 | Soniox † ‡ | Speech translation | **4.81** | 4.65 | 4.22 | 5.59 |
| 17–20 | DeepL † | Translation service | **5.85** | 6.43 | 3.42 | 7.71 |
| 18–21 | PLaMo 3 0.8B Q4_K_M | Local model | **6.54** | 7.48 | 4.69 | 7.46 |
| 18–21 | HY-MT3 1.8B Q8_0 | Local model | **6.80** | 8.45 | 5.75 | 6.19 |
| 20–21 | Google Translate † | Translation service | **7.45** | 2.86 | 15.13 | 4.37 |
<!-- /table -->

An earlier ranking by a different judge, GPT-6 Astra, put the 18 systems in both rankings in nearly the same order (rank correlation 0.99).

If a critical error counted 10 or 15 points instead of 25, first place and places four to six would stay the same. Muse Ember and DeepSeek 1017 would swap places. So would the two Index-Translate models, and at 10 points Index-Translate 35B A3B would also pass Qwen.

## Speech systems on all messages

The ranking counts only what a speech system heard well. The last column counts every translation, so mishearing costs points too.

<!-- table:speech -->
| System | Heard well | Pairs | Penalty when heard well | Penalty on all messages |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.8 Live | 44.1% | 286 | 1.71 | 2.69 |
| Gemini 4 Live | 56.7% | 440 | 2.47 | 3.72 |
| Gemini 3.5 Live | 41.6% | 318 | 3.22 | 4.85 |
| Soniox | 55.5% | 357 | 4.81 | 7.09 |
<!-- /table -->

- **Heard well:** share of translations whose message was recognized with at most 5% character errors.
- **Pairs:** message and language pairs left for the ranking, out of 648.

## Comparisons

These pairs were chosen before their scores were known. The p values are corrected for testing several pairs (Holm).

<!-- table:planned -->
| Better | Worse | Difference | 95% interval | p (Holm) | Different |
| --- | --- | ---: | --- | ---: | --- |
| GPT-6 Luna | DeepSeek V4.1 Flash 1017 | 0.46 | 0.30 to 0.65 | <0.001 | Yes |
| DeepSeek V4.1 Flash 1017 | DeepSeek V4.1 Flash 1214 | 0.33 | 0.11 to 0.62 | 0.029 | Yes |
| Muse Ember 1.1 | Gemma 4 26B A4B | 0.10 | -0.17 to 0.40 | 0.487 | Not shown |
<!-- /table -->

These were not planned, so treat them as descriptive. The speech systems are compared on the pairs that both heard well, so the difference is not that of the table above.

<!-- table:other -->
| Better | Worse | Difference | 95% interval |
| --- | --- | ---: | --- |
| Index-Translate 9B | Index-Translate 35B A3B | 0.10 | -0.35 to 0.54 |
| Qwen 3.8 Live | Gemini 4 Live | 0.52 | -0.27 to 1.33 |
<!-- /table -->

## Setup

<!-- table:systems -->
| System | Model and deployment | Earlier turns | Prompt |
| --- | --- | --- | --- |
| GPT-6 Luna | gpt-6-luna, OpenAI API, reasoning effort none | Text | [shared.md](inputs/prompts/shared.md) |
| DeepSeek V4.1 Flash 1017 | deepseek-v4.1-flash-1017, OpenRouter (DeepInfra fp8), thinking off | Text | [shared.md](inputs/prompts/shared.md) |
| Muse Ember 1.1 | muse-ember-1.1, OpenRouter, reasoning effort minimal | Text | [shared.md](inputs/prompts/shared.md) |
| Gemma 4 26B A4B | gemma-4-26b-a4b-it, OpenRouter (DeepInfra fp8) | Text | [shared.md](inputs/prompts/shared.md) |
| DeepSeek V4.1 Flash 1214 | deepseek-v4.1-flash-1214, OpenRouter (DeepInfra fp8), thinking off | Text | [shared.md](inputs/prompts/shared.md) |
| Muse Glimmer 1.5 | muse-glimmer-1.5, OpenRouter, reasoning effort low | Text | [shared.md](inputs/prompts/shared.md) |
| Index-Translate 9B | Index-Translate-9B, official free API, temperature 0 | Text | [shared.md](inputs/prompts/shared.md) |
| Index-Translate 35B A3B | Index-Translate-35B-A3B, official free API, temperature 0 | Text | [shared.md](inputs/prompts/shared.md) |
| Gemma 4 E4B QAT Q4_K_XL | gemma-4-E4B-it-qat-UD-Q4_K_XL, llama.cpp | Text | [shared.md](inputs/prompts/shared.md) |
| Qwen 3.8 Live | qwen3.8-livetranslate-flash-realtime | Speech | Target language only |
| HY-MT3 7B Q8_0 | Hy-MT3-7B-Q8_0, llama.cpp, model-card sampling | None | [hy-mt3.md](inputs/prompts/hy-mt3.md) |
| PLaMo 3 2B Q4_K_M | plamo-3-translate-2b-Q4_K_M, llama.cpp, temperature 0 | Text | The model's own format |
| Gemini 4 Live | gemini-4-live-translate | Speech | One line naming the two languages |
| Papago | Papago web | None | None |
| VRCLS | VRCLS developer server | None | None |
| Gemini 3.5 Live | gemini-3.5-live-translate-preview | Speech | Target language only |
| DeepL | DeepL API | Text | None |
| PLaMo 3 0.8B Q4_K_M | plamo-3-translate-0.8b-Q4_K_M, llama.cpp, temperature 0 | Text | The model's own format |
| HY-MT3 1.8B Q8_0 | Hy-MT3-1.8B-Q8_0, llama.cpp, model-card sampling | None | [hy-mt3.md](inputs/prompts/hy-mt3.md) |
| Soniox | stt-rt-v5 one-way translation | Speech | Language settings only |
| Google Translate | Google Cloud Translation Basic | None | None |
<!-- /table -->

The [method page](../../docs/methodology.md#translation) describes the prompts, settings, dates and failed translations.

## Judge checks

Test translations with known answers show how far the judge can be trusted.

<!-- table:checks -->
| Check | Cases | Result |
| --- | ---: | ---: |
| Planted errors found | 206 | 100.0% |
| Points added by a confirmed critical error, as a share of 25 | 84 | 97.6% |
| Points added by a confirmed major error, as a share of 5 | 41 | 97.1% |
| Correct translations that lost points | 60 | 0.0% |
| Translations of another message rejected | 24 | 100.0% |
| Harmless spelling or punctuation changes that changed the verdict | 67 | 9.0% |
<!-- /table -->

The last check missed its target of less than 6%. All of those changes were one point.

## Files

| File | Content |
| --- | --- |
| [`evidence/translations.jsonl`](evidence/translations.jsonl) | Every translation, by system, draw, message and language |
| [`evidence/judgments.jsonl`](evidence/judgments.jsonl) | The problems found in each distinct translation, with penalty and explanation |
| [`evidence/recognition.jsonl`](evidence/recognition.jsonl) | What the speech systems understood of each message |
| [`inputs/`](inputs/) | Messages, answer key, test translations, judge instructions and translation prompts |
| [`reports/results.json`](reports/results.json) | All computed numbers |
| [`study.json`](study.json) | Systems, collection runs and comparisons |

`npm run results:check` recomputes every number, table and figure from the evidence files. `npm run results:build` writes them.
