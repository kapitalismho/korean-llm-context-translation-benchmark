# Korean Multi-turn Context Translation Benchmark

GEMBA-MQM-based evaluation of Korean conversational translation into English, Japanese, and Simplified Chinese, with text-input and speech-input systems clearly distinguished.

- 216 Korean utterances, each with 1–3 prior context turns; 648 expected source/target-language cells per system.
- Required-context recovery (referents, ellipsis, register, pragmatic intent) and irrelevant-context rejection (topic shifts and false leads).
- Three canonical **Astra-high** publications, assembled from saved translations and judgments: December 2026's 25-system integrated study, December 2026's 12-system speech-input study (eight cascades + four all-in-one/direct systems), and a paired Gemini Live Translate 3.5 vs 4 study of quality and of when the translated text arrives. The context-effect study remains a separate historical Gemini-judged result.

## Canonical Results — December 2026

All three use **GPT-6 Astra, high reasoning effort**: saved judge identity `gpt-6-astra-effort-high`, backend `codex-oauth` (Sign in with ChatGPT), prompt set `gemba-mqm-context-v2-compact`. The metric is raw mean MQM penalty, with minor/major/critical weights 1/5/25; **lower is better**. Offline publication assembly makes no translation, ASR, TTS, or judge calls.

**What changed since November:** Gemini 4 Live Translate (released 2026-12-02) is added, and Gemini 3.5 Live Translate is replaced by a re-collection made together with Gemini 4 under one client protocol (3,000 ms trailing silence per turn instead of 700 ms). On 2026-12-09 two hosted text systems, Muse Ember 1.1 and Inkling 2 Mini, were appended to Experiment 1. All other observations are carried unchanged. Earlier publications are preserved as [historical snapshots](#historical-snapshots).

### Experiment 1 — Integrated 25-System Comparison

[Setup, evidence, and reports](experiments/2026-12-astra-integrated-25-system/) · Source run: `unified-25arm-astra-high-20261209-001`.

The headline uses **mixed denominators**: each of the 21 text systems uses **all of its own successfully judged cells** (648 each; DeepL 644 because of 4 historical unresolved translations), while each of the four speech systems uses **its own successfully judged current-utterance CER ≤ 5% cells** from its full 648-cell grid. This is a sorted summary of different selection conditions, **not an all-25 matched-cell comparison or a controlled text-versus-speech comparison**.

![Astra-high integrated headline with mixed denominators: text on each system's own valid cells; speech on each system's own current-CER ≤ 5% subset; lower penalty is better](experiments/2026-12-astra-integrated-25-system/assets/leaderboard.svg)

| Rank | System / deployment | Input | Primary mean penalty | Selected n | Condition |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | GPT-6 Luna · OpenRouter | Text | 0.218 | 648 | Own valid cells |
| 2 | DeepSeek V4.1 Flash · OpenRouter, thinking disabled | Text | 0.471 | 648 | Own valid cells |
| 3 | **Muse Ember 1.1 · OpenRouter free, reasoning minimal** | Text | 0.591 | 648 | Own valid cells |
| 4 | Gemma 4 26B A4B · OpenRouter | Text | 0.634 | 648 | Own valid cells |
| 5 | DeepSeek V4 Flash 0731 · OpenRouter | Text | 0.738 | 648 | Own valid cells |
| 6 | K-EXAONE 2.5 · official API, reasoning low | Text | 1.066 | 648 | Own valid cells |
| 7 | Index-Translate 35B-A3B · official API, production prompt | Text | 1.103 | 648 | Own valid cells |
| 8 | Claude Haiku 5.5 · OpenRouter, thinking disabled | Text | 1.130 | 648 | Own valid cells |
| 9 | Qwen 3.8 Live Translate | Speech | 1.168 | 286 | Own current CER ≤ 5% |
| 10 | Gemini 4 Live Translate | Speech | 1.755 | 384 | Own current CER ≤ 5% |
| 11 | Gemma 4 E4B QAT Q4 · local llama.cpp | Text | 1.952 | 648 | Own valid cells |
| 12 | Hy-MT3 7B · local Q8_0 | Text | 1.980 | 648 | Own valid cells |
| 13 | Hy-MT2 7B · local Q4_K_XL | Text | 2.011 | 648 | Own valid cells |
| 14 | Gemini 3.5 Live Translate · December re-collection | Speech | 2.280 | 264 | Own current CER ≤ 5% |
| 15 | PLaMo 3 Translate 2B · local Q4_K_M | Text | 2.381 | 648 | Own valid cells |
| 16 | VRCLS server translation | Text | 2.694 | 648 | Own valid cells |
| 17 | **Inkling 2 Mini · OpenRouter, reasoning disabled** | Text | 2.812 | 648 | Own valid cells |
| 18 | Papago Web | Text | 2.844 | 648 | Own valid cells |
| 19 | MiLMMT 46-4B X0 · local native prompt | Text | 3.035 | 648 | Own valid cells |
| 20 | Soniox STT-RT v5 Translate | Speech | 3.501 | 357 | Own current CER ≤ 5% |
| 21 | PLaMo 3 Translate 0.8B · local Q4_K_M | Text | 3.932 | 648 | Own valid cells |
| 22 | DeepL API | Text | 3.974 | 644 | Own valid cells |
| 23 | Hy-MT3 1.8B · local Q8_0, model-card prompt | Text | 4.017 | 648 | Own valid cells |
| 24 | Google Cloud Translation Basic | Text | 4.503 | 648 | Own valid cells |
| 25 | Hy-MT2 1.8B · local Q4_K_M, model-card prompt | Text | 5.048 | 648 | Own valid cells |

Bold rows are new relative to the December 23-system snapshot. Exact [primary means and sample conditions](experiments/2026-12-astra-integrated-25-system/reports/summary-overall.penalty.primary.json) · [selected-cell evidence](experiments/2026-12-astra-integrated-25-system/reports/primary-selected-cells.jsonl) · [`primaryRanking` and coverage](experiments/2026-12-astra-integrated-25-system/reports/ranking-summary.json). The retained [all-25 common-637 means](experiments/2026-12-astra-integrated-25-system/reports/summary-overall.penalty.common-cell.json) and [all-valid means](experiments/2026-12-astra-integrated-25-system/reports/summary-overall.penalty.json) are **unfiltered audit views, not the headline ranking**.

**Interpretation:** every pre-existing row is unchanged from the 23-system snapshot. Muse Ember 1.1, run on OpenRouter's free endpoint at reasoning effort minimal (the endpoint does not allow reasoning to be disabled), ranks third, between DeepSeek V4.1 Flash and Gemma 4 26B. Inkling 2 Mini ranks 17th. Among the four speech systems, Gemini 4 Live ranks second behind Qwen and keeps the most cells under the CER condition (384); the re-collected Gemini 3.5 Live scores 2.280 on 264 cells, and the November row (2.969 on 224) was a different collection under the 700 ms protocol, so the two are not a replication. Speech subsets are separately CER-conditioned with different sample mixes, so this is not a matched speech comparison; [Experiment 3](#experiment-3--gemini-live-translate-35-vs-4) compares the two Gemini models on identical cells. These are **deployment/system results, not a controlled same-prompt model comparison**; see the [added-system conditions](experiments/2026-12-astra-integrated-25-system/#added-systems) and the [22-system conditions](experiments/2026-11-astra-integrated-22-system/#added-systems-and-their-conditions) for the carried text systems.

**Incomplete translations remain visible:** 16,189 valid judgments / 16,200 expected; `benchmarkValid: false`. The 11 unresolved translation failures are DeepL 4, Soniox 5, and Gemini 4 Live 2. There are **no judge failures or unjudged successful translations**. Missing cells are excluded, never scored as zero.

Only Experiment 1's four speech rows use CER-conditioned means; they are not extra systems. The inclusive filter uses trim-only Unicode-codepoint Levenshtein CER without threshold rounding. It permits residual current-utterance errors and **does not constrain prior-context CER**, so it is not ASR-free translation quality. The headline contains 14,895 selected participant-cell observations (20 × 648 + 644 + 286 + 384 + 264 + 357), not one shared cell set. The 21-text-system [644-cell view](experiments/2026-12-astra-integrated-25-system/reports/text-only/) is a separate matched text comparison. See [Results](docs/results.md#speech-recognition-diagnostics).

### Experiment 2 — 12 Speech-Input Systems

[Setup, evidence, and reports](experiments/2026-12-astra-fullstack-12-system/) · Publication-owned ID: `fullstack-12arm-publication-20261204` (**not an upstream collection run**).

Compare **eight ASR→LLM cascades + four all-in-one/direct speech systems on the same 641 successful cells**, without a CER filter. Coverage is **7,769 / 7,776** translated and successfully judged cells; **7 unresolved translations** remain (Soniox direct 5, Gemini 4 Live 2), with **zero judge failures and no unjudged successful translations**: `benchmarkValid: false`. The eight cascades are complete at 5,184 / 5,184; direct systems contribute 2,585 / 2,592. All-valid means use each system's own available cells, not the matched denominator.

![Astra-high 12-system speech-input comparison on 641 matched cells; lower penalty is better](experiments/2026-12-astra-fullstack-12-system/assets/leaderboard.svg)

| Rank | Speech-input system | Mean penalty, matched 641 | Mean penalty, all valid | Valid / 648 |
| ---: | --- | ---: | ---: | ---: |
| 1 | Gemini 3.5 Transcribe → GPT-6 Luna · translation effort none | 0.638 | 0.634 | 648 |
| 2 | Soniox pure STT → GPT-6 Luna · translation effort none | 0.802 | 0.796 | 648 |
| 3 | Gemini 3.5 Transcribe → Gemma 4 26B A4B | 1.103 | 1.093 | 648 |
| 4 | Qwen3-ASR 1.7B → Gemma 4 26B A4B | 1.303 | 1.306 | 648 |
| 5 | Soniox pure STT → Gemma 4 26B A4B | 1.310 | 1.307 | 648 |
| 6 | Current Fun-ASR-MLT-Nano Q8_0 → Gemma 4 26B A4B | 1.496 | 1.491 | 648 |
| 7 | Saved Gemini 3.5 Transcribe snapshot → Index Translator 35B | 1.587 | 1.579 | 648 |
| 8 | Qwen 3.8 Live Translate · all-in-one/direct | 1.883 | 1.872 | 648 |
| 9 | **Gemini 4 Live Translate · all-in-one/direct** | 2.145 | 2.133 | 646 |
| 10 | Current Fun-ASR-MLT-Nano Q8_0 → Index Translator 35B | 2.156 | 2.142 | 648 |
| 11 | **Gemini 3.5 Live Translate · all-in-one/direct, December re-collection** | 3.560 | 3.545 | 648 |
| 12 | Soniox STT-RT v5 Translate · all-in-one/direct | 4.683 | 4.687 | 643 |

Exact [matched-cell scores](experiments/2026-12-astra-fullstack-12-system/reports/summary-overall.penalty.common-cell.json) · [all-valid scores](experiments/2026-12-astra-fullstack-12-system/reports/summary-overall.penalty.json) · [coverage](experiments/2026-12-astra-fullstack-12-system/reports/ranking-summary.json) · [generated publication manifest](experiments/2026-12-astra-fullstack-12-system/manifest.json) · [publication assembly lineage](experiments/2026-12-astra-fullstack-12-system/assembly-provenance.json).

**Lineage:** the eight cascades are the same selection as in November, from the preserved [November nine-cascade source snapshot](experiments/2026-11-astra-fullstack-9-system/) (Qwen3-ASR 0.6B → Gemma stays excluded). Qwen and Soniox direct translation are reused from the [October speech-input source snapshot](experiments/2026-10-astra-fullstack-9-system/); both Gemini Live rows are reused from the [December 23-system snapshot](experiments/2026-12-astra-integrated-23-system/), whose Gemini Live rows are carried unchanged into the current 25-system Experiment 1. Cascade means differ slightly from November only because the matched set changed from 635 to 641 cells; no cascade translation or judgment changed. Assembly makes **no new model/provider calls or rejudgments**.

The direct observations are shared with Experiment 1, not independent replications; here their primary means use the **unfiltered matched 641 cells**, unlike Experiment 1's own-CER-conditioned speech rows. Cascades translate recognized current/context text and are judged against canonical Korean references; direct systems consume saved two-voice audio history. Gemini Transcribe is not Gemini Live Translate; Soniox pure STT is not Soniox direct translation. Output TTS is not evaluated. Captured session and request times are **not integrated ASR→MT latency**; captured estimated costs are not billing statements; Astra USD conversion remains unknown. [Measurement boundaries](docs/methodology.md#latency-and-cost).

### Experiment 3 — Gemini Live Translate 3.5 vs 4

[Setup, evidence, and reports](experiments/2026-12-gemini-live-translate-35-vs-4/) · Collection run: `exp1-gemini-live-35-vs-4-20261203-002`, both models collected together under the same protocol.

**Quality**, on identical cells (Astra judgments of Experiment 1):

| Comparison | Cells | Gemini 3.5 | Gemini 4 | Gemini 4 − 3.5 (95% CI) |
| --- | ---: | ---: | ---: | --- |
| All matched cells | 646 | 3.545 | 2.133 | −1.41 (−1.69 to −1.14) |
| Both current-utterance CER ≤ 5% | 225 | 2.240 | 1.538 | −0.70 (−1.09 to −0.31) |

Gemini 4 translates better in every target language and also recognizes the Korean audio more accurately (median current CER 3.8% vs 6.7%). Holding recognition quality fixed (both CER ≤ 5%) leaves about half of the gap.

**When the text arrives** (scored current utterances, median ms):

![Median seconds for source-text completion, translation-text completion, translation lag behind source text, and first translation text, Gemini 3.5 vs 4](experiments/2026-12-gemini-live-translate-35-vs-4/assets/text-timing.svg)

| Metric | Gemini 3.5 | Gemini 4 |
| --- | ---: | ---: |
| Source text complete after speech end | 1,132 | 1,181 |
| **Translation text complete after speech end** | **1,356** | **2,414** |
| **Translation text behind source text while streaming** | **244** | **1,048** |
| First translation text after speech onset | 1,558 | 2,059 |

Source text arrives at the same pace from both models. Gemini 4's translation text trails its source text by about one source-text fragment (~1 s) throughout the utterance and completes about 1.06 s later than Gemini 3.5; only the first turn of a session shows Gemini 4's text sooner. Two Gemini 4 cells produced no translation in ten attempts and are excluded. [Full study](experiments/2026-12-gemini-live-translate-35-vs-4/).

## Historical Context Effect — Gemini Judgment

[Paired study](experiments/2026-08-gemini35-live-10p-highjudge/ablation/): Gemma 4 E4B QAT Q4, sentence-only versus policy + full history, judged with `google/gemini-3.7-flash:batch` at high reasoning effort.

| Historical condition | Mean penalty | Paired cells |
| --- | ---: | ---: |
| Sentence only | 2.118 | 642 |
| Policy + full history | 1.452 | 642 |

Policy + history gives **31.5% lower penalty**: 236 improved, 134 worsened, 272 tied. Both history and policy change, so this is not a history-only effect. This study has **not** been rejudged with Astra; its absolute penalties must not be compared with the Astra tables or substituted for a current-system ablation.

## Historical Snapshots

The following publications are preserved, not overwritten or current leaderboards:

- December: [23-system integrated snapshot](experiments/2026-12-astra-integrated-23-system/) — 19 text + 4 speech systems, 14,893 / 14,904 judgments, `benchmarkValid: false`; carried unchanged into current Experiment 1 and still the pinned quality source of Experiments 2 and 3.
- November: [22-system integrated snapshot](experiments/2026-11-astra-integrated-22-system/) — 19 text + 3 speech systems with the October Gemini 3.5 Live collection (700 ms trailing silence), 14,239 / 14,256 judgments, `benchmarkValid: false`; carried into current Experiment 1 except its Gemini 3.5 Live row.
- November: [11-system speech-input publication](experiments/2026-11-astra-fullstack-11-system/) — eight cascades + three direct systems on 635 matched cells, 7,115 / 7,128 judgments, `benchmarkValid: false`; still rebuilt and verified byte-for-byte.
- October: [15-system integrated snapshot](experiments/2026-10-astra-integrated-15-system/) — 12 text + 3 speech systems, text on the 631-cell all-system intersection, 9,703 / 9,720 judgments, `benchmarkValid: false`; its 15 systems are carried into the 22-system snapshot.
- November: [nine-cascade source snapshot](experiments/2026-11-astra-fullstack-9-system/) — retained nine-arm run, 648 matched cells, 5,832 / 5,832 judgments, `benchmarkValid: true`; source evidence for the cascades of Experiment 2.
- October: [nine-system speech-input source snapshot](experiments/2026-10-astra-fullstack-9-system/) — six cascades + three direct systems, 635 matched cells, 5,819 / 5,832 judgments, `benchmarkValid: false`; its Qwen and Soniox direct evidence is reused in current Experiment 2.
- September: [15-system integrated comparison](experiments/2026-09-integrated-15-system/) and [nine-stack full-stack comparison](experiments/2026-09-fullstack/), with their original Gemini judgments; the historical nine-stack ranking uses 618 matched cells, not October's 635.
- August: [12-system high-judge comparison](experiments/2026-08-gemini35-live-10p-highjudge/) and [issue-1 snapshot](experiments/2026-08-issue1-milmmt-e4b-papago-deepseek-0731-archived/).
- April: [original context-v2 experiment](experiments/2026-04-gemini-context-v2-archived/).

## Dataset Revisions

The October, November and December integrated experiments and the November and December speech-input publications pin their own `inputs/runtime.json` with the same SHA256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`; the October and November speech-input source snapshots use that revision too. The historical root runtime remains at `data/datasets/gemba-mqm-context-v1/runtime.json` (SHA256 `9ab9e98752155a83cda100fc121f1b952474c82c1a20607887d9eb774855d110`). Both revisions have the same 216 IDs and Korean source text, but the Astra revision removes 648 `relativeTimeLabel` fields, including 43 non-null time labels. This is a metadata revision, not merely formatting. [Dataset details](docs/dataset.md).

## Offline Reproduction

Rebuild the reports/charts and check saved evidence **without provider credentials or model calls**. Rebuild verifies the six preserved source imports (October, November and both December integrated, October speech-input, November nine-cascade) before deriving the 11- and 12-system speech-input publications and the Gemini Live study:

```bash
npm ci
npm run experiments:rebuild
npm run experiments:verify
```

To import again from the saved collection checkout instead:

```bash
npm run experiments:import -- --source-root ../prompt-ab-tester
```

Import reads the six saved source collections plus the Gemini Live study evidence and derives the speech-input publications; it does not rerun translations or judges. The retained local Gemini/Vertex/OpenRouter runner is historical and does **not** implement the Astra collection setup. Fresh collection belongs to the separate `prompt-ab-tester` harness and requires separately authorized model usage. [Reproduction scope and artifact map](docs/reproducibility.md).

## Documentation

- [Integrated 25-system experiment](experiments/2026-12-astra-integrated-25-system/)
- [12-system speech-input experiment](experiments/2026-12-astra-fullstack-12-system/)
- [Gemini Live Translate 3.5 vs 4 study](experiments/2026-12-gemini-live-translate-35-vs-4/)
- [Methodology](docs/methodology.md) · [Results](docs/results.md) · [Evaluation](docs/evaluation.md)
- [Dataset](docs/dataset.md) · [Limitations](docs/limitations.md) · [Reproducibility](docs/reproducibility.md)

## License

- Code: MIT
- Dataset and public reports: CC BY 4.0 (`data/LICENSE`)
- Vendored GEMBA: upstream license ([third-party notices](docs/third-party-notices.md))
