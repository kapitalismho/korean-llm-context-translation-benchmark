# Method

How the [ranking](../experiments/2026-12-30-ranking/) was made: what was translated, how each system was run, how the translations were judged, and how the ranking was computed. The other three experiments, [from speech to translation](../experiments/2026-12-30-speech-to-translation/), [a detailed prompt against a few lines](../experiments/2026-12-30-prompt-comparison/) and [with and without context](../experiments/2026-12-31-context-in-real-chat/), build on it. [What differs](#the-other-experiments) is described below.

- [Messages](#messages)
- [Translation](#translation)
- [Speech](#speech)
- [Judging accuracy](#judging)
- [Judging naturalness](#judging-naturalness)
- [Checking the judge](#checking-the-judge)
- [Scores and ranks](#scores-and-ranks)
- [The other experiments](#the-other-experiments)
- [Limits](#limits)
- [First round](#first-round)

## Messages

The benchmark has 216 Korean chat messages. Each follows one to three earlier turns, 72 messages for each number of turns. In half of them all turns are the user's own; in the other half the other person speaks too.

- **144 messages need the earlier turns.** For example, the subject is missing, or the politeness was set earlier.
- **72 messages do not**, and the earlier turns are irrelevant or misleading.

Systems translate only the last message, into English, Japanese and Simplified Chinese. That makes 648 pairs of message and language for each system.

A [second set of 144 messages](dataset.md#second-set) checks results on messages that were never used for writing a prompt. Its scores are always shown apart from the 216.

The [dataset page](dataset.md) lists the fields and files.

## Translation

### Draws

Fifteen systems translated all 648 pairs three times. All three translations count; the best one is never picked. Six systems are hard to run again, so one earlier translation was used. They are marked † in the tables.

| System | Translations | Collected |
| --- | ---: | --- |
| The nine models with the detailed prompt | 3 | December 30, 2026 |
| HY-MT3 | 3 | December 31, 2026 |
| PLaMo 3, Gemini 4 Live, Gemini 3.5 Live | 3 | December 26 and 27, 2026 |
| VRCLS † | 1 | November 9, 2026 |
| Google Translate, DeepL, Papago † | 1 | Before October 8, 2026 |
| Qwen 3.8 Live, Soniox † | 1 | September 27, 2026 |

The nine models also translated the second set of messages once.

### Prompt and earlier turns

**The six cloud LLMs, Gemma 4 E4B and the two Index-Translate models share one prompt.** It is the general [prompt](../experiments/2026-12-30-ranking/inputs/prompts/puripuly.md) of the chat translation app PuriPuly, as of December 30, 2026. The app fills in the languages and leaves out the parts marked with `${…}` that do not apply.

The app's own code built and sent the requests. It translates the conversation turn by turn and adds the model's translation to each earlier turn of the user:

```text
<context>
- [self] "어제 오프라인 매장 가서 여름용 샌들이랑 슬리퍼 샀어." => "I went to an offline store yesterday and bought summer sandals and slippers."
</context>

<input>
근데 재고가 없대서 결국 집으로 다 배송시켜달라고 했지 뭐.
</input>
```

Every model receives its own translations. The other person's turns carry none, because the app translates those into the user's language, not into the target language.

Three things differ from the app. It uses a separate prompt for GPT-6 Luna, while here all nine models share one. It does not offer the Muse models. And it stops a translation at 100 tokens and reports an error, while the limit here was 400, so that long messages could be judged.

The other systems received this:

| System | What it receives |
| --- | --- |
| PLaMo 3 | The message and the text of the earlier turns, in the model's own format |
| HY-MT3 | The message and the text of the earlier turns, in the [prompt with background information](../experiments/2026-12-30-ranking/inputs/prompts/hy-mt3-background.md) from its model card |
| DeepL | The message, with the earlier turns in the API's context field |
| Papago, VRCLS, Google Translate | The message alone |
| Gemini Live, Qwen Live, Soniox | The conversation as speech; see [below](#speech) |

So the ranking compares systems as they can be used, not models under identical conditions. A system that gets no earlier turns can only guess what they would have made clear.

HY-MT3 follows its [model card](https://huggingface.co/tencent/Hy-MT3-7B): nothing was added to the prompt, and the earlier turns carry no speaker names. The ranking page also shows it [without the earlier turns](../experiments/2026-12-30-ranking/#hy-mt3-with-and-without-context).

### Settings

- **Reasoning** was off where the model allows it: GPT-6 Luna at effort none, both DeepSeek models with thinking off. Muse Ember ran at effort minimal and Muse Glimmer at low.
- **Sampling:** temperature 0.6 for the nine models, as in the app, except for Index-Translate at 0. PLaMo 3 ran at temperature 0. HY-MT3 used the values of its model card: temperature 0.7, top-p 0.6, top-k 20, repetition penalty 1.05.
- **Hosting:** DeepSeek and Gemma 4 26B A4B ran on DeepInfra at fp8 through OpenRouter. Index-Translate ran on its developer's free API. Local models ran in llama.cpp with the quantization in their name.

The [setup table](../experiments/2026-12-30-ranking/#setup) lists the model and deployment of every system.

### Failed and empty translations

A failed call was repeated. A translation that arrived was kept, even if it was bad or still in Korean.

DeepL lacks 4 of its 648 translations and Soniox 5. These are missing, not wrong. Each score is the mean over the translations that exist, so DeepL's covers 644 pairs.

An empty translation counts 25 points, because the user gets nothing. There is one, from Gemini 4 Live, but the system did not hear that message well enough for it to [count](#speech) in the ranking. Sessions of Gemini 3.5 Live that gave no translation were repeated instead.

## Speech

Gemini Live, Qwen Live and Soniox listen to the conversation instead of reading it.

- **Audio:** all 648 turns were spoken once by a speech synthesis model, Qwen3-TTS 0.6B, with one voice for the user and another for the other person. That gives 1.7 hours of 16 kHz mono audio. Every system heard the same files.
- **Sessions:** each message and language had its own session. The earlier turns of both speakers and then the message were streamed at the speed of speech. Only the translation of the last message was judged.
- **Instructions:** all systems were told the target language. Gemini 4 Live and Soniox were also told that the speech is Korean.
- **Scoring:** the judge compares the translation with the original text.
- **Limit on mishearing:** a translation counts for the ranking only if the system heard that message with a character error rate of at most 5%. That rate is the number of character edits between what the system heard and the original message, divided by the length of the original, with spaces and punctuation. Smaller mishearings can still cost points.
- **Effect of the limit:** each speech system keeps its own selection of messages: 286 of the 648 pairs for Qwen 3.8 Live, 318 for Gemini 3.5 Live, 357 for Soniox and 440 for Gemini 4 Live. The other systems are scored on all messages, so the comparison with them is less strict. [Scores on all messages](../experiments/2026-12-mqm-v3-21-system/#speech-systems-on-all-messages)

The translated text was judged, not the translated speech.

Four of the 648 audio files were badly generated. Three hold earlier turns, and the ranking still uses them. One holds a scored message, which no system heard well enough for it to count. The speech experiment replaced them; its page explains [how](../experiments/2026-12-30-speech-to-translation/#recordings).

## Judging

### Answer key

The [answer key](../experiments/2026-12-mqm-v3-21-system/inputs/answer-key.json) says what each message must convey, as one or more meaning points. It also lists unusual readings and wordings that are right. It is the same for all three languages, because it describes meaning, not wording.

Language models wrote the key without seeing any system's translation. After a trial run, eight doubtful messages were reviewed again by three models that saw neither system names nor scores. Two messages gained one more accepted reading. This was done before any published translation was judged, and the key has not changed since.

The second set has a [key of its own](../data/datasets/voice-chat-context-v1/answer-key.json). One model wrote it and a model from another vendor reviewed it, before anything was translated.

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
- **Blind:** the judge sees the conversation, the answer key entry and the translation, but not which system wrote it. Within one round of judging, identical translations are judged once and share the result.
- **Decks:** translations are dealt into decks of about 48, with languages and systems spread evenly. A deck never holds two translations of the same message. Each deck goes to a new session of the judge without tools or memory.
- **Hidden test items:** every deck has six translations with a known verdict. Three contain a planted error, one belongs to another message, and two are correct. If the judge gets any of them wrong, the whole deck is thrown away and judged again.
- **Unusable answers:** a judgment that quotes words that are not in the translation is rejected and requested again.

Each translation was judged by one model in December 2026, without a second opinion. The ranking combines three rounds: ten systems were judged on December 27, the nine models with the detailed prompt on December 30, and HY-MT3 on December 31. Of the 2,520 translations that were judged in the first round and again later, 78 have a different penalty. If only one of the two judgments were used everywhere, no penalty would change by more than 0.02 points. Index-Translate 9B and HY-MT3 7B, which are 0.001 points apart, could change places; the rest of the order would stay the same.

## Judging naturalness

Accuracy says little about whether a sentence sounds like something a person would say. So the wording was judged apart from the meaning, in other sessions that did not know the penalties.

- **Rating:** 5 means that nobody would notice it is a translation, 3 that it is understandable but stiff or odd, 1 that it is broken. The [instructions](../experiments/2026-12-30-ranking/inputs/rating-prompt.md) tell the judge to ignore wrong meanings.
- **Procedure:** the translations of one message by all systems stand side by side, without names and in random order. Only the first translation of each system is rated.
- **Hidden pair:** every deck contains a natural translation and a stiff version of it. If the two ratings are less than two points apart, the deck goes to a new session.
- **Second judge:** GPT-6.3 Astra rated a sample of the decks too.
- **HY-MT3** was translated again after the first ratings. So all decks with the 216 messages were rated a second time with its new translations in place of the old ones. Only the ratings of HY-MT3 come from this second time. The other systems show how stable the ratings are: of 11,899 texts rated twice, 81% got the same rating both times, 99.9% differed by at most one point, and no system's mean moved by more than 0.04.

Naturalness never changes the rank. A fluent sentence with a wrong meaning can get a high rating.

### Comparison with a person

The rules for naturalness come from the work on PuriPuly's prompt, where they were compared with the judgment of the maintainer, a native speaker of Korean. The maintainer first chose the more natural translation in 12 pairs without seeing which prompt wrote which, and the rules were adjusted to those answers. Both instructions used here keep two of these rules: added words do not make a translation more natural, and one everyday word in place of another makes no difference.

After that, the answers of the maintainer and of Claude Opus 5.6, the judge used here too, were compared:

| Answers | Count of 29 |
| --- | ---: |
| The same | 20 |
| One of the two saw a tie | 6 |
| Opposite translations chosen | 3 |

These were translations from English into Korean, so they check the rules and the judge, not the ratings in this benchmark. The record does not say whether the first 12 pairs are among the 29. [Record](https://github.com/kapitalismho/PuriPuly-heart/issues/773#issuecomment-8207784735)

## Checking the judge

[482 test translations](../experiments/2026-12-mqm-v3-21-system/inputs/probes.json) with known answers were judged as well:

- **Planted errors:** a correct translation with one part changed. The judge has to report a problem at that place.
- **Confirmed errors:** a correct translation with one new error, whose severity a model from another vendor confirmed. The score should rise by exactly what that error is worth.
- **Correct translations**, many of them free. They should lose no points.
- **Translations of another message.** They should be rejected.
- **Harmless changes** in spelling or punctuation. The verdict should stay the same.

The judge had to pass all but the last check before it judged the systems. It took the test twice, three days apart: 96% of the texts got the same score both times. [Results of the checks](../experiments/2026-12-30-ranking/#judge-checks)

## Scores and ranks

1. **Pair:** the penalties of a system's translations for one message and language are averaged over its draws.
2. **System:** its score is the mean over all of its pairs: 648, or 644 for DeepL. Speech systems have [fewer](#speech).
3. **Language:** the score for one language is the same mean over the pairs in that language.
4. **95% intervals and rank ranges:** the 216 messages are resampled 2,000 times, and scores and ranks are computed each time. The table shows the range that holds 95% of the results. Whole messages are resampled because the three translations of one message are not independent.
5. **Planned comparisons:** some pairs of systems were chosen for testing in advance. Their p values are corrected for testing several pairs (Holm). All other comparisons are descriptive.

The intervals cover the choice of messages and the luck of single translations. They do not cover errors that the judge makes consistently.

## The other experiments

All three use the prompt, the requests and the judge of the ranking. Where they repeat a translation of the nine models, it has the same penalty as in the ranking.

### From speech to translation

- **Recognition:** five recognizers transcribed the [audio](#speech), each turn separately and once, with the speech recognition code of PuriPuly. A sixth, Cohere Nano, is only compared by its error rate.
- **Translation:** four language models received the recognized message and the recognized earlier turns. An earlier turn in which nothing was recognized is left out, as in the app. Each combination translated every message once.
- **Difference to the direct models:** those heard the whole conversation in one stream.
- **Tests:** a comparison uses the pairs that all of its systems have. The one with Qwen 3.8 Live therefore covers 212 messages.

### Prompt comparison

- **Requests:** only the prompt differs between the two conditions.
- **Accuracy:** as in the ranking.
- **Naturalness, main result:** the judge sees both translations of one message without knowing which prompt wrote which, and says which one sounds more natural, clearly or slightly, or neither. [Instructions](../experiments/2026-12-30-prompt-comparison/inputs/pair-prompt.md). A tenth of the pairs was judged a second time in the opposite order.
- **Naturalness, ratings:** as in the ranking, but added later and only for the second set. Both judges rated all of them. Ratings of the two experiments cannot be compared, because the translations beside them differ.
- **Intervals:** the models and languages of one message are averaged first, and the messages are resampled 10,000 times.

### With and without context

- **Requests:** without the earlier turns, the `<context>` block is left out, as in the app when a conversation begins. The prompt and all settings stay the same.
- **Messages:** [real chat](dataset.md#real-chat) with an answer key of its own. GPT-6.3 Astra wrote the key and Claude Opus 5.6 reviewed it, before anything was translated.
- **Translations:** three per message, model, language and condition. The runs of the two conditions took turns, and every run translated the earlier turns anew.
- **Accuracy:** as in the ranking. The translations of both conditions lie in mixed decks, and the judge sees the same conversation and answer key for both. So it cannot tell the conditions apart, and the same text gets the same score. The judge took its [test](#checking-the-judge) again on that day.
- **Complete changes:** message, model and language combinations that go from three wrong translations to three right ones, or the other way round. A wrong translation has an error of 5 points or more. If context had no effect, any three of the six translations of a combination with three wrong ones could be those with context, so each of the two changes would have a chance of 1 in 20.
- **Intervals:** as in the prompt comparison.

## Limits

- **A person has checked only a small part:** the [rules for naturalness](#comparison-with-a-person), on other translations, and [ten cases in experiment 4](../experiments/2026-12-31-context-in-real-chat/#human-check). Whether people would rank the systems the same way is unknown. Language models also wrote the answer key and the test translations, and no native speaker has reviewed what they accept in Japanese and Chinese, or how natural those translations are.
- **The judge also wrote the second set of messages.** Claude Opus 5.6 did both, in separate sessions.
- **Small differences are unreliable.** The judge sometimes gives the same slip 1 point in one translation and none in another.
- **A wrong digit can slip through.** The judge missed "100%" in place of "1000%" several times.
- **The detailed prompt was chosen with English translations of the 216 messages** by four of the ranked models. The [second set](../experiments/2026-12-30-ranking/#on-a-second-set-of-messages) checks whether that matters.
- **The messages are written for the benchmark** and meant to be hard. Everyday chat is easier.
- **The speech is clean and synthetic.** Noise and overlapping speech are not tested.
- **Services change.** The scores describe the systems on the dates above.
- **Speed and price are not compared.**

## First round

A [first ranking](../experiments/2026-12-mqm-v3-21-system/) and two follow-ups were made on December 27, 2026, with the same messages, audio, answer key and judge. The current ranking takes the translations and judgments of ten systems from it. HY-MT3 ran in Q8_0 there and saw the message without the earlier turns. For the nine models, these things were different:

- **Prompt:** an [older version](../experiments/2026-12-mqm-v3-21-system/inputs/prompts/shared.md), with a few [rules for each target language](../experiments/2026-12-mqm-v3-21-system/inputs/prompts/rules/).
- **Earlier turns:** their original text only, without the model's own translations.
- **Sampling:** the provider's defaults for the cloud LLMs, temperature 1 for Gemma 4 E4B, and 0 for Index-Translate.

Naturalness was not measured. Speech systems had the same [limit on mishearing](#speech), which was added after the scores of that round were known.

### Speech recognizer and LLM

[This experiment](../experiments/2026-12-speech-to-translation/) had Cohere Nano instead of TinyASR and DeepSeek 1017 instead of 1214. Each combination translated every message three times. The four broken recordings were included.

### Earlier turns and prompt

[This experiment](../experiments/2026-12-context-and-prompt/) compares the older prompt with a [short one](../experiments/2026-12-context-and-prompt/inputs/prompts/short.md), with and without the earlier turns. Without them, the `<context>` block is left out. In its second part, the code of PuriPuly builds the requests as described [above](#prompt-and-earlier-turns).
