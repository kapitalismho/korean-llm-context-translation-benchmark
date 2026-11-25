# Korean Multi-turn Context Translation Benchmark

GEMBA-MQM-based evaluation of Korean conversational translation into English, Japanese, and Simplified Chinese, with text-input and speech-input systems clearly distinguished.

- 216 Korean utterances, each with 1–3 prior context turns; 648 expected source/target-language cells per system.
- Required-context recovery (referents, ellipsis, register, pragmatic intent) and irrelevant-context rejection (topic shifts and false leads).
- Two canonical **Astra-high** comparisons: November 2026's 22-system integrated study and November 2026's 11-system speech-input study (eight cascades + three all-in-one/direct systems), assembled from saved translations and judgments. The context-effect study remains a separate historical Gemini-judged result.

## Canonical Results — November 2026

Both comparisons use **GPT-6 Astra, high reasoning effort**: saved judge identity `gpt-6-astra-effort-high`, backend `codex-oauth` (Sign in with ChatGPT), prompt set `gemba-mqm-context-v2-compact`. The metric is raw mean MQM penalty, with minor/major/critical weights 1/5/25; **lower is better**. Offline publication assembly makes no translation, ASR, TTS, or judge calls.

### Experiment 1 — Integrated 22-System Comparison

[Setup, evidence, and reports](experiments/2026-11-astra-integrated-22-system/) · Source run: `unified-22arm-astra-high-20261125-001`.

The headline uses **mixed denominators**: each of the 19 text systems uses **all of its own successfully judged cells** (648 each; DeepL 644 because of 4 historical unresolved translations), while each of the three speech systems uses **its own successfully judged current-utterance CER ≤ 5% cells** from its full 648-cell grid. This is a sorted summary of different selection conditions, **not an all-22 matched-cell comparison or a controlled text-versus-speech comparison**.

The 22 systems are the 15 systems of the [October snapshot](experiments/2026-10-astra-integrated-15-system/), carried without rejudging, plus seven text systems: **K-EXAONE 2.5 (official API), VRCLS server translation, and the local Hy-MT3-7B Q8_0, Hy-MT3-1.8B Q8_0, PLaMo 3 Translate 2B, PLaMo 3 Translate 0.8B, and Hy-MT2-1.8B**.

![Astra-high integrated headline with mixed denominators: text on each system's own valid cells; speech on each system's own current-CER ≤ 5% subset; lower penalty is better](experiments/2026-11-astra-integrated-22-system/assets/leaderboard.svg)

| Rank | System / deployment | Input | Primary mean penalty | Selected n | Condition |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | GPT-6 Luna · OpenRouter | Text | 0.218 | 648 | Own valid cells |
| 2 | DeepSeek V4.1 Flash · OpenRouter, thinking disabled | Text | 0.471 | 648 | Own valid cells |
| 3 | Gemma 4 26B A4B · OpenRouter | Text | 0.634 | 648 | Own valid cells |
| 4 | DeepSeek V4 Flash 0731 · OpenRouter | Text | 0.738 | 648 | Own valid cells |
| 5 | **K-EXAONE 2.5 · official API, reasoning low** | Text | 1.066 | 648 | Own valid cells |
| 6 | Index-Translate 35B-A3B · official API, production prompt | Text | 1.103 | 648 | Own valid cells |
| 7 | Claude Haiku 5.5 · OpenRouter, thinking disabled | Text | 1.130 | 648 | Own valid cells |
| 8 | Qwen 3.8 Live Translate | Speech | 1.168 | 286 | Own current CER ≤ 5% |
| 9 | Gemma 4 E4B QAT Q4 · local llama.cpp | Text | 1.952 | 648 | Own valid cells |
| 10 | **Hy-MT3 7B · local Q8_0** | Text | 1.980 | 648 | Own valid cells |
| 11 | Hy-MT2 7B · local Q4_K_XL | Text | 2.011 | 648 | Own valid cells |
| 12 | **PLaMo 3 Translate 2B · local Q4_K_M** | Text | 2.381 | 648 | Own valid cells |
| 13 | **VRCLS server translation** | Text | 2.694 | 648 | Own valid cells |
| 14 | Papago Web | Text | 2.844 | 648 | Own valid cells |
| 15 | Gemini 3.5 Live Translate | Speech | 2.969 | 224 | Own current CER ≤ 5% |
| 16 | MiLMMT 46-4B X0 · local native prompt | Text | 3.035 | 648 | Own valid cells |
| 17 | Soniox STT-RT v5 Translate | Speech | 3.501 | 357 | Own current CER ≤ 5% |
| 18 | **PLaMo 3 Translate 0.8B · local Q4_K_M** | Text | 3.932 | 648 | Own valid cells |
| 19 | DeepL API | Text | 3.974 | 644 | Own valid cells |
| 20 | **Hy-MT3 1.8B · local Q8_0, model-card prompt** | Text | 4.017 | 648 | Own valid cells |
| 21 | Google Cloud Translation Basic | Text | 4.503 | 648 | Own valid cells |
| 22 | **Hy-MT2 1.8B · local Q4_K_M, model-card prompt** | Text | 5.048 | 648 | Own valid cells |

