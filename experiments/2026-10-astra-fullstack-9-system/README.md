# Historical Experiment 2 — October Astra High Nine-System Full-Stack Translation

Superseded as the current Experiment 2 by the [November 11-system comparison](../2026-11-astra-fullstack-11-system/) and then the [December 12-system comparison](../2026-12-astra-fullstack-12-system/). This snapshot retains its original six-cascade + three-direct roster, 635-cell intersection, and incomplete coverage. Its Qwen and Soniox direct systems are reused in the current comparison (the November publication also reused its Gemini 3.5 Live rows); its roster-specific CER intersections are not current diagnostics.

## Setup

- **Saved run:** `fullstack-9arm-astra-high-20261008-001`; the existing Astra-high comparison of **six ASR→LLM cascades and three direct speech translators**. This publication imports saved observations without new ASR, TTS, translation, or judge calls.
- **Task:** Korean speech with one to three prior context turns → English, Japanese, or Simplified Chinese text. Output speech/TTS quality is not evaluated.
- **Grid:** 216 Korean items × three targets = **648 expected cells per system**, **5,832 total**.
- **Judge:** `gpt-6-astra-effort-high`, `codex-oauth`, reasoning `high`, low response verbosity, compact `gemba-mqm-context-v2-compact`. The judge uses canonical Korean source/context, not recognized transcripts, so recognition errors remain part of translation quality.
- **Dataset:** exact [runtime snapshot](inputs/runtime.json), SHA-256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`. See [runtime revisions](../../docs/dataset.md#published-runtime-revisions) before substituting the root historical authoring dataset.
- **Shared observations:** the three direct speech systems reuse the same saved translations and Astra judgments as [Experiment 1](../2026-10-astra-integrated-15-system/), not independent repetitions. The [shared-observation check](reports/shared-direct-observations.json) verifies equivalent saved payloads for all 1,931 direct-speech translations and their normalized/raw judgments. Experiment 1 now filters only its speech headline rows to each system's own current-CER ≤ 5% subset; **this experiment remains unfiltered and ranked on 635 shared successful cells**. Its scores, counts, and charts are unchanged by Experiment 1's reporting filter.

## Architectures

| Architecture | Systems | Translation input |
| --- | --- | --- |
| ASR→LLM · six cascades | Gemini 3.5 Transcribe → GPT-6 Luna none / Gemma 4 26B; Soniox pure STT → GPT-6 Luna none / Gemma 4 26B; Qwen3-ASR 0.6B / 1.7B → Gemma 4 26B | Separately collected recognized current/context text |
| Direct speech · three systems | Qwen 3.8 LiveTranslate Flash Realtime; Gemini 3.5 Live Translate Preview; Soniox STT-RT v5 one-way translation | Synthesized Korean current/context audio |

Gemini **Transcribe** is distinct from Gemini **Live Translate**. Soniox pure-STT cascades are distinct from Soniox's translation-enabled speech sessions. Qwen-ASR→Luna combinations were not collected and are not included. The source comparison confirms matching current and ordered context audio hashes for all **635 shared translated cells**; asset identity is not a synchronized new nine-system recording.

## Main Quality — 635 Common Cells

Every primary mean below uses the same **635 source-language cells successfully judged for all nine systems**. All-valid means use each system's own successful coverage and are shown separately. Failed/missing cells are excluded, never zero-filled. Minor/major/critical penalty weights are 1/5/25; lower is better.

![Astra high nine-system full-stack translation leaderboard, 635 matched cells](assets/leaderboard.svg)

| Rank | Speech → translation | Architecture | Common mean (n=635) | All-valid mean | Valid / 648 |
| ---: | --- | --- | ---: | ---: | ---: |
| 1 | Gemini 3.5 Transcribe → GPT-6 Luna · reasoning none | ASR→LLM | 0.608 | 0.634 | 648 |
| 2 | Soniox pure STT → GPT-6 Luna · reasoning none | ASR→LLM | 0.795 | 0.796 | 648 |
| 3 | Gemini 3.5 Transcribe → Gemma 4 26B A4B IT | ASR→LLM | 1.083 | 1.093 | 648 |
| 4 | Soniox pure STT → Gemma 4 26B A4B IT | ASR→LLM | 1.317 | 1.307 | 648 |
| 5 | Qwen3-ASR 1.7B → Gemma 4 26B A4B IT | ASR→LLM | 1.320 | 1.306 | 648 |
| 6 | Qwen 3.8 LiveTranslate Flash Realtime | Direct speech | 1.858 | 1.872 | 648 |
| 7 | Qwen3-ASR 0.6B → Gemma 4 26B A4B IT | ASR→LLM | 2.266 | 2.270 | 648 |
| 8 | Gemini 3.5 Live Translate Preview | Direct speech | 3.526 | 3.513 | 640 |
| 9 | Soniox STT-RT v5 · one-way translation | Direct speech | 4.665 | 4.687 | 643 |

Values rounded to three decimals. Exact [common-cell means](reports/summary-overall.penalty.common-cell.json), [all-valid means](reports/summary-overall.penalty.json), [ranking and coverage](reports/ranking-summary.json), and [source full-stack comparison](evidence/source-reports/fullstack-comparison.json) retain participant IDs, sums, and intersections.

Gemini Transcribe→Luna has the lowest observed penalty. Qwen 3.8 is the lowest-penalty direct speech system, behind five cascades and ahead of Qwen3-ASR 0.6B→Gemma. Soniox pure STT→Gemma is marginally lower than Qwen3-ASR 1.7B→Gemma on the shared 635 cells, while the all-valid 648-cell order is reversed. These are point estimates, not statistically established distinctions or an ASR ranking independent of the downstream translator.

## Coverage and Preserved Source Metadata

There are **5,819 successful translations and judgments / 5,832 expected cells**, **13 unresolved translations** (Gemini Live 8, Soniox 5), and **zero failed or missing judgments for successful translations**. The six cascades and Qwen direct speech each have all 648 valid cells. `benchmarkValid: false` remains visible in the [rebuilt status](reports/run-status.json).

The preserved source [run-status report](evidence/source-reports/run-status.json) uses `totalExpected: 5819`, counting available translations rather than the full experimental grid. The publication does not overwrite that source evidence: its actual expected grid is 216 × 3 × 9 = **5,832**, independently supported by [preparation evidence](evidence/preparation.json) and the source comparison's `status.expectedSlots`. The rebuilt status and primary coverage use this full grid, not 5,819 as an allegedly complete denominator.

The former six-cascade-only publication is replaced by this nine-system view. The earlier September Gemini-judge comparison remains [historical](../2026-09-fullstack/); its 618-cell intersection is not reused here.

## Recognition-Conditioned Diagnostics

The preserved [nine-system CER comparison](evidence/source-reports/fullstack-current-cer-le5-comparison.json) and [cell export](evidence/source-reports/fullstack-current-cer-le5-cells.jsonl) distinguish each system's own clean-current subset from a common clean intersection.

| System | Own current-CER ≤ 5% n | Own-subset mean | Shared clean-current mean (n=50) |
| --- | ---: | ---: | ---: |
| Gemini Transcribe → Luna none | 471 | 0.393 | 0.120 |
| Soniox pure STT → Luna none | 375 | 0.285 | 0.320 |
| Gemini Transcribe → Gemma 26B | 471 | 0.728 | 0.620 |
| Soniox pure STT → Gemma 26B | 375 | 0.712 | 0.340 |
| Qwen3-ASR 1.7B → Gemma 26B | 384 | 0.836 | 0.440 |
| Qwen 3.8 LiveTranslate Flash Realtime | 286 | 1.168 | 0.740 |
| Qwen3-ASR 0.6B → Gemma 26B | 222 | 0.671 | 0.560 |
| Gemini 3.5 Live Translate Preview | 224 | 2.969 | 2.660 |
| Soniox STT-RT v5 translation | 357 | 3.501 | 2.800 |

CER uses trim-only Unicode-codepoint Levenshtein distance divided by reference length, inclusive threshold 0.05, with no rounding before selection. Current utterance and concatenated prior-context CER are computed separately against the canonical Korean text. Missing recognition is unavailable, not clean.

The nine own subsets sum to **3,165 selected cells**, not a shared denominator. The all-nine successfully judged clean-current intersection is **50 cells**; additionally requiring clean context leaves only **5**. These conditional diagnostics are not ASR-free translation scores and do not replace the main 635-cell ranking. The former six-cascade intersections (120 / 21) must not be relabeled as nine-system intersections.

## Timing — Different Measurement Boundaries

**Integrated cascade end-to-end latency was not measured.** Cascades used separately collected ASR transcripts. Their saved translation request time is LLM-only; adding separate ASR measurements does not create a measured end-to-end result. Direct speech session time includes realtime-paced current/context audio and session waits, not just translation inference.

### Cascade LLM-Only Requests

The following saved request times are milliseconds, with R7 p95 interpolation; each row has 648 timings.

| Cascade | Mean ms | p95 ms |
| --- | ---: | ---: |
| Gemini Transcribe → Luna none | 1,595 | 2,446 |
| Soniox pure STT → Luna none | 1,511 | 2,077 |
| Gemini Transcribe → Gemma 26B | 799 | 1,289 |
| Soniox pure STT → Gemma 26B | 1,144 | 2,071 |
| Qwen3-ASR 1.7B → Gemma 26B | 786 | 1,244 |
| Qwen3-ASR 0.6B → Gemma 26B | 788 | 1,208 |

### Direct Speech — Paced Full Sessions

| Product | Timed cells | Mean ms | p95 ms (R7) |
| --- | ---: | ---: | ---: |
| Qwen 3.8 LiveTranslate Flash Realtime | 648 | 32,916 | 68,108 |
| Gemini 3.5 Live Translate Preview | 640 | 37,684 | 75,820 |
| Soniox STT-RT v5 translation | 643 | 33,996 | 69,359 |

These two timing tables are **not equivalent latency metrics**. Values come from [saved translation metrics](evidence/translation-metrics.jsonl), not new measurements made by rejudging/publication. The generated [metric capture summary](reports/metric-capture-summary.json) explicitly uses nearest-rank percentiles; its percentile convention differs from the R7 tables above. Historical ASR timing units and boundaries remain documented in the [September timing report](../2026-09-fullstack/reports/fullstack-latency.json). Unknown historical Astra dollar costs are not zero cost.

## Evidence and Offline Reproduction

- [Manifest](manifest.json), [preparation provenance](evidence/preparation.json), [import provenance](import-provenance.json): source identity, participant/model configuration, frozen inputs, and source/local SHA-256 mappings. No assembly-provenance file is invented for a source that records preparation instead.
- [Translations](evidence/translations.jsonl), [normalized judgments](evidence/judge-normalized.jsonl), [raw judgments](evidence/judge-raw.jsonl), [failure evidence](evidence/translation-failures.jsonl), and captured request metrics retain the saved cell observations.
- [`reports/`](reports/): recomputed all-valid/common quality summaries, slices, intersections, coverage, and charts. [`evidence/source-reports/`](evidence/source-reports/): source nine-system comparisons and recognition diagnostics.
- [`inputs/`](inputs/): exact runtime dataset, compact judge prompt assets, and referenced translation prompt snapshots.
- [Source verification](evidence/verification.json) is a historical **preflight** record, not final completion evidence. [Completion](evidence/completion.json) records the actual October 8 run/report finishing successfully; final imported judgments establish the 5,819 assessed cells.

Path-safe artifacts remain byte-identical source copies; workstation-specific paths/private fields are sanitized where required, with original/local hashes and transformations recorded. [Offline import, rebuild, verification, and release commands](../../docs/reproducibility.md) do not require model credentials or new provider calls.
