# Methodology

This benchmark evaluates Korean source-side multi-turn context translation, not general translation quality. Each of 216 items contains one current utterance and 1–3 prior conversation turns. Systems translate only the current utterance into English, Japanese, and Simplified Chinese: 648 expected source/target-language cells per system.

## Scope and Dataset Revisions

The dataset stresses omitted referents, ellipsis, sense disambiguation, register, pragmatic intent, addressivity, and temporal/causal links, as well as context that should be ignored (topic shifts, false leads, stale context, and misleading metadata). It is intentionally structured rather than randomly sampled conversational traffic.

The current 25-system and 12-system publications and the preserved October, November, and December Astra snapshots pin the exact source runtime as `inputs/runtime.json`. Experiment 3 uses the preserved December 23-system snapshot for its quality inputs:

- Astra source SHA256: `765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879`.
- Historical root runtime SHA256: `9ab9e98752155a83cda100fc121f1b952474c82c1a20607887d9eb774855d110` at `data/datasets/gemba-mqm-context-v1/runtime.json`.

The 216 IDs and Korean source text agree. The source runtime removes all 648 `relativeTimeLabel` fields from context/current turns, including 43 non-null labels in the historical runtime; after removing those fields, the parsed items agree. These are distinct metadata revisions, not formatting-only variants. Keep the historical runtime unchanged and use the experiment-pinned revision for Astra evidence and offline reconstruction. See [Dataset](dataset.md).

## Primary Metric and Judge

The primary metric is mean raw MQM penalty over successful judgments, lower being better. Each cell's penalty is the sum of error severities: **minor 1, major 5, critical 25**. Failed or missing translations/judgments are never assigned zero penalty.

Experiments 1 and 2 use the saved configuration below; Experiment 3 reuses Experiment 1's Gemini Live judgments:

| Setting | Astra value |
| --- | --- |
| Judge model/effort identity | `gpt-6-astra-effort-high` |
| Backend | `codex-oauth`, Sign in with ChatGPT |
| Reasoning effort / response verbosity | `high` / `low` |
| Judge prompt version and set | `gemba-mqm-context-v2-compact` |
| Reference boundary | Canonical Korean current utterance and context, not ASR text substituted as truth |

The compact context-v2 output records context behavior and MQM error tuples without rationale; severity weights remain 1/5/25. The Astra comparisons pin the prompt set under `inputs/judge-prompts/gemba-mqm-context-v2-compact/`. A prompt/backend/model/effort change is a different evaluation condition, not an interchangeable score source. [Evaluation contract](evaluation.md).

Publication import and rebuild use saved translations, judgments, and timings. They do not recollect translations, rerun judges, or make carried observations independent new measurements.

## Experiment 1 — Integrated 25-System Comparison

[Publication](../experiments/2026-12-astra-integrated-25-system/) · Saved run `unified-25arm-astra-high-20261209-001`.

**Question:** How do deployed translation systems score on the saved Korean conversational task, using every valid cell of each text system while conditioning the four speech systems on each system's own low-current-CER cells? The headline is a mixed-condition summary, not an all-25 matched comparison.

| Input | Included systems |
| --- | --- |
| Text — 21 | GPT-6 Luna; DeepSeek V4.1 Flash (thinking disabled); Muse Ember 1.1 (OpenRouter free, reasoning=minimal); Gemma 4 26B A4B; DeepSeek V4 Flash 0731; Index-Translate 35B-A3B official API, production prompt; Claude Haiku 5.5 (thinking disabled); Gemma 4 E4B QAT Q4; Hy-MT2 7B Q4_K_XL; Papago Web; MiLMMT 46-4B X0 native; DeepL API; Google Cloud Translation Basic; Hy-MT3 7B Q8_0; Hy-MT3 1.8B Q8_0 (model-card prompt); Hy-MT2 1.8B Q4_K_M (model-card prompt); PLaMo 3 Translate 2B Q4_K_M; PLaMo 3 Translate 0.8B Q4_K_M; K-EXAONE 2.5 (official API, reasoning low); VRCLS server translation; Inkling 2 Mini (OpenRouter, reasoning disabled) |
| Direct speech — 4 | Qwen 3.8 Live Translate; Gemini 4 Live Translate; Gemini 3.5 Live Translate (December re-collection); Soniox STT-RT v5 Translate |