Bold rows are new relative to the October snapshot. Exact [primary means and sample conditions](experiments/2026-11-astra-integrated-22-system/reports/summary-overall.penalty.primary.json) · [selected-cell evidence](experiments/2026-11-astra-integrated-22-system/reports/primary-selected-cells.jsonl) · [`primaryRanking` and coverage](experiments/2026-11-astra-integrated-22-system/reports/ranking-summary.json). The retained [all-22 common-631 means](experiments/2026-11-astra-integrated-22-system/reports/summary-overall.penalty.common-cell.json) and [all-valid means](experiments/2026-11-astra-integrated-22-system/reports/summary-overall.penalty.json) are **unfiltered audit views, not the headline ranking**.

**Interpretation:** Luna has the lowest displayed mean; DeepSeek V4.1 follows. K-EXAONE 2.5 (reasoning low) ranks fifth, just ahead of Index-Translate's production deployment. VRCLS server translation ranks just above Papago. Among the added local models, Hy-MT3-7B is on par with Hy-MT2-7B, PLaMo 3 Translate 2B clearly improves on its 0.8B sibling and has the lowest Japanese penalty of the additions (1.745), and Hy-MT3-1.8B improves on Hy-MT2-1.8B under the same model-card prompt. Qwen has the lowest mean among the three separately CER-conditioned speech subsets; their sample mixes differ, so this is not a matched speech comparison. These are **deployment/system results, not a controlled same-prompt model comparison**: Hy-MT3-7B uses the shared policy prompt with context like Hy-MT2-7B, both 1.8B Hy-MT rows use the context-blind model-card prompt, and PLaMo uses its PFML3 translation format. K-EXAONE uses the shared policy prompt with context through the official API; VRCLS receives only the current utterance. K-EXAONE uses the shared policy prompt with context through the official API; VRCLS receives only the current utterance. Index-Translate uses the official hosted API with a frozen PuriPuly production prompt. [Added-system conditions](experiments/2026-11-astra-integrated-22-system/#added-systems-and-their-conditions).

**Incomplete historical translations remain visible:** 14,239 valid judgments / 14,256 expected; `benchmarkValid: false`. The 17 unresolved translation failures are DeepL 4, Gemini Live 8, and Soniox 5; the seven additions are complete. There are **no judge failures or unjudged successful translations**. Missing cells are excluded, never scored as zero.

Only Experiment 1's three speech rows use CER-conditioned means; they are not extra systems. The inclusive filter uses trim-only Unicode-codepoint Levenshtein CER without threshold rounding. It permits residual current-utterance errors and **does not constrain prior-context CER**, so it is not ASR-free translation quality. The headline contains 13,175 selected participant-cell observations (18 × 648 + 644 + 286 + 224 + 357), not one shared cell set. The 19-text-system [644-cell view](experiments/2026-11-astra-integrated-22-system/reports/text-only/) is a separate matched text comparison. See [Results](docs/results.md#speech-recognition-diagnostics).

### Experiment 2 — 11 Speech-Input Systems

[Setup, evidence, and reports](experiments/2026-11-astra-fullstack-11-system/) · Publication-owned ID: `fullstack-11arm-publication-20261107` (**not an upstream collection run**).

Compare **eight ASR→LLM cascades + three all-in-one/direct speech systems on the same 635 successful cells**, without a CER filter. Coverage is **7,115 / 7,128** translated and successfully judged cells; **13 unresolved translations** remain (Gemini Live 8, Soniox direct 5), with **zero judge failures and no unjudged successful translations**: `benchmarkValid: false`. The eight cascades are complete at 5,184 / 5,184; direct systems contribute 1,931 / 1,944. All-valid means use each system's own available cells, not the matched denominator.

