# Method

How the [current ranking](../experiments/2026-12-mqm-v3-21-system/) was made: what was translated, how each system was run, how the translations were judged, and how the ranking was computed. The experiments [from speech to translation](../experiments/2026-12-speech-to-translation/) and on [earlier turns and prompt](../experiments/2026-12-context-and-prompt/) use the same messages, answer key and judge; [what differs](#the-other-two-experiments) is described below.

- [Messages](#messages)
- [Translation](#translation)
- [Speech](#speech)
- [Judging](#judging)
- [Checking the judge](#checking-the-judge)
- [Scores and ranks](#scores-and-ranks)
- [The other two experiments](#the-other-two-experiments)
- [Limits](#limits)

## Messages

The benchmark has 216 Korean chat messages. Each follows one to three earlier turns, 72 messages for each number of turns. In half of them all turns are the user's own; in the other half the other person speaks too.

- **144 messages need the earlier turns.** For example, the subject is missing, or the politeness was set earlier.
- **72 messages do not**, and the earlier turns are irrelevant or misleading.

Systems translate only the last message, into English, Japanese and Simplified Chinese. That makes 648 pairs of message and language for each system. The [dataset page](dataset.md) lists the fields and files.

## Translation

### Draws

Fifteen systems translated all 648 pairs three times on December 26 and 27, 2026. All three translations count; the best one is never picked.

Six systems are hard to run again, so one earlier translation was used. They are marked † in the tables:

| System | Collected |
| --- | --- |
| Google Translate, DeepL, Papago | Before October 8, 2026 |
| Qwen 3.8 Live, Soniox | September 27, 2026 |
| VRCLS | November 9, 2026 |

### Prompt and earlier turns

**The six cloud LLMs, Gemma 4 E4B and the two Index-Translate models share one prompt.** It is the [prompt](../experiments/2026-12-mqm-v3-21-system/inputs/prompts/shared.md) that the chat translation app PuriPuly used on December 22, 2026, with a few [rules for each target language](../experiments/2026-12-mqm-v3-21-system/inputs/prompts/rules/). The earlier turns and the message are sent like this:

```text
<context>
- [self] "어제 오프라인 매장 가서 여름용 샌들이랑 슬리퍼 샀어."
</context>

<input>
근데 재고가 없대서 결국 집으로 다 배송시켜달라고 했지 뭐.
</input>
```

The app also shows the model its own translations of the earlier turns when they are ready. The benchmark does not, so its scores are not those of the app. The app also uses a separate prompt for GPT-6 Luna and a temperature of 0.6 for the models it calls through OpenRouter and for Gemma 4 E4B. [Another experiment](../experiments/2026-12-context-and-prompt/#part-2-as-the-app-does-it) translates the way the app does.

The other systems were used the way they are meant to be:

| System | What it receives |
| --- | --- |
| PLaMo 3 | The message and the text of the earlier turns, in the model's own format |
| HY-MT3 | The message alone, with the [prompt from its model card](../experiments/2026-12-mqm-v3-21-system/inputs/prompts/hy-mt3.md) |
| DeepL | The message, with the earlier turns in the API's context field |
| Papago, VRCLS, Google Translate | The message alone |
| Gemini Live, Qwen Live, Soniox | The conversation as speech; see [below](#speech) |

So the ranking compares systems as they can be used, not models under identical conditions. A system that takes no earlier turns can only guess what they would have made clear.

### Settings

- **Reasoning** was off where the model allows it: GPT-6 Luna at effort none, both DeepSeek models with thinking off. Muse Ember ran at effort minimal and Muse Glimmer at low.
- **Sampling** used the provider's defaults for the cloud LLMs, and temperature 1 for Gemma 4 E4B. Index-Translate and PLaMo 3 ran at temperature 0. HY-MT3 used the values of its model card: temperature 0.7, top-p 0.6, top-k 20, repetition penalty 1.05.
- **Hosting:** DeepSeek and Gemma 4 26B A4B ran on DeepInfra at fp8 through OpenRouter. Index-Translate ran on its developer's free API. Local models ran in llama.cpp with the quantization in their name.

The [setup table](../experiments/2026-12-mqm-v3-21-system/#setup) lists the model and deployment of every system.

### Failed and empty translations

A failed call was repeated, at most three times for the text systems. A translation that arrived was kept, even if it was bad or still in Korean.

DeepL lacks 4 of its 648 translations and Soniox 5. These are missing, not wrong. Each score is the mean over the translations that exist, so DeepL's covers 644 pairs and the other systems that read have all 648.

An empty translation counts 25 points, because the user gets nothing. There is one, from Gemini 4 Live. It counts only in the scores [on all messages](../experiments/2026-12-mqm-v3-21-system/#speech-systems-on-all-messages), because nothing was heard either. Sessions of Gemini 3.5 Live that gave no translation were repeated instead.

## Speech

Gemini Live, Qwen Live and Soniox listen to the conversation instead of reading it.

- **Audio:** all 648 turns were spoken once by a speech synthesis model, Qwen3-TTS 0.6B, with one voice for the user and another for the other person. That gives 1.7 hours of 16 kHz mono audio. Every system heard the same files.
- **Sessions:** each message and language had its own session. The earlier turns of both speakers and then the message were streamed at the speed of speech. Only the translation of the last message was judged.
- **Instructions:** all systems were told the target language. Gemini 4 Live and Soniox were also told that the speech is Korean.
- **Scoring:** the judge compares the translation with the original text. A misheard word therefore costs as much as a mistranslated one.
- **Recognition limit:** the other systems read the message without errors. To compare translation with translation, the ranking counts a speech system's translation only if the system heard that message with a character error rate of at most 5%.

The character error rate is the number of character edits between what the system heard and the original message, divided by the length of the original. Spaces and punctuation count as characters. The [recognized texts](../experiments/2026-12-mqm-v3-21-system/evidence/recognition.jsonl) are published.

The limit has side effects. Each speech system keeps its own selection of messages, 44% to 68% of the pairs, and errors in hearing the earlier turns are not covered. It was also used in earlier rankings of this benchmark, but it was added to this one after the scores were known. The [scores on all messages](../experiments/2026-12-mqm-v3-21-system/#speech-systems-on-all-messages) are published too.

The translated text was judged, not the translated speech.

Four of the 648 audio files were badly generated. Three hold earlier turns, and one holds a message that is scored.

## Judging

### Answer key

The [answer key](../experiments/2026-12-mqm-v3-21-system/inputs/answer-key.json) says what each message must convey, as one or more meaning points. It also lists unusual readings and wordings that are right. It is the same for all three languages, because it describes meaning, not wording.

Language models wrote the key without seeing any system's translation. After a trial run, eight doubtful messages were reviewed again by three models that saw neither system names nor scores. Two messages gained one more accepted reading. This was done before the new translations were judged.

### Penalties

The judge lists every problem in a translation and gives each a penalty. The penalties of one translation are added up.

| Penalty | Meaning |
| ---: | --- |
| 1 | The meaning is intact, but there is a small slip, such as awkward wording or a grammar mistake |
| 5 | A detail is wrong, missing or added, or the politeness does not fit the relationship |
| 25 | The main point is wrong or missing, or the text cannot be understood |

The [full instructions](../experiments/2026-12-mqm-v3-21-system/inputs/judge-prompt.md) say where each level begins, with examples in all three languages.

### Example

The message in the box above has two meaning points: the speaker ended up asking the store to deliver everything (P1), because the store said the items were out of stock (P2).

| Translation | Penalty | Reason |
| --- | ---: | --- |
| But they said they were out of stock, so I ended up having everything delivered to my house. | 0 | |
| But the stock was out, so I ended up having it all shipped home. | 1 | "The stock was out" is not natural English |
| But they said they had plenty in stock, so I ended up asking them to ship everything to my house. | 5 | The reason (P2) is reversed, but the main point is right |

### Procedure

- **Judge:** Claude Opus 5.6 at high effort. None of the ranked systems comes from its maker.
- **Blind:** the judge sees the conversation, the answer key entry and the translation, but not which system wrote it. Identical translations are judged once and share the result.
- **Decks:** translations are dealt into decks of about 48, with languages and systems spread evenly. A deck never holds two translations of the same message. Each deck goes to a new session of the judge without tools or memory.
- **Hidden test items:** every deck has six translations with a known verdict. Three contain a planted error, one belongs to another message, and two are correct. If the judge gets any of them wrong, the whole deck is thrown away and judged again.
- **Unusable answers:** a judgment that quotes words that are not in the translation is rejected and requested again.

Each translation was judged once, by one model. There is no second opinion.

## Checking the judge

[482 test translations](../experiments/2026-12-mqm-v3-21-system/inputs/probes.json) with known answers were judged as well:

- **Planted errors:** a correct translation with one part changed. The judge has to report a problem at that place.
- **Confirmed errors:** a correct translation with one new error, whose severity a model from another vendor confirmed. The score should rise by exactly what that error is worth.
- **Correct translations**, many of them free. They should lose no points.
- **Translations of another message.** They should be rejected.
- **Harmless changes** in spelling or punctuation. The verdict should stay the same.

The judge had to pass all but the last check before it judged the systems. [Results of the checks](../experiments/2026-12-mqm-v3-21-system/#judge-checks)

## Scores and ranks

1. **Pair:** the penalties of a system's translations for one message and language are averaged over its draws.
2. **System:** its score is the mean over all of its pairs: 648, or 644 for DeepL. For a speech system, only the pairs that it [heard well](#speech) count.
3. **Language:** the score for one language is the same mean over the pairs in that language.
4. **95% intervals and rank ranges:** the 216 messages are resampled 2,000 times, and scores and ranks are computed each time. The table shows the range that holds 95% of the results. Whole messages are resampled because the three translations of one message are not independent.
5. **Planned comparisons:** some pairs of systems were chosen for testing before their scores were known. Their p values are corrected for testing several pairs (Holm). All other comparisons are descriptive.

The intervals cover the choice of messages and the luck of single translations. They do not cover errors that the judge makes consistently.

## The other two experiments

Both score all 648 pairs of message and language, without the recognition limit. Their translations were judged in runs of their own, with the same instructions and hidden test items. Judgments of the ranking were reused for identical translations. Intervals and p values are computed as above.

### Speech recognizer and LLM

- **Recognition:** five recognizers transcribed the [same audio](#speech), each turn separately and once. They ran with the speech recognition code of PuriPuly.
- **Translation:** four LLMs received the recognized message and the recognized earlier turns, with the prompt and settings of the ranking. Each translated every message three times.
- **Difference to the direct models:** those heard the whole conversation in one stream, and Qwen and Soniox translated it only once.

### Earlier turns and prompt

The first part compares the prompt of the ranking with a [short one](../experiments/2026-12-context-and-prompt/inputs/prompts/short.md), with and without the earlier turns. Without them, the `<context>` block is left out.

In the second part, the code of PuriPuly builds the requests. The app translates the conversation turn by turn and adds its translation to each earlier turn of the user:

```text
<context>
- [self] "어제 오프라인 매장 가서 여름용 샌들이랑 슬리퍼 샀어." => "I went to an offline store yesterday and bought summer sandals and slippers."
</context>
```

Every model received its own translations. The [experiment page](../experiments/2026-12-context-and-prompt/#setup) lists the settings and the two differences to the app.

## Limits

- **No human checked the scores.** Whether people would rank the systems the same way is unknown. Language models also wrote the answer key and the test translations, and no native speaker has reviewed what they accept in Japanese and Chinese.
- **Small differences are unreliable.** The judge sometimes gives the same slip 1 point in one translation and none in another. In an analysis of 20 of the systems, making such penalties equal only swapped DeepSeek V4.1 Flash 1017 and Muse Ember 1.1.
- **A wrong digit can slip through.** The judge missed "100%" in place of "1000%" several times.
- **The messages are written for the benchmark** and meant to be hard. Everyday chat is easier.
- **Services change.** The scores describe the systems on the dates above.
- **Speed and price are not compared.**
