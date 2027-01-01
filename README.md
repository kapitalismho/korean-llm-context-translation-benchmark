# Korean Context Translation Benchmark

[한국어](README.ko.md)

How well do translation systems handle Korean chat when the meaning depends on the messages before it? This benchmark translates 216 Korean messages into English, Japanese and Simplified Chinese with 21 systems, counts the errors and rates how natural the result sounds. Three more experiments test speech input, the effect of the prompt and the effect of the context.

## Experiment 1: Ranking

![Mean penalty of 21 systems with 95% intervals; lower is better](experiments/2026-12-30-ranking/assets/ranking.svg)

**Penalty** is the mean per translation; lower is better. **Natural** rates the wording alone from 1 to 5; higher is better. The rank depends on the penalty only and is a 95% range.

<!-- table:ranking-en -->
| Rank | System | Type | **Penalty** | EN | JA | ZH | Natural |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | GPT-6 Luna | Cloud model | **0.19** | 0.25 | 0.16 | 0.17 | 4.55 |
| 2–4 | Muse Ember 1.1 | Cloud model | **0.47** | 0.50 | 0.36 | 0.54 | 4.07 |
| 2–4 | DeepSeek V4.1 Flash 1017 | Cloud model | **0.54** | 0.52 | 0.73 | 0.38 | 3.94 |
| 3–5 | DeepSeek V4.1 Flash 1214 | Cloud model | **0.65** | 0.53 | 0.95 | 0.47 | 3.98 |
| 3–5 | Gemma 4 26B A4B | Cloud model | **0.76** | 0.76 | 0.68 | 0.83 | 4.51 |
| 6–7 | Muse Glimmer 1.5 | Cloud model | **1.27** | 1.04 | 1.44 | 1.33 | 3.85 |
| 6–8 | Index-Translate 35B A3B | Cloud model | **1.49** | 1.49 | 1.70 | 1.30 | 4.16 |
| 6–10 | Qwen 3.8 Live † ‡ | Speech translation | **1.71** | 1.73 | 2.02 | 1.40 | 3.53 |
| 8–12 | Gemma 4 E4B QAT Q4_K_XL | Local model | **2.24** | 2.00 | 2.07 | 2.65 | 3.77 |
| 8–12 | Index-Translate 9B | Cloud model | **2.29** | 2.84 | 1.96 | 2.08 | 3.89 |
| 8–12 | HY-MT3 7B Q4_K_M | Local model | **2.29** | 2.69 | 1.86 | 2.33 | 3.26 |
| 9–13 | Gemini 4 Live ‡ | Speech translation | **2.47** | 4.22 | 1.20 | 2.07 | 3.13 |
| 12–14 | Gemini 3.5 Live ‡ | Speech translation | **3.22** | 5.28 | 1.22 | 3.02 | 3.09 |
| 13–14 | PLaMo 3 2B Q4_K_M | Local model | **3.46** | 4.05 | 2.48 | 3.85 | 3.27 |
| 15–17 | Papago † | Translation service | **4.56** | 6.03 | 3.08 | 4.57 | 2.69 |
| 15–17 | VRCLS † | Translation service | **4.63** | 3.68 | 5.46 | 4.75 | 3.05 |
| 15–18 | Soniox † ‡ | Speech translation | **4.81** | 4.65 | 4.22 | 5.59 | 2.58 |
| 17–19 | DeepL † | Translation service | **5.85** | 6.43 | 3.42 | 7.71 | 3.20 |
| 18–21 | PLaMo 3 0.8B Q4_K_M | Local model | **6.54** | 7.48 | 4.69 | 7.46 | 2.78 |
| 18–21 | HY-MT3 1.8B Q4_K_M | Local model | **6.65** | 7.31 | 6.78 | 5.85 | 2.56 |
| 20–21 | Google Translate † | Translation service | **7.45** | 2.86 | 15.13 | 4.37 | 2.53 |
<!-- /table -->

† One translation per message. All other systems translated every message three times, and the penalties are averaged.

‡ Speech input. Only messages heard with at most 5% character errors count.

Compare systems within a language, not languages with each other. **[Full results](experiments/2026-12-30-ranking/)**

## Experiment 2: From speech to translation

What if the user speaks instead of typing? Five speech recognizers were combined with four language models and compared with models that translate speech directly. Here, misheard messages count too. Mean penalty; lower is better.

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

**[Full results](experiments/2026-12-30-speech-to-translation/)**

## Experiment 3: A detailed prompt against a few lines

Nine models in the ranking, from GPT-6 Luna to Index-Translate 9B without Qwen 3.8 Live, use a detailed prompt from the chat translation app PuriPuly. Is it better than a few lines that only ask for a translation? Four models translated a second set of 144 messages with both.