![Astra-high 11-system speech-input comparison on 635 matched cells; lower penalty is better](experiments/2026-11-astra-fullstack-11-system/assets/leaderboard.svg)

| Rank | Speech-input system | Mean penalty, matched 635 | Mean penalty, all valid | Valid / 648 |
| ---: | --- | ---: | ---: | ---: |
| 1 | Gemini 3.5 Transcribe → GPT-6 Luna · translation effort none | 0.608 | 0.634 | 648 |
| 2 | Soniox pure STT → GPT-6 Luna · translation effort none | 0.795 | 0.796 | 648 |
| 3 | Gemini 3.5 Transcribe → Gemma 4 26B A4B | 1.083 | 1.093 | 648 |
| 4 | Soniox pure STT → Gemma 4 26B A4B | 1.317 | 1.307 | 648 |
| 5 | Qwen3-ASR 1.7B → Gemma 4 26B A4B | 1.320 | 1.306 | 648 |
| 6 | Current Fun-ASR-MLT-Nano Q8_0 → Gemma 4 26B A4B | 1.494 | 1.491 | 648 |
| 7 | Saved Gemini 3.5 Transcribe snapshot → Index Translator 35B | 1.567 | 1.579 | 648 |
| 8 | Qwen 3.8 Live Translate · all-in-one/direct | 1.858 | 1.872 | 648 |
| 9 | Current Fun-ASR-MLT-Nano Q8_0 → Index Translator 35B | 2.154 | 2.142 | 648 |
| 10 | Gemini 3.5 Live Translate · all-in-one/direct | 3.526 | 3.513 | 640 |
| 11 | Soniox STT-RT v5 Translate · all-in-one/direct | 4.665 | 4.687 | 643 |

Exact [matched-cell scores](experiments/2026-11-astra-fullstack-11-system/reports/summary-overall.penalty.common-cell.json) · [all-valid scores](experiments/2026-11-astra-fullstack-11-system/reports/summary-overall.penalty.json) · [coverage](experiments/2026-11-astra-fullstack-11-system/reports/ranking-summary.json) · [generated publication manifest](experiments/2026-11-astra-fullstack-11-system/manifest.json) · [publication assembly lineage](experiments/2026-11-astra-fullstack-11-system/assembly-provenance.json).

**Lineage and exclusion:** select eight cascades from the preserved [November nine-cascade source snapshot](experiments/2026-11-astra-fullstack-9-system/), excluding **Qwen3-ASR 0.6B → Gemma** (`gemma26b-asr-qwen06`) from the current comparison but preserving all its source evidence. That source remains the nine-arm run `fullstack-9arm-current-20261107-001`, not an eleven-arm run. Its historical six-cascade source carried 3,888 judgments without rejudging; the selected five contribute **3,240**, and three November additions contribute **1,944**. The source's skipped old-judge audit remains disclosed (`oldJudgeAuditSkippedAtUserRequest: true`). Reuse the three saved direct systems from the [October speech-input source snapshot](experiments/2026-10-astra-fullstack-9-system/) for **1,931** successful judgments. Assembly makes **no new model/provider calls or rejudgments**.

The direct observations are shared with Experiment 1, not independent replications; here their primary means use the **unfiltered matched 635 cells**, unlike Experiment 1's own-CER-conditioned speech rows. Experiment 1's scores and selection remain unchanged. Cascades translate recognized current/context text and are judged against canonical Korean references; direct systems consume saved two-voice audio history. Gemini Transcribe is not Gemini Live Translate; Soniox pure STT is not Soniox direct translation. Output TTS is not evaluated.

