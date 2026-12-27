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

## Files

| File | Content |
| --- | --- |
| [`experiments/2026-12-mqm-v3-21-system/inputs/runtime.json`](../experiments/2026-12-mqm-v3-21-system/inputs/runtime.json) | The messages as the current experiment used them |
| [`data/datasets/gemba-mqm-context-v1/`](../data/datasets/gemba-mqm-context-v1/) | The same messages with time labels on some turns, and a version with notes on the intended meaning |
| [`data/datasets/gemba-mqm-context-v1.authoring/`](../data/datasets/gemba-mqm-context-v1.authoring/) | The files the messages were written in |

`npm run dataset:context:validate-authored` checks the authoring files, and `npm run dataset:context:freeze` builds the second row from them.
