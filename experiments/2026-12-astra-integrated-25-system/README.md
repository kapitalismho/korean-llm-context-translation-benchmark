# Main Experiment 1 — Astra High 25-System Integrated Comparison

## Setup

- **Saved run:** `unified-25arm-astra-high-20261209-001`, assembled offline on 2026-12-09 from the preserved [23-system snapshot](../2026-12-astra-integrated-23-system/). All 23 systems are carried without new translation or judge calls. **Muse Ember 1.1** and **Inkling 2 Mini** are appended; each comes from its own translation-only run plus one Astra high `--rejudge-from-run` judgment.
- **Judge:** `gpt-6-astra-effort-high`, `codex-oauth`, reasoning `high`, compact `gemba-mqm-context-v2-compact`. Astra is not a translation participant.
- **Original grid:** 216 Korean dialogue items × English, Japanese, Simplified Chinese = 648 expected cells per system; 25 systems = 16,200 cells.
- **Inputs:** 21 text-input systems and 4 direct speech translators. Speech systems receive two-voice synthesized Korean current/context audio, not clean text. TTS: Qwen3-TTS-12Hz-0.6B-CustomVoice; self `sohee`, other `uncle_fu`.
- **Dataset:** exact [runtime snapshot](inputs/runtime.json), SHA-256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`. It omits historical `relativeTimeLabel` metadata; see [dataset revisions](../../docs/dataset.md#published-runtime-revisions).
- **Score:** mean GEMBA-MQM penalty, minor 1 / major 5 / critical 25; lower is better.

## Primary Leaderboard

- **Text:** each text system uses **all of its own successfully judged cells**: 648 for every text system except DeepL (644, because of 4 historical unresolved translations).
- **Speech:** each system's own successfully judged cells whose recognized **current utterance** has **CER ≤ 0.05**, inclusively. Missing recognition and unsuccessful translation/judgment cells are excluded, not assigned zero.
- **Interpretation:** this is a **mixed-denominator overview**, not a matched-cell ranking across all 25 systems. Sample composition differs between the complete text grids, DeepL's 644 cells, and the four speech subsets.

![Integrated comparison: text on each system's own valid cells, speech on its own current-CER ≤ 5% subset, with unequal denominators](assets/leaderboard.svg)

| Rank | System | Input | Primary mean | Scored n | Selection |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | GPT-6 Luna | Text | 0.218 | 648 | Own valid cells |
| 2 | DeepSeek V4.1 Flash · thinking disabled | Text | 0.471 | 648 | Own valid cells |
| 3 | **Muse Ember 1.1 · OpenRouter free, reasoning minimal** | Text | 0.591 | 648 | Own valid cells |
| 4 | Gemma 4 26B A4B IT | Text | 0.634 | 648 | Own valid cells |
| 5 | DeepSeek V4 Flash 0731 | Text | 0.738 | 648 | Own valid cells |
| 6 | K-EXAONE 2.5 · official API, reasoning low | Text | 1.066 | 648 | Own valid cells |
| 7 | Index-Translate-35B-A3B · official API, production prompt | Text | 1.103 | 648 | Own valid cells |
| 8 | Claude Haiku 5.5 · thinking disabled | Text | 1.130 | 648 | Own valid cells |
| 9 | Qwen 3.8 LiveTranslate Flash Realtime | Speech | 1.168 | 286 | Own current-CER ≤ 5% |
| 10 | Gemini 4 Live Translate | Speech | 1.755 | 384 | Own current-CER ≤ 5% |
| 11 | Gemma 4 E4B IT QAT · UD-Q4_K_XL | Text | 1.952 | 648 | Own valid cells |
| 12 | Hy-MT3-7B · Q8_0 | Text | 1.980 | 648 | Own valid cells |
| 13 | Hy-MT2-7B · UD-Q4_K_XL | Text | 2.011 | 648 | Own valid cells |
| 14 | Gemini 3.5 Live Translate Preview · December re-collection | Speech | 2.280 | 264 | Own current-CER ≤ 5% |
| 15 | PLaMo 3 Translate 2B · Q4_K_M | Text | 2.381 | 648 | Own valid cells |
| 16 | VRCLS server translation | Text | 2.694 | 648 | Own valid cells |
| 17 | **Inkling 2 Mini · OpenRouter, reasoning disabled** | Text | 2.812 | 648 | Own valid cells |
| 18 | Papago Web | Text | 2.844 | 648 | Own valid cells |
| 19 | MiLMMT-46-4B v1.0 · X0 native | Text | 3.035 | 648 | Own valid cells |
| 20 | Soniox STT-RT v5 · one-way translation | Speech | 3.501 | 357 | Own current-CER ≤ 5% |
| 21 | PLaMo 3 Translate 0.8B · Q4_K_M | Text | 3.932 | 648 | Own valid cells |
| 22 | DeepL API | Text | 3.974 | 644 | Own valid cells |
| 23 | Hy-MT3-1.8B · Q8_0 · model-card default prompt | Text | 4.017 | 648 | Own valid cells |
| 24 | Google Cloud Translation Basic | Text | 4.503 | 648 | Own valid cells |
| 25 | Hy-MT2-1.8B · Q4_K_M · model-card default prompt | Text | 5.048 | 648 | Own valid cells |

Bold rows are new relative to the 23-system snapshot. Values rounded to three decimals. Exact [primary means and sample counts](reports/summary-overall.penalty.primary.json), [primary selected cells](reports/primary-selected-cells.jsonl), [primary target-language slices](reports/leaderboard.by-language.primary.json), and [ranking/selection metadata](reports/ranking-summary.json) reproduce this display.

Every pre-existing row is identical to the 23-system snapshot. Muse Ember 1.1 places third among all systems, between DeepSeek V4.1 Flash and Gemma 4 26B; Inkling 2 Mini places 17th, between VRCLS and Papago. The headline contains 14,895 selected participant-cell observations (20 × 648 + 644 + 286 + 384 + 264 + 357), not one shared cell set. Do not interpret the mixed ordering as a like-for-like text-versus-speech quality ranking.

### New Systems by Target Language

| System | English | Japanese | Simplified Chinese |
| --- | ---: | ---: | ---: |
| Muse Ember 1.1 | 0.569 | 0.597 | 0.606 |
| Inkling 2 Mini | 2.065 | 3.181 | 3.190 |

Each cell is the mean over that language's 216 valid cells; see [primary target-language slices](reports/leaderboard.by-language.primary.json). Direct speech by-language means are unchanged from the [23-system snapshot](../2026-12-astra-integrated-23-system/#direct-speech-systems-by-target-language).

## Added Systems

Both use the base global policy prompt (`puripuly-translation-latest.md`, SHA-256 `4a358267…`) as the system message with the serialized context and current input as the user message, OpenRouter chat completions, API-default sampling, and translation concurrency 1. Each run completed all 648 cells with no translation-failure or judge-failure records.

- **Muse Ember 1.1** — `meta/muse-ember-1.1:free`, the free endpoint served by Meta. The endpoint rejects disabled reasoning, so the run uses reasoning effort `minimal`, the lowest accepted level; reasoning text is not part of the translation. Runs `exp1-muse-ember-1.1-free-20261209-001` (translation) and `exp1-muse-ember-1.1-free-astra-high-20261209-001` (judgment). The published display name states both conditions; the source participant snapshot differs only in `displayName` (see `displayNameOverrides` in [assembly provenance](evidence/assembly-provenance.json)).
- **Inkling 2 Mini** — `thinkingmachines/inkling-2-mini`, reasoning disabled. Runs `exp1-inkling2mini-20261127-001` and `exp1-inkling2mini-astra-high-20261127-001`.

## Audit Views

Unfiltered observations remain auditable rather than being overwritten:

- [All-25 common-cell report](reports/summary-overall.penalty.common-cell.json): 637 cells shared by every system (unchanged, because both additions are complete). Muse Ember 0.579, Inkling 2 Mini 2.774. Audit view only.
- [All-valid report](reports/summary-overall.penalty.json) and [available-result SVG](reports/leaderboard.available.svg): every system's own valid cells without the speech CER condition.
- [Text-only view](reports/text-only/ranking-summary.json): 644 cells shared by the 21 text systems; Muse Ember ranks third (0.573) behind GPT-6 Luna (0.196) and DeepSeek V4.1 Flash (0.453).
- The speech CER inputs ([full speech-cell report](evidence/source-reports/audio-current-cer-le5-astra-high.json), [clean-cell export](evidence/source-reports/audio-current-cer-le5-cells.jsonl)) are carried from the 23-system snapshot with only the run identity retargeted; every speech cell's translation and penalty is verified identical.

## Prompt and Modality Conditions

This is a **deployment/system comparison**, not a controlled same-prompt model comparison. Carried participants keep the prompt, native template, and provider-specific context handling recorded in the earlier snapshots; see the [participant provenance report](evidence/source-reports/participant-prompt-modality-provenance.json). Audio history is not a clean-text control. Gemini Live collection conditions are described in the [23-system snapshot](../2026-12-astra-integrated-23-system/#gemini-live-collection-conditions).

## Coverage and Measurement Boundaries

[Run status](reports/run-status.json): **16,189 successful translations and judgments / 16,200 expected cells**, with 11 unresolved translation cells (DeepL 4, Soniox 5, Gemini 4 Live 2). There are no failed judgments and no unjudged successful translations. **`benchmarkValid: false`** because historical gaps are preserved, not repaired.

Saved request timings cover 15,541 of 16,189 valid translations; for the Gemini Live rows they are whole-session wall times including real-time audio streaming, not translation latency. Unknown Astra dollar cost is not zero cost.

## Evidence and Offline Reproduction

- [Manifest](manifest.json), [assembly provenance](evidence/assembly-provenance.json), [import provenance](import-provenance.json): identities, source lineage, source/local SHA-256 mappings, and sanitization.
- [Translations](evidence/translations.jsonl), [normalized judgments](evidence/judge-normalized.jsonl), [raw judgments](evidence/judge-raw.jsonl): cell-level evidence.
- [`reports/`](reports/): primary, unfiltered common/all-valid, coverage, and text-only views. [`evidence/source-reports/`](evidence/source-reports/) retains the source summaries, recognition diagnostics, costs, and timings.
- [`inputs/`](inputs/): exact dataset, compact judge assets, and prompt evidence.

[Offline import, rebuild, verification, and release commands](../../docs/reproducibility.md) regenerate every report and chart without provider calls.