The current publication adds Muse Ember 1.1 and Inkling 2 Mini to the preserved [December 23-system snapshot](../experiments/2026-12-astra-integrated-23-system/). That snapshot carried 19 text systems and the Qwen and Soniox speech rows from the [November 22-system snapshot](../experiments/2026-11-astra-integrated-22-system/), replaced the October Gemini 3.5 Live row with the December collection, and added Gemini 4 Live. November had carried the [October 15-system snapshot](../experiments/2026-10-astra-integrated-15-system/) and added seven text systems. The 25-system assembly uses saved translations and judgments throughout. Gemma 4 31B, Gemma 4 12B, and E4B FP16 are historical only; E4B QAT Q4 remains included. Index-Translate 2B/9B are not part of this comparison.

### Deployment-Specific Inputs and Prompts

This is a **system/deployment comparison, not a controlled same-prompt model comparison**:

- Existing text participants retain the historical `puripuly-translation-latest.md` snapshot and participant overrides; MiLMMT X0 retains its native completion prompt. A filename containing “latest” does not imply synchronization with the current application prompt. Conventional MT services retain their provider-specific input/context handling, rather than becoming chat models using that policy.
- Muse Ember 1.1 and Inkling 2 Mini used that shared policy as the system message and serialized context plus current utterance as the user message, with one translation request at a time. OpenRouter's `meta/muse-ember-1.1:free` endpoint rejects disabled reasoning, so Muse used the lowest accepted effort, `minimal`. Inkling used `thinkingmachines/inkling-2-mini` with reasoning disabled. Both yielded 648 successfully judged translations.
- Hy-MT3 7B uses the same condition as Hy-MT2 7B: the shared policy snapshot as system message and the serialized context plus current utterance as user message, with the model-card sampling (temperature 0.7, top_p 0.6, top_k 20, repetition penalty 1.05).
- Hy-MT3 1.8B and Hy-MT2 1.8B use the model card's "Default Translation" prompt as the only user message, with the current utterance only (context-blind) and the full model-card sampling block. The Hy-MT3 and Hy-MT2 default prompts are textually identical.
- PLaMo 3 Translate 2B and 0.8B are not instruction-tuned; they receive a PFML3 (`pfml3-v1`) completion prompt with prior turn texts (no speaker labels), the Korean current utterance, and the target language code, decoded greedily. The shared policy prompt is unused. [Exact format](../experiments/2026-11-astra-integrated-22-system/#added-systems-and-their-conditions).
- K-EXAONE 2.5 uses the EXAONE API Platform's OpenAI-compatible chat endpoint with `reasoning_effort: low`, the shared policy snapshot as system message, and the serialized context plus current utterance as user message; temperature, top_p, and max tokens stay at API defaults, and reasoning content is not part of the judged output.
- VRCLS uses the developer's server translation route as called by the installed VRCLS client, with the current utterance only (context-blind); the shared policy prompt is unused.
- Index-Translate 35B-A3B uses the **official hosted API**, temperature 0, and the frozen current PuriPuly production prompt with its language rules/examples. Its recorded input uses quoted `[self]`/`[peer]` history, Korean source language, current channel `self`, and unknown/omitted scene metadata. It is not a local GGUF run, and its prompt is not the other systems' historical policy snapshot.
- Direct speech systems consume ordered prior-turn and current Korean audio from the saved two-voice TTS pipeline. The judged output is the current turn's translated text. They do not receive canonical Korean text or translation references as translation input. Native audio-history handling and provider controls differ from text-chat prompts; a manifest fallback prompt label is not proof that the text policy was sent to a realtime speech API. Gemini Live's “no-prompt” file is a provenance marker, not a textual prompt sent to the session.

The per-participant [prompt/modality provenance](../experiments/2026-12-astra-integrated-25-system/evidence/source-reports/participant-prompt-modality-provenance.json), saved manifests, and Index production evidence retain these distinctions. Speech scores include recognition effects; the [text-only view](../experiments/2026-12-astra-integrated-25-system/reports/text-only/) excludes all four speech systems and uses **644 common cells across the 21 text systems**.

### Coverage and Primary Ranking

- Expected: **16,200** cells; translated and successfully judged: **16,189**.
- Unresolved translation failures: **11** — DeepL 4, Soniox 5, Gemini 4 Live 2. The eight October Gemini 3.5 failures are not part of the December grid because the row was replaced.
- Judge failures and unjudged successful translations: **0**. The remaining gaps make `benchmarkValid: false`.
- Primary text rows: each text system's **own successfully judged cells** — 648 for every text system except DeepL (644). Text systems are not restricted to the 637-cell all-system intersection.
- Primary speech rows: each system's **own translated, successfully judged cells with available current recognition and current CER ≤ 0.05**. Qwen 3.8 LiveTranslate: **1.168 / 286 cells**; Gemini 4 Live: **1.755 / 384**; Gemini 3.5 Live (December): **2.280 / 264**; Soniox STT-RT v5: **3.501 / 357**.
- The headline therefore uses **mixed denominators and sample compositions**: 14,895 participant-cell observations (20 × 648 + 644 + 1,291 selected speech cells), not a single shared cell set. Sorting these means does not establish a controlled text-versus-speech or matched speech-only comparison.
- [Primary means](../experiments/2026-12-astra-integrated-25-system/reports/summary-overall.penalty.primary.json), [selected-cell evidence](../experiments/2026-12-astra-integrated-25-system/reports/primary-selected-cells.jsonl), and the [primary language summary](../experiments/2026-12-astra-integrated-25-system/reports/leaderboard.by-language.primary.json) preserve row-specific denominators. The [ranking summary](../experiments/2026-12-astra-integrated-25-system/reports/ranking-summary.json) distinguishes `primaryRanking` (`primaryIsMatchedComparison: false`) from the unfiltered `commonCellRanking`.
- The all-25 **637-cell common-success ranking** and its language slices are **unfiltered audit views**. Available-result coverage is 644 DeepL, 643 Soniox, 646 Gemini 4 Live, and 648 for every other system. The text-only intersection is **644 cells**.

Neither CER selection nor common-cell analysis repairs failed translations or makes the saved 648-cell design complete. Failed/missing cells are excluded, never assigned zero penalty; coverage and `benchmarkValid: false` remain unchanged. The CER filter permits residual current errors and leaves prior-context CER unconstrained, so the selected speech means are not ASR-free translation scores.

## Experiment 2 — 12 Speech-Input Systems

[Publication](../experiments/2026-12-astra-fullstack-12-system/) · Publication-owned ID `fullstack-12arm-publication-20261204`, not an upstream collection run.

**Question:** How do eight saved ASR→LLM cascade deployments and four all-in-one/direct speech systems score on the same unfiltered Korean conversational translation cells?

| Input / system | Downstream translation | Saved lineage |
| --- | --- | --- |
| Gemini 3.5 Transcribe | GPT-6 Luna, translation effort `none` | Historical cascade |
| Gemini 3.5 Transcribe | Gemma 4 26B A4B | Historical cascade |
| Soniox pure STT | GPT-6 Luna, translation effort `none` | Historical cascade |
| Soniox pure STT | Gemma 4 26B A4B | Historical cascade |
| Qwen3-ASR 1.7B | Gemma 4 26B A4B | Historical cascade |
| Current Fun-ASR-MLT-Nano Q8_0 | Gemma 4 26B A4B | November addition |
| Current Fun-ASR-MLT-Nano Q8_0 | Index Translator 35B | November addition |
| Saved Gemini 3.5 Transcribe snapshot | Index Translator 35B | November addition |
| Qwen 3.8 Live Translate | All-in-one/direct translated text | October direct source |
| Gemini 4 Live Translate | All-in-one/direct translated text | December integrated source |
| Gemini 3.5 Live Translate (December) | All-in-one/direct translated text | December integrated source |
| Soniox STT-RT v5 Translate | All-in-one/direct translated text | October direct source |

**Qwen3-ASR 0.6B → Gemma (`gemma26b-asr-qwen06`) is excluded from current Experiment 2**, not deleted from the imported source evidence. Cascades receive recognized current/context text; direct systems consume ordered saved two-voice Korean audio history and the current turn. Both are judged against canonical Korean current/context references, so penalties include recognition effects. Gemini Transcribe is distinct from Gemini Live Translate; Soniox pure STT is distinct from Soniox direct translation. Output TTS is outside scope. These are single-pass deployment/prompt-condition observations, not a controlled same-prompt model comparison or statistical-significance claim.

The generated [publication manifest](../experiments/2026-12-astra-fullstack-12-system/manifest.json) and root [assembly provenance](../experiments/2026-12-astra-fullstack-12-system/assembly-provenance.json) describe the selection, not a new source collection. The original source reports remain in their imported directories:

- [November nine-cascade source](../experiments/2026-11-astra-fullstack-9-system/), run `fullstack-9arm-current-20261107-001`: retain eight cascades for **5,184** successful translations/judgments. The historical six-cascade source had **3,888** reused judgments; the selected five contribute **3,240**. The three November additions from `fullstack-3arm-current-20261107-001` contribute **1,944** (648 each for `gemma26b-asr-funmlt-q8-current`, `index35b-asr-funmlt-q8-current`, and `index35b-asr-gemini35`). The original [source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) and [source assembly provenance](../experiments/2026-11-astra-fullstack-9-system/evidence/assembly-provenance.json) retain the six-reused/three-new accounting and `oldJudgeAuditSkippedAtUserRequest: true`.
- [October speech-input source](../experiments/2026-10-astra-fullstack-9-system/), run `fullstack-9arm-astra-high-20261008-001`: Qwen and Soniox direct contribute **1,291** successful translations/judgments (648 and 643). The October Gemini 3.5 Live row is not used.
- [December integrated source](../experiments/2026-12-astra-integrated-23-system/), run `unified-23arm-astra-high-20261204-001`: the December Gemini 3.5 and Gemini 4 Live rows contribute **1,294** successful translations/judgments (648 and 646). All four direct systems reuse the observations used by Experiment 1, not independent replications.
- Combined coverage: **7,769 / 7,776** expected participant cells (12 × 648), **641 common successful source-ID/target-language keys**, and **7 unresolved translations** (Soniox 5, Gemini 4 Live 2). Judge failures and unjudged successful translations are **zero**; `benchmarkValid: false`.
- The primary comparison averages penalties on the common **641** keys across all twelve, with **no CER filter**. Separate all-valid means use 646 Gemini 4 Live cells, 643 Soniox direct cells, and 648 for every other system. This differs from Experiment 1's own-current-CER selection.
- Import/assembly makes **zero new translation, ASR, TTS, or judge calls** and performs **no rejudging**. Shared Astra judge/runtime fingerprints do not imply identical participant translation prompts.

The [November 11-system publication](../experiments/2026-11-astra-fullstack-11-system/) is preserved with its 635-cell intersection and original October Gemini 3.5 Live observations. The separate November nine-cascade source remains **648 matched cells**, **5,832 / 5,832** successful judgments, and `benchmarkValid: true`. The historical October speech-input source remains six cascades + three direct systems, **635 matched cells**, **5,819 / 5,832** successful judgments, and `benchmarkValid: false`. Its legacy `run-status.json.totalExpected: 5819` counts available translations; `preparation.json.expectedCells: 5832` records that source's full design.

## Experiment 3 — Gemini Live Translate 3.5 vs 4

[Publication](../experiments/2026-12-gemini-live-translate-35-vs-4/) · Saved translation run `exp1-gemini-live-35-vs-4-20261203-002`.

**Question:** On the same December collection, how do Gemini 3.5 and Gemini 4 Live Translate compare in paired translation quality and in when their source and translated text become available?

### Gemini Live December Collection

Both models were collected together in one translation run, with one concurrent queue per model and translation concurrency 1 per queue. Each cell opens a fresh Gemini Live Translate session with **no system prompt**. The same saved two-voice Korean context turns and then the current utterance are streamed in real-time **100 ms PCM chunks**, with **3,000 ms of trailing silence per turn**. The output transcription text is the translation; output audio is not evaluated.

The October Gemini 3.5 Live collection used **700 ms** of trailing silence. Gemini 4 emits its last translated phrase only after further audio and sends no turn-completion signal; with the shorter silence, the end of a context turn leaked into the next turn. December re-collects Gemini 3.5 under the same longer-silence protocol as Gemini 4. The October and December Gemini 3.5 rows are different collections, not a replication. One Astra-high rejudge of the saved December translations provides the judgments used in Experiment 1 and the paired study.

### Paired Quality

Match successful judgments by source ID and target language. Report the all-matched set and two subsets in which both systems meet current-utterance CER ≤ 5%: the repository's trim-only CER and a diagnostic that ignores punctuation and spacing. Gemini 4's two unresolved Japanese cells are excluded from the paired scores.

For each set, resample paired cells with replacement **10,000** times using fixed seed `20261204`. The paired difference is Gemini 4 penalty minus Gemini 3.5 penalty; the **95% interval** uses the nearest-rank 2.5th and 97.5th percentiles of resampled mean differences. This quantifies variation across saved cells, not across repeated collections. [Paired quality report](../experiments/2026-12-gemini-live-translate-35-vs-4/reports/paired-quality.json).

### Text Arrival and Speech Anchors

Source text is input transcription; translation text is output transcription. Arrival is timestamped at the client, and fragments are assigned by the client's turn schedule. Speech onset and end are the capture-equivalent instants of the first and last voiced **10 ms** windows of the streamed input audio, using **−40 dBFS RMS**. Times are in milliseconds; a negative offset means the fragment arrived before its anchor.

| Timing measure | Definition |
| --- | --- |
| First source / translation text | First non-empty fragment of the respective stream minus speech onset |
| Source / translation text completion | Last fragment of the respective stream minus speech end |
| Translation lag at 25%, 50%, 75%, and 100% | Translation fragment arrival at each share of its final content characters minus source fragment arrival at the same share of its own final content characters |
| Mean streaming lag | Mean of the four progress lags for the turn |
| First translation minus first source | Difference between the first fragment arrivals |
| Translation complete minus source complete | Difference between the last fragment arrivals (completion lag) |
| Fragment counts | Non-empty fragments per stream, plus translation fragments arriving strictly after the last source fragment |

The [text-timing summary](../experiments/2026-12-gemini-live-translate-35-vs-4/reports/text-timing.summary.json) uses R7 percentile interpolation and separates scored current turns, first turns (including session start-up), and later context turns. The anchor is paced input audio, not microphone capture or server-side decode time. Client arrival includes network effects; these are text-display timings under one collection protocol, not controlled latency measurements.

## CER Diagnostics

CER is Unicode-codepoint Levenshtein distance divided by the trimmed canonical reference length, using **trim-only normalization** and an **inclusive current-utterance threshold CER ≤ 0.05**. Do not round CER before selection or otherwise normalize punctuation, case, spacing, or Unicode. Missing recognition is unavailable, not clean. The canonical reference is used offline to measure CER, never supplied as recognized input to repair a translation.

- Experiment 1 uses each speech system's own qualifying, successfully judged cells for its primary speech row, while text rows use their own valid cells. Different sample composition prevents treating the resulting headline as a matched comparison.
- Shared-clean comparisons intersect qualifying source/target-language keys and successful coverage across the explicitly named participants. Experiment 3 intersects only the two December Gemini Live systems. The historical October integrated three-speech/all-15 diagnostics and the October speech-input all-nine/pairwise diagnostics apply only to their original rosters.
- Current-clean selection does **not** require clean prior-context recognition. Current-and-context filtering is an additional diagnostic with another denominator. Residual current errors and unconstrained context errors remain in Experiment 1's selected speech scores.
- The [historical October nine-system diagnostic](../experiments/2026-10-astra-fullstack-9-system/evidence/source-reports/fullstack-current-cer-le5-comparison.json) has **50** shared successfully judged current-clean cells, or **5** when both current and concatenated prior-context CER must be ≤ 5%. These do not describe current Experiment 2. The [November source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) reports **648 successful Fun-ASR turns** (216 current, 432 context), current mean CER **0.061650879092758626**, and overall mean CER **0.05786299854771627**; this recognition snapshot is not an all-twelve clean-cell intersection.
- The threshold changes the sample difficulty mix and does not isolate the causal effect of recognition errors. Conditional scores are **not ASR-free translation scores** and do not add systems to either roster.

[Diagnostic reports and observed values](results.md#speech-recognition-diagnostics).

## Latency and Cost

Text-request timing spans request to full response and includes transport, queueing, and generation. Index-Translate's carried request metrics are measured observations from its translation run, not latency inferred from a judge-only run or a provider claim. Non-streaming request time is not time to first token or decode-only speed; output tokens per request wall-clock second is end-to-end throughput.

Direct speech session timing in Experiments 1 and 2 includes realtime-paced prior-context/current audio transmission and session/finalization waits. It is not directly comparable to a text request or Experiment 3's text-arrival measures. The [integrated timing summary](../experiments/2026-12-astra-integrated-25-system/evidence/source-reports/latency-summary.json) covers 15,541 of 16,189 translated cells; missing timings are not imputed. For Muse and Inkling, percentiles use R7 interpolation on successful requests only; Muse's free-tier retries are not timed as part of the successful attempt.

The original [November cascade source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) measures Fun-ASR **per-turn native decode only**, excluding model activation, separately from MT requests. Its 648 decode measurements (216 current, 432 context) and each November addition's 648 MT requests retain distinct counts/boundaries. MT percentiles use `r7-linear-interpolation`. Adding ASR and MT durations is **not measured integrated ASR→MT end-to-end latency**. [Observed stage timings](results.md#latency-and-historical-usage).

Captured token/cost/latency records are not fresh spend from offline assembly, and captured estimated costs are not billing statements. An unknown Astra dollar conversion remains unknown, not zero. Zero new model calls during import does not mean original collection or rejudgment was free. [Reproducibility boundaries](reproducibility.md).

## Historical Context Effect and Earlier Publications

The [August paired context study](../experiments/2026-08-gemini35-live-10p-highjudge/ablation/) uses Gemma 4 E4B QAT Q4 and high-effort `google/gemini-3.7-flash:batch` via OpenRouter Batch, not Astra. Its 642 valid pairs compare sentence-only `neutral-context.md` with production policy + full history. Report matched changes and improved/worsened/tied counts; this changes both policy and history, not history alone, and does not establish an ablation effect for every current participant.

The [December integrated 23-system](../experiments/2026-12-astra-integrated-23-system/), [November integrated 22-system](../experiments/2026-11-astra-integrated-22-system/), and [November 11-system speech-input](../experiments/2026-11-astra-fullstack-11-system/) publications remain preserved historical snapshots. The [October integrated 15-system](../experiments/2026-10-astra-integrated-15-system/), [October speech-input](../experiments/2026-10-astra-fullstack-9-system/), [September integrated](../experiments/2026-09-integrated-15-system/), [September nine-stack](../experiments/2026-09-fullstack/), [August high-judge](../experiments/2026-08-gemini35-live-10p-highjudge/), [August issue-1](../experiments/2026-08-issue1-milmmt-e4b-papago-deepseek-0731-archived/), and [April context-v2](../experiments/2026-04-gemini-context-v2-archived/) snapshots retain their original settings and artifacts. Different judges, prompt formats, deployments, metadata revisions, and cell sets preclude treating cross-publication absolute penalties as interchangeable. Reused translations or judgments are not independent replications.

The historical September nine-stack ranking uses **618 matched cells under its original Gemini judge**. The October Astra speech-input source and November 11-system publication each use **635**, while the retained November nine-cascade source uses **648**. Equal cell counts alone do not establish equal rosters or selection conditions.
