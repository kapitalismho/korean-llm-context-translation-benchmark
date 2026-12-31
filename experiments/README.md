# Experiments

All four use the same judge. The first three use the same 216 messages and answer key, the last one messages from real chat.

| Experiment | Question |
| --- | --- |
| [Translation quality of 21 systems](2026-12-30-ranking/) | Which system translates most accurately, and how natural does it sound? |
| [From speech to translation](2026-12-30-speech-to-translation/) | A speech recognizer with a language model, or one model that does both? |
| [A detailed prompt against a few lines](2026-12-30-prompt-comparison/) | Is a detailed prompt better than a short instruction? |
| [With and without context](2026-12-31-context-in-real-chat/) | How much does context help in real chat, and how often does it hurt? |

## Older experiments

The first round used the same messages, answer key and judge, but an older prompt. Its scores differ from the current ones for [several reasons](../docs/methodology.md#first-round), so do not mix them.

| Date | Experiment |
| --- | --- |
| December 27, 2026 | [21 systems](2026-12-mqm-v3-21-system/) |
| December 27, 2026 | [From speech to translation](2026-12-speech-to-translation/) |
| December 27, 2026 | [Earlier turns and prompt](2026-12-context-and-prompt/) |

The ones before that use other judges, prompts and scoring rules, so their scores cannot be compared with the current ones. They are kept, with their data, code and documentation, under the tag [`archive-2026-12`](https://github.com/kapitalismho/korean-llm-context-translation-benchmark/tree/archive-2026-12).

| Date | Experiment | Judge |
| --- | --- | --- |
| December 2026 | [25 systems](https://github.com/kapitalismho/korean-llm-context-translation-benchmark/tree/archive-2026-12/experiments/2026-12-astra-integrated-25-system) | GPT-6 Astra |
| December 2026 | [12 speech-input systems](https://github.com/kapitalismho/korean-llm-context-translation-benchmark/tree/archive-2026-12/experiments/2026-12-astra-fullstack-12-system) | GPT-6 Astra |
| August 2026 | [Effect of context and policy](https://github.com/kapitalismho/korean-llm-context-translation-benchmark/tree/archive-2026-12/experiments/2026-08-gemini35-live-10p-highjudge/ablation) | Gemini 3.7 Flash |
| April 2026 | [First release](https://github.com/kapitalismho/korean-llm-context-translation-benchmark/tree/archive-2026-12/experiments/2026-04-gemini-context-v2-archived) | Gemini 3.1 Pro |

The versions in between are in [the same place](https://github.com/kapitalismho/korean-llm-context-translation-benchmark/tree/archive-2026-12/experiments).
