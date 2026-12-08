# Experiment 2 — Eight Cascades + Four All-in-One Speech Translators

## Setup

- **Current roster:** eight ASR→translation cascades plus Qwen 3.8 LiveTranslate, **Gemini 4 Live Translate**, Gemini 3.5 Live Translate, and Soniox STT-RT v5 Translate. Qwen3-ASR 0.6B→Gemma stays excluded, as in the 11-system publication.
- **Publication ID:** `fullstack-12arm-publication-20261204`. This identifies an offline composition, **not a new upstream collection run**.
- **Sources:** eight cascades from the [November nine-cascade snapshot](../2026-11-astra-fullstack-9-system/); Qwen and Soniox direct translation from the [October speech-input snapshot](../2026-10-astra-fullstack-9-system/); Gemini 3.5 and Gemini 4 Live from the [December 23-system Experiment 1 snapshot](../2026-12-astra-integrated-23-system/). The October Gemini 3.5 Live collection used by the [11-system publication](../2026-11-astra-fullstack-11-system/) is **not** used: both Gemini rows come from the December collection made under one client protocol (3,000 ms trailing silence per turn instead of 700 ms).
- **Task:** Korean current utterance and conversational history → English, Japanese, or Simplified Chinese text. Cascades translate recognized current/context text; all-in-one systems consume current/context audio. The judge uses canonical Korean references for both, so recognition effects remain part of the translation penalty. Output speech/TTS quality is not evaluated.
- **Grid:** 216 Korean items × three target languages × 12 systems = **7,776 expected cells**, 648 per system.
- **Judge:** saved `gpt-6-astra-effort-high`, backend `codex-oauth`, reasoning effort `high`, prompt set `gemba-mqm-context-v2-compact`. Raw MQM penalties use minor/major/critical weights 1/5/25; lower is better.
- **Dataset:** [pinned runtime](inputs/runtime.json), SHA-256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`.

## Main Quality — 641 Common Cells

The primary ranking uses the same **641 source-language cells successfully judged across all 12 systems**. No CER filter is applied. All-valid means use each participant's own successful coverage and are not the primary ranking. Failed or missing translations are never assigned zero penalty.

![Twelve speech-input systems: ASR × translation-model matrix of Astra high MQM penalty on 641 matched cells, with four all-in-one systems below](assets/leaderboard.svg)

| Rank | Speech → translation system | Architecture | Common mean, n=641 | All-valid mean | Valid / 648 |
| ---: | --- | --- | ---: | ---: | ---: |
| 1 | Gemini 3.5 Transcribe → GPT-6 Luna · reasoning none | Cascade | 0.638 | 0.634 | 648 |
| 2 | Soniox pure STT → GPT-6 Luna · reasoning none | Cascade | 0.802 | 0.796 | 648 |
| 3 | Gemini 3.5 Transcribe → Gemma 4 26B A4B IT | Cascade | 1.103 | 1.093 | 648 |
| 4 | Qwen3-ASR 1.7B → Gemma 4 26B A4B IT | Cascade | 1.303 | 1.306 | 648 |
| 5 | Soniox pure STT → Gemma 4 26B A4B IT | Cascade | 1.310 | 1.307 | 648 |
| 6 | Fun-ASR-MLT-Nano Q8_0 → Gemma 4 26B A4B IT | Cascade | 1.496 | 1.491 | 648 |
| 7 | Saved Gemini 3.5 Transcribe → Index Translator 35B-A3B | Cascade | 1.587 | 1.579 | 648 |
| 8 | Qwen 3.8 LiveTranslate Flash Realtime | All-in-one | 1.883 | 1.872 | 648 |
| 9 | **Gemini 4 Live Translate** | All-in-one | 2.145 | 2.133 | 646 |
| 10 | Fun-ASR-MLT-Nano Q8_0 → Index Translator 35B-A3B | Cascade | 2.156 | 2.142 | 648 |
| 11 | **Gemini 3.5 Live Translate Preview · December re-collection** | All-in-one | 3.560 | 3.545 | 648 |
| 12 | Soniox STT-RT v5 · one-way translation | All-in-one | 4.683 | 4.687 | 643 |

Bold rows changed relative to the 11-system publication. Rounded to three decimals. [Exact matched-cell means](reports/summary-overall.penalty.common-cell.json) · [all-valid means](reports/summary-overall.penalty.json) · [target-language slices](reports/leaderboard.by-language.common-cell.json) · [ranking and coverage](reports/ranking-summary.json).

Gemini Transcribe→Luna still has the lowest observed mean. Among all-in-one systems Qwen remains first; Gemini 4 Live follows, essentially level with Fun-ASR→Index (2.145 vs 2.156) and clearly ahead of Gemini 3.5 Live (3.560). The cascade means differ slightly from the 11-system table only because the common-cell set changed from 635 to 641; **no cascade translation or judgment changed**. Qwen3-ASR 1.7B→Gemma and Soniox STT→Gemma swap places on this set (1.303 vs 1.310); their all-valid means are 1.306 vs 1.307. These are single-pass deployment/prompt-condition estimates, not statistical-significance or controlled same-prompt architecture claims.

## Coverage and Reuse

**7,769 successful translations and judgments / 7,776 expected cells**, with **7 unresolved translation failures**: Soniox Translate 5 and Gemini 4 Live 2. There are **zero judge failures and zero unjudged successful translations**. `benchmarkValid: false` describes the complete 12-system design; the eight cascades alone remain complete at 5,184 / 5,184. See [run status](reports/run-status.json) and [unresolved failures](reports/translation-failures.unresolved.json).

[Assembly provenance](assembly-provenance.json) records the source selection and hashes:

- **5,184 cascade observations:** eight selected participants from `fullstack-9arm-current-20261107-001`, identical to the 11-system publication.
- **1,291 Qwen/Soniox observations:** Qwen 648, Soniox 643, reused from `fullstack-9arm-astra-high-20261008-001`, with Soniox's 5 unresolved cells preserved.
- **1,294 Gemini Live observations:** Gemini 3.5 648, Gemini 4 646, reused from `unified-23arm-astra-high-20261204-001`. Its failure history holds two attempt rows per unresolved Gemini 4 cell; the composition keeps the latest row per cell (`omittedEarlierFailureHistoryRows: 2`).
- **Zero new provider calls or rejudgments during composition.**

The all-in-one systems reuse the same saved translations and judgments as the [December 23-system snapshot](../2026-12-astra-integrated-23-system/), carried unchanged into the current [Experiment 1](../2026-12-astra-integrated-25-system/); they are not independent replications. Here their means use the unfiltered common-641 set; Experiment 1 uses each speech system's own current-CER ≤ 5% subset.

## Recognition, Timing, and Prompt Boundaries

- Gemini **Transcribe** is not Gemini **Live Translate**. Soniox pure STT is not Soniox translation-enabled speech recognition. Qwen3-ASR 1.7B is not Qwen LiveTranslate.
- [Captured metrics](reports/metric-capture-summary.json) distinguish participant timing coverage. Cascade translation-request time excludes separately collected ASR; all-in-one session time includes paced audio and session/finalization waits. These are **not comparable integrated ASR→translation latency measurements**. When the Gemini Live text actually arrives is measured separately in [Experiment 3](../2026-12-gemini-live-translate-35-vs-4/).
- Saved translation prompts, native audio controls, and provider deployments differ. Captured costs are not billing statements; unknown Astra USD cost remains unknown, not zero.

## Evidence and Offline Reproduction

- [Manifest](manifest.json): the selected 12 participants and publication identity, distinct from upstream run identities.
- [Assembly provenance](assembly-provenance.json): deterministic selection from the three preserved source publications and their hashes.
- [Translations](evidence/translations.jsonl), [raw judgments](evidence/judge-raw.jsonl), [normalized judgments](evidence/judge-normalized.jsonl), and [cell manifest](evidence/cell-manifest.jsonl): selected observations and full-grid coverage with source lineage.
- [`reports/`](reports/): recomputed matched/all-valid means, language/context slices, common keys, coverage, and captured metrics. No source collection report is fabricated for this offline composition.

From the repository root:

```bash
npm run experiments:rebuild
npm run experiments:verify
```

These commands verify the imported source snapshots and reconstruct this publication without ASR, TTS, translation, or judge calls. See [reproducibility](../../docs/reproducibility.md).
