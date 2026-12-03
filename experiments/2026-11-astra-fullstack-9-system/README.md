# Source Snapshot — November Astra High Nine-Cascade Translation

The [current Experiment 2](../2026-12-astra-fullstack-12-system/) (like the [November 11-system publication](../2026-11-astra-fullstack-11-system/) before it) selects eight cascades from this snapshot, excludes Qwen3-ASR 0.6B→Gemma, and adds saved all-in-one speech translators. This directory preserves the original nine-cascade source evidence and 648-cell scores; it is not the current leaderboard.

## Setup

- **Saved run:** `fullstack-9arm-current-20261107-001`.
- **Source roster:** nine ASR→translation cascades; no direct speech translators in this saved source run. Its complete original grid is retained for provenance and offline reconstruction.
- **Task:** Korean current utterance and conversational history → English, Japanese, or Simplified Chinese text. The translator consumes recognized text; the judge uses canonical Korean source/context, so recognition errors can affect the final translation penalty. Output speech quality is not evaluated.
- **Grid:** 216 items × three target languages × nine systems = **5,832 cells**. All nine have **648 successful translations and judgments**, including 216 per target language.
- **Judge:** `gpt-6-astra-effort-high`, `codex-oauth`, reasoning effort `high`, prompt set `gemba-mqm-context-v2-compact`. MQM severity weights are minor/major/critical = 1/5/25; lower mean penalty is better.
- **Dataset:** [pinned runtime](inputs/runtime.json), SHA-256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`, the same metadata revision as the October Astra snapshots, not the historical root runtime.

## Main Quality — 648 Common Cells

Every mean uses the same **648 source-language cells**. All-valid and common-cell means coincide; no CER filter or missing-cell imputation is applied.

![Nine ASR-to-translation cascades ranked by Astra high MQM penalty on 648 common cells](assets/leaderboard.svg)

| Rank | ASR → translation system | Mean penalty | Observation lineage |
| ---: | --- | ---: | --- |
| 1 | Gemini 3.5 Transcribe → GPT-6 Luna · reasoning none | 0.634 | Reused |
| 2 | Soniox pure STT → GPT-6 Luna · reasoning none | 0.796 | Reused |
| 3 | Gemini 3.5 Transcribe → Gemma 4 26B A4B IT | 1.093 | Reused |
| 4 | Qwen3-ASR 1.7B → Gemma 4 26B A4B IT | 1.306 | Reused |
| 5 | Soniox pure STT → Gemma 4 26B A4B IT | 1.307 | Reused |
| 6 | Fun-ASR-MLT-Nano Q8_0 → Gemma 4 26B A4B IT | 1.491 | New |
| 7 | Saved Gemini 3.5 Transcribe → Index Translator 35B-A3B | 1.579 | New |
| 8 | Fun-ASR-MLT-Nano Q8_0 → Index Translator 35B-A3B | 2.142 | New |
| 9 | Qwen3-ASR 0.6B → Gemma 4 26B A4B IT | 2.270 | Reused |

Rounded to three decimals. [Exact common-cell means](reports/summary-overall.penalty.common-cell.json) · [all-valid means](reports/summary-overall.penalty.json) · [language slices](reports/leaderboard.by-language.common-cell.json) · [ranking and coverage](reports/ranking-summary.json).

Gemini Transcribe→Luna has the lowest observed mean. Qwen3-ASR 1.7B→Gemma narrowly precedes Soniox→Gemma on the full 648-cell set; this is not evidence of statistical significance. Their historical 635-cell ordering was reversed because that comparison excluded cells missing in the direct speech systems. The six reused systems have not improved or worsened through a rerun: their new headline means equal their old all-valid 648-cell means.

These are single-pass deployment/prompt-condition results, not a controlled same-prompt model ranking or an ASR-only ranking. Gemini Transcribe is not Gemini Live Translate, and Soniox pure STT is not Soniox direct speech translation. The three direct systems and their historical 50-cell/5-cell clean intersections are not part of this roster.

## Coverage and Lineage

**5,832 / 5,832 assessed cells; zero translation failures, zero judge failures, zero unjudged successful translations; `benchmarkValid: true`.** [Recomputed status](reports/run-status.json) and [saved source status](evidence/source-reports/run-status.json) retain the complete grid.

The [assembly provenance](evidence/assembly-provenance.json) combines:

- `fullstack-6arm-astra-high-20261008-001`: **3,888 saved translations and judgments** from the six existing cascades, reused without rejudging.
- `fullstack-3arm-current-20261107-001`: **1,944 new translations and successful judgments**, 648 for each new arm: Gemma/Fun-ASR, Index/Fun-ASR, and Index/saved-Gemini-ASR.

The [source experiment summary](evidence/experiment-summary.json) explicitly records `oldJudgeAuditSkippedAtUserRequest: true`. Offline publication validates the bundled records and recomputes penalties; it does not retrospectively audit or rerun the old judge sessions. The source reports **zero new cloud ASR calls**; the current local Fun-ASR collection is separate from the reused Gemini transcript snapshot. Zero API calls during assembly/publication does not mean the 1,944 new translations and judgments were never collected or were free.

## Recognition and Timing Boundaries

The source summary reports `fun-asr-mlt-nano-2512-q8-0-transcribe-cpu` for ASR run `asr-funmlt-current-20261107-001`, with **648 successful turn recognitions**: 216 current utterances and 432 context turns. These turn counts are not the 648 source-language translation cells per system.

- Mean current-utterance CER: **6.165%**; mean CER across all turns: **5.786%**. These are recognition diagnostics, not a CER-selected MQM headline or an ASR-free score.
- Mean native decode latency: **1,664 ms per turn**, or **1,429 ms for current turns**. This excludes model activation.
- Translation-request latency is measured separately from ASR decode. Their sum is **not measured integrated ASR→translation end-to-end latency**.

| Newly collected translation arm | Timed requests | Mean MT request ms | p95 MT request ms (R7) |
| --- | ---: | ---: | ---: |
| Gemma 26B / Fun-ASR Q8_0 | 648 | 691 | 1,010 |
| Index 35B / saved Gemini Transcribe | 648 | 1,054 | 2,035 |
| Index 35B / Fun-ASR Q8_0 | 648 | 1,064 | 1,863 |

These request measurements include the saved provider/request boundary, not decode-only speed. Full new-arm timing/usage is retained in the [source summary](evidence/experiment-summary.json) and [source participant latency report](evidence/source-reports/latency-by-participant.json). The derived [metric capture summary](reports/metric-capture-summary.json) uses nearest-rank quantiles rather than the source MT summary's R7 interpolation. Captured cost estimates are not billing statements; Astra USD conversion remains unknown, not zero.

## Evidence and Offline Reproduction

- [Manifest](manifest.json): exact nine participant IDs and provider model IDs, including hosted `Index-Translate-35B-A3B`; not a local GGUF claim.
- [Import provenance](import-provenance.json): source/local SHA-256 mappings and any sanitization of private paths/fields.
- [Translations](evidence/translations.jsonl), [normalized judgments](evidence/judge-normalized.jsonl), [raw judgments](evidence/judge-raw.jsonl), and [cell manifest](evidence/cell-manifest.jsonl): per-cell evidence for independent recomputation.
- [`inputs/`](inputs/): pinned runtime and imported prompt assets. The merged manifest's fallback translation prompt is not proof of identical prompts across all participants; preserve recorded source lineage and deployment conditions.
- Saved [Fun-ASR inputs](inputs/asr/local/) and [Gemini inputs](inputs/asr/gemini/) retain recognized current/context text and input/audio identities. [New-arm provenance](evidence/new-cascades/fullstack-provenance.json) pins their source selection; [Fun-ASR evidence](evidence/asr/) retains runtime/readiness and collection status.
- [Reused-cascade audit](reports/reused-cascade-observations.json): exact payload preservation for 3,888 translations, raw/normalized judgments, and each metric stream, excluding publication identity and explicitly retained extraction lineage.
- [`reports/`](reports/): regenerated quality summaries, coverage, common-cell keys, timing capture, and charts. [`evidence/source-reports/`](evidence/source-reports/): saved source reports.

From the repository root:

```bash
npm run experiments:rebuild
npm run experiments:verify
```

To import the saved source collection again:

```bash
npm run experiments:import -- --source-root ../prompt-ab-tester
```

These commands do not invoke ASR, TTS, translation, or judge providers. [Reproducibility](../../docs/reproducibility.md) documents the publication/collection boundary and public-release verification.
