# From speech to translation

> This is the first round, with an older prompt. See the [current experiment](../2026-12-30-speech-to-translation/).

Which is most accurate: a speech recognizer followed by an LLM, or one model that translates the speech directly? Collected and judged in December 2026 with the messages, answer key and judge of the [ranking](../2026-12-mqm-v3-21-system/).

**Every message counts, however badly it was heard.** The ranking leaves out what a speech system misheard, so its scores for those systems are lower.

## Results

Mean penalty per translation; lower is better.

<!-- table:pipelines-en -->
| Speech recognizer | GPT-6 Luna | DeepSeek V4.1 Flash 1017 | Gemma 4 26B A4B | Index-Translate 35B A3B |
| --- | ---: | ---: | ---: | ---: |
| *None: reads the exact text* | *0.20* | *0.66* | *0.79* | *2.11* |
| Gemini Transcribe Live 1 | 0.72 | 1.62 | 1.47 | 2.90 |
| Cohere Transcribe 2 2B Q6_K | 0.94 | 1.54 | 1.64 | 3.12 |
| Soniox v6 | 1.16 | 1.69 | 1.77 | 3.28 |
| Deepgram Nova 3 | 1.19 | 1.81 | 2.05 | 3.42 |
| Cohere Transcribe 2 Nano Q8_0 | 2.09 | 2.27 | 2.41 | 4.49 |
<!-- /table -->

<!-- table:end-to-end-en -->
| One model from speech to translation | Penalty |
| --- | ---: |
| Qwen 3.8 Live † | 2.69 |
| Gemini 4 Live | 3.72 |
| Gemini 3.5 Live | 4.85 |
| Soniox † | 7.09 |
<!-- /table -->

† One translation per message instead of three. Soniox lacks 5 of its 648 translations, so its mean covers 643.

- **With GPT-6 Luna, DeepSeek or Gemma 4 26B, every recognizer gives a lower penalty than the best direct model.** With Index-Translate, none does.
- **The LLM matters more than the recognizer.** GPT-6 Luna is the best and Index-Translate the worst behind every recognizer.
- **Mishearing is costly for the best LLM.** GPT-6 Luna goes from 0.20 with the exact text to 0.72 with the best recognizer.
- **A local recognizer comes close to the cloud ones.** Cohere Transcribe 2 2B on a GPU comes second of five with GPT-6 Luna. The Nano version on a CPU comes last with every LLM.

Only the comparisons below were tested; the rest is descriptive.

## Comparisons

Chosen before the translations were judged. A negative difference means that the first system is better. The p values are corrected for three tests (Holm).

<!-- table:speech-planned -->
| Comparison | Difference | 95% interval | p (Holm) | Different |
| --- | ---: | --- | ---: | --- |
| Gemini Transcribe Live 1 + GPT-6 Luna, minus Qwen 3.8 Live | -1.97 | -2.53 to -1.45 | <0.001 | Yes |
| Gemini Transcribe Live 1 + Index-Translate 35B A3B, minus Gemini 4 Live | -0.83 | -1.50 to -0.18 | 0.028 | Yes |
| Gemini Transcribe Live 1 + GPT-6 Luna, minus Cohere Transcribe 2 2B + GPT-6 Luna | -0.23 | -0.62 to 0.10 | 0.219 | Not shown |
<!-- /table -->

Gemini Transcribe Live 1 stands for the recognizers because it made the fewest character errors. That choice was also made before judging.

## Recognizers

Each recognizer transcribed all 648 turns: the 216 messages and the 432 turns before them. The error rate is counted over all of them, without spaces and punctuation.

<!-- table:recognizers -->
| Recognizer | Runs on | Character errors |
| --- | --- | ---: |
| Gemini Transcribe Live 1 | Cloud API | 2.68% |
| Cohere Transcribe 2 2B Q6_K | Local GPU | 2.86% |
| Soniox v6 | Cloud API, stt-rt-v6 | 2.91% |
| Deepgram Nova 3 | Cloud API | 4.52% |
| Cohere Transcribe 2 Nano Q8_0 | Local CPU | 3.96% |
<!-- /table -->

This rate is not the one that the ranking uses as a limit; that one is counted per message and includes spaces and punctuation.

A low error rate does not guarantee a low penalty, because some errors change the meaning and others do not.

## Setup

- **Audio:** the same synthetic speech for all, with one voice per speaker.
- **Recognizers:** run with the speech recognition code of the chat translation app PuriPuly, version of December 26, 2026. Each turn was recognized separately. Failed attempts were repeated, and the first text that arrived was kept. Gemini Transcribe Live 1 returned nothing for two turns.
- **LLMs:** the same models, prompt and settings as in the ranking. They receive the recognized text of the message and of the earlier turns. Each recognized message was translated three times.
- **Direct models:** the translations of the ranking. They heard the whole conversation as one stream. The direct translation of Soniox uses `stt-rt-v5`, the recognizer above `stt-rt-v6`.
- **Judging:** the judge compares each translation with what was really said, so a misheard word costs as much as a mistranslated one.

