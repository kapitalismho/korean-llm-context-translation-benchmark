# From speech to translation

Which is most accurate: a speech recognizer followed by a language model, or one model that translates the speech directly? Judged in December 2026, with the messages, prompt and settings of the [ranking](../2026-12-30-ranking/).

**Every message counts, however badly it was heard.** The ranking leaves out what a speech system misheard, so its scores for those systems are lower.

## Results

Mean penalty per translation; lower is better.

<!-- table:pipelines-en -->
| Speech recognizer | GPT-6 Luna | DeepSeek V4.1 Flash 1214 | Gemma 4 26B A4B | Index-Translate 35B A3B |
| --- | ---: | ---: | ---: | ---: |
| *None: reads the exact text* | *0.19* | *0.65* | *0.76* | *1.49* |
| Gemini Transcribe Live 1 | 0.54 | 1.38 | 1.35 | 2.14 |
| Cohere Transcribe 2 2B Q6_K | 0.65 | 1.25 | 1.53 | 2.13 |
| Soniox v6 | 0.98 | 1.33 | 1.43 | 2.25 |
| TinyASR Korean | 0.90 | 1.47 | 1.63 | 2.70 |
| Deepgram Nova 3 | 1.24 | 1.71 | 1.61 | 2.84 |
<!-- /table -->

<!-- table:end-to-end-en -->
| One model from speech to translation | Penalty |
| --- | ---: |
| Qwen 3.8 Live † | 2.58 |
| Gemini 4 Live | 3.66 |
| Gemini 3.5 Live | 4.78 |
| Soniox † | 6.98 |
<!-- /table -->

