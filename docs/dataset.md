# Dataset

`gemba-mqm-context-v1` holds 216 Korean chat messages written for this benchmark. Each one follows one to three earlier turns. Only the last message is translated, into English, Japanese and Simplified Chinese; the earlier turns are context.

## Design

| Field | Values |
| --- | --- |
| `contextTurnCount` | 1, 2 or 3 earlier turns |
| `speakerMode` | `single`: all turns are the user's. `dyadic`: the other person speaks too |
| `contextExpectation` | `use` (144): the earlier turns are needed. `ignore` (72): they are irrelevant or mislead |
| `primaryPhenomenon` | The main difficulty, such as a missing subject, a reference, politeness or a false lead |
| `secondaryPhenomena` | Further difficulties |

The messages are built to be hard. They are not a random sample of real chat.

## Second set

`voice-chat-context-v1` holds 144 more messages. They were never used for writing a prompt, so they check that a result does not depend on that. They are always scored apart from the 216.

- **Same design:** the number of earlier turns, the speakers and the difficulties have the same shares as above.
- **Different style:** they are closer to how people talk in voice chat, and shorter, with 29 instead of 44 characters on average. So do not compare scores between the two sets.
- **Written by a model:** six sessions of Claude Opus 5.6 wrote 24 messages each, without seeing the prompts that were compared. Another session wrote the answer key, and GPT-6.3 Astra reviewed all of it. Justified objections were fixed before anything was translated.
- **Not reviewed by people:** no native speaker of Korean has checked all of them.

## Real chat

[Experiment 4](../experiments/2026-12-31-context-in-real-chat/) uses 406 messages that people really wrote, from the public logs of the Korean Ubuntu channels #ubuntu-ko and #ubuntu-kr.

1. 520 days between 2011 and 2020 were drawn at random.
2. From each day, one message was drawn at random among those that fit: at least 5 Korean characters, mostly Korean, at most 200 characters, no web address, not from a bot, and with three lines before it within ten minutes. Messages were left out if the nickname of someone in the channel that day appears in them or in those lines, other than as a form of address at the start, which was removed. On 422 of the days there was such a message.
3. Two models flagged private information, abuse and text without meaning. A message that either of them flagged was left out: 16 of the 422.

The three lines before the message are its context. The writer of the message is `self`, everyone else is `other`. The models and the judge saw the messages as they were written. In the published files, the nicknames in 36 messages or the lines before them are replaced by `[nick]`, or by `[nick A]` and `[nick B]` for two people, also in the translations, the answer key and the judgments. `spelling 2` and higher mark translations that differ only in how they spell the nickname. Names of public figures and characters are unchanged.

## Files

| File | Content |
| --- | --- |
| [`experiments/2026-12-mqm-v3-21-system/inputs/runtime.json`](../experiments/2026-12-mqm-v3-21-system/inputs/runtime.json) | The 216 messages as the experiments used them |
| [`data/datasets/gemba-mqm-context-v1/`](../data/datasets/gemba-mqm-context-v1/) | The same messages with time labels on some turns, and a version with notes on the intended meaning |
| [`data/datasets/gemba-mqm-context-v1.authoring/`](../data/datasets/gemba-mqm-context-v1.authoring/) | The files the messages were written in |
| [`experiments/2026-12-31-context-in-real-chat/inputs/messages.json`](../experiments/2026-12-31-context-in-real-chat/inputs/messages.json) | The messages from real chat with their answer key |
| [`data/datasets/voice-chat-context-v1/`](../data/datasets/voice-chat-context-v1/) | The second set of 144 messages, their answer key, and the author's notes on the right and the wrong reading |

`npm run dataset:context:validate-authored` checks the authoring files, and `npm run dataset:context:freeze` builds the second row from them.