Speed and price are not compared. The [method page](../../docs/methodology.md#speech-recognizer-and-llm) has more.

## All systems

Rows that name only an LLM read the exact text.

<!-- table:speech-details -->
| System | Penalty | 95% interval | EN | JA | ZH | Critical error | No error |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| GPT-6 Luna | 0.20 | 0.14–0.28 | 0.27 | 0.19 | 0.15 | 0.2% | 92.7% |
| DeepSeek V4.1 Flash 1017 | 0.66 | 0.49–0.88 | 0.63 | 0.92 | 0.45 | 0.9% | 78.4% |
| Gemini Transcribe Live 1 + GPT-6 Luna | 0.72 | 0.45–1.05 | 0.79 | 0.57 | 0.78 | 1.0% | 84.8% |
| Gemma 4 26B A4B | 0.79 | 0.54–1.10 | 0.74 | 0.83 | 0.80 | 1.4% | 82.0% |
| Cohere Transcribe 2 2B Q6_K + GPT-6 Luna | 0.94 | 0.57–1.38 | 1.01 | 0.96 | 0.85 | 1.7% | 83.0% |
| Soniox v6 + GPT-6 Luna | 1.16 | 0.74–1.66 | 1.07 | 1.17 | 1.24 | 1.8% | 79.0% |
| Deepgram Nova 3 + GPT-6 Luna | 1.19 | 0.76–1.67 | 1.21 | 1.18 | 1.20 | 1.9% | 78.9% |
| Gemini Transcribe Live 1 + Gemma 4 26B A4B | 1.47 | 1.05–1.96 | 1.35 | 1.51 | 1.55 | 2.8% | 73.5% |
| Cohere Transcribe 2 2B Q6_K + DeepSeek V4.1 Flash 1017 | 1.54 | 1.10–2.02 | 1.53 | 1.78 | 1.31 | 2.8% | 69.7% |
| Gemini Transcribe Live 1 + DeepSeek V4.1 Flash 1017 | 1.62 | 1.15–2.16 | 1.45 | 2.03 | 1.38 | 3.3% | 69.4% |
| Cohere Transcribe 2 2B Q6_K + Gemma 4 26B A4B | 1.64 | 1.09–2.24 | 1.64 | 1.53 | 1.75 | 3.7% | 73.9% |
| Soniox v6 + DeepSeek V4.1 Flash 1017 | 1.69 | 1.26–2.19 | 1.68 | 1.95 | 1.43 | 2.9% | 67.3% |
| Soniox v6 + Gemma 4 26B A4B | 1.77 | 1.27–2.34 | 1.62 | 1.62 | 2.07 | 3.2% | 71.0% |
| Deepgram Nova 3 + DeepSeek V4.1 Flash 1017 | 1.81 | 1.38–2.24 | 1.80 | 1.98 | 1.64 | 2.6% | 64.2% |
| Deepgram Nova 3 + Gemma 4 26B A4B | 2.05 | 1.49–2.63 | 1.92 | 2.02 | 2.19 | 3.9% | 67.9% |
| Cohere Transcribe 2 Nano Q8_0 + GPT-6 Luna | 2.09 | 1.47–2.80 | 1.92 | 2.21 | 2.14 | 5.3% | 75.1% |
| Index-Translate 35B A3B | 2.11 | 1.65–2.60 | 2.98 | 2.02 | 1.33 | 4.8% | 69.3% |
| Cohere Transcribe 2 Nano Q8_0 + DeepSeek V4.1 Flash 1017 | 2.27 | 1.66–2.94 | 2.15 | 2.68 | 1.96 | 4.8% | 63.2% |
| Cohere Transcribe 2 Nano Q8_0 + Gemma 4 26B A4B | 2.41 | 1.74–3.18 | 2.24 | 2.53 | 2.47 | 6.0% | 68.6% |
| Qwen 3.8 Live † | 2.69 | 2.12–3.31 | 2.67 | 2.84 | 2.56 | 3.9% | 51.1% |
| Gemini Transcribe Live 1 + Index-Translate 35B A3B | 2.90 | 2.27–3.58 | 4.12 | 2.64 | 1.93 | 7.4% | 63.5% |
| Cohere Transcribe 2 2B Q6_K + Index-Translate 35B A3B | 3.12 | 2.48–3.82 | 3.98 | 3.12 | 2.26 | 7.5% | 60.2% |
| Soniox v6 + Index-Translate 35B A3B | 3.28 | 2.64–3.96 | 4.29 | 3.20 | 2.34 | 7.6% | 58.5% |
| Deepgram Nova 3 + Index-Translate 35B A3B | 3.42 | 2.71–4.11 | 4.42 | 3.23 | 2.60 | 7.5% | 55.8% |
| Gemini 4 Live | 3.72 | 3.24–4.30 | 5.47 | 2.68 | 3.02 | 7.7% | 42.1% |
| Cohere Transcribe 2 Nano Q8_0 + Index-Translate 35B A3B | 4.49 | 3.59–5.40 | 5.10 | 4.53 | 3.83 | 11.8% | 53.1% |
| Gemini 3.5 Live | 4.85 | 4.22–5.54 | 7.02 | 3.13 | 4.40 | 9.5% | 31.9% |
| Soniox † | 7.09 | 6.05–8.19 | 7.67 | 5.53 | 8.07 | 15.4% | 24.7% |
<!-- /table -->

## Files

| File | Content |
| --- | --- |
| [`evidence/recognition.jsonl`](evidence/recognition.jsonl) | What each recognizer understood of each turn |
| [`evidence/translations.jsonl`](evidence/translations.jsonl) | Every translation of a recognized message |
| [`evidence/judgments.jsonl`](evidence/judgments.jsonl) | The problems found in each distinct translation |
| [`reports/results.json`](reports/results.json) | All computed numbers |
| [`study.json`](study.json) | Systems, collection runs and comparisons |

The translations of the exact text and of the direct models are in the [ranking](../2026-12-mqm-v3-21-system/), with the messages, answer key, judge instructions and prompt. `npm run results:check` recomputes every number.