The exact text, Gemini 4 Live and Gemini 3.5 Live were translated three times, everything else once. † marks the direct models with one translation. Qwen covers 212 of the 216 messages (see [Recordings](#recordings)), and Soniox lacks 5 translations.

- **Gemini Transcribe with GPT-6 Luna has the lowest penalty**, closely followed by Cohere 2B with GPT-6 Luna. Their intervals overlap widely.
- **With GPT-6 Luna, DeepSeek or Gemma 4 26B, every recognizer gives a lower penalty than the best direct model.** With Index-Translate, TinyASR and Deepgram do not.
- **The language model matters more than the recognizer.** GPT-6 Luna has the lowest penalty behind every recognizer.
- **A recognizer on your own GPU keeps up with the best cloud one.** No difference between Cohere 2B and Gemini Transcribe was shown.

## Comparisons

Chosen before the translations were judged. A negative difference means that the first system is better. The p values are corrected for four tests (Holm).

<!-- table:speech-planned -->
| Comparison | Difference | 95% interval | p (Holm) | Different |
| --- | ---: | --- | ---: | --- |
| Gemini Transcribe Live 1 + GPT-6 Luna, minus Qwen 3.8 Live | -2.03 | -2.59 to -1.53 | <0.001 | Yes |
| Gemini Transcribe Live 1 + Index-Translate 35B A3B, minus Gemini 4 Live | -1.52 | -2.18 to -0.80 | <0.001 | Yes |
| TinyASR minus Cohere 2B, mean of the four LLMs | 0.29 | -0.14 to 0.69 | 0.339 | Not shown |
| Gemini Transcribe Live 1 minus Cohere 2B, mean of the four LLMs | -0.03 | -0.39 to 0.32 | 0.866 | Not shown |
<!-- /table -->

"Not shown" does not mean equal. TinyASR, which needs no GPU, could be up to 0.7 points worse than Cohere 2B, or slightly better.

Not planned, so descriptive. The first five rows show how much each recognizer adds to the penalty of the exact text. All rows are means over the four language models.

<!-- table:speech-exploratory -->
| Comparison | Difference | 95% interval |
| --- | ---: | --- |
| Gemini Transcribe Live 1 minus exact text | 0.58 | 0.32 to 0.87 |
| Cohere Transcribe 2 2B Q6_K minus exact text | 0.61 | 0.31 to 0.97 |
| Soniox v6 minus exact text | 0.72 | 0.42 to 1.08 |
| TinyASR Korean minus exact text | 0.90 | 0.56 to 1.28 |
| Deepgram Nova 3 minus exact text | 1.08 | 0.70 to 1.46 |
| Deepgram Nova 3 minus Gemini Transcribe Live 1 | 0.49 | 0.08 to 0.92 |
| Deepgram Nova 3 minus Cohere 2B | 0.46 | 0.00 to 0.93 |
<!-- /table -->

## Why the direct models are behind

Not only because they mishear. This table splits the messages by how many of the five recognizers got every letter of them right: all (easy), some (medium) or none (hard). Spaces and punctuation do not count.

<!-- table:hearing -->
| System | Easy (68) | Medium (103) | Hard (45) |
| --- | ---: | ---: | ---: |
| Gemini Transcribe Live 1 + GPT-6 Luna | 0.22 | 0.59 | 0.93 |
| Gemini Transcribe Live 1 + Index-Translate 35B A3B | 1.09 | 2.06 | 3.93 |
| Qwen 3.8 Live | 1.05 | 2.85 | 4.27 |
| Gemini 4 Live | 3.20 | 3.66 | 4.36 |
| Gemini 3.5 Live | 4.18 | 4.81 | 5.63 |
| Soniox | 4.22 | 7.40 | 10.21 |
<!-- /table -->

- **Gemini 4 Live and Gemini 3.5 Live have high penalties even on easy messages.** This suggests that much of their loss comes from translating, not from hearing.
- **Qwen 3.8 Live loses most on the hard ones.** On easy messages it is about as good as Gemini Transcribe with Index-Translate.
- **A recognizer with a language model is not better in itself.** Its advantage is that a very good language model can be used.

A recognizer has a weakness of its own: the language model cannot hear what was really said. In one message, Gemini Transcribe heard "고마워" (thanks) instead of "거봐" (see?), and GPT-6 Luna translated "Thanks." Qwen 3.8 Live got it right.

This split was made after the results were known.

## Recognizers

Each recognizer transcribed all 648 turns: the 216 messages and the 432 turns before them. The error rate is counted over all of them, without spaces and punctuation.

<!-- table:recognizers -->
| Recognizer | Runs on | Character errors |
| --- | --- | ---: |
| Gemini Transcribe Live 1 | Cloud API | 2.30% |
| Cohere Transcribe 2 2B Q6_K | Local GPU | 2.46% |
| Soniox v6 | Cloud API, stt-rt-v6 | 2.51% |
| TinyASR Korean | Local CPU | 2.86% |
| Deepgram Nova 3 | Cloud API | 4.10% |
| Cohere Transcribe 2 Nano Q8_0 | Local CPU | 3.55% |
<!-- /table -->

For Cohere Nano, only the error rate was counted, not the translations.

## Recordings

The audio is synthetic, with one voice per speaker. Four of the 648 recordings turned out to be broken: no recognizer understood them.

- They were made again with the same two voices, by Qwen3-TTS 1.7B instead of 0.6B, because the original version was no longer at hand. A recognizer outside this comparison confirmed that they can be understood.
- The four messages with these turns were then recognized, translated and judged again. The other 212 messages were not touched.
- **Qwen 3.8 Live has no result for these four messages.** Its server now joins the turns of both speakers, so the translation of the last message can no longer be told apart. Its other translations are from September 27, and the service may behave differently today.

The plan first kept the broken recordings. They were replaced before any score of this experiment was seen. The four affected turns are listed in [`study.json`](study.json).

## Setup

- **Recognizers:** run with the app's speech recognition code. Each turn was recognized separately, between December 27 and 30, 2026.
- **Language models:** the app's code, with the prompt of the ranking. They receive the recognized text of the message and of the earlier turns, and their own translations of the user's earlier turns. DeepSeek is the 1214 version, which the app uses.
- **Direct models:** the translations of the ranking, except for the four replaced recordings. They heard the whole conversation as one stream and did not get the app's prompt. The direct translation of Soniox uses `stt-rt-v5`, the recognizer above `stt-rt-v6`.
- **Judging:** the judge compares each translation with what was really said, so a misheard word costs as much as a mistranslated one.

## Limits

- **The speech is clean.** There is no noise, no overlapping speech and no real microphone. The order of the recognizers may differ in a real call.
- Each combination was translated once. The intervals cover the choice of messages, not how much translations vary from one attempt to the next.
- The limits of the [ranking](../2026-12-30-ranking/#limits) apply here too.

## All systems

Rows that name only a language model read the exact text. † one translation per message.

<!-- table:speech-details -->
| System | Penalty | 95% interval | EN | JA | ZH | Critical error | No error |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| GPT-6 Luna | 0.19 | 0.13–0.26 | 0.25 | 0.16 | 0.17 | 0.0% | 93.0% |
| Gemini Transcribe Live 1 + GPT-6 Luna † | 0.54 | 0.34–0.77 | 0.62 | 0.41 | 0.60 | 0.5% | 87.5% |
| Cohere Transcribe 2 2B Q6_K + GPT-6 Luna † | 0.65 | 0.39–0.97 | 0.72 | 0.69 | 0.52 | 0.9% | 87.0% |
| DeepSeek V4.1 Flash 1214 | 0.65 | 0.46–0.89 | 0.53 | 0.95 | 0.47 | 1.0% | 81.1% |
| Gemma 4 26B A4B | 0.76 | 0.50–1.11 | 0.76 | 0.68 | 0.83 | 1.4% | 84.2% |
| TinyASR Korean + GPT-6 Luna † | 0.90 | 0.58–1.29 | 1.02 | 0.95 | 0.73 | 1.2% | 83.8% |
| Soniox v6 + GPT-6 Luna † | 0.98 | 0.63–1.39 | 1.10 | 0.77 | 1.06 | 1.2% | 80.9% |
| Deepgram Nova 3 + GPT-6 Luna † | 1.24 | 0.78–1.72 | 1.29 | 1.02 | 1.41 | 2.2% | 80.6% |
| Cohere Transcribe 2 2B Q6_K + DeepSeek V4.1 Flash 1214 † | 1.25 | 0.89–1.67 | 1.13 | 1.55 | 1.07 | 1.7% | 71.3% |
| Soniox v6 + DeepSeek V4.1 Flash 1214 † | 1.33 | 0.98–1.71 | 1.35 | 1.63 | 1.02 | 1.4% | 71.5% |
| Gemini Transcribe Live 1 + Gemma 4 26B A4B † | 1.35 | 0.92–1.84 | 1.38 | 1.26 | 1.43 | 2.8% | 77.2% |
| Gemini Transcribe Live 1 + DeepSeek V4.1 Flash 1214 † | 1.38 | 0.96–1.89 | 1.03 | 1.78 | 1.33 | 2.6% | 73.9% |
| Soniox v6 + Gemma 4 26B A4B † | 1.43 | 0.98–1.95 | 1.62 | 1.31 | 1.36 | 2.3% | 76.9% |
| TinyASR Korean + DeepSeek V4.1 Flash 1214 † | 1.47 | 1.07–1.89 | 1.69 | 1.50 | 1.21 | 2.0% | 71.3% |
| Index-Translate 35B A3B | 1.49 | 1.11–1.96 | 1.49 | 1.70 | 1.30 | 2.1% | 66.5% |
| Cohere Transcribe 2 2B Q6_K + Gemma 4 26B A4B † | 1.53 | 1.00–2.11 | 1.74 | 1.32 | 1.52 | 3.1% | 75.5% |
| Deepgram Nova 3 + Gemma 4 26B A4B † | 1.61 | 1.17–2.08 | 1.50 | 1.76 | 1.57 | 2.5% | 71.0% |
| TinyASR Korean + Gemma 4 26B A4B † | 1.63 | 1.11–2.21 | 1.34 | 1.58 | 1.97 | 3.2% | 75.8% |
| Deepgram Nova 3 + DeepSeek V4.1 Flash 1214 † | 1.71 | 1.26–2.20 | 1.69 | 2.05 | 1.38 | 2.5% | 66.5% |
| Cohere Transcribe 2 2B Q6_K + Index-Translate 35B A3B † | 2.13 | 1.60–2.76 | 2.24 | 2.19 | 1.94 | 3.4% | 60.6% |
| Gemini Transcribe Live 1 + Index-Translate 35B A3B † | 2.14 | 1.56–2.78 | 2.21 | 2.44 | 1.77 | 4.3% | 63.9% |
| Soniox v6 + Index-Translate 35B A3B † | 2.25 | 1.72–2.85 | 2.06 | 2.35 | 2.34 | 3.5% | 61.0% |
| Qwen 3.8 Live † | 2.58 | 2.04–3.18 | 2.54 | 2.73 | 2.47 | 3.5% | 51.6% |
| TinyASR Korean + Index-Translate 35B A3B † | 2.70 | 2.06–3.38 | 3.07 | 2.51 | 2.52 | 5.2% | 59.9% |
| Deepgram Nova 3 + Index-Translate 35B A3B † | 2.84 | 2.19–3.52 | 3.18 | 2.87 | 2.47 | 4.8% | 53.5% |
| Gemini 4 Live | 3.66 | 3.21–4.22 | 5.36 | 2.63 | 2.99 | 7.4% | 42.5% |
| Gemini 3.5 Live | 4.78 | 4.19–5.43 | 6.98 | 3.08 | 4.29 | 9.3% | 32.3% |
| Soniox † | 6.98 | 5.94–8.04 | 7.58 | 5.41 | 7.96 | 14.9% | 25.2% |
<!-- /table -->

## Files

| File | Content |
| --- | --- |
| [`evidence/recognition.jsonl`](evidence/recognition.jsonl) | What each recognizer understood of each turn |
| [`evidence/translations.jsonl`](evidence/translations.jsonl) | Every translation of a recognized message, and those of the direct models |
| [`evidence/judgments.jsonl`](evidence/judgments.jsonl) | The problems found in each distinct translation |
| [`reports/results.json`](reports/results.json) | All computed numbers |
| [`study.json`](study.json) | Systems, collection runs, comparisons and the turns that were recorded again |

The translations of the exact text are in the [ranking](../2026-12-30-ranking/). `npm run results:check` recomputes every number.
