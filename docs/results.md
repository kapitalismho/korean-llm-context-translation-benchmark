# Results

The canonical publications are saved **Astra-high** results: November 2026's integrated 22-system study and November 2026's 11-system speech-input study.

1. [Integrated 22-system comparison](../experiments/2026-11-astra-integrated-22-system/) — 19 text-input systems use **all of their own valid cells** (648 each; DeepL 644); three direct speech systems use **their own current-CER ≤ 5% successful subsets**. The headline has mixed denominators, not 22 matched participants.
2. [11-system speech-input comparison](../experiments/2026-11-astra-fullstack-11-system/) — eight ASR→LLM cascades + three all-in-one/direct speech systems, **635 matched successful cells** across all eleven, without a CER filter.

Both use saved `gpt-6-astra-effort-high` judgments through `codex-oauth`, reasoning effort `high`, low response verbosity, and `gemba-mqm-context-v2-compact`. Raw mean MQM penalty is lower-is-better (minor/major/critical = 1/5/25). Publication import/rebuild uses existing observations, with no new model calls.

## Experiment 1 — Integrated Comparison

Source run: `unified-22arm-astra-high-20261125-001`. It carries the 15 systems of the [October snapshot](../experiments/2026-10-astra-integrated-15-system/) without rejudging and appends seven text systems with new translations and Astra judgments. The primary table sorts **mixed-condition means**, not one common cell set: each text system uses all of its own successfully judged cells, while speech selects each system's own current-CER ≤ 5% successful cells from its full 648-cell grid.

| Rank | System | Input | Primary mean penalty | Selected n | Condition |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | GPT-6 Luna | Text | 0.217593 | 648 | Own valid cells |
| 2 | DeepSeek V4.1 Flash, thinking disabled | Text | 0.470679 | 648 | Own valid cells |
| 3 | Gemma 4 26B A4B | Text | 0.634259 | 648 | Own valid cells |
| 4 | DeepSeek V4 Flash 0731 | Text | 0.737654 | 648 | Own valid cells |
| 5 | K-EXAONE 2.5, official API, reasoning low | Text | 1.066358 | 648 | Own valid cells |
| 6 | Index-Translate 35B-A3B, official API / production prompt | Text | 1.103395 | 648 | Own valid cells |
| 7 | Claude Haiku 5.5, thinking disabled | Text | 1.129630 | 648 | Own valid cells |
| 8 | Qwen 3.8 Live Translate | Speech | 1.167832 | 286 | Own current CER ≤ 5% |
| 9 | Gemma 4 E4B QAT Q4, local llama.cpp | Text | 1.952160 | 648 | Own valid cells |
| 10 | Hy-MT3 7B, local Q8_0 | Text | 1.979938 | 648 | Own valid cells |
| 11 | Hy-MT2 7B, local Q4_K_XL | Text | 2.010802 | 648 | Own valid cells |
| 12 | PLaMo 3 Translate 2B, local Q4_K_M | Text | 2.381173 | 648 | Own valid cells |
| 13 | VRCLS server translation | Text | 2.694444 | 648 | Own valid cells |
| 14 | Papago Web | Text | 2.844136 | 648 | Own valid cells |
| 15 | Gemini 3.5 Live Translate | Speech | 2.968750 | 224 | Own current CER ≤ 5% |
| 16 | MiLMMT 46-4B X0, local native prompt | Text | 3.035494 | 648 | Own valid cells |
| 17 | Soniox STT-RT v5 Translate | Speech | 3.501401 | 357 | Own current CER ≤ 5% |
| 18 | PLaMo 3 Translate 0.8B, local Q4_K_M | Text | 3.932099 | 648 | Own valid cells |
| 19 | DeepL API | Text | 3.973602 | 644 | Own valid cells |
| 20 | Hy-MT3 1.8B, local Q8_0, model-card prompt | Text | 4.016975 | 648 | Own valid cells |
| 21 | Google Cloud Translation Basic | Text | 4.503086 | 648 | Own valid cells |
| 22 | Hy-MT2 1.8B, local Q4_K_M, model-card prompt | Text | 5.047840 | 648 | Own valid cells |

