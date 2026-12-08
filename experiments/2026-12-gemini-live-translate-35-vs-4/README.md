# Experiment 3 — Gemini Live Translate 3.5 vs 4: Quality and Text Arrival

## Setup

- **Systems:** Gemini 3.5 Live Translate (`gemini-3.5-live-translate-preview`) and Gemini 4 Live Translate (`gemini-4-live-translate`, released 2026-12-02), both through the Gemini Live Translate API with the participant definitions of Experiment 1 (no system prompt, output transcription text is the translation).
- **Collection:** one translation run, `exp1-gemini-live-35-vs-4-20261203-002`, with both models collected together (one queue per model, translation concurrency 1). Every cell is a fresh Live session: the saved two-voice Korean context turns, then the current utterance, each streamed as real-time 100 ms PCM chunks followed by **3,000 ms of trailing silence**. The October Gemini 3.5 collection used 700 ms; see the [23-system snapshot](../2026-12-astra-integrated-23-system/#gemini-live-collection-conditions).
- **Grid:** 216 Korean items × English, Japanese, Simplified Chinese = 648 cells per model. Gemini 3.5 648/648, Gemini 4 646/648 (two unresolved failures, [below](#failures)).
- **Quality:** the same Astra high judgments as the [December 23-system snapshot](../2026-12-astra-integrated-23-system/), carried unchanged into the current [Experiment 1](../2026-12-astra-integrated-25-system/) (`gpt-6-astra-effort-high`, `gemba-mqm-context-v2-compact`; minor 1 / major 5 / critical 25; lower is better). This directory adds no judgments; its reports are recomputed from the bundled 23-system evidence.
- **Timing:** when the **source text** (input transcription) and the **translation text** (output transcription) arrive in the session. Output audio is not evaluated.

## Quality

| Comparison | Cells | Gemini 3.5 | Gemini 4 | Gemini 4 − 3.5 (95% CI) | Gemini 4 better / worse / tied |
| --- | ---: | ---: | ---: | --- | --- |
| All matched cells | 646 | 3.545 | 2.133 | −1.41 (−1.69 to −1.14) | 330 / 110 / 206 |
| Both current-utterance CER ≤ 5% | 225 | 2.240 | 1.538 | −0.70 (−1.09 to −0.31) | 85 / 40 / 100 |
| Both CER ≤ 5%, punctuation and spacing ignored (diagnostic) | 378 | 2.595 | 1.590 | −1.01 (−1.33 to −0.69) | 161 / 58 / 159 |

Confidence intervals: paired bootstrap over cells, 10,000 resamples, fixed seed. [Exact values](reports/paired-quality.json).

- Gemini 4 has the lower penalty in every view and in every target language (matched cells: English 4.43 → 2.94, Japanese 2.68 → 1.51, Simplified Chinese 3.52 → 1.94).
- Both models hear the same audio, but Gemini 4 also recognizes it more accurately: median current-utterance CER 3.8% vs 6.7% (0.0% vs 3.1% with punctuation and spacing ignored), and 384 vs 264 cells at CER ≤ 5%. Restricting both models to the **same** low-CER cells removes part of that advantage; about half of the gap (repository CER) to three quarters (diagnostic CER) remains, which is the translation improvement net of recognition.
- Experiment 1's own-CER rows (Gemini 4 1.755 on 384 cells, Gemini 3.5 2.280 on 264) select different cells per model and are not a matched comparison.
- Scoring the two Gemini 4 failures as empty translations (critical, 25 each) instead of excluding them moves Gemini 4's all-cell mean from 2.133 (646) to 2.204 (648).

## When the Text Arrives

![Median seconds for source-text completion, translation-text completion, translation lag behind source text, and first translation text, Gemini 3.5 vs 4](assets/text-timing.svg)

Scored current utterances; median (p90), milliseconds. Speech onset/end are the capture-equivalent instants of the first/last voiced 10 ms of the turn's input audio (−40 dBFS RMS) as streamed in real time.

| Metric | Gemini 3.5 | Gemini 4 |
| --- | ---: | ---: |
| First source-text fragment after speech onset | 1,315 (2,595) | 1,654 (2,157) |
| Source text complete after speech end | 1,132 (1,591) | 1,181 (1,610) |
| First translation-text fragment after speech onset | 1,558 (2,842) | 2,059 (2,853) |
| **Translation text complete after speech end** | **1,356 (1,950)** | **2,414 (3,611)** |
| **Translation text behind source text while streaming** (mean of 25/50/75/100% progress) | **244 (773)** | **1,048 (2,098)** |
| Translation complete minus source complete | 240 (1,070) | 1,271 (2,401) |
| Translation fragments arriving after the source text is complete | 1 (1) | 2 (3) |

- **Source text** arrives at nearly the same pace from both models: complete about 1.1–1.2 s after the speaker stops.
- **Translation text** from Gemini 3.5 follows the source text by about a quarter of a second. Gemini 4's translation trails its own source text by about one source-text fragment, roughly 1.0–1.3 s, through the whole utterance, so it completes about **1.06 s later** than Gemini 3.5 at the median.
- **Session start** is the exception: on the first turn of each session Gemini 4 shows text sooner (first translation fragment 2,208 ms vs 3,038 ms after speech onset; first source fragment 1,873 vs 2,840 ms). Its first-turn translation still completes later (2,435 vs 1,527 ms after speech end).
- By target language, Gemini 4's translation completes 2,754 / 2,139 / 2,196 ms after speech end for English / Japanese / Simplified Chinese (Gemini 3.5: 1,265 / 1,565 / 1,274).

All groups, percentiles, and metric definitions: [text-timing summary](reports/text-timing.summary.json). Every per-turn value and summary statistic is recomputed from the [transcript-event extract](evidence/text-timing/live-transcript-timing.jsonl) and checked against the [collection report](evidence/source-reports/live-timing-summary.json).

## Failures

Two Gemini 4 Japanese cells failed in all ten attempts (five in the run, five in a failed-cells retry) with no translation text before the client's inactivity timeout: `ctx1-dyadic-use-register_carryover-002` and `ctx3-dyadic-use-pragmatic_intent_resolution-003`. They remain unresolved and are excluded from every score ([details](reports/translation-failures.json)). In a later [diagnostic rerun](evidence/failure-diagnosis/probe-failed-cells.log.txt), Gemini 4 again transcribed the Korean audio of the failing turn as Japanese kana and emitted no translation, while Gemini 3.5 translated both cells.

## Measurement Boundaries

- One collection over one network path and client; not a controlled latency benchmark. Fragment arrival is measured at the client, so it includes network delay.
- The 3,000 ms trailing silence per turn is part of the protocol. Turn boundaries in the timing data come from the client's own turn schedule.
- Transcript fragments are almost entirely append-only deltas: 127 of 66,243 non-empty fragments (0.19%) repeat or restate text already sent, and the progress metrics accumulate them the same way as the transcript. A fragment's arrival is therefore when that text becomes displayable.
- Current CER ≤ 5% permits residual recognition errors and does not constrain context-turn recognition.

## Evidence and Offline Reproduction

- [Study manifest](manifest.json) and [import provenance](import-provenance.json): source runs and source/local SHA-256 mappings.
- [`evidence/text-timing/`](evidence/text-timing/): per-session transcript events with arrival times and per-turn speech onset/end, extracted from the saved provider details by [extract.ts](evidence/text-timing/extract.ts); [extraction provenance](evidence/text-timing/extraction-provenance.json).
- [`evidence/source-reports/`](evidence/source-reports/): the collection harness's per-turn timing rows and summary.
- [`evidence/translation-run/`](evidence/translation-run/) and [`evidence/judge-run/`](evidence/judge-run/): run manifests and the translation failure history.
- Quality inputs are the pinned files of the [23-system snapshot](../2026-12-astra-integrated-23-system/), listed in [paired-quality.json](reports/paired-quality.json).

`npm run experiments:rebuild` and `npm run experiments:verify` recompute every report and the figure without provider calls; see [reproducibility](../../docs/reproducibility.md).
