# A detailed prompt against a few lines

Does a detailed prompt make translations more natural than a few lines of instructions, without making them less accurate? Four models translated the same messages with both. Judged on December 30, 2026.

- **Detailed:** the [prompt](../2026-12-30-ranking/inputs/prompts/puripuly.md) of the chat translation app PuriPuly, which the [ranking](../2026-12-30-ranking/) uses too. It asks for natural spoken language and explains how to use the conversation.
- **Short:** a [few lines](inputs/prompts/short.md) that explain the format and ask for the translation only.

Everything else is the same: the app's code built every request, with the earlier turns and the model's own translations of the user's turns.

## Results

The main result comes from a [second set of 144 messages](../../docs/dataset.md#second-set) that was never used for writing a prompt. Lower penalties and higher naturalness ratings (1 to 5) are better.

<!-- table:prompt-en -->
| Model | Penalty: short prompt | Penalty: detailed prompt | Natural: short prompt | Natural: detailed prompt |
| --- | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash 1214 | 1.49 | 0.99 | 3.77 | 4.19 |
| Gemma 4 26B A4B | 0.88 | 1.19 | 4.05 | 4.44 |
| Index-Translate 35B A3B | 2.39 | 2.51 | 3.85 | 4.12 |
| Gemma 4 E4B QAT Q4_K_XL | 3.62 | 3.89 | 3.32 | 3.57 |
<!-- /table -->

- **The detailed prompt sounds more natural** for all four models and in all three languages.
- **No difference in overall accuracy was shown.** 73% of the translations are free of errors with either prompt.
- **In Japanese, it makes politeness errors more common.** Index-Translate and Gemma 4 E4B often turn polite Korean into casual Japanese.
- **DeepSeek tends to gain in both respects, the other three to lose a little accuracy.** This grouping was made after the results were known.

## Detailed prompt minus short prompt

A negative penalty and a positive preference speak for the detailed prompt. The preference comes from seeing both translations side by side: 1 means that the detailed prompt always sounds clearly more natural, -1 the opposite. In brackets: 95% intervals.

<!-- table:differences -->
|  | Penalty | Which sounds more natural |
| --- | ---: | ---: |
| **All** | +0.05 (-0.25 to 0.36) | +0.19 (0.16 to 0.21) |
| English | -0.41 (-0.87 to 0.05) | +0.21 (0.17 to 0.25) |
| Japanese | +0.38 (0.03 to 0.73) | +0.13 (0.09 to 0.18) |
| Chinese | +0.17 (-0.23 to 0.60) | +0.22 (0.18 to 0.26) |
| DeepSeek V4.1 Flash 1214 | -0.50 (-1.08 to 0.03) | +0.23 (0.19 to 0.27) |
| Gemma 4 26B A4B | +0.31 (-0.07 to 0.79) | +0.21 (0.17 to 0.26) |
| Index-Translate 35B A3B | +0.12 (-0.35 to 0.55) | +0.17 (0.13 to 0.21) |
| Gemma 4 E4B QAT Q4_K_XL | +0.27 (-0.35 to 0.87) | +0.12 (0.07 to 0.18) |
<!-- /table -->

The interval for accuracy is wide. A loss or gain of up to about 0.3 points cannot be ruled out.

How often each prompt sounded more natural:

<!-- table:preferences -->
| More natural | 144 messages | 216 messages |
| --- | ---: | ---: |
| Detailed prompt | 48% | 61% |
| No difference | 36% | 24% |
| Short prompt | 16% | 15% |
<!-- /table -->

One message has a visible effect. In "처음으로 잠수해 봤는데", the speaker went diving, but an earlier turn says that a boyfriend "잠수 탔어", which means that he stopped answering. The detailed prompt often made the models carry that meaning over.

## Accuracy in detail

<!-- table:errors -->
| Per 100 translations | Short prompt | Detailed prompt |
| --- | ---: | ---: |
| Critical errors | 5.7 | 5.6 |
| Errors of 5 points | 10.4 | 12.5 |
| Errors of 1 point | 14.3 | 13.0 |
| Translations with an error of 5 points or more | 14.8 | 16.0 |
| Translations without any error | 73.1 | 73.0 |
<!-- /table -->

Politeness into Japanese: how many of the messages that end politely lost their politeness, by an error of 5 points or more:

<!-- table:politeness -->
| Model | Short prompt | Detailed prompt |
| --- | ---: | ---: |
| DeepSeek V4.1 Flash 1214 | 0 of 50 | 0 of 50 |
| Gemma 4 26B A4B | 0 of 50 | 1 of 50 |
| Index-Translate 35B A3B | 1 of 50 | 10 of 50 |
| Gemma 4 E4B QAT Q4_K_XL | 7 of 50 | 24 of 50 |
<!-- /table -->

No such rise was found in English and Chinese.

## Naturalness in detail

After the main result was known, every translation was also rated on its own, from 1 to 5, by two judges from different vendors:

<!-- table:ratings -->
|  | Claude Opus 5.6: short | detailed | difference | GPT-6.3 Astra: short | detailed | difference |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **All** | 3.75 | 4.08 | +0.33 (0.28 to 0.38) | 4.17 | 4.40 | +0.23 (0.19 to 0.28) |
| English | 3.87 | 4.23 | +0.36 (0.28 to 0.44) | 4.20 | 4.47 | +0.27 (0.20 to 0.34) |
| Japanese | 3.66 | 3.95 | +0.29 (0.21 to 0.37) | 4.14 | 4.32 | +0.18 (0.11 to 0.26) |
| Chinese | 3.71 | 4.05 | +0.34 (0.27 to 0.41) | 4.17 | 4.42 | +0.25 (0.17 to 0.32) |
| DeepSeek V4.1 Flash 1214 | 3.77 | 4.19 | +0.41 (0.32 to 0.50) | 4.17 | 4.48 | +0.31 (0.22 to 0.38) |
| Gemma 4 26B A4B | 4.05 | 4.44 | +0.39 (0.31 to 0.47) | 4.42 | 4.65 | +0.23 (0.16 to 0.30) |
| Index-Translate 35B A3B | 3.85 | 4.12 | +0.26 (0.18 to 0.35) | 4.27 | 4.48 | +0.21 (0.13 to 0.28) |
| Gemma 4 E4B QAT Q4_K_XL | 3.32 | 3.57 | +0.25 (0.16 to 0.35) | 3.82 | 4.01 | +0.19 (0.09 to 0.29) |
<!-- /table -->

<!-- table:rating-shares -->
| Share of the translations | Claude Opus 5.6: short | detailed | GPT-6.3 Astra: short | detailed |
| --- | ---: | ---: | ---: | ---: |
| 3 or lower: stiff or odd | 35.8% | 23.4% | 23.8% | 16.0% |
| 5: nobody would notice it is a translation | 20.9% | 38.1% | 45.8% | 60.6% |
<!-- /table -->

Putting both measures together: the share of translations that have no error of 5 points or more **and** are rated 4 or 5 by Claude Opus 5.6. This measure was also chosen afterwards.

<!-- table:usable -->
|  | Short prompt | Detailed prompt | Difference in points |
| --- | ---: | ---: | ---: |
| **All** | 57.5% | 68.1% | +10.6 (+8.1 to +13.1) |
| DeepSeek V4.1 Flash 1214 | 61.1% | 77.8% | +16.7 (+12.5 to +20.8) |
| Gemma 4 26B A4B | 73.1% | 83.1% | +10.0 (+5.6 to +14.4) |
| Index-Translate 35B A3B | 58.3% | 67.1% | +8.8 (+3.9 to +13.7) |
| Gemma 4 E4B QAT Q4_K_XL | 37.3% | 44.2% | +6.9 (+2.3 to +11.6) |
<!-- /table -->

## On the 216 messages of the ranking

For reference only, because English translations of these messages were used to choose the detailed prompt. Three translations each for accuracy, the first one for naturalness.

<!-- table:differences-benchmark -->
|  | Penalty | Which sounds more natural |
| --- | ---: | ---: |
| **All** | +0.13 (0.01 to 0.26) | +0.30 (0.28 to 0.33) |
| English | +0.06 (-0.15 to 0.29) | +0.33 (0.29 to 0.36) |
| Japanese | +0.04 (-0.11 to 0.20) | +0.31 (0.27 to 0.35) |
| Chinese | +0.28 (0.08 to 0.50) | +0.28 (0.24 to 0.32) |
| DeepSeek V4.1 Flash 1214 | -0.12 (-0.31 to 0.07) | +0.32 (0.28 to 0.36) |
| Gemma 4 26B A4B | +0.14 (-0.05 to 0.36) | +0.37 (0.33 to 0.40) |
| Index-Translate 35B A3B | +0.25 (-0.02 to 0.51) | +0.30 (0.26 to 0.34) |
| Gemma 4 E4B QAT Q4_K_XL | +0.25 (-0.03 to 0.50) | +0.23 (0.19 to 0.28) |
<!-- /table -->

<!-- table:errors-benchmark -->
| Per 100 translations | Short prompt | Detailed prompt |
| --- | ---: | ---: |
| Critical errors | 1.6 | 2.0 |
| Errors of 5 points | 10.6 | 11.9 |
| Errors of 1 point | 22.2 | 19.0 |
| Translations with an error of 5 points or more | 11.4 | 13.1 |
| Translations without any error | 70.3 | 71.6 |
<!-- /table -->

Here the detailed prompt has a slightly higher penalty overall. The translations with the short prompt are from December 27 for all models but DeepSeek, everything else from December 30.

## Checks

The judge of naturalness first had to pass a test with known answers, and every deck hid four of those pairs. A deck with a wrong answer went to a new session.

<!-- table:checks -->
| Check | Cases | Result |
| --- | ---: | ---: |
| Stiff version of a translation recognized as less natural | 60 | 100.0% |
| Two equally natural translations called equal | 30 | 90.0% |
| Pairs judged twice in opposite order with opposite verdicts | 404 | 5.0% |
| GPT-6.3 Astra on the same side, where both judges chose one | 300 | 93.0% |
| Mean preference for the detailed prompt by Claude Opus 5.6 and by GPT-6.3 Astra | 300 | +0.20 and +0.19 |
<!-- /table -->

The checks of the accuracy judge are on the [ranking page](../2026-12-30-ranking/#judge-checks).

## Limits

- One model wrote the second set of messages and judged everything. No native speaker has checked how natural the Japanese and Chinese translations are.
- The rules for naturalness were compared with the maintainer's own judgment, on translations from English into Korean: of 29 answers, 20 were the same, in 6 one side saw a tie, and only 3 were opposite. [Details](../../docs/methodology.md#comparison-with-a-person)
- The results by language and model look at many numbers at once, so a single one may be chance.
- Each conversation ends with one judged message. Whether tone and names stay consistent over a long chat was not tested.
- No pass mark was set for the prompt. The plan first had one, and it was dropped before any score was seen.

## Files

| File | Content |
| --- | --- |
| [`evidence/translations.jsonl`](evidence/translations.jsonl) | The translations with the short prompt. Messages whose name starts with `vc-` belong to the second set |
| [`evidence/earlier-turns.jsonl`](evidence/earlier-turns.jsonl) | Their translations of the user's earlier turns. `turn` counts from 0 |
| [`evidence/judgments.jsonl`](evidence/judgments.jsonl) | The problems found in each distinct translation |
| [`evidence/naturalness-pairs.jsonl`](evidence/naturalness-pairs.jsonl) | Which of two translations sounds more natural. `score` is from the side of `x` |
| [`evidence/naturalness-ratings.jsonl`](evidence/naturalness-ratings.jsonl) | The ratings from 1 to 5 by both judges |
| [`inputs/`](inputs/) | The short prompt, the instructions for comparing pairs, and the pairs with known answers |
| [`reports/results.json`](reports/results.json) | All computed numbers |
| [`study.json`](study.json) | Models and collection runs |

The translations with the detailed prompt are in the [ranking](../2026-12-30-ranking/), and the instructions for the ratings are in its [`inputs/`](../2026-12-30-ranking/inputs/rating-prompt.md). `npm run results:check` recomputes every number.