[Exact primary means and conditions](../experiments/2026-11-astra-integrated-22-system/reports/summary-overall.penalty.primary.json) · [selected participant-cell evidence](../experiments/2026-11-astra-integrated-22-system/reports/primary-selected-cells.jsonl) · [`primaryRanking` and coverage](../experiments/2026-11-astra-integrated-22-system/reports/ranking-summary.json), with `primaryIsMatchedComparison: false`. The [all-22 common-631 report](../experiments/2026-11-astra-integrated-22-system/reports/summary-overall.penalty.common-cell.json) and retained `commonCellRanking` are **unfiltered audit comparisons**; [all-valid means](../experiments/2026-11-astra-integrated-22-system/reports/summary-overall.penalty.json) are also audit/coverage descriptions (identical to the headline for text rows, unfiltered for speech rows). The headline chart groups the same rows into panels by deployment type (hosted LLM, local model, MT service, other service, direct speech), each sorted by mean penalty.

### Findings and Boundaries

- Luna has the lowest penalty; DeepSeek V4.1 is second. K-EXAONE 2.5 (reasoning low, official API) ranks fifth, narrowly ahead of Index-Translate's production deployment and Haiku.
- Among local text deployments, E4B QAT Q4 is lowest, followed closely by Hy-MT3-7B and Hy-MT2-7B. Hy-MT3-7B is on par with Hy-MT2-7B overall (1.980 vs 2.011): lower in Japanese and Chinese, higher in English.
- PLaMo 3 Translate 2B (2.381) clearly improves on PLaMo 3 Translate 0.8B (3.932) and has the lowest Japanese penalty of the seven additions (1.745). Hy-MT3-1.8B (4.017) improves on Hy-MT2-1.8B (5.048) under the same context-blind model-card prompt.
- VRCLS server translation (2.694, current utterance only) ranks just above Papago, the lowest-penalty conventional MT service. Papago is the lowest-penalty conventional MT service in this setup. This is a Korean context-sensitive task, not an estimate of general translation quality. Gemma 4 26B is an OpenRouter deployment here, not a local 26B measurement.
- Qwen has the lowest displayed mean among the three **separately selected** direct speech subsets; different difficulty/sample mixes preclude a matched three-speech or controlled text-versus-speech claim. Speech penalties still include recognition effects. The [text-only report](../experiments/2026-11-astra-integrated-22-system/reports/text-only/) yields **644 common cells across the 19 text systems** as a separate matched text comparison.
- This is a **deployment comparison with mixed prompt conditions**, not a controlled same-prompt architecture comparison. Hy-MT3-7B uses the shared policy prompt with serialized context, like Hy-MT2-7B; both Hy-MT 1.8B rows use the context-blind model-card "Default Translation" prompt; PLaMo receives its PFML3 translation format with context turn texts; K-EXAONE uses the shared policy prompt with serialized context through the official API (reasoning low); VRCLS receives only the current utterance through its server route; Index-Translate uses the official hosted API with a frozen production prompt. [Added-system conditions](../experiments/2026-11-astra-integrated-22-system/#added-systems-and-their-conditions) · [prompt/modality evidence](../experiments/2026-11-astra-integrated-22-system/evidence/source-reports/participant-prompt-modality-provenance.json).

### Coverage and Validity

There are **14,239 valid judgments / 14,256 expected cells**. `benchmarkValid: false` is intentional: the saved translation gaps are preserved rather than recollected or filled in. The seven added systems are complete (4,536 / 4,536).

| Historical unresolved translations | Count |
| --- | ---: |
| DeepL | 4 |
| Gemini Live | 8 |
| Soniox | 5 |
| **Total** | **17** |

All successful translations have successful Astra judgments: **zero judge failures and zero unjudged translations**. Eighteen judgments of the added systems first exhausted three attempts on HTTP 429 rate limits and were re-requested; those transient rows are listed in the [assembly provenance](../experiments/2026-11-astra-integrated-22-system/evidence/assembly-provenance.json), not in the judge-failure evidence. [Saved status](../experiments/2026-11-astra-integrated-22-system/evidence/source-reports/run-status.json) · [unresolved failure evidence](../experiments/2026-11-astra-integrated-22-system/evidence/source-reports/translation-failures.unresolved.json).

The primary contains **13,175 selected participant-cell observations**: 18 × 648 + 644 text observations plus 867 speech observations (286 Qwen, 224 Gemini, 357 Soniox). This is not a single common-cell denominator. CER filtering does not repair the 17 failures or establish that excluded cells are random.

### Conditional Target-Language Results

The [primary language summary](../experiments/2026-11-astra-integrated-22-system/reports/leaderboard.by-language.primary.json) groups each participant's selected headline cells by target language and retains its `samples` and `condition`. It mixes the text rows' own-valid slices (216 per language; DeepL fewer) with each speech system's own current-CER ≤ 5% slices; it is **not a matched all-22 language comparison**.

### Unfiltered Matched Target-Language Audit

These are **unfiltered diagnostic/audit slices of the all-22 631-cell intersection**, not language-level summaries of the headline. The seven complete additions leave the intersection and its leaders unchanged from the October snapshot:

| Target | Matched cells | Lowest penalty | Second | Third |
| --- | ---: | --- | --- | --- |
| English | 211 | Luna 0.199 | DeepSeek V4.1 0.455 | Gemma 26B 0.474 |
| Japanese | 211 | Luna 0.147 | DeepSeek V4.1 0.526 | Gemma 26B 0.659 |
| Simplified Chinese | 209 | Luna 0.220 | DeepSeek V4.1 0.373 | DeepSeek 0731 0.498 |

[All systems by target language — unfiltered common-cell audit](../experiments/2026-11-astra-integrated-22-system/reports/leaderboard.by-language.common-cell.json). Saved reports retain context-use/ignore, context-turn-count, speaker-mode, phenomenon, and context-behavior slices under [source reports](../experiments/2026-11-astra-integrated-22-system/evidence/source-reports/).

## Experiment 2 — 11 Speech-Input Systems

Publication-owned ID: `fullstack-11arm-publication-20261107`, **not an upstream collection run**. The primary ranking compares **eight cascades + three all-in-one/direct systems on 635 common successful cells**, with **no CER selection**. The all-valid column uses each participant's own successful coverage and is a different denominator.

| Rank on matched 635 | Speech-input system | Matched mean penalty | All-valid mean penalty | Valid / 648 |
| ---: | --- | ---: | ---: | ---: |
| 1 | Gemini 3.5 Transcribe → GPT-6 Luna, translation effort none | 0.607874 | 0.634259 | 648 |
| 2 | Soniox pure STT → GPT-6 Luna, translation effort none | 0.795276 | 0.796296 | 648 |
| 3 | Gemini 3.5 Transcribe → Gemma 4 26B A4B | 1.083465 | 1.092593 | 648 |
| 4 | Soniox pure STT → Gemma 4 26B A4B | 1.316535 | 1.307099 | 648 |
| 5 | Qwen3-ASR 1.7B → Gemma 4 26B A4B | 1.319685 | 1.305556 | 648 |
| 6 | Current Fun-ASR-MLT-Nano Q8_0 → Gemma 4 26B A4B | 1.494488 | 1.490741 | 648 |
| 7 | Saved Gemini 3.5 Transcribe snapshot → Index Translator 35B | 1.566929 | 1.578704 | 648 |
| 8 | Qwen 3.8 Live Translate, all-in-one/direct | 1.858268 | 1.871914 | 648 |
| 9 | Current Fun-ASR-MLT-Nano Q8_0 → Index Translator 35B | 2.154331 | 2.141975 | 648 |
| 10 | Gemini 3.5 Live Translate, all-in-one/direct | 3.525984 | 3.512500 | 640 |
| 11 | Soniox STT-RT v5 Translate, all-in-one/direct | 4.664567 | 4.687403 | 643 |

Exact [matched-cell scores](../experiments/2026-11-astra-fullstack-11-system/reports/summary-overall.penalty.common-cell.json) · [all-valid scores](../experiments/2026-11-astra-fullstack-11-system/reports/summary-overall.penalty.json) · [coverage](../experiments/2026-11-astra-fullstack-11-system/reports/ranking-summary.json) · [generated manifest](../experiments/2026-11-astra-fullstack-11-system/manifest.json) · [root publication assembly provenance](../experiments/2026-11-astra-fullstack-11-system/assembly-provenance.json).

Gemini Transcribe→Luna leads. Soniox STT→Gemma narrowly precedes Qwen3-ASR 1.7B→Gemma on the **635-cell** matched set; their all-valid order differs. Qwen has the lowest direct-system mean on this matched set, ranking eighth overall. Fun-ASR→Gemma ranks sixth, saved Gemini Transcribe→Index seventh, and Fun-ASR→Index ninth. These single-pass deployment/prompt-condition observations do not establish statistical significance or a controlled same-prompt model effect.

### Coverage, Exclusion, and Saved Lineage

There are **7,115 translated and successfully judged cells / 7,128 expected** (11 × 648), with **13 unresolved translation failures** (Gemini Live 8, Soniox direct 5), **zero judge failures**, and **zero unjudged successful translations**: `benchmarkValid: false`. The eight cascades are complete at **5,184 / 5,184**; the three direct systems contribute **1,931 / 1,944**. Intersecting successful source-ID/target-language keys produces **635** common cells, not a repaired full grid.

The publication selects saved records from two preserved imports:

- [November nine-cascade source](../experiments/2026-11-astra-fullstack-9-system/), run `fullstack-9arm-current-20261107-001`: retain eight cascades and **exclude Qwen3-ASR 0.6B → Gemma (`gemma26b-asr-qwen06`) from the current comparison**. All source evidence, including that excluded arm, remains unchanged. The historical six-cascade source contributed **3,888** judgments without rejudging; the selected five contribute **3,240**. Three November additions contribute **1,944**, 648 each for `gemma26b-asr-funmlt-q8-current`, `index35b-asr-funmlt-q8-current`, and `index35b-asr-gemini35`. The original [source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) and [source assembly provenance](../experiments/2026-11-astra-fullstack-9-system/evidence/assembly-provenance.json) retain `oldJudgeAuditSkippedAtUserRequest: true` and the original six-reused/three-new accounting.
- [October speech-input source](../experiments/2026-10-astra-fullstack-9-system/), run `fullstack-9arm-astra-high-20261008-001`: select `gemini35-live-translate-two-voice`, `qwen38-live-translate-two-voice`, and `soniox-translate-two-voice` for **1,931** successful judgments. These are the saved direct observations also used by Experiment 1, not new independent observations.

Publication assembly makes **zero new model/provider calls and no rejudgments**. The generated publication ID/manifest and root `assembly-provenance.json` describe a publication selection, not an eleven-arm upstream run or source report. Source reports stay linked to the original imports; derived scores live under the new publication's normal `reports/` paths.

Cascades translate recognized current/context text; direct systems consume saved two-voice audio history and the current turn. Both are judged against canonical Korean references, so recognition effects remain in quality. Gemini Transcribe is not Gemini Live Translate; Soniox pure STT is not Soniox direct translation. Output TTS is outside scope. **Current Experiment 2's direct primary means use the unfiltered matched 635 cells**, unlike Experiment 1's own-current-CER-conditioned speech scores; Experiment 1's text means, speech selection, and source observations are unchanged.

### Preserved Source Snapshots

The [November nine-cascade directory](../experiments/2026-11-astra-fullstack-9-system/) is a retained source snapshot, **not current Experiment 2**. It remains the nine-arm `fullstack-9arm-current-20261107-001`, with **648 matched cells**, **5,832 / 5,832** successful judgments, zero unresolved translation/judge failures, no unjudged successful translations, and `benchmarkValid: true`. It is not relabeled eleven.

The preserved [October directory](../experiments/2026-10-astra-fullstack-9-system/) remains six cascades + three direct systems, **635 matched cells**, **5,819 / 5,832** successful judgments, 13 unresolved translations, and `benchmarkValid: false`. Its [source status](../experiments/2026-10-astra-fullstack-9-system/evidence/source-reports/run-status.json) retains the legacy available-translation `totalExpected: 5819`; its [preparation](../experiments/2026-10-astra-fullstack-9-system/evidence/preparation.json) establishes that source's 5,832-cell design, not the current publication's 7,128-cell design. The integrated import and both speech-input source directories and artifacts are preserved.

## Speech Recognition Diagnostics

**Experiment 1 uses the three own-subset CER scores as its primary speech rows; current Experiment 2 uses its unfiltered matched-635 MQM ranking.** Current-utterance CER ≤ 5% is an inclusive, trim-only Unicode-codepoint Levenshtein filter, applied without rounding, **not an ASR-free score**. It permits residual current errors, does not constrain prior-context CER, and changes sample difficulty. Unavailable recognition is excluded rather than assumed clean.

The October snapshot's [saved Astra CER comparison](../experiments/2026-10-astra-integrated-15-system/evidence/source-reports/audio-current-cer-le5-comparison.json) — whose speech cells are identical in current Experiment 1 — distinguishes each system's own selected subset, now used in its primary row, from the **105 cells clean and successfully judged in all three direct speech systems**, retained only as a shared-clean diagnostic:

| Direct speech system | Primary own-CER ≤ 5% mean | Primary selected n | Shared three-speech clean diagnostic mean, n=105 |
| --- | ---: | ---: | ---: |
| Qwen 3.8 Live Translate | 1.167832167832168 | 286 | 1.095 |
| Gemini 3.5 Live Translate | 2.96875 | 224 | 2.914 |
| Soniox STT-RT v5 Translate | 3.5014005602240896 | 357 | 3.229 |

The primary own-subset columns are **not matched-cell comparisons** and do not use the shared-clean denominator. The 105-cell diagnostic has 37 English, 29 Japanese, and 39 Simplified Chinese cells; the saved report also provides an all-15 comparison restricted to shared-clean successful coverage for the October roster. Those shared-clean diagnostics do not replace the primary scores: text means use each system's own valid cells, not a tiny shared-clean intersection. Selected speech cells can have prior-context CER > 5%: 161 Qwen, 133 Gemini, and 125 Soniox cells remain included because the selection is current-only.

The original [November cascade source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) reports **648 successful turns** for `fun-asr-mlt-nano-2512-q8-0-transcribe-cpu`: 216 current and 432 context turns. Current mean CER is **0.061650879092758626** and overall mean CER is **0.05786299854771627**. This is recognition evidence for the saved Fun-ASR snapshot, **not an all-eleven CER intersection or CER-conditioned MQM ranking**. No current eleven-system clean-cell intersection is recomputed, inferred, or claimed.

The **historical October** [nine-system diagnostic](../experiments/2026-10-astra-fullstack-9-system/evidence/source-reports/fullstack-current-cer-le5-comparison.json), with [per-cell CER evidence](../experiments/2026-10-astra-fullstack-9-system/evidence/source-reports/fullstack-current-cer-le5-cells.jsonl), computed its own system-specific, all-nine, and pairwise intersections. That old six-cascade/three-direct roster had **50** shared successfully judged current-CER ≤ 5% cells, or **5** when current and concatenated prior-context CER both met the threshold. Its saved audio hashes matched on its **635** shared translated cells. Those historical diagnostics and audio matches must not be transferred to November's different roster.

## Latency and Historical Usage

The integrated [latency report](../experiments/2026-11-astra-integrated-22-system/evidence/source-reports/latency-summary.json) contains measured timing rows for **13,591 / 14,239** translations; 648 have no timing and are not imputed. Index-Translate's 648 measured request times have p50 **282 ms**, p95 **429 ms**, and mean **298 ms**. These are saved request-to-full-response observations, including network/service effects, not a provider's advertised latency, streaming TTFT, or hardware-only decode speed.

Direct speech timing in Experiment 1 and the October direct observations reused by current Experiment 2 includes realtime-paced context/current audio and session waits. The October [metric-capture summary](../experiments/2026-10-astra-fullstack-9-system/reports/metric-capture-summary.json) describes that source's saved request captures, not measured integrated pipeline timing.

For the November cascade additions retained in current Experiment 2, the original [source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) separates Fun-ASR native per-turn decode from MT requests. Decode excludes model activation: **648 turns**, mean **1,664 ms**, p50 **1,524 ms**, p95 **3,048 ms**; the 216 current turns have mean **1,429 ms**, while 432 context turns have mean **1,781 ms**. November-addition MT request timings use `r7-linear-interpolation` percentiles:

| New cascade arm | Requests | Mean ms | p50 ms | p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Fun-ASR Q8_0 → Gemma 4 26B | 648 | 691 | 627 | 1010 |
| Fun-ASR Q8_0 → Index Translator 35B | 648 | 1064 | 946 | 1863 |
| Saved Gemini Transcribe → Index Translator 35B | 648 | 1054 | 933 | 2035 |

ASR decode and MT requests are **separate measurements, not measured integrated ASR→MT latency**; adding their durations does not create an end-to-end observation. Captured estimated costs are not billing statements; Astra USD conversion remains unknown. Offline publication assembly makes no new model calls. [Methodology](methodology.md#latency-and-cost).

## Historical Context Effect — Not Astra

The [August Gemma 4 E4B QAT Q4 paired study](../experiments/2026-08-gemini35-live-10p-highjudge/ablation/) retains high-effort `google/gemini-3.7-flash:batch` judgments via OpenRouter Batch:

- Sentence-only **2.118** → policy + full history **1.452**, **31.5% lower penalty**, on **642 paired cells**.
- Improved **236**; worsened **134**; tied **272**.
- Required context (`use`): **2.310 → 1.509**. Irrelevant context (`ignore`): **1.724 → 1.333**.

Both policy and history change. The result is not a history-only causal estimate, has not been rejudged with Astra, and does not establish a context effect for every system in the current rosters. Its absolute penalties are not comparable to the Astra tables or to a different historical Q4 prompt revision.

## Earlier Publications and Cross-Experiment Comparisons

[Historical October integrated 15-system](../experiments/2026-10-astra-integrated-15-system/), [historical October speech-input](../experiments/2026-10-astra-fullstack-9-system/), [retained November nine-cascade source](../experiments/2026-11-astra-fullstack-9-system/), [September integrated](../experiments/2026-09-integrated-15-system/) and [nine-stack](../experiments/2026-09-fullstack/), [August high-judge](../experiments/2026-08-gemini35-live-10p-highjudge/) and [issue-1](../experiments/2026-08-issue1-milmmt-e4b-papago-deepseek-0731-archived/), and [April context-v2](../experiments/2026-04-gemini-context-v2-archived/) remain preserved snapshots with their original reports. September's nine-stack ranking uses **618 matched cells under its original Gemini judge**; October's Astra speech-input source and current November 11-system Experiment 2 each use **635**, while November's nine-cascade source uses **648**. Equal counts do not establish equal rosters. Do not silently relabel source scores or participant counts as current.

The October and November integrated experiments, the preserved October/November speech-input sources, and November's 11-system publication pin runtime SHA256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`, not the historical root runtime `9ab9e98752155a83cda100fc121f1b952474c82c1a20607887d9eb774855d110`: source text/IDs agree, but the Astra revision removes relative-time metadata. [Dataset revision details](dataset.md). Judge, prompt, deployment, metadata, and cell-set changes prevent treating cross-publication score differences as model improvements. Reused translations and judgments are not independent replications.
