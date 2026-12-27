# Korean Context Translation Benchmark

[한국어](README.ko.md)

How well do translation systems handle Korean chat when the meaning depends on the messages before it? This benchmark translates 216 Korean messages into English, Japanese and Simplified Chinese with 21 systems and counts the errors. Two more experiments test speech input and the effect of context and prompt.

- **GPT-6 Luna is the most accurate system**, overall and in all three languages.
- **The six general-purpose cloud LLMs take the first six places.** The best translation service, Papago, has more than three times the penalty of the last of them.
- **For speech, a recognizer with a good LLM beats a model that translates speech directly.** The best pair has a penalty of 0.72, the best direct model 2.69.
- **The earlier turns help much more than a detailed prompt.** They cut the penalty of four models by 19% to 57%. A detailed prompt was not better than a few lines of instructions.

## Ranking

![Mean penalty of 21 systems with 95% intervals; lower is better](experiments/2026-12-mqm-v3-21-system/assets/ranking.svg)

Mean penalty per translation; lower is better. Rank is a 95% range: **where ranges overlap, the order is not certain.**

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

† One translation per message, collected earlier. All other systems translated every message three times, and the scores are averaged.

‡ Listens to the message instead of reading it. Only translations of messages that it heard with at most 5% character errors count, so the score shows how well it translates, not how well it hears. [Scores on all messages](experiments/2026-12-mqm-v3-21-system/#speech-systems-on-all-messages)

Compare systems within a language, not languages with each other. **[Full results](experiments/2026-12-mqm-v3-21-system/)**

## From speech to translation

What if the user speaks instead of typing? Five speech recognizers were combined with four LLMs and compared with models that translate speech directly. Here every message counts, so mishearing costs points too. Mean penalty; lower is better.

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

- **With GPT-6 Luna, DeepSeek or Gemma 4 26B, every recognizer beats the best direct model.** With Index-Translate, none does.
- **The choice of LLM matters more than the choice of recognizer.**
- **A recognizer on your own GPU is close to the best cloud one.** With GPT-6 Luna, no difference between Cohere 2B and Gemini Transcribe was shown.

**[Full results](experiments/2026-12-speech-to-translation/)**

## Earlier turns and prompt

Four models translated the same messages with and without the earlier turns, with a short and a detailed prompt. The detailed one is the prompt of the ranking, from the chat translation app PuriPuly. Mean penalty; lower is better.

<!-- table:turns-en -->
| Model | Short prompt, message alone | Short prompt, earlier turns | Detailed prompt, message alone | Detailed prompt, earlier turns |
| --- | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash 1017 | 1.53 | 0.68 | 1.54 | 0.66 |
| Gemma 4 26B A4B | 1.29 | 0.74 | 1.62 | 0.79 |
| Index-Translate 35B A3B | 2.52 | 1.35 | 2.60 | 2.11 |
| Gemma 4 E4B QAT Q4_K_XL | 3.67 | 2.13 | 3.84 | 2.58 |
<!-- /table -->

- **The earlier turns help every model.** The gain comes from the messages that cannot be understood without them.
- **The detailed prompt brings no measurable gain.** With the earlier turns, it is worse than the short one for Index-Translate and Gemma 4 E4B.

The app also shows the model its own translations of the user's earlier turns. This was tested with the app's own code and settings, so compare these numbers only with each other:

<!-- table:app-en -->
| Model | As in the app | Short prompt instead | Without the earlier translations |
| --- | ---: | ---: | ---: |
| DeepSeek V4.1 Flash 1017 | 0.69 | 0.69 | 0.65 |
| Gemma 4 26B A4B | 0.74 | 0.62 | 0.79 |
| Index-Translate 35B A3B | 1.67 | 1.25 | 2.11 |
| Gemma 4 E4B QAT Q4_K_XL | 2.28 | 1.99 | 2.26 |
<!-- /table -->

- **The earlier translations help Index-Translate**; for the others, no effect was shown.
- **The short prompt again does as well or better**, but the differences for single models are too small to be certain. Consistency over a long chat was not tested.

**[Full results](experiments/2026-12-context-and-prompt/)**

## How it works

This describes the ranking. The two other experiments use the same messages, answer key and judge.

1. **Messages.** Each of the 216 messages follows one to three earlier turns. In 144 of them, the earlier turns are needed to understand the message; in 72, they mislead. [Dataset](docs/dataset.md)
2. **Translation.** Systems that accept earlier turns receive them. General-purpose LLMs and Index-Translate share one prompt.
3. **Judging.** Claude Opus 5.6 compares each translation with an answer key, without knowing which system wrote it. A slip costs 1 point, a wrong detail 5, and a wrong main point 25.
4. **Ranking.** The score is the mean over 648 pairs of message and language. DeepL lacks 4 translations, so its score covers 644. For systems that listen, only the pairs that they heard well count.

**[The method in detail](docs/methodology.md)**

## Limits

- **No human has checked the scores.** One model judges everything, and no native speaker has reviewed what the answer key accepts in Japanese and Chinese.
- **Small gaps mean little.** Changing only spelling or punctuation changed the verdict in 9% of test cases, by one point each.
- **In the ranking, speech systems are compared on fewer messages**, 44% to 68% of the pairs, and each on its own selection. The speech is synthetic in all experiments.

An earlier ranking by a different judge, GPT-6 Astra, put the 18 systems in both rankings in nearly the same order (rank correlation 0.99).

## Details

| Page | Content |
| --- | --- |
| [Ranking](experiments/2026-12-mqm-v3-21-system/) | Error rates, intervals, tested comparisons, setups and all data |
| [From speech to translation](experiments/2026-12-speech-to-translation/) | All 28 setups, recognition errors, tested comparisons and all data |
| [Earlier turns and prompt](experiments/2026-12-context-and-prompt/) | All conditions, tested comparisons and all data |
| [Method](docs/methodology.md) | Prompts, settings, speech, judging, checks of the judge, statistics and limits |
| [Dataset](docs/dataset.md) | How the messages are built, and where they are |
| [Previous experiments](experiments/README.md) | Earlier rankings, speech pipelines and context effect |

## Check the numbers

Every translation and judgment is published. This recomputes all results without any API key:

```bash
npm ci
npm run results:check
```

## License

Code: MIT. Dataset and results: [CC BY 4.0](data/LICENSE). [Third-party notices](docs/third-party-notices.md)
