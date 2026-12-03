# Historical Experiment 1 — November Astra High 22-System Integrated Comparison

Superseded as the current Experiment 1 by the [December 23-system comparison](../2026-12-astra-integrated-23-system/), which carries these systems unchanged except Gemini 3.5 Live Translate: that row is replaced by a December re-collection made together with the appended Gemini 4 Live Translate under a different client protocol (3,000 ms trailing silence per turn instead of this snapshot's 700 ms). This directory preserves the November evidence and headline; it is not the current leaderboard.

## Setup

- **Saved run:** `unified-22arm-astra-high-20261125-001`, assembled offline on 2026-11-25 from the preserved [15-system snapshot](../2026-10-astra-integrated-15-system/) plus seven appended text systems. The 15 existing systems are carried without new translation or judge calls; only the seven additions received new translations and Astra judgments.
- **Judge:** `gpt-6-astra-effort-high`, `codex-oauth`, reasoning `high`, compact `gemba-mqm-context-v2-compact`. Astra is not a translation participant.
- **Original grid:** 216 Korean dialogue items × English, Japanese, Simplified Chinese = 648 expected cells per system; 22 systems = 14,256 cells.
- **Inputs:** 19 text-input systems and 3 direct speech translators. Speech systems receive two-voice synthesized Korean current/context audio, not clean text. TTS: Qwen3-TTS-12Hz-0.6B-CustomVoice; self `sohee`, other `uncle_fu`.
- **Dataset:** exact [runtime snapshot](inputs/runtime.json), SHA-256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`. It omits historical `relativeTimeLabel` metadata; see [dataset revisions](../../docs/dataset.md#published-runtime-revisions).
- **Score:** mean GEMBA-MQM penalty, minor 1 / major 5 / critical 25; lower is better.

## Primary Leaderboard

- **Text:** each text system uses **all of its own successfully judged cells**: 648 for every text system except DeepL (644, because of 4 historical unresolved translations). Text systems are no longer restricted to the 631-cell all-system intersection.
- **Speech:** unchanged from the 15-system snapshot: each system's own successfully judged cells whose recognized **current utterance** has **CER ≤ 0.05**, inclusively. Missing recognition and unsuccessful translation/judgment cells are excluded, not assigned zero.
- **Interpretation:** this is a **mixed-denominator overview**, not a matched-cell ranking across all 22 systems. Sample composition differs between the complete text grids, DeepL's 644 cells, and the three speech subsets.

![Integrated comparison: text on each system's own valid cells, speech on its own current-CER ≤ 5% subset, with unequal denominators](assets/leaderboard.svg)

| Rank | System | Input | Primary mean | Scored n | Selection |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | GPT-6 Luna | Text | 0.218 | 648 | Own valid cells |
| 2 | DeepSeek V4.1 Flash · thinking disabled | Text | 0.471 | 648 | Own valid cells |
| 3 | Gemma 4 26B A4B IT | Text | 0.634 | 648 | Own valid cells |
| 4 | DeepSeek V4 Flash 0731 | Text | 0.738 | 648 | Own valid cells |
| 5 | **K-EXAONE 2.5 · official API, reasoning low** | Text | 1.066 | 648 | Own valid cells |
| 6 | Index-Translate-35B-A3B · official API, production prompt | Text | 1.103 | 648 | Own valid cells |
| 7 | Claude Haiku 5.5 · thinking disabled | Text | 1.130 | 648 | Own valid cells |
| 8 | Qwen 3.8 LiveTranslate Flash Realtime | Speech | 1.168 | 286 | Own current-CER ≤ 5% |
| 9 | Gemma 4 E4B IT QAT · UD-Q4_K_XL | Text | 1.952 | 648 | Own valid cells |
| 10 | **Hy-MT3-7B · Q8_0** | Text | 1.980 | 648 | Own valid cells |
| 11 | Hy-MT2-7B · UD-Q4_K_XL | Text | 2.011 | 648 | Own valid cells |
| 12 | **PLaMo 3 Translate 2B · Q4_K_M** | Text | 2.381 | 648 | Own valid cells |
| 13 | **VRCLS server translation** | Text | 2.694 | 648 | Own valid cells |
| 14 | Papago Web | Text | 2.844 | 648 | Own valid cells |
| 15 | Gemini 3.5 Live Translate Preview | Speech | 2.969 | 224 | Own current-CER ≤ 5% |
| 16 | MiLMMT-46-4B v1.0 · X0 native | Text | 3.035 | 648 | Own valid cells |
| 17 | Soniox STT-RT v5 · one-way translation | Speech | 3.501 | 357 | Own current-CER ≤ 5% |
| 18 | **PLaMo 3 Translate 0.8B · Q4_K_M** | Text | 3.932 | 648 | Own valid cells |
| 19 | DeepL API | Text | 3.974 | 644 | Own valid cells |
| 20 | **Hy-MT3-1.8B · Q8_0 · model-card default prompt** | Text | 4.017 | 648 | Own valid cells |
| 21 | Google Cloud Translation Basic | Text | 4.503 | 648 | Own valid cells |
| 22 | **Hy-MT2-1.8B · Q4_K_M · model-card default prompt** | Text | 5.048 | 648 | Own valid cells |

Bold rows are new relative to the 15-system snapshot. Values rounded to three decimals. Exact [primary means and sample counts](reports/summary-overall.penalty.primary.json), [primary selected cells](reports/primary-selected-cells.jsonl), [primary target-language slices](reports/leaderboard.by-language.primary.json), and [ranking/selection metadata](reports/ranking-summary.json) reproduce this display.

GPT-6 Luna has the lowest observed penalty; DeepSeek V4.1 follows. K-EXAONE 2.5 (reasoning low) ranks fifth, narrowly ahead of Index-Translate's production deployment, and VRCLS server translation ranks just above Papago. Among the added local models, Hy-MT3-7B is on par with Hy-MT2-7B (1.980 vs 2.011), PLaMo 3 Translate 2B improves substantially on its 0.8B sibling (2.381 vs 3.932) and has the lowest Japanese penalty of any added system (1.745), and Hy-MT3-1.8B improves on Hy-MT2-1.8B under the same model-card prompt (4.017 vs 5.048). Do not interpret the mixed ordering as a like-for-like text-versus-speech quality ranking.

### Added Systems by Target Language

| System | English | Japanese | Simplified Chinese |
| --- | ---: | ---: | ---: |
| K-EXAONE 2.5 · reasoning low | 0.616 | 1.389 | 1.194 |
| VRCLS server translation | 2.199 | 2.995 | 2.889 |
| Hy-MT3-7B · Q8_0 | 2.310 | 1.815 | 1.815 |
| Hy-MT2-7B · UD-Q4_K_XL (existing) | 2.227 | 1.912 | 1.894 |
| PLaMo 3 Translate 2B · Q4_K_M | 2.421 | 1.745 | 2.977 |
| PLaMo 3 Translate 0.8B · Q4_K_M | 4.125 | 2.856 | 4.815 |
| Hy-MT3-1.8B · Q8_0 · default prompt | 4.574 | 3.690 | 3.787 |
| Hy-MT2-1.8B · Q4_K_M · default prompt | 5.102 | 5.051 | 4.991 |

Each cell is a mean over 216 items; see [primary target-language slices](reports/leaderboard.by-language.primary.json).

## Added Systems and Their Conditions

Five additions are local llama.cpp deployments; K-EXAONE 2.5 and VRCLS are hosted services. Each addition is a separate translation-only run followed by an Astra high `--rejudge-from-run` judgment of exactly those saved translations.

| System | Weights | Prompt condition | Sampling |
| --- | --- | --- | --- |
| Hy-MT3-7B | `tencent/Hy-MT3-7B-GGUF` `Hy-MT3-7B-Q8_0.gguf` | Same as the existing Hy-MT2-7B row: [shared policy prompt](inputs/prompts/puripuly-translation-latest.md) as system message, serialized context + current utterance as user message | temperature 0.7, top_p 0.6, top_k 20, repetition penalty 1.05 (model card) |
| Hy-MT3-1.8B | `tencent/Hy-MT3-1.8B-GGUF` `Hy-MT3-1.8B-Q8_0.gguf` | Same as the Hy-MT2-1.8B row: model-card ["Default Translation" prompt](inputs/prompts/hymt2-default-translation.md) as the only user message; current utterance only (context-blind) | model-card values, max 4,096 tokens |
| Hy-MT2-1.8B | `tencent/Hy-MT2-1.8B-GGUF` `Hy-MT2-1.8B-Q4_K_M.gguf` | Model-card "Default Translation" prompt; current utterance only | model-card values, max 4,096 tokens |
| PLaMo 3 Translate 2B | `pfnet/plamo-3-translate-2b-GGUF` `plamo-3-translate-2b-Q4_K_M.gguf` | PFML3 `pfml3-v1` prompt (below); shared policy prompt unused | greedy, max 1,024 tokens |
| PLaMo 3 Translate 0.8B | `pfnet/plamo-3-translate-0.8b-GGUF` `plamo-3-translate-0.8b-Q4_K_M.gguf` | PFML3 `pfml3-v1` prompt (below); shared policy prompt unused | greedy, max 1,024 tokens |
| K-EXAONE 2.5 | EXAONE API Platform, `k-exaone_v2.5` | [Shared policy prompt](inputs/prompts/puripuly-translation-latest.md) as system message, serialized context + current utterance as user message; reasoning content is not part of the judged output | `reasoning_effort: low`; other parameters at API defaults |
| VRCLS server translation | Developer server route used by the installed VRCLS client (`vrcls-webtranslate-v2`) | Current utterance only (context-blind); shared policy prompt unused | Service-side |

The Hy-MT3 model card's default translation prompt is textually identical to Hy-MT2's, so both 1.8B rows share one prompt file and fingerprint. PLaMo 3 Translate is not instruction-tuned; it receives a PFML3 completion prompt in which prior turns contribute only their text (no speaker labels), followed by the Korean current utterance and the target language:

```text
<|plamo:tag|>dataset<|plamo:msg|>translation<|plamo:tag|>context<|plamo:msg|>{prior turn texts, newline-joined}<|plamo:tag|>input<|plamo:key|>lang<|plamo:val|>ko<|plamo:msg|>{current utterance}<|plamo:tag|>output<|plamo:key|>lang<|plamo:val|>{en|ja|zh-hans}<|plamo:msg|>
```

The context segment is omitted when there is no prior text. Exact per-participant conditions, model identities, and prompt fingerprints are in the [participant provenance report](evidence/source-reports/participant-prompt-modality-provenance.json) and [assembly provenance](evidence/assembly-provenance.json).

## Audit Views

Unfiltered observations remain auditable rather than being overwritten:

- [All-22 common-cell report](reports/summary-overall.penalty.common-cell.json): 631 cells shared by every system, including the speech systems' translation failures. This was the text denominator of the 15-system headline; it is now an audit view.
- [All-valid report](reports/summary-overall.penalty.json) and [available-result SVG](reports/leaderboard.available.svg): every system's own valid cells without the speech CER condition.
- [Text-only view](reports/text-only/ranking-summary.json): 644 cells shared by the 19 text systems. Its [chart](reports/text-only/leaderboard.common-cell.svg) and [means](reports/text-only/summary-overall.penalty.common-cell.json) are a matched text comparison but do not replace the headline.
- The speech CER inputs ([full speech-cell report](evidence/source-reports/audio-current-cer-le5-astra-high.json), [clean-cell export](evidence/source-reports/audio-current-cer-le5-cells.jsonl)) are carried from the 15-system snapshot with only the run identity retargeted; their 867 selected observations are identical.

## Prompt and Modality Conditions

This is a **deployment/system comparison**, not a controlled same-prompt model comparison. Existing participants keep the prompt, native template, and provider-specific context handling recorded in the 15-system snapshot; Index-Translate remains the hosted official API with its frozen production prompt. A manifest fallback prompt label does not establish that a provider actually received that prompt. Audio history is not a clean-text control.

## Coverage and Measurement Boundaries

[Run status](reports/run-status.json): **14,239 successful translations and judgments / 14,256 expected cells**, with the same 17 historical unresolved translation cells (DeepL 4, Gemini Live 8, Soniox 5). The seven additions have complete 648-cell grids. There are no failed judgments and no unjudged successful translations. **`benchmarkValid: false` is unchanged** because the historical gaps are preserved, not repaired.

Eighteen judgments of the added systems first exhausted three attempts on HTTP 429 rate limits and were re-requested; every final judgment is status ok. The transient failure rows are listed in [assembly provenance](evidence/assembly-provenance.json) (`resolvedJudgeFailureHistoryOmitted`) rather than in `evidence/judge-failures.jsonl`.

Saved request timings are in [latency by participant](evidence/source-reports/latency-by-participant.json); they are per-request measurements on the collection machine, not controlled speed comparisons. Unknown Astra dollar cost is not zero cost.

## Evidence and Offline Reproduction

- [Manifest](manifest.json), [assembly provenance](evidence/assembly-provenance.json), [import provenance](import-provenance.json): identities, source lineage, source/local SHA-256 mappings, and sanitization.
- [Translations](evidence/translations.jsonl), [normalized judgments](evidence/judge-normalized.jsonl), [raw judgments](evidence/judge-raw.jsonl): cell-level evidence.
- [`reports/`](reports/): primary, unfiltered common/all-valid, coverage, and text-only views. [`evidence/source-reports/`](evidence/source-reports/) retains the source summaries, recognition diagnostics, costs, and timings.
- [`inputs/`](inputs/): exact dataset, compact judge assets, and prompt evidence.

[Offline import, rebuild, verification, and release commands](../../docs/reproducibility.md) regenerate every report and chart without provider calls.
