# Korean Context Translation Benchmark

[한국어](README.ko.md)

How well do translation systems handle Korean chat when the meaning depends on the messages before it? This benchmark translates 216 Korean messages into English, Japanese and Simplified Chinese with 21 systems, counts the errors and rates how natural the result sounds. Two more experiments test speech input and the effect of the prompt.

- **GPT-6 Luna is the most accurate system**, overall and in all three languages. It also has the highest rating for natural wording, just ahead of Gemma 4 26B.
- **The nine models that follow a detailed prompt take the first nine places.** The best translation service, Papago, has twice the penalty of the last of them.
- **For speech, a recognizer with a good language model beats a model that translates speech directly.** The best pair has a penalty of 0.54, the best direct model 2.58.
- **A detailed prompt makes the translations sound more natural.** Compared with a few lines of instructions, no difference in overall accuracy was shown.

## Ranking

![Mean penalty of 21 systems with 95% intervals; lower is better](experiments/2026-12-30-ranking/assets/ranking.svg)

**Penalty** is the mean per translation; lower is better. **Natural** rates the wording alone from 1 to 5; higher is better. The rank depends on the penalty only and is a 95% range: **where ranges overlap, the order is not certain.**

<!-- table:ranking-en -->
| Rank | System | Type | **Penalty** | EN | JA | ZH | Natural |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | GPT-6 Luna | Cloud model | **0.19** | 0.25 | 0.16 | 0.17 | 4.55 |
| 2–4 | Muse Ember 1.1 | Cloud model | **0.47** | 0.50 | 0.36 | 0.54 | 4.07 |
| 2–4 | DeepSeek V4.1 Flash 1017 | Cloud model | **0.54** | 0.52 | 0.73 | 0.38 | 3.94 |
| 3–5 | DeepSeek V4.1 Flash 1214 | Cloud model | **0.65** | 0.53 | 0.95 | 0.47 | 3.98 |
| 3–5 | Gemma 4 26B A4B | Cloud model | **0.76** | 0.76 | 0.68 | 0.83 | 4.51 |
| 6–7 | Muse Glimmer 1.5 | Cloud model | **1.27** | 1.04 | 1.44 | 1.33 | 3.85 |
| 6–7 | Index-Translate 35B A3B | Cloud model | **1.49** | 1.49 | 1.70 | 1.30 | 4.16 |
| 8–10 | Gemma 4 E4B QAT Q4_K_XL | Local model | **2.24** | 2.00 | 2.07 | 2.65 | 3.77 |
| 8–10 | Index-Translate 9B | Cloud model | **2.29** | 2.84 | 1.96 | 2.08 | 3.89 |
| 8–12 | Qwen 3.8 Live † ‡ | Speech translation | **2.69** | 2.67 | 2.84 | 2.56 | 3.35 |
| 10–12 | HY-MT3 7B Q8_0 | Local model | **3.04** | 4.10 | 1.95 | 3.05 | 3.00 |
| 11–13 | PLaMo 3 2B Q4_K_M | Local model | **3.46** | 4.05 | 2.48 | 3.85 | 3.27 |
| 12–14 | Gemini 4 Live ‡ | Speech translation | **3.72** | 5.47 | 2.68 | 3.02 | 2.98 |
| 14–16 | Papago † | Translation service | **4.56** | 6.03 | 3.08 | 4.57 | 2.69 |
| 14–16 | VRCLS † | Translation service | **4.63** | 3.68 | 5.46 | 4.75 | 3.05 |
| 14–16 | Gemini 3.5 Live ‡ | Speech translation | **4.85** | 7.02 | 3.13 | 4.40 | 2.89 |
| 16–19 | DeepL † | Translation service | **5.85** | 6.43 | 3.42 | 7.71 | 3.20 |
| 17–20 | PLaMo 3 0.8B Q4_K_M | Local model | **6.54** | 7.48 | 4.69 | 7.46 | 2.78 |
| 17–21 | HY-MT3 1.8B Q8_0 | Local model | **6.80** | 8.45 | 5.75 | 6.19 | 2.47 |
| 18–21 | Soniox † ‡ | Speech translation | **7.09** | 7.67 | 5.53 | 8.07 | 2.35 |
| 19–21 | Google Translate † | Translation service | **7.45** | 2.86 | 15.13 | 4.37 | 2.53 |
<!-- /table -->

