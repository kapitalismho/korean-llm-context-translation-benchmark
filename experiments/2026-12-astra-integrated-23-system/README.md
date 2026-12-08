# Historical Experiment 1 — December Astra High 23-System Integrated Comparison

Superseded as the current Experiment 1 by the [December 25-system comparison](../2026-12-astra-integrated-25-system/), which carries all 23 systems unchanged and appends Muse Ember 1.1 and Inkling 2 Mini. This directory preserves the 23-system evidence and headline; it remains the quality source of [Experiment 2](../2026-12-astra-fullstack-12-system/) and [Experiment 3](../2026-12-gemini-live-translate-35-vs-4/), but it is not the current leaderboard.

## Setup

- **Saved run:** `unified-23arm-astra-high-20261204-001`, assembled offline on 2026-12-04 from the preserved [22-system snapshot](../2026-11-astra-integrated-22-system/). The 19 text systems and the Qwen and Soniox speech systems are carried without new translation or judge calls. **Gemini 3.5 Live Translate is replaced** by a December re-collection, and **Gemini 4 Live Translate is appended**; both come from one translation run collected together (`exp1-gemini-live-35-vs-4-20261203-002`) plus one Astra high `--rejudge-from-run` judgment.
- **Judge:** `gpt-6-astra-effort-high`, `codex-oauth`, reasoning `high`, compact `gemba-mqm-context-v2-compact`. Astra is not a translation participant.
- **Original grid:** 216 Korean dialogue items × English, Japanese, Simplified Chinese = 648 expected cells per system; 23 systems = 14,904 cells.
- **Inputs:** 19 text-input systems and 4 direct speech translators. Speech systems receive two-voice synthesized Korean current/context audio, not clean text. TTS: Qwen3-TTS-12Hz-0.6B-CustomVoice; self `sohee`, other `uncle_fu`.
- **Dataset:** exact [runtime snapshot](inputs/runtime.json), SHA-256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`. It omits historical `relativeTimeLabel` metadata; see [dataset revisions](../../docs/dataset.md#published-runtime-revisions).
- **Score:** mean GEMBA-MQM penalty, minor 1 / major 5 / critical 25; lower is better.

## Primary Leaderboard

- **Text:** each text system uses **all of its own successfully judged cells**: 648 for every text system except DeepL (644, because of 4 historical unresolved translations). Unchanged from the 22-system snapshot.
- **Speech:** each system's own successfully judged cells whose recognized **current utterance** has **CER ≤ 0.05**, inclusively. Missing recognition and unsuccessful translation/judgment cells are excluded, not assigned zero.
- **Interpretation:** this is a **mixed-denominator overview**, not a matched-cell ranking across all 23 systems. Sample composition differs between the complete text grids, DeepL's 644 cells, and the four speech subsets.

![Integrated comparison: text on each system's own valid cells, speech on its own current-CER ≤ 5% subset, with unequal denominators](assets/leaderboard.svg)

| Rank | System | Input | Primary mean | Scored n | Selection |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | GPT-6 Luna | Text | 0.218 | 648 | Own valid cells |
| 2 | DeepSeek V4.1 Flash · thinking disabled | Text | 0.471 | 648 | Own valid cells |
| 3 | Gemma 4 26B A4B IT | Text | 0.634 | 648 | Own valid cells |
| 4 | DeepSeek V4 Flash 0731 | Text | 0.738 | 648 | Own valid cells |
| 5 | K-EXAONE 2.5 · official API, reasoning low | Text | 1.066 | 648 | Own valid cells |
| 6 | Index-Translate-35B-A3B · official API, production prompt | Text | 1.103 | 648 | Own valid cells |
| 7 | Claude Haiku 5.5 · thinking disabled | Text | 1.130 | 648 | Own valid cells |
| 8 | Qwen 3.8 LiveTranslate Flash Realtime | Speech | 1.168 | 286 | Own current-CER ≤ 5% |
| 9 | **Gemini 4 Live Translate** | Speech | 1.755 | 384 | Own current-CER ≤ 5% |
| 10 | Gemma 4 E4B IT QAT · UD-Q4_K_XL | Text | 1.952 | 648 | Own valid cells |
| 11 | Hy-MT3-7B · Q8_0 | Text | 1.980 | 648 | Own valid cells |
| 12 | Hy-MT2-7B · UD-Q4_K_XL | Text | 2.011 | 648 | Own valid cells |
| 13 | **Gemini 3.5 Live Translate Preview · December re-collection** | Speech | 2.280 | 264 | Own current-CER ≤ 5% |
| 14 | PLaMo 3 Translate 2B · Q4_K_M | Text | 2.381 | 648 | Own valid cells |
| 15 | VRCLS server translation | Text | 2.694 | 648 | Own valid cells |
| 16 | Papago Web | Text | 2.844 | 648 | Own valid cells |
| 17 | MiLMMT-46-4B v1.0 · X0 native | Text | 3.035 | 648 | Own valid cells |
| 18 | Soniox STT-RT v5 · one-way translation | Speech | 3.501 | 357 | Own current-CER ≤ 5% |
| 19 | PLaMo 3 Translate 0.8B · Q4_K_M | Text | 3.932 | 648 | Own valid cells |
| 20 | DeepL API | Text | 3.974 | 644 | Own valid cells |
| 21 | Hy-MT3-1.8B · Q8_0 · model-card default prompt | Text | 4.017 | 648 | Own valid cells |
| 22 | Google Cloud Translation Basic | Text | 4.503 | 648 | Own valid cells |
| 23 | Hy-MT2-1.8B · Q4_K_M · model-card default prompt | Text | 5.048 | 648 | Own valid cells |

Bold rows changed relative to the 22-system snapshot. Values rounded to three decimals. Exact [primary means and sample counts](reports/summary-overall.penalty.primary.json), [primary selected cells](reports/primary-selected-cells.jsonl), [primary target-language slices](reports/leaderboard.by-language.primary.json), and [ranking/selection metadata](reports/ranking-summary.json) reproduce this display.

Every text row and the Qwen and Soniox rows are identical to the 22-system snapshot. Gemini 4 Live ranks second among the four direct speech systems, behind Qwen 3.8 LiveTranslate, and keeps the most cells under the CER condition (384 of 648). The re-collected Gemini 3.5 Live scores 2.280 on 264 cells; the October Gemini 3.5 row in the 22-system snapshot (2.969 on 224 cells) is a different collection under a different client protocol (below), so the two Gemini 3.5 rows are not a replication. Do not interpret the mixed ordering as a like-for-like text-versus-speech quality ranking. The paired Gemini 3.5 vs 4 analysis, including text-arrival timing, is [Experiment 3](../2026-12-gemini-live-translate-35-vs-4/).

### Direct Speech Systems by Target Language

| System | English | Japanese | Simplified Chinese |
| --- | ---: | ---: | ---: |
| Qwen 3.8 LiveTranslate | 1.326 (n=95) | 1.462 (n=93) | 0.735 (n=98) |
| Gemini 4 Live Translate | 2.615 (n=122) | 1.047 (n=129) | 1.654 (n=133) |
| Gemini 3.5 Live Translate · December | 3.478 (n=90) | 1.000 (n=86) | 2.307 (n=88) |
| Soniox STT-RT v5 | 3.483 (n=116) | 3.016 (n=123) | 4.025 (n=118) |

Each cell is the mean over that language's own current-CER ≤ 5% cells; see [primary target-language slices](reports/leaderboard.by-language.primary.json).

## Gemini Live Collection Conditions

Both Gemini Live rows use the participant definitions of the earlier snapshots (no system prompt; output transcription text is the translation; same two-voice audio assets). The December collection changed the client protocol:

- Each turn is streamed as real-time 100 ms PCM chunks followed by **3,000 ms of trailing silence** (October: 700 ms). Gemini 4 emits its last translated phrase only after further audio arrives and sends no turn-completion signal, so the longer silence is needed to flush a turn; with 700 ms, the end of a context turn leaked into the next turn. Gemini 3.5 was re-collected under the same protocol for parity.
- Gemini 3.5 and Gemini 4 were collected in one run, one model per concurrent queue, translation concurrency 1 per model.
- Two Gemini 4 Japanese cells (`ctx1-dyadic-use-register_carryover-002`, `ctx3-dyadic-use-pragmatic_intent_resolution-003`) produced no translation text in ten attempts and remain **unresolved translation failures**, excluded from every score. A later diagnostic rerun shows Gemini 4 transcribing the Korean audio of the failing turn as Japanese kana; see [Experiment 3](../2026-12-gemini-live-translate-35-vs-4/#failures).

The source judge run also scored these two cells as empty translations (critical, 25 each) for sensitivity only; those two judgments are recorded in [assembly provenance](evidence/assembly-provenance.json) (`excludedEmptyTranslationJudgments`) and are not part of this run's evidence.

## Audit Views

Unfiltered observations remain auditable rather than being overwritten:

- [All-23 common-cell report](reports/summary-overall.penalty.common-cell.json): 637 cells shared by every system. Audit view only.
- [All-valid report](reports/summary-overall.penalty.json) and [available-result SVG](reports/leaderboard.available.svg): every system's own valid cells without the speech CER condition (Gemini 4 Live 2.133 on 646, Gemini 3.5 Live 3.545 on 648).
- [Text-only view](reports/text-only/ranking-summary.json): 644 cells shared by the 19 text systems, unchanged from the 22-system snapshot.
- The speech CER inputs ([full speech-cell report](evidence/source-reports/audio-current-cer-le5-astra-high.json), [clean-cell export](evidence/source-reports/audio-current-cer-le5-cells.jsonl)) were recomputed with the existing offline reporter for all four speech systems; the Qwen and Soniox measurements and selected rows equal the 22-system snapshot. The 1,291 selected speech observations are Qwen 286, Gemini 4 384, Gemini 3.5 264, Soniox 357.

## Prompt and Modality Conditions

This is a **deployment/system comparison**, not a controlled same-prompt model comparison. Carried participants keep the prompt, native template, and provider-specific context handling recorded in the earlier snapshots; see the [participant provenance report](evidence/source-reports/participant-prompt-modality-provenance.json). Audio history is not a clean-text control.

## Coverage and Measurement Boundaries

[Run status](reports/run-status.json): **14,893 successful translations and judgments / 14,904 expected cells**, with 11 unresolved translation cells (DeepL 4, Soniox 5, Gemini 4 Live 2). The October Gemini 3.5 Live gaps (8) are gone because that row was replaced. There are no failed judgments and no unjudged successful translations. **`benchmarkValid: false`** because historical gaps are preserved, not repaired.

Saved request timings are in [latency by participant](evidence/source-reports/latency-by-participant.json); for the Gemini Live rows they are whole-session wall times including real-time audio streaming, not translation latency. Text-arrival timing is analysed in [Experiment 3](../2026-12-gemini-live-translate-35-vs-4/). Unknown Astra dollar cost is not zero cost.

## Evidence and Offline Reproduction

- [Manifest](manifest.json), [assembly provenance](evidence/assembly-provenance.json), [import provenance](import-provenance.json): identities, source lineage, source/local SHA-256 mappings, and sanitization.
- [Translations](evidence/translations.jsonl), [normalized judgments](evidence/judge-normalized.jsonl), [raw judgments](evidence/judge-raw.jsonl): cell-level evidence.
- [`reports/`](reports/): primary, unfiltered common/all-valid, coverage, and text-only views. [`evidence/source-reports/`](evidence/source-reports/) retains the source summaries, recognition diagnostics, costs, and timings.
- [`inputs/`](inputs/): exact dataset, compact judge assets, and prompt evidence.

[Offline import, rebuild, verification, and release commands](../../docs/reproducibility.md) regenerate every report and chart without provider calls.