**Recognition and timing:** the original [November source summary](experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) reports 648 successful Fun-ASR turns, current mean CER 0.061650879092758626, and overall mean CER 0.05786299854771627; these are not all-eleven CER diagnostics. The historical October 50-current-clean/5-current-and-context-clean intersections are not current Experiment 2 selections. Fun-ASR native per-turn decode excludes activation; ASR decode and MT request latency are separate measurements, **not measured integrated ASR→MT latency**. Captured estimated costs are not billing statements; Astra USD conversion remains unknown. [Measurement boundaries](docs/methodology.md#latency-and-cost).

## Historical Context Effect — Gemini Judgment

[Paired study](experiments/2026-08-gemini35-live-10p-highjudge/ablation/): Gemma 4 E4B QAT Q4, sentence-only versus policy + full history, judged with `google/gemini-3.7-flash:batch` at high reasoning effort.

| Historical condition | Mean penalty | Paired cells |
| --- | ---: | ---: |
| Sentence only | 2.118 | 642 |
| Policy + full history | 1.452 | 642 |

Policy + history gives **31.5% lower penalty**: 236 improved, 134 worsened, 272 tied. Both history and policy change, so this is not a history-only effect. This study has **not** been rejudged with Astra; its absolute penalties must not be compared with the Astra tables or substituted for a current-system ablation.

## Historical Snapshots

The following publications are preserved, not overwritten or current leaderboards:

- October: [15-system integrated snapshot](experiments/2026-10-astra-integrated-15-system/) — 12 text + 3 speech systems, text on the 631-cell all-system intersection, 9,703 / 9,720 judgments, `benchmarkValid: false`; its 15 systems are carried unchanged into current Experiment 1.
- November: [nine-cascade source snapshot](experiments/2026-11-astra-fullstack-9-system/) — retained nine-arm run, 648 matched cells, 5,832 / 5,832 judgments, `benchmarkValid: true`; source evidence, not current Experiment 2.
- October: [nine-system speech-input source snapshot](experiments/2026-10-astra-fullstack-9-system/) — six cascades + three direct systems, 635 matched cells, 5,819 / 5,832 judgments, `benchmarkValid: false`; its direct evidence is reused in current Experiment 2.
- September: [15-system integrated comparison](experiments/2026-09-integrated-15-system/) and [nine-stack full-stack comparison](experiments/2026-09-fullstack/), with their original Gemini judgments; the historical nine-stack ranking uses 618 matched cells, not October's 635.
- August: [12-system high-judge comparison](experiments/2026-08-gemini35-live-10p-highjudge/) and [issue-1 snapshot](experiments/2026-08-issue1-milmmt-e4b-papago-deepseek-0731-archived/).
- April: [original context-v2 experiment](experiments/2026-04-gemini-context-v2-archived/).

## Dataset Revisions

The October and November integrated experiments and the November 11-system publication pin their own `inputs/runtime.json` with the same SHA256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`; the October and November speech-input source snapshots use that revision too. The historical root runtime remains at `data/datasets/gemba-mqm-context-v1/runtime.json` (SHA256 `9ab9e98752155a83cda100fc121f1b952474c82c1a20607887d9eb774855d110`). Both revisions have the same 216 IDs and Korean source text, but the Astra revision removes 648 `relativeTimeLabel` fields, including 43 non-null time labels. This is a metadata revision, not merely formatting. [Dataset details](docs/dataset.md).

## Offline Reproduction

Rebuild the reports/charts and check saved evidence **without provider credentials or model calls**. Rebuild verifies the four preserved source imports (October and November integrated, October speech-input, November nine-cascade) before deriving the current 11-system publication:

```bash
npm ci
npm run experiments:rebuild
npm run experiments:verify
```

To import again from the saved collection checkout instead:

```bash
npm run experiments:import -- --source-root ../prompt-ab-tester
```

Import reads the four saved source collections and derives the 11-system publication; it does not rerun translations or judges. The retained local Gemini/Vertex/OpenRouter runner is historical and does **not** implement the Astra collection setup. Fresh collection belongs to the separate `prompt-ab-tester` harness and requires separately authorized model usage. [Reproduction scope and artifact map](docs/reproducibility.md).

## Documentation

- [Integrated 22-system experiment](experiments/2026-11-astra-integrated-22-system/)
- [11-system speech-input experiment](experiments/2026-11-astra-fullstack-11-system/)
- [Methodology](docs/methodology.md) · [Results](docs/results.md) · [Evaluation](docs/evaluation.md)
- [Dataset](docs/dataset.md) · [Limitations](docs/limitations.md) · [Reproducibility](docs/reproducibility.md)

## License

- Code: MIT
- Dataset and public reports: CC BY 4.0 (`data/LICENSE`)
- Vendored GEMBA: upstream license ([third-party notices](docs/third-party-notices.md))
