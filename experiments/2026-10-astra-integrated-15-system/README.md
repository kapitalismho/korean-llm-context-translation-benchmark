# Historical Experiment 1 — October Astra High 15-System Integrated Comparison

Superseded as the current Experiment 1 by the [November 22-system comparison](../2026-11-astra-integrated-22-system/), which carries these 15 systems unchanged, appends seven text systems, and scores text systems on their own valid cells instead of this snapshot's 631-cell intersection. This directory preserves the original 15-system evidence and its headline; it is not the current leaderboard.

## Setup

- **Saved run:** `unified-15arm-astra-high-20261017-001`, assembled offline on 2026-10-17 from the 14-system Astra snapshot and the completed Index-Translate 35B production-prompt result. This publication reuses those observations without translation or judge calls.
- **Judge:** `gpt-6-astra-effort-high`, `codex-oauth`, reasoning `high`, compact `gemba-mqm-context-v2-compact`. Astra is not a translation participant.
- **Original grid:** 216 Korean dialogue items × English, Japanese, Simplified Chinese = 648 expected cells per system; 15 systems = 9,720 cells.
- **Inputs:** 12 text-input systems and 3 direct speech translators. Speech systems receive two-voice synthesized Korean current/context audio, not clean text. TTS: Qwen3-TTS-12Hz-0.6B-CustomVoice; self `sohee`, other `uncle_fu`.
- **Dataset:** exact [runtime snapshot](inputs/runtime.json), SHA-256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`. It omits historical `relativeTimeLabel` metadata; see [dataset revisions](../../docs/dataset.md#published-runtime-revisions).
- **Score:** mean GEMBA-MQM penalty, minor 1 / major 5 / critical 25; lower is better. **Only the three speech systems are filtered to current-utterance CER ≤ 5%.** Existing text scores are unchanged.

The [November Experiment 2](../2026-11-astra-fullstack-11-system/) compares **eight ASR→translation cascades and three all-in-one speech translators on 635 common cells**, excluding Qwen3-ASR 0.6B→Gemma. It reuses these same three direct speech systems' saved translations and judgments from the [historical October speech-input snapshot](../2026-10-astra-fullstack-9-system/), not independent repetitions. Its speech means are unfiltered; this experiment's speech headline remains conditioned on each system's own current-CER ≤ 5% subset. The current [December Experiment 2](../2026-12-astra-fullstack-12-system/) keeps Qwen and Soniox from that snapshot and uses a December Gemini Live collection. The [August context ablation](../2026-08-gemini35-live-10p-highjudge/ablation/) remains historical Gemini-judge evidence.

## Primary Leaderboard — Speech Current-CER ≤ 5%

- **Text:** retain each text system's existing mean over the original 631-cell common set; no new CER filtering or text-score changes.
- **Speech:** use each system's own successfully judged cells whose recognized **current utterance** has **CER ≤ 0.05**, inclusively. Missing recognition and unsuccessful translation/judgment cells are excluded, not assigned zero.
- **Interpretation:** this is a **mixed-denominator, conditional overview**, not a matched-cell ranking across all 15 systems. Sample difficulty and recognition coverage differ. The speech filter does not require clean prior-context recognition or eliminate all recognition errors.

![Integrated comparison: unchanged text baseline and current-CER ≤ 5% speech subsets, with unequal denominators](assets/leaderboard.svg)

| Rank | System | Input | Primary mean | Scored n | Selection |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | GPT-6 Luna | Text | 0.189 | 631 | Existing text baseline |
| 2 | DeepSeek V4.1 Flash · thinking disabled | Text | 0.452 | 631 | Existing text baseline |
| 3 | Gemma 4 26B A4B IT | Text | 0.639 | 631 | Existing text baseline |
| 4 | DeepSeek V4 Flash 0731 | Text | 0.727 | 631 | Existing text baseline |
| 5 | Index-Translate-35B-A3B · official API, production prompt | Text | 1.090 | 631 | Existing text baseline |
| 6 | Claude Haiku 5.5 · thinking disabled | Text | 1.122 | 631 | Existing text baseline |
| 7 | Qwen 3.8 LiveTranslate Flash Realtime | Speech | 1.168 | 286 | Own current-CER ≤ 5% |
| 8 | Gemma 4 E4B IT QAT · UD-Q4_K_XL | Text | 1.927 | 631 | Existing text baseline |
| 9 | Hy-MT2-7B · UD-Q4_K_XL | Text | 1.976 | 631 | Existing text baseline |
| 10 | Papago Web | Text | 2.784 | 631 | Existing text baseline |
| 11 | Gemini 3.5 Live Translate Preview | Speech | 2.969 | 224 | Own current-CER ≤ 5% |
| 12 | MiLMMT-46-4B v1.0 · X0 native | Text | 3.008 | 631 | Existing text baseline |
| 13 | Soniox STT-RT v5 · one-way translation | Speech | 3.501 | 357 | Own current-CER ≤ 5% |
| 14 | DeepL API | Text | 3.938 | 631 | Existing text baseline |
| 15 | Google Cloud Translation Basic | Text | 4.477 | 631 | Existing text baseline |

Values rounded to three decimals. Exact [primary means and sample counts](reports/summary-overall.penalty.primary.json), [primary selected cells](reports/primary-selected-cells.jsonl), [primary target-language slices](reports/leaderboard.by-language.primary.json), and [ranking/selection metadata](reports/ranking-summary.json) reproduce this display. SVG labels retain the recorded product/model names and explicitly annotate the speech filter and sample counts.

GPT-6 Luna has the lowest observed text-baseline penalty; DeepSeek V4.1 follows. Papago is lowest among the three traditional MT services. Qwen is lowest on the three **different** clean-current speech subsets; that is not a controlled three-way comparison or evidence of a statistically significant difference. Do not interpret the mixed ordering as a like-for-like text-versus-speech quality ranking.

## CER Selection and Audit Views

The [full speech-cell report](evidence/source-reports/audio-current-cer-le5-astra-high.json) records all 648 expected cells for each speech participant. The [saved clean-cell export](evidence/source-reports/audio-current-cer-le5-cells.jsonl) retains the selected current references/transcripts and associated judgments. CER is Unicode-codepoint Levenshtein distance divided by the trimmed Korean reference length, with trim-only normalization and an inclusive, unrounded threshold of 0.05.

The three speech subsets contain **867 observations in total**, not 867 shared cells. Prior-context CER is unconstrained; these remain recognition-conditioned scores, **not ASR-free translation quality**. The separate three-speech shared-clean intersection and source paired-comparator diagnostics answer different questions and are not substituted for each system's own selected cells.

Unfiltered observations remain auditable rather than being overwritten:

- [Original all-15 common-cell report](reports/summary-overall.penalty.common-cell.json): 631 shared cells **before** the speech CER condition. It is no longer the primary mixed-conditional table above.
- [All-valid report](reports/summary-overall.penalty.json) and [available-result SVG](reports/leaderboard.available.svg): unfiltered saved-result coverage diagnostics, not CER-filtered headline scores.
- [Text-only view](reports/text-only/ranking-summary.json): independently recomputes 644 shared cells across the 12 text systems. Its [chart](reports/text-only/leaderboard.common-cell.svg) and [means](reports/text-only/summary-overall.penalty.common-cell.json) do not replace the unchanged 631-cell text baseline here.
- Other source/common-cell slices retain their original unfiltered scope. Use the separately named primary target-language report for the current conditional selection.

## Prompt and Modality Conditions

This is a **deployment/system comparison**, not a controlled same-prompt model comparison. The [participant provenance report](evidence/source-reports/participant-prompt-modality-provenance.json) preserves prompt fingerprints, model identities, and input modalities. A manifest fallback prompt label does not establish that a provider actually received that prompt: traditional MT services, MiLMMT's native template, and direct speech providers have distinct input contracts. Audio history is not a clean-text control.

Index-Translate is **hosted official API inference**, not local 35B inference. Its 648 frozen requests use the current production prompt, target-language rules/examples, quoted `[self]`/`[peer]` context, Korean source language, current channel `self`, temperature 0, maximum 1,024 tokens, and thinking disabled. Scene metadata is unknown and omitted. Its prompt SHA-256 is `db009e1bda9f8d8a70b1dc0a7eb8dd8ea6a2f3d8a9bb26ffb6b9b645fda754ad`, different from the base fallback `4a358267…`. Existing participants retain their historical conditions and overrides.

The current roster includes DeepSeek V4.1 Flash, Claude Haiku 5.5, and Index-Translate's production deployment. Gemma 4 31B, Gemma 4 12B QAT Q4, Gemma 4 E4B FP16, and Index-Translate 2B/9B are not in this snapshot. Saved translations are reused; a changed judge, prompt contract, or reporting filter is not a translation-model improvement.

## Original Coverage and Measurement Boundaries

[Run status](reports/run-status.json) remains **9,703 successful translations and judgments / 9,720 expected cells**, with 17 unresolved translation cells (DeepL 4, Gemini Live 8, Soniox 5), no failed judgments, and no unjudged successful translations. The translation-failure journal retains 22 historical records. **`benchmarkValid: false` is unchanged:** selecting CER-clean rows does not repair failures or make the original grid complete.

[Latency summary](evidence/source-reports/latency-summary.json) retains saved timings, not newly filtered or newly measured performance. Index's 648 API requests have mean 298 ms, p50 282 ms, p95 429 ms, and 85.62 completion tokens per request-wall-clock second; these are total hosted-request measurements, not TTFT or decode-only throughput. Direct speech session durations include paced context/current audio and are not equivalent to LLM-only request latency. Unknown historical Astra dollar cost is not zero cost.

## Evidence and Offline Reproduction

- [Manifest](manifest.json), [assembly provenance](evidence/assembly-provenance.json), [import provenance](import-provenance.json): identities, source lineage, source/local SHA-256 mappings, and workstation-path sanitization.
- [Translations](evidence/translations.jsonl), [normalized judgments](evidence/judge-normalized.jsonl), [raw judgments](evidence/judge-raw.jsonl): original cell-level evidence, unchanged by the reporting filter.
- [`reports/`](reports/): explicitly scoped primary conditional, unfiltered common/all-valid, coverage, and text-only views. [`evidence/source-reports/`](evidence/source-reports/) retains the original recognition diagnostics, costs, timings, and summaries.
- [`inputs/`](inputs/): exact dataset, compact judge assets, and imported prompt/request evidence. Source paths retained in reports are provenance identifiers, not required local filesystem paths.

Path-safe artifacts retain source bytes; sanitized JSON has explicit source/local hashes and transformations. [Offline import, rebuild, verification, and release commands](../../docs/reproducibility.md) regenerate the conditional display without provider calls or rewriting the saved source observations.
