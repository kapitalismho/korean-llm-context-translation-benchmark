# Historical Experiment 2 — November Eight Cascades + Three All-in-One Speech Translators

Superseded as the current Experiment 2 by the [December 12-system comparison](../2026-12-astra-fullstack-12-system/), which keeps these eight cascades, Qwen and Soniox, replaces this publication's October Gemini 3.5 Live collection with the December re-collection, and adds Gemini 4 Live Translate. This publication is still rebuilt and verified byte-for-byte; it is not the current leaderboard.

## Setup

- **Roster:** eight ASR→translation cascades plus Qwen 3.8 LiveTranslate, Gemini 3.5 Live Translate (October collection), and Soniox STT-RT v5 Translate. **Qwen3-ASR 0.6B→Gemma is excluded** from this comparison; Qwen3-ASR 1.7B→Gemma and Qwen's all-in-one translator remain separate participants.
- **Publication ID:** `fullstack-11arm-publication-20261107`. This identifies an offline composition, **not a new upstream collection run**.
- **Sources:** eight selected cascades from the [November nine-cascade snapshot](../2026-11-astra-fullstack-9-system/), plus the three direct speech systems from the [October speech-input snapshot](../2026-10-astra-fullstack-9-system/). Source artifacts remain unchanged, including the excluded 0.6B arm's historical evidence.
- **Task:** Korean current utterance and conversational history → English, Japanese, or Simplified Chinese text. Cascades translate recognized current/context text; all-in-one systems consume current/context audio. The judge uses canonical Korean references for both, so recognition effects remain part of the translation penalty. Output speech/TTS quality is not evaluated.
- **Grid:** 216 Korean items × three target languages × 11 systems = **7,128 expected cells**, 648 per system.
- **Judge:** saved `gpt-6-astra-effort-high`, backend `codex-oauth`, reasoning effort `high`, prompt set `gemba-mqm-context-v2-compact`. Raw MQM penalties use minor/major/critical weights 1/5/25; lower is better.
- **Dataset:** [pinned runtime](inputs/runtime.json), SHA-256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`.

## Main Quality — 635 Common Cells

The primary ranking uses the same **635 source-language cells successfully judged across all 11 systems**. No CER filter is applied. All-valid means use each participant's own successful coverage and are not the primary ranking. Failed or missing translations are never assigned zero penalty.

![Eleven speech-input systems: ASR × translation-model matrix of Astra high MQM penalty on 635 matched cells, with three all-in-one systems below](assets/leaderboard.svg)

| Rank | Speech → translation system | Architecture | Common mean, n=635 | All-valid mean | Valid / 648 |
| ---: | --- | --- | ---: | ---: | ---: |
| 1 | Gemini 3.5 Transcribe → GPT-6 Luna · reasoning none | Cascade | 0.608 | 0.634 | 648 |
| 2 | Soniox pure STT → GPT-6 Luna · reasoning none | Cascade | 0.795 | 0.796 | 648 |
| 3 | Gemini 3.5 Transcribe → Gemma 4 26B A4B IT | Cascade | 1.083 | 1.093 | 648 |
| 4 | Soniox pure STT → Gemma 4 26B A4B IT | Cascade | 1.317 | 1.307 | 648 |
| 5 | Qwen3-ASR 1.7B → Gemma 4 26B A4B IT | Cascade | 1.320 | 1.306 | 648 |
| 6 | Fun-ASR-MLT-Nano Q8_0 → Gemma 4 26B A4B IT | Cascade | 1.494 | 1.491 | 648 |
| 7 | Saved Gemini 3.5 Transcribe → Index Translator 35B-A3B | Cascade | 1.567 | 1.579 | 648 |
| 8 | Qwen 3.8 LiveTranslate Flash Realtime | All-in-one | 1.858 | 1.872 | 648 |
| 9 | Fun-ASR-MLT-Nano Q8_0 → Index Translator 35B-A3B | Cascade | 2.154 | 2.142 | 648 |
| 10 | Gemini 3.5 Live Translate Preview | All-in-one | 3.526 | 3.513 | 640 |
| 11 | Soniox STT-RT v5 · one-way translation | All-in-one | 4.665 | 4.687 | 643 |

Rounded to three decimals. [Exact matched-cell means](reports/summary-overall.penalty.common-cell.json) · [all-valid means](reports/summary-overall.penalty.json) · [target-language slices](reports/leaderboard.by-language.common-cell.json) · [ranking and coverage](reports/ranking-summary.json).

Gemini Transcribe→Luna has the lowest observed mean. Qwen has the lowest penalty among all-in-one systems. Soniox STT→Gemma narrowly precedes Qwen3-ASR 1.7B→Gemma on common 635, while their all-valid ordering is reversed. The earlier nine-cascade headline used 648 cells; changes in the displayed cascade means reflect the new common-cell selection, **not new translations or judgments**. These are single-pass deployment/prompt-condition estimates, not statistical-significance or controlled same-prompt architecture claims.

## Coverage and Reuse

**7,115 successful translations and judgments / 7,128 expected cells**, with **13 unresolved translation failures**: Gemini Live 8 and Soniox Translate 5. There are **zero judge failures and zero unjudged successful translations**. `benchmarkValid: false` describes the complete 11-system design; the eight cascades alone remain complete at 5,184 / 5,184 and do not define the main denominator. See [run status](reports/run-status.json) and [unresolved failures](reports/translation-failures.unresolved.json).

[Assembly provenance](assembly-provenance.json) records the source selection and hashes:

- **5,184 cascade observations:** eight selected participants from `fullstack-9arm-current-20261107-001`; the source's Qwen3-ASR 0.6B arm is omitted. Five historical cascades contribute 3,240 observations; the three newly collected November arms contribute 1,944.
- **1,931 all-in-one observations:** Qwen 648, Gemini 640, Soniox 643, reused from `fullstack-9arm-astra-high-20261008-001`, with the 13 unresolved translation cells preserved.
- **Zero new provider calls or rejudgments during composition.** November's original source retains its `oldJudgeAuditSkippedAtUserRequest: true` disclosure; assembly does not retrospectively rerun old judge sessions.

The three all-in-one systems reuse the same saved translations and judgments as [Experiment 1](../2026-11-astra-integrated-22-system/), not independent replications. Here their means use the unfiltered common-635 set. Experiment 1 still uses each speech system's own current-CER ≤ 5% subset; those different selection conditions must not be treated as a model change. Experiment 1's scores are unchanged.

## Recognition, Timing, and Prompt Boundaries

- Gemini **Transcribe** is not Gemini **Live Translate**. Soniox pure STT is not Soniox translation-enabled speech recognition. Qwen3-ASR 1.7B is not Qwen LiveTranslate.
- The [November source recognition evidence](../2026-11-astra-fullstack-9-system/evidence/asr/) and [saved transcript inputs](../2026-11-astra-fullstack-9-system/inputs/asr/) describe Fun-ASR and the reused Gemini ASR snapshot. Fun-ASR's 648 recognized turns (216 current, 432 context) are not 648 translation cells or an all-11 CER intersection.
- The old October **50 current-clean / 5 current-and-context-clean** intersections apply only to its historical six-cascade/three-direct roster. They are not recomputed or asserted for this 11-system comparison. The current primary ranking remains unfiltered.
- [Captured metrics](reports/metric-capture-summary.json) distinguish participant timing coverage. Cascade translation-request time excludes separately collected ASR; all-in-one session time includes paced audio and session/finalization waits. These are **not comparable integrated ASR→translation latency measurements**. Adding stage durations does not create an observed end-to-end latency.
- Saved translation prompts, native audio controls, and provider deployments differ. A merged fallback prompt label is not proof that every system received the same prompt. Captured costs are not billing statements; unknown Astra USD cost remains unknown, not zero.

## Evidence and Offline Reproduction

- [Manifest](manifest.json): the selected 11 participants and publication identity, distinct from upstream run identities.
- [Assembly provenance](assembly-provenance.json): deterministic selection from the two preserved source publications and their hashes.
- [Translations](evidence/translations.jsonl), [raw judgments](evidence/judge-raw.jsonl), [normalized judgments](evidence/judge-normalized.jsonl), and [cell manifest](evidence/cell-manifest.jsonl): selected observations and full-grid coverage with source lineage.
- [`reports/`](reports/): recomputed matched/all-valid means, language/context slices, common keys, coverage, and captured metrics. No source collection report is fabricated for this offline composition.
- The original [November import mapping](../2026-11-astra-fullstack-9-system/import-provenance.json) and [October import mapping](../2026-10-astra-fullstack-9-system/import-provenance.json) retain source/local hashes and sanitization details. Keep those source directories bundled for independent reconstruction.

From the repository root:

```bash
npm run experiments:rebuild
npm run experiments:verify
```

These commands verify the imported source snapshots and reconstruct this 11-system publication without ASR, TTS, translation, or judge calls. `npm run experiments:import -- --source-root ../prompt-ab-tester` reimports the same upstream sources and then derives the current composition. See [reproducibility](../../docs/reproducibility.md).
