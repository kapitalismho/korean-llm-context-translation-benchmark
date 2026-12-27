# Korean Context Translation Benchmark

[한국어](README.ko.md)

How well do translation systems handle Korean chat when the meaning depends on the messages before it? This benchmark translates 216 Korean messages into English, Japanese and Simplified Chinese with 21 systems and counts the errors.

- **GPT-6 Luna is the most accurate system**, overall and in all three languages.
- **The six general-purpose cloud LLMs take the first six places.** The best translation service, Papago, has more than three times the penalty of the last of them.
- **Speech translation is behind.** Even on the messages it heard well, the best system that listens reaches 1.71, against 0.20 for the best system that reads.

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

## How it works

1. **Messages.** Each of the 216 messages follows one to three earlier turns. In 144 of them, the earlier turns are needed to understand the message; in 72, they mislead. [Dataset](docs/dataset.md)
2. **Translation.** Systems that accept earlier turns receive them. General-purpose LLMs and Index-Translate share one prompt.
3. **Judging.** Claude Opus 5.6 compares each translation with an answer key, without knowing which system wrote it. A slip costs 1 point, a wrong detail 5, and a wrong main point 25.
4. **Ranking.** The score is the mean over 648 pairs of message and language. DeepL lacks 4 translations, so its score covers 644. For systems that listen, only the pairs that they heard well count.

**[The method in detail](docs/methodology.md)**

## Limits

- **No human has checked the scores.** One model judges everything, and no native speaker has reviewed what the answer key accepts in Japanese and Chinese.
- **Small gaps mean little.** Changing only spelling or punctuation changed the verdict in 9% of test cases, by one point each.
- **Speech systems are ranked on fewer messages**, 44% to 68% of the pairs, and each on its own selection. The speech is synthetic.

An earlier ranking by a different judge, GPT-6 Astra, put the 18 systems in both rankings in nearly the same order (rank correlation 0.99).

## Next

| Experiment | Question | Status |
| --- | --- | --- |
| Speech to translation | Which is most accurate from speech to translation: a speech recognizer with an LLM, or one model that does both? Mishearing counts. | In progress |
| Effect of context and prompt | How much do the earlier turns help, and how much does a detailed prompt? | In progress |

Earlier versions of both are among the [previous experiments](experiments/README.md). Their scores come from other judges and cannot be compared with the ranking above.

## Details

| Page | Content |
| --- | --- |
| [Full results](experiments/2026-12-mqm-v3-21-system/) | Error rates, intervals, tested comparisons, setups and all data |
| [Method](docs/methodology.md) | Prompts, settings, speech, judging, checks of the judge, statistics and limits |
| [Dataset](docs/dataset.md) | How the messages are built, and where they are |
| [Previous experiments](experiments/README.md) | Earlier rankings, speech pipelines and context effect |

## Check the numbers

Every translation and judgment is published. This recomputes the ranking without any API key:

```bash
npm ci
npm run results:check
```

## License

Code: MIT. Dataset and results: [CC BY 4.0](data/LICENSE). [Third-party notices](docs/third-party-notices.md)
