# Results

The current publications use saved **Astra-high** judgments:

1. [Integrated 25-system comparison](../experiments/2026-12-astra-integrated-25-system/) — 21 text-input systems use **all of their own valid cells** (648 each; DeepL 644); four direct speech systems use **their own current-CER ≤ 5% successful subsets**. The headline has mixed denominators, not 25 matched participants.
2. [12-system speech-input comparison](../experiments/2026-12-astra-fullstack-12-system/) — eight ASR→LLM cascades + four all-in-one speech systems, **641 matched successful cells** across all twelve, without a CER filter.
3. [Gemini Live Translate 3.5 vs 4](../experiments/2026-12-gemini-live-translate-35-vs-4/) — paired quality on the December Gemini Live observations from Experiment 1, plus client-side source-text and translation-text arrival times.

The quality results use saved `gpt-6-astra-effort-high` judgments through `codex-oauth`, reasoning effort `high`, low response verbosity, and `gemba-mqm-context-v2-compact`. Raw mean MQM penalty is lower-is-better (minor/major/critical = 1/5/25). Publication import/rebuild uses existing observations, with no new model calls.

## Experiment 1 — Integrated Comparison

Saved run: `unified-25arm-astra-high-20261209-001`. It adds two hosted text systems, Muse Ember 1.1 and Inkling 2 Mini, to the preserved [December 23-system snapshot](../experiments/2026-12-astra-integrated-23-system/). No existing translation or judgment changed. The primary table sorts **mixed-condition means**, not one common cell set: each text system uses all of its own successfully judged cells, while each speech system uses its own current-CER ≤ 5% successful cells.

| Rank | System | Input | Primary mean | Scored n | Selection |
| ---: | --- | --- | ---: | ---: | --- |
| 1 | GPT-6 Luna | Text | 0.218 | 648 | Own valid cells |
| 2 | DeepSeek V4.1 Flash · thinking disabled | Text | 0.471 | 648 | Own valid cells |
| 3 | **Muse Ember 1.1 (OpenRouter free, reasoning=minimal)** | Text | 0.591 | 648 | Own valid cells |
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
| 17 | **Inkling 2 Mini (OpenRouter, reasoning disabled)** | Text | 2.812 | 648 | Own valid cells |
| 18 | Papago Web | Text | 2.844 | 648 | Own valid cells |
| 19 | MiLMMT-46-4B v1.0 · X0 native | Text | 3.035 | 648 | Own valid cells |
| 20 | Soniox STT-RT v5 · one-way translation | Speech | 3.501 | 357 | Own current-CER ≤ 5% |
| 21 | PLaMo 3 Translate 0.8B · Q4_K_M | Text | 3.932 | 648 | Own valid cells |
| 22 | DeepL API | Text | 3.974 | 644 | Own valid cells |
| 23 | Hy-MT3-1.8B · Q8_0 · model-card default prompt | Text | 4.017 | 648 | Own valid cells |
| 24 | Google Cloud Translation Basic | Text | 4.503 | 648 | Own valid cells |
| 25 | Hy-MT2-1.8B · Q4_K_M · model-card default prompt | Text | 5.048 | 648 | Own valid cells |

Bold rows are new relative to the December 23-system snapshot. [Exact primary means and conditions](../experiments/2026-12-astra-integrated-25-system/reports/summary-overall.penalty.primary.json) · [selected participant-cell evidence](../experiments/2026-12-astra-integrated-25-system/reports/primary-selected-cells.jsonl) · [`primaryRanking` and coverage](../experiments/2026-12-astra-integrated-25-system/reports/ranking-summary.json), with `primaryIsMatchedComparison: false`. The [all-25 common-637 report](../experiments/2026-12-astra-integrated-25-system/reports/summary-overall.penalty.common-cell.json) and [all-valid means](../experiments/2026-12-astra-integrated-25-system/reports/summary-overall.penalty.json) are **unfiltered audit views**. The headline chart groups the primary rows by deployment type.

### Findings and Boundaries