† One translation per message. All other systems translated every message three times, and the penalties are averaged.

‡ Hears the conversation instead of reading it, so mishearing costs points too.

Compare systems within a language, not languages with each other. **[Full results](experiments/2026-12-30-ranking/)**

## From speech to translation

What if the user speaks instead of typing? Five speech recognizers were combined with four language models and compared with models that translate speech directly. Mean penalty; lower is better.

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

- **With GPT-6 Luna, DeepSeek or Gemma 4 26B, every recognizer beats the best direct model.** With Index-Translate, three of the five do.
- **The choice of language model matters more than the choice of recognizer.**
- **A recognizer on your own GPU keeps up with the best cloud one.** No difference between Cohere 2B and Gemini Transcribe was shown.
- **Without a GPU, TinyASR is an option.** Its mean penalty is 0.29 points higher than that of Cohere 2B, but this difference is not certain.

The scores of the direct models differ slightly from the ranking, because four broken recordings were replaced. The speech is clean and synthetic, so a noisy call may give another order. **[Full results](experiments/2026-12-30-speech-to-translation/)**

## A detailed prompt against a few lines

The nine models at the top of the ranking use a detailed prompt from the chat translation app PuriPuly. Is it better than a few lines that only ask for a translation? Four models translated a second set of 144 messages with both.

<!-- table:prompt-en -->
| Model | Penalty: short prompt | Penalty: detailed prompt | Natural: short prompt | Natural: detailed prompt |
| --- | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash 1214 | 1.49 | 0.99 | 3.77 | 4.19 |
| Gemma 4 26B A4B | 0.88 | 1.19 | 4.05 | 4.44 |
| Index-Translate 35B A3B | 2.39 | 2.51 | 3.85 | 4.12 |
| Gemma 4 E4B QAT Q4_K_XL | 3.62 | 3.89 | 3.32 | 3.57 |
<!-- /table -->

- **The detailed prompt sounds more natural** with all four models and in all three languages.
- **No difference in overall accuracy was shown.** 73% of the translations are free of errors with either prompt.
- **In Japanese, it causes more politeness errors**, mostly with Index-Translate and Gemma 4 E4B.

**[Full results](experiments/2026-12-30-prompt-comparison/)**

The conversation itself helps too. In a [separate experiment](experiments/2026-12-context-and-prompt/) with an older version of the prompt, the penalty of four models was 19% to 57% lower with the earlier turns than without them.

## How it works

1. **Messages.** Each of the 216 messages follows one to three earlier turns. In 144 of them, the earlier turns are needed to understand the message; in 72, they mislead. [Dataset](docs/dataset.md)
2. **Translation.** Systems that accept earlier turns receive them. The nine models with a prompt were called by PuriPuly's own code. They also see their own translations of what the user said before.
3. **Accuracy.** Claude Opus 5.6 compares each translation with an answer key, without knowing which system wrote it. A slip costs 1 point, a wrong detail 5, and a wrong main point 25. The score is the mean over 648 pairs of message and language.
4. **Naturalness.** In separate sessions, the same model rates only the wording, without knowing the system.

**[The method in detail](docs/methodology.md)**

## Limits

- **No human has checked the scores.** One model judges everything, and no native speaker has reviewed the Japanese and Chinese translations or what the answer key accepts. GPT-6 Astra, a judge from another vendor, put the systems in nearly the same order of naturalness.
- **Small gaps mean little.** Changing only spelling or punctuation changed the verdict in 7.5% of test cases, by one point each.
- **The prompt was chosen with some of these messages.** On the second set of 144 messages, the nine models came out in nearly the same order.
- **The systems were collected on different dates**, some of them in September 2026.

## Details

| Page | Content |
| --- | --- |
| [Ranking](experiments/2026-12-30-ranking/) | Error rates, intervals, the second set of messages, tested comparisons, setups and all data |
| [From speech to translation](experiments/2026-12-30-speech-to-translation/) | All 28 setups, recognition errors, tested comparisons and all data |
| [Prompt](experiments/2026-12-30-prompt-comparison/) | Accuracy and naturalness by language and model, and all data |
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
