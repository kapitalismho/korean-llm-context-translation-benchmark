# Korean Multi-turn Context Translation Benchmark

GEMBA-MQM-based evaluation of Korean conversational translation into English, Japanese, and Simplified Chinese, with text-input and speech-input systems clearly distinguished.

- 216 Korean utterances, each with 1–3 prior context turns; 648 expected source/target-language cells per system.
- Required-context recovery (referents, ellipsis, register, pragmatic intent) and irrelevant-context rejection (topic shifts and false leads).
- Two canonical **Astra-high** comparisons: October 2026's integrated study and November 2026's 11-system speech-input study (eight cascades + three all-in-one/direct systems), assembled from saved translations and judgments. The context-effect study remains a separate historical Gemini-judged result.

## Canonical Results — October / November 2026

Both comparisons use **GPT-6 Astra, high reasoning effort**: saved judge identity `gpt-6-astra-effort-high`, backend `codex-oauth` (Sign in with ChatGPT), prompt set `gemba-mqm-context-v2-compact`. The metric is raw mean MQM penalty, with minor/major/critical weights 1/5/25; **lower is better**. Offline publication assembly makes no translation, ASR, TTS, or judge calls.

### Experiment 1 — Integrated 15-System Comparison

[Setup, evidence, and reports](experiments/2026-10-astra-integrated-15-system/) · Source run: `unified-15arm-astra-high-20261017-001`.

The headline uses **mixed denominators**: the 12 text systems retain their existing means on the same 631 successful cells, while each of the three speech systems uses **its own successfully judged current-utterance CER ≤ 5% cells** from its full 648-cell grid. This is a sorted summary of different selection conditions, **not an all-15 matched-cell comparison or a controlled text-versus-speech comparison**. The speech subsets are not restricted to the former 631-cell intersection, and text means are not recomputed on a small shared-clean intersection.