- Luna has the lowest penalty, followed by DeepSeek V4.1 and Muse Ember 1.1. Muse also ranks third on the 637 cells shared by all 25 systems (0.579). K-EXAONE 2.5 (reasoning low, official API) ranks sixth, narrowly ahead of Index-Translate's production deployment and Haiku.
- Both new systems used the shared translation policy and serialized context through OpenRouter. Muse ran on the free endpoint at `minimal` reasoning effort because the endpoint rejects disabled reasoning; Inkling ran with reasoning disabled. The judge marked missed required context on 3.2% of Muse's cells and 12.5% of Inkling's, and misused context on 0.9% and 0.5%, respectively. [Context-behavior rates](../experiments/2026-12-astra-integrated-25-system/evidence/source-reports/context-behavior.rates.json).
- Among local text deployments, E4B QAT Q4 is lowest, followed closely by Hy-MT3-7B and Hy-MT2-7B. Hy-MT3-7B is on par with Hy-MT2-7B overall (1.980 vs 2.011): lower in Japanese and Chinese, higher in English.
- PLaMo 3 Translate 2B (2.381) improves on PLaMo 3 Translate 0.8B (3.932) and has the lowest Japanese penalty of the seven text additions carried from November (1.745). Hy-MT3-1.8B (4.017) improves on Hy-MT2-1.8B (5.048) under the same context-blind model-card prompt.
- VRCLS server translation (2.694, current utterance only) and Inkling (2.812) both score below Papago (2.844), the lowest-penalty conventional MT service in this setup. This is a Korean context-sensitive task, not an estimate of general translation quality. Gemma 4 26B is an OpenRouter deployment here, not a local 26B measurement.
- Qwen has the lowest displayed mean among the four **separately selected** direct speech subsets, followed by Gemini 4 Live, which retains the most cells (384 of 648). Different subsets preclude a matched speech-only or controlled text-versus-speech claim; speech scores still include recognition effects. On the **644 common cells across the 21 text systems**, the separate [text-only report](../experiments/2026-12-astra-integrated-25-system/reports/text-only/) places Luna (0.196), DeepSeek V4.1 (0.453), and Muse (0.573) first through third.
- This is a **deployment comparison with mixed prompt conditions**, not a controlled same-prompt architecture comparison. Hy-MT3-7B and Hy-MT2-7B use the shared policy prompt with serialized context; both Hy-MT 1.8B rows use the context-blind model-card prompt; PLaMo receives its PFML3 format with context turn texts; K-EXAONE uses the shared policy prompt with serialized context through the official API (reasoning low); VRCLS receives only the current utterance; Index-Translate uses the official hosted API with a frozen production prompt. [Historical text-addition conditions](../experiments/2026-11-astra-integrated-22-system/#added-systems-and-their-conditions) · [current prompt/modality evidence](../experiments/2026-12-astra-integrated-25-system/evidence/source-reports/participant-prompt-modality-provenance.json).

### Coverage and Validity

There are **16,189 successful translations and judgments / 16,200 expected cells**. `benchmarkValid: false` records the unresolved gaps; missing cells are excluded, not scored as zero.

| Unresolved translations | Count |
| --- | ---: |
| DeepL | 4 |
| Gemini 4 Live | 2 |
| Soniox | 5 |
| **Total** | **11** |

The failure journal has 18 historical translation-failure rows; only the 11 cells above remain unresolved. There are **zero judge failures and zero unjudged successful translations**. The eight October Gemini 3.5 Live gaps are not part of this grid because that row was replaced, not repaired. The two collections used [different client protocols](methodology.md#gemini-live-december-collection) and are not a replication. [Run status](../experiments/2026-12-astra-integrated-25-system/reports/run-status.json) · [unresolved failure evidence](../experiments/2026-12-astra-integrated-25-system/reports/translation-failures.unresolved.json).

The primary contains **14,895 selected participant-cell observations**: 20 × 648 + 644 text observations plus 1,291 speech observations (286 Qwen, 384 Gemini 4, 264 Gemini 3.5, 357 Soniox). This is not a common-cell denominator. CER filtering does not repair the 11 failures or establish that excluded cells are random.

### Conditional Target-Language Results

The [primary language summary](../experiments/2026-12-astra-integrated-25-system/reports/leaderboard.by-language.primary.json) retains each system's `samples` and `condition`. The table shows the two new text rows on all 216 cells per language and the four speech rows on their own current-CER ≤ 5% subsets. It is **not a matched all-25 language comparison**.

| System | English | Japanese | Simplified Chinese |
| --- | ---: | ---: | ---: |
| **Muse Ember 1.1** | 0.569 (n=216) | 0.597 (n=216) | 0.606 (n=216) |
| **Inkling 2 Mini** | 2.065 (n=216) | 3.181 (n=216) | 3.190 (n=216) |
| Qwen 3.8 LiveTranslate | 1.326 (n=95) | 1.462 (n=93) | 0.735 (n=98) |
| Gemini 4 Live Translate | 2.615 (n=122) | 1.047 (n=129) | 1.654 (n=133) |
| Gemini 3.5 Live Translate · December | 3.478 (n=90) | 1.000 (n=86) | 2.307 (n=88) |
| Soniox STT-RT v5 | 3.483 (n=116) | 3.016 (n=123) | 4.025 (n=118) |

### Unfiltered Matched Target-Language Audit

These are **unfiltered audit slices of the 637 cells shared by all 25 systems**, not language-level summaries of the headline:

| Target | Matched cells | Lowest penalty | Second | Third |
| --- | ---: | --- | --- | --- |
| English | 213 | Luna 0.197 | DeepSeek V4.1 0.469 (tie) | Gemma 26B 0.469 (tie) |
| Japanese | 212 | Luna 0.175 | DeepSeek V4.1 0.524 | Muse Ember 1.1 0.608 |
| Simplified Chinese | 212 | Luna 0.222 | DeepSeek V4.1 0.377 | DeepSeek 0731 0.500 |

[All systems by target language — unfiltered common-cell audit](../experiments/2026-12-astra-integrated-25-system/reports/leaderboard.by-language.common-cell.json). Saved reports retain context-use/ignore, context-turn-count, speaker-mode, phenomenon, and context-behavior slices under [source reports](../experiments/2026-12-astra-integrated-25-system/evidence/source-reports/).

## Experiment 2 — 12 Speech-Input Systems

Publication-owned ID: `fullstack-12arm-publication-20261204`, **not an upstream collection run**. The primary ranking compares **eight cascades + four all-in-one systems on 641 common successful cells**, with **no CER selection**. The all-valid column uses each participant's own successful coverage.

| Rank | Speech → translation system | Architecture | Common mean, n=641 | All-valid mean | Valid / 648 |
| ---: | --- | --- | ---: | ---: | ---: |
| 1 | Gemini 3.5 Transcribe → GPT-6 Luna · reasoning none | Cascade | 0.638 | 0.634 | 648 |
| 2 | Soniox pure STT → GPT-6 Luna · reasoning none | Cascade | 0.802 | 0.796 | 648 |
| 3 | Gemini 3.5 Transcribe → Gemma 4 26B A4B IT | Cascade | 1.103 | 1.093 | 648 |
| 4 | Qwen3-ASR 1.7B → Gemma 4 26B A4B IT | Cascade | 1.303 | 1.306 | 648 |
| 5 | Soniox pure STT → Gemma 4 26B A4B IT | Cascade | 1.310 | 1.307 | 648 |
| 6 | Fun-ASR-MLT-Nano Q8_0 → Gemma 4 26B A4B IT | Cascade | 1.496 | 1.491 | 648 |
| 7 | Saved Gemini 3.5 Transcribe → Index Translator 35B-A3B | Cascade | 1.587 | 1.579 | 648 |
| 8 | Qwen 3.8 LiveTranslate Flash Realtime | All-in-one | 1.883 | 1.872 | 648 |
| 9 | **Gemini 4 Live Translate** | All-in-one | 2.145 | 2.133 | 646 |
| 10 | Fun-ASR-MLT-Nano Q8_0 → Index Translator 35B-A3B | Cascade | 2.156 | 2.142 | 648 |
| 11 | **Gemini 3.5 Live Translate Preview · December re-collection** | All-in-one | 3.560 | 3.545 | 648 |
| 12 | Soniox STT-RT v5 · one-way translation | All-in-one | 4.683 | 4.687 | 643 |

Bold rows changed relative to the [November 11-system publication](../experiments/2026-11-astra-fullstack-11-system/). Exact [matched-cell scores](../experiments/2026-12-astra-fullstack-12-system/reports/summary-overall.penalty.common-cell.json) · [all-valid scores](../experiments/2026-12-astra-fullstack-12-system/reports/summary-overall.penalty.json) · [coverage](../experiments/2026-12-astra-fullstack-12-system/reports/ranking-summary.json) · [generated manifest](../experiments/2026-12-astra-fullstack-12-system/manifest.json) · [assembly provenance](../experiments/2026-12-astra-fullstack-12-system/assembly-provenance.json).

Gemini Transcribe→Luna leads. Among all-in-one systems Qwen remains first, with Gemini 4 Live next, close to the Fun-ASR→Index cascade (2.145 vs 2.156). Qwen3-ASR 1.7B→Gemma and Soniox STT→Gemma swap places on these matched cells (1.303 vs 1.310); no cascade translations or judgments changed. The cascade matched means differ from November because the common set changed from 635 to 641. These single-pass deployment/prompt-condition observations do not establish statistical significance or a controlled same-prompt model effect.

### Coverage, Exclusion, and Saved Lineage

There are **7,769 translated and successfully judged cells / 7,776 expected** (12 × 648), with **7 unresolved translation failures** (Soniox 5, Gemini 4 Live 2), **zero judge failures**, and **zero unjudged successful translations**: `benchmarkValid: false`. The eight cascades are complete at **5,184 / 5,184**; the four all-in-one systems contribute **2,585 / 2,592**. Intersecting successful source-ID/target-language keys produces **641** common cells, not a repaired full grid.

The publication selects saved records from three imports:

- [November nine-cascade source](../experiments/2026-11-astra-fullstack-9-system/), run `fullstack-9arm-current-20261107-001`: retain eight cascades and **exclude Qwen3-ASR 0.6B → Gemma (`gemma26b-asr-qwen06`) from the current comparison**. All source evidence, including that excluded arm, remains unchanged. The historical six-cascade source contributed **3,888** judgments without rejudging; the selected five contribute **3,240**. Three November additions contribute **1,944**, 648 each for `gemma26b-asr-funmlt-q8-current`, `index35b-asr-funmlt-q8-current`, and `index35b-asr-gemini35`. The original [source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) and [source assembly provenance](../experiments/2026-11-astra-fullstack-9-system/evidence/assembly-provenance.json) retain `oldJudgeAuditSkippedAtUserRequest: true` and the original six-reused/three-new accounting.
- [October speech-input source](../experiments/2026-10-astra-fullstack-9-system/), run `fullstack-9arm-astra-high-20261008-001`: Qwen and Soniox direct contribute **1,291** successful judgments (648 and 643). The October Gemini 3.5 Live row is not selected.
- [December integrated source](../experiments/2026-12-astra-integrated-23-system/), run `unified-23arm-astra-high-20261204-001`: the two December Gemini Live rows contribute **1,294** successful judgments (Gemini 3.5: 648; Gemini 4: 646).

Publication assembly makes **zero new model/provider calls and no rejudgments**. The root manifest and assembly provenance record the selection, not a twelve-arm upstream run. Source reports remain in the original imports; derived scores live under the publication's `reports/` paths.

Cascades translate recognized current/context text; direct systems consume saved two-voice audio history and the current turn. Both are judged against canonical Korean references, so recognition effects remain in quality. Gemini Transcribe is not Gemini Live Translate; Soniox pure STT is not Soniox direct translation. Output TTS is outside scope. The all-in-one systems reuse Experiment 1 observations, not independent replications. Here their primary means use the **unfiltered matched 641 cells**, not the own-current-CER subsets in Experiment 1.

### Preserved Source Snapshots

The [November 11-system publication](../experiments/2026-11-astra-fullstack-11-system/) is preserved with its original 635-cell matched ranking and October Gemini 3.5 Live row. The distinct [November nine-cascade directory](../experiments/2026-11-astra-fullstack-9-system/) remains the nine-arm source `fullstack-9arm-current-20261107-001`, with **648 matched cells**, **5,832 / 5,832** successful judgments, zero unresolved translation/judge failures, no unjudged successful translations, and `benchmarkValid: true`.

The preserved [October directory](../experiments/2026-10-astra-fullstack-9-system/) remains six cascades + three direct systems, **635 matched cells**, **5,819 / 5,832** successful judgments, 13 unresolved translations, and `benchmarkValid: false`. Its [source status](../experiments/2026-10-astra-fullstack-9-system/evidence/source-reports/run-status.json) retains the legacy available-translation `totalExpected: 5819`; its [preparation](../experiments/2026-10-astra-fullstack-9-system/evidence/preparation.json) establishes the source's 5,832-cell design, distinct from the December publication's 7,776-cell design.

## Experiment 3 — Gemini Live Translate 3.5 vs 4

The [paired study](../experiments/2026-12-gemini-live-translate-35-vs-4/) uses the two Gemini versions collected together in December under the same [client protocol](methodology.md#gemini-live-december-collection). It reuses the [23-system snapshot](../experiments/2026-12-astra-integrated-23-system/)'s Astra judgments and analyzes text-arrival events from the same sessions; it adds no judgments.

### Paired Quality

| Comparison | Cells | Gemini 3.5 | Gemini 4 | Gemini 4 − 3.5 (95% CI) | Gemini 4 better / worse / tied |
| --- | ---: | ---: | ---: | --- | --- |
| All matched cells | 646 | 3.545 | 2.133 | −1.41 (−1.69 to −1.14) | 330 / 110 / 206 |
| Both current-utterance CER ≤ 5% | 225 | 2.240 | 1.538 | −0.70 (−1.09 to −0.31) | 85 / 40 / 100 |
| Both CER ≤ 5%, punctuation and spacing ignored (diagnostic) | 378 | 2.595 | 1.590 | −1.01 (−1.33 to −0.69) | 161 / 58 / 159 |

Gemini 4 has lower penalties in each paired view and each target language. Median current CER is 3.8% for Gemini 4 vs 6.7% for Gemini 3.5. The penalty gap shrinks but remains on both shared low-CER sets; this does not fully isolate translation from recognition. Experiment 1's own-CER subsets (384 and 264 cells) are not matched. [Exact values and paired bootstrap intervals](../experiments/2026-12-gemini-live-translate-35-vs-4/reports/paired-quality.json).

### When the Text Arrives

Scored current utterances; median (p90) in milliseconds, except the last row, which counts fragments.

| Metric | Gemini 3.5 | Gemini 4 |
| --- | ---: | ---: |
| First source-text fragment after speech onset | 1,315 (2,595) | 1,654 (2,157) |
| Source text complete after speech end | 1,132 (1,591) | 1,181 (1,610) |
| First translation-text fragment after speech onset | 1,558 (2,842) | 2,059 (2,853) |
| **Translation text complete after speech end** | **1,356 (1,950)** | **2,414 (3,611)** |
| **Translation text behind source text while streaming** (mean of 25/50/75/100% progress) | **244 (773)** | **1,048 (2,098)** |
| Translation complete minus source complete | 240 (1,070) | 1,271 (2,401) |
| Translation fragments arriving after the source text is complete | 1 (1) | 2 (3) |

Source text completes at a similar pace for both models. Gemini 4's translation trails its source text more and completes about **1.06 s later** at the median. On the first turn of a session, Gemini 4 instead shows its first source and translation fragments sooner, but still completes translation later. The [text-timing summary](../experiments/2026-12-gemini-live-translate-35-vs-4/reports/text-timing.summary.json) includes turn and language slices. These are client-side text arrivals, not output-audio timing or a controlled latency benchmark.

### Failures

Two Gemini 4 Japanese cells, `ctx1-dyadic-use-register_carryover-002` and `ctx3-dyadic-use-pragmatic_intent_resolution-003`, emitted no translation text before the inactivity timeout in ten attempts each. Both remain unresolved and excluded from the published scores. In a later diagnostic rerun Gemini 4 transcribed the Korean audio of the failing turn as Japanese kana without translating it; Gemini 3.5 translated both cells. The separate sensitivity calculation assigns a critical penalty of 25 to each empty translation, moving Gemini 4's overall mean from 2.133 on 646 cells to 2.204 on 648. [Failure evidence](../experiments/2026-12-gemini-live-translate-35-vs-4/reports/translation-failures.json).

## Speech Recognition Diagnostics

**Experiment 1 uses four own-subset CER scores as its primary speech rows; Experiment 2 uses an unfiltered matched-641 MQM ranking.** Current-utterance CER ≤ 5% is an inclusive, trim-only Unicode-codepoint Levenshtein filter, applied without rounding, **not an ASR-free score**. It permits residual current errors, does not constrain prior-context CER, and changes sample difficulty. Unavailable recognition is excluded rather than assumed clean.

The [December speech-cell report](../experiments/2026-12-astra-integrated-25-system/evidence/source-reports/audio-current-cer-le5-astra-high.json) audits each of the four independently selected subsets. The October integrated snapshot's [historical Astra CER comparison](../experiments/2026-10-astra-integrated-15-system/evidence/source-reports/audio-current-cer-le5-comparison.json) instead compares the original three systems on both their own subsets and the **105 cells clean and successfully judged across those three**:

| Historical October speech system | Own-CER ≤ 5% mean | Selected n | Shared three-speech clean mean, n=105 |
| --- | ---: | ---: | ---: |
| Qwen 3.8 Live Translate | 1.167832167832168 | 286 | 1.095 |
| Gemini 3.5 Live Translate | 2.96875 | 224 | 2.914 |
| Soniox STT-RT v5 Translate | 3.5014005602240896 | 357 | 3.229 |

The historical 105-cell diagnostic has 37 English, 29 Japanese, and 39 Simplified Chinese cells; the saved report also has a shared-clean comparison for the historical all-15 roster. Neither describes the December roster with the replaced Gemini 3.5 row and the added Gemini 4 row.

The original [November cascade source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) reports **648 successful turns** for `fun-asr-mlt-nano-2512-q8-0-transcribe-cpu`: 216 current and 432 context turns. Current mean CER is **0.061650879092758626** and overall mean CER is **0.05786299854771627**. This describes the saved Fun-ASR snapshot, not an all-twelve CER intersection or CER-conditioned MQM ranking.

The **historical October** [nine-system diagnostic](../experiments/2026-10-astra-fullstack-9-system/evidence/source-reports/fullstack-current-cer-le5-comparison.json), with [per-cell CER evidence](../experiments/2026-10-astra-fullstack-9-system/evidence/source-reports/fullstack-current-cer-le5-cells.jsonl), computed its own system-specific, all-nine, and pairwise intersections. That old six-cascade/three-direct roster had **50** shared successfully judged current-CER ≤ 5% cells, or **5** when current and concatenated prior-context CER both met the threshold. Its saved audio hashes matched on its **635** shared translated cells. Those historical diagnostics and audio matches must not be transferred to different rosters.

## Latency and Historical Usage

The integrated [latency report](../experiments/2026-12-astra-integrated-25-system/evidence/source-reports/latency-summary.json) contains measured timing rows for **15,541 / 16,189** valid translations; 648 have no timing and are not imputed. Index-Translate's 648 measured request times have p50 **282 ms**, p95 **429 ms**, and mean **298 ms**. These are saved request-to-full-response observations, including network/service effects, not a provider's advertised latency, streaming TTFT, or hardware-only decode speed.

Direct speech session times include realtime-paced context/current audio and session waits. Gemini Live's saved session time is not the text-arrival measurement in Experiment 3. The October [metric-capture summary](../experiments/2026-10-astra-fullstack-9-system/reports/metric-capture-summary.json) describes that source's saved request captures, not integrated pipeline timing.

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

The [December integrated 23-system](../experiments/2026-12-astra-integrated-23-system/), [November integrated 22-system](../experiments/2026-11-astra-integrated-22-system/), and [November 11-system speech-input](../experiments/2026-11-astra-fullstack-11-system/) publications retain their original evidence, reports, and charts. The [October integrated 15-system](../experiments/2026-10-astra-integrated-15-system/), [October speech-input](../experiments/2026-10-astra-fullstack-9-system/), [November nine-cascade source](../experiments/2026-11-astra-fullstack-9-system/), [September integrated](../experiments/2026-09-integrated-15-system/) and [nine-stack](../experiments/2026-09-fullstack/), [August high-judge](../experiments/2026-08-gemini35-live-10p-highjudge/) and [issue-1](../experiments/2026-08-issue1-milmmt-e4b-papago-deepseek-0731-archived/), and [April context-v2](../experiments/2026-04-gemini-context-v2-archived/) snapshots also remain preserved. September's nine-stack ranking uses **618 matched cells under its original Gemini judge**; the October speech-input and November 11-system snapshots each use **635**, with different rosters.

The December comparisons, their preserved Astra sources, and the November 11-system publication pin runtime SHA256 `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`, not the historical root runtime `9ab9e98752155a83cda100fc121f1b952474c82c1a20607887d9eb774855d110`: source text/IDs agree, but the Astra revision removes relative-time metadata. [Dataset revision details](dataset.md). Judge, prompt, deployment, metadata, and cell-set changes prevent treating cross-publication score differences as model improvements. Reused translations and judgments are not independent replications.