<!-- table:prompt-en -->
| Model | Penalty: short prompt | Penalty: detailed prompt | Natural: short prompt | Natural: detailed prompt |
| --- | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash 1214 | 1.49 | 0.99 | 3.77 | 4.19 |
| Gemma 4 26B A4B | 0.88 | 1.19 | 4.05 | 4.44 |
| Index-Translate 35B A3B | 2.39 | 2.51 | 3.85 | 4.12 |
| Gemma 4 E4B QAT Q4_K_XL | 3.62 | 3.89 | 3.32 | 3.57 |
<!-- /table -->

**[Full results](experiments/2026-12-30-prompt-comparison/)**

## Experiment 4: With and without context

Does context make translations better? The same four models translated 406 real messages, drawn at random from the Korean Ubuntu chat channel, from the message alone and with the three lines before it as context. Mean penalty; lower is better.

<!-- table:context-en -->
| Model | Message alone | With context |
| --- | ---: | ---: |
| DeepSeek V4.1 Flash 1214 | 2.25 | 1.08 |
| Gemma 4 26B A4B | 1.86 | 1.09 |
| Index-Translate 35B A3B | 3.10 | 2.33 |
| Gemma 4 E4B QAT Q4_K_XL | 3.41 | 2.66 |
| **Average** | 2.65 | 1.79 |
<!-- /table -->

Context can also get in the way. To rule out most of the luck, everything was translated three times, and we counted where all three results flipped. The shares are of 4,872 combinations: 406 messages, four models and three languages. A translation is wrong if it has an error of 5 points or more.

<!-- table:context-changes-en -->
- **5.2%** were wrong all three times without context, and right all three times with it.
- **1.3%** were right all three times without context, and wrong all three times with it.
<!-- /table -->

The share that got worse may be too high. A native speaker of Korean checked five cases of each kind, and agreed with four that were judged better but only one that was judged worse. Answers of fewer than five characters and voice chat were not tested.

**[Full results](experiments/2026-12-31-context-in-real-chat/)**

## How it works

1. **Messages.** Each of the 216 messages follows one to three earlier turns, its context. In 144 of them, the context is needed to understand the message; in 72, it misleads. [Dataset](docs/dataset.md)
2. **Translation.** Systems that accept context receive it. Nine models, from GPT-6 Luna to Index-Translate 9B without Qwen 3.8 Live, were called by PuriPuly's own code. These models also see their own translations of what the user said before.
3. **Accuracy.** Claude Opus 5.6 compares each translation with an answer key, without knowing which system wrote it. A slip costs 1 point, a wrong detail 5, and a wrong main point 25. The score is the mean over 648 pairs of message and language.
4. **Naturalness.** In separate sessions, the same model rates only the wording, without knowing the system. The rules were adjusted to the judgment of the maintainer, a native speaker of Korean. Of 29 answers compared after that, 20 were the same, in 6 one side saw a tie, and in only 3 the two chose opposite translations. This was done with translations from English into Korean. [Details](docs/methodology.md#comparison-with-a-person)

**[The method in detail](docs/methodology.md)**

## Limits

- **A person has checked only a small part:** the naturalness comparison above and ten cases in experiment 4. One model gives all the scores, and no native speaker has reviewed the Japanese and Chinese translations or what the answer key accepts. GPT-6.3 Astra, a judge from another vendor, put the systems in nearly the same order of naturalness.
- **Small gaps mean little.** Changing only spelling or punctuation changed the verdict in 7.5% of test cases, by one point each.
- **The prompt was chosen with some of these messages.** On the second set of 144 messages, the nine models came out in nearly the same order.
- **The systems were collected on different dates**, some of them in September 2026.

## Details

| Page | Content |
| --- | --- |
| [Experiment 1: Ranking](experiments/2026-12-30-ranking/) | Error rates, intervals, the second set of messages, tested comparisons, setups and all data |
| [Experiment 2: From speech to translation](experiments/2026-12-30-speech-to-translation/) | All 28 setups, recognition errors, tested comparisons and all data |
| [Experiment 3: Prompt](experiments/2026-12-30-prompt-comparison/) | Accuracy and naturalness by language and model, and all data |
| [Experiment 4: Context](experiments/2026-12-31-context-in-real-chat/) | Results by language and model, translations that got better or worse, examples and all data |
| [Method](docs/methodology.md) | Prompts, settings, speech, judging, checks of the judge, statistics and limits |
| [Dataset](docs/dataset.md) | How the messages are built, and where they are |
| [All experiments](experiments/README.md) | Also the older ones |

## Check the numbers

Every translation and judgment is published. This recomputes all results without any API key:

```bash
npm ci
npm run results:check
```

## License

Code: MIT. Dataset and results: [CC BY 4.0](data/LICENSE). [Third-party notices](docs/third-party-notices.md)
