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
- **Written by a model:** six sessions of Claude Opus 5.6 wrote 24 messages each, without seeing the prompts that were compared. Another session wrote the answer key, and GPT-6 Astra reviewed all of it. Justified objections were fixed before anything was translated.
- **Not reviewed by people:** no native speaker of Korean has checked all of them.

## Files

| File | Content |
| --- | --- |
| [`experiments/2026-12-mqm-v3-21-system/inputs/runtime.json`](../experiments/2026-12-mqm-v3-21-system/inputs/runtime.json) | The 216 messages as the experiments used them |
| [`data/datasets/gemba-mqm-context-v1/`](../data/datasets/gemba-mqm-context-v1/) | The same messages with time labels on some turns, and a version with notes on the intended meaning |
| [`data/datasets/gemba-mqm-context-v1.authoring/`](../data/datasets/gemba-mqm-context-v1.authoring/) | The files the messages were written in |
| [`data/datasets/voice-chat-context-v1/`](../data/datasets/voice-chat-context-v1/) | The second set of 144 messages, their answer key, and the author's notes on the right and the wrong reading |

`npm run dataset:context:validate-authored` checks the authoring files, and `npm run dataset:context:freeze` builds the second row from them.