![Astra-high integrated headline with mixed denominators: text on 631 cells; speech on each system's own current-CER ≤ 5% subset; lower penalty is better](experiments/2026-10-astra-integrated-15-system/assets/leaderboard.svg)

| Rank | System / deployment | Input | Primary mean penalty | Selected n | Condition |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | GPT-6 Luna · OpenRouter | Text | 0.189 | 631 | Existing text 631-cell set |
| 2 | DeepSeek V4.1 Flash · OpenRouter, thinking disabled | Text | 0.452 | 631 | Existing text 631-cell set |
| 3 | Gemma 4 26B A4B · OpenRouter | Text | 0.639 | 631 | Existing text 631-cell set |
| 4 | DeepSeek V4 Flash 0731 · OpenRouter | Text | 0.727 | 631 | Existing text 631-cell set |
| 5 | Index-Translate 35B-A3B · official API, production prompt | Text | 1.090 | 631 | Existing text 631-cell set |
| 6 | Claude Haiku 5.5 · OpenRouter, thinking disabled | Text | 1.122 | 631 | Existing text 631-cell set |
| 7 | Qwen 3.8 Live Translate | Speech | 1.168 | 286 | Own current CER ≤ 5% |
| 8 | Gemma 4 E4B QAT Q4 · local llama.cpp | Text | 1.927 | 631 | Existing text 631-cell set |
| 9 | Hy-MT2 7B · local Q4_K_XL | Text | 1.976 | 631 | Existing text 631-cell set |
| 10 | Papago Web | Text | 2.784 | 631 | Existing text 631-cell set |
| 11 | Gemini 3.5 Live Translate | Speech | 2.969 | 224 | Own current CER ≤ 5% |
| 12 | MiLMMT 46-4B X0 · local native prompt | Text | 3.008 | 631 | Existing text 631-cell set |
| 13 | Soniox STT-RT v5 Translate | Speech | 3.501 | 357 | Own current CER ≤ 5% |
| 14 | DeepL API | Text | 3.938 | 631 | Existing text 631-cell set |
| 15 | Google Cloud Translation Basic | Text | 4.477 | 631 | Existing text 631-cell set |

Exact [primary means and sample conditions](experiments/2026-10-astra-integrated-15-system/reports/summary-overall.penalty.primary.json) · [selected-cell evidence](experiments/2026-10-astra-integrated-15-system/reports/primary-selected-cells.jsonl) · [`primaryRanking` and coverage](experiments/2026-10-astra-integrated-15-system/reports/ranking-summary.json). The retained [all-15 common-631 means](experiments/2026-10-astra-integrated-15-system/reports/summary-overall.penalty.common-cell.json) and [all-valid means](experiments/2026-10-astra-integrated-15-system/reports/summary-overall.penalty.json) are **unfiltered audit views, not the current headline ranking**.

**Interpretation:** Luna has the lowest displayed mean; DeepSeek V4.1 follows. Qwen has the lowest mean among the three separately CER-conditioned speech subsets; their sample mixes differ, so this is not a matched speech comparison. These are **deployment/system results, not a controlled same-prompt model comparison**. Index-Translate uses the official hosted API at temperature 0 with a frozen current PuriPuly production prompt; it is not a local 35B GGUF result. Other systems retain their recorded historical prompts, native overrides, and provider-specific context handling. Index-Translate 2B/9B, Gemma 4 31B, Gemma 4 12B, and E4B FP16 are not in the current roster.

**Incomplete historical translations remain visible:** 9,703 valid judgments / 9,720 expected; `benchmarkValid: false`. The 17 unresolved translation failures are DeepL 4, Gemini Live 8, and Soniox 5. There are **no judge failures or unjudged successful translations** in this Astra snapshot. Missing cells are excluded, never scored as zero. Neither CER filtering nor the retained 631-cell audit intersection repairs those gaps.

Only Experiment 1's three speech rows are replaced by their own CER-conditioned means; they are not extra systems. The inclusive filter uses trim-only Unicode-codepoint Levenshtein CER without threshold rounding. It permits residual current-utterance errors and **does not constrain prior-context CER**, so it is not ASR-free translation quality. The headline contains 8,439 selected participant-cell observations (12 × 631 + 286 + 224 + 357), not one shared cell set. The independently recomputed 12-text-system [644-cell view](experiments/2026-10-astra-integrated-15-system/reports/text-only/) remains separate. See [Results](docs/results.md#speech-recognition-diagnostics).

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

- November: [nine-cascade source snapshot](experiments/2026-11-astra-fullstack-9-system/) — retained nine-arm run, 648 matched cells, 5,832 / 5,832 judgments, `benchmarkValid: true`; source evidence, not current Experiment 2.
- October: [nine-system speech-input source snapshot](experiments/2026-10-astra-fullstack-9-system/) — six cascades + three direct systems, 635 matched cells, 5,819 / 5,832 judgments, `benchmarkValid: false`; its direct evidence is reused in current Experiment 2.
- September: [15-system integrated comparison](experiments/2026-09-integrated-15-system/) and [nine-stack full-stack comparison](experiments/2026-09-fullstack/), with their original Gemini judgments; the historical nine-stack ranking uses 618 matched cells, not October's 635.
- August: [12-system high-judge comparison](experiments/2026-08-gemini35-live-10p-highjudge/) and [issue-1 snapshot](experiments/2026-08-issue1-milmmt-e4b-papago-deepseek-0731-archived/).
- April: [original context-v2 experiment](experiments/2026-04-gemini-context-v2-archived/).

## Dataset Revisions

The October integrated experiment and November 11-system publication pin their own `inputs/runtime.json` with the same SHA256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`; the October and November speech-input source snapshots use that revision too. The historical root runtime remains at `data/datasets/gemba-mqm-context-v1/runtime.json` (SHA256 `9ab9e98752155a83cda100fc121f1b952474c82c1a20607887d9eb774855d110`). Both revisions have the same 216 IDs and Korean source text, but the Astra revision removes 648 `relativeTimeLabel` fields, including 43 non-null time labels. This is a metadata revision, not merely formatting. [Dataset details](docs/dataset.md).

## Offline Reproduction

Rebuild the reports/charts and check saved evidence **without provider credentials or model calls**. Rebuild verifies the three preserved source imports (integrated, October speech-input, November nine-cascade) before deriving the current 11-system publication:

```bash
npm ci
npm run experiments:rebuild
npm run experiments:verify
```

To import again from the saved collection checkout instead:

```bash
npm run experiments:import -- --source-root ../prompt-ab-tester
```

Import reads the three saved source collections and derives the 11-system publication; it does not rerun translations or judges. The retained local Gemini/Vertex/OpenRouter runner is historical and does **not** implement the Astra collection setup. Fresh collection belongs to the separate `prompt-ab-tester` harness and requires separately authorized model usage. [Reproduction scope and artifact map](docs/reproducibility.md).

## Documentation

- [Integrated 15-system experiment](experiments/2026-10-astra-integrated-15-system/)
- [11-system speech-input experiment](experiments/2026-11-astra-fullstack-11-system/)
- [Methodology](docs/methodology.md) · [Results](docs/results.md) · [Evaluation](docs/evaluation.md)
- [Dataset](docs/dataset.md) · [Limitations](docs/limitations.md) · [Reproducibility](docs/reproducibility.md)

## License

- Code: MIT
- Dataset and public reports: CC BY 4.0 (`data/LICENSE`)
- Vendored GEMBA: upstream license ([third-party notices](docs/third-party-notices.md))
