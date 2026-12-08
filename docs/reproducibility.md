# Reproducibility

## What This Repository Reproduces

The December integrated and speech-input publications are **offline assemblies of saved translations and Astra-high judgments**, not fresh executions. This repository rebuilds six imported source snapshots, two composed speech-input publications, and the Gemini Live quality and text-arrival study:

| Publication / source snapshot | Identity and role | Comparison |
| --- | --- | --- |
| [Experiment 1: December integrated 25 systems](../experiments/2026-12-astra-integrated-25-system/) | `unified-25arm-astra-high-20261209-001` — imported saved run | 21 text systems on own valid cells (648; DeepL 644); four speech systems on own-current-CER ≤ 5% subsets (Qwen 286, Gemini 4 384, Gemini 3.5 264, Soniox 357); 16,189 valid / 16,200 expected; 637 common audit cells |
| [Experiment 2: December 12 speech-input systems](../experiments/2026-12-astra-fullstack-12-system/) | `fullstack-12arm-publication-20261204` — composed publication, **not an upstream run** | Eight cascades + four all-in-one; 641 matched cells without CER selection; 7,769 valid / 7,776 expected |
| [Experiment 3: Gemini Live 3.5 vs 4](../experiments/2026-12-gemini-live-translate-35-vs-4/) | `gemini-live-35-vs-4-study-20261204` — imported study evidence and generated reports | Paired quality from the December 23-system snapshot and text-arrival timing from the transcript-event extract |
| [Historical December integrated 23 systems](../experiments/2026-12-astra-integrated-23-system/) | `unified-23arm-astra-high-20261204-001` — imported snapshot; Gemini Live source for Experiments 2 and 3 | 19 text + four direct speech; 14,893 valid / 14,904 expected; 637 common audit cells |
| [Historical November integrated 22 systems](../experiments/2026-11-astra-integrated-22-system/) | `unified-22arm-astra-high-20261125-001` — imported snapshot | 19 text + three direct speech; 14,239 valid / 14,256 expected; 631 common audit cells |
| [Historical November 11 speech-input systems](../experiments/2026-11-astra-fullstack-11-system/) | `fullstack-11arm-publication-20261107` — preserved composition, **not an upstream run** | Eight cascades + three all-in-one; 635 matched cells without CER selection; 7,115 valid / 7,128 expected |
| [Historical October integrated 15 systems](../experiments/2026-10-astra-integrated-15-system/) | `unified-15arm-astra-high-20261017-001` — imported snapshot | Mixed conditions: 12 text means on 631 cells; three speech systems on own-current-CER ≤ 5% subsets; 9,703 valid / 9,720 expected |
| [Retained November nine-cascade source](../experiments/2026-11-astra-fullstack-9-system/) | `fullstack-9arm-current-20261107-001` — imported snapshot | Nine cascades; 648 matched cells; 5,832 valid / 5,832 expected; `benchmarkValid: true` |
| [Historical October speech-input systems](../experiments/2026-10-astra-fullstack-9-system/) | `fullstack-9arm-astra-high-20261008-001` — imported snapshot | Six cascades + three direct; 635 matched cells; 5,819 valid / 5,832 expected; `benchmarkValid: false` |

The scripts import saved evidence, rebuild reports and charts, and verify hashes and recomputed summaries. They do **not** initialize translation/ASR/TTS providers, load local models, authenticate to a judge, or retry failures. Experiment 1 has **11** unresolved translations (DeepL 4, Soniox 5, Gemini 4 Live 2); Experiment 2 has **7** (Soniox 5, Gemini 4 Live 2). Both have zero judge failures and zero unjudged successful translations; `benchmarkValid: false` reflects the unresolved translation gaps.

Experiment 2 selects eight cascades from the November nine-cascade source, **excluding Qwen3-ASR 0.6B → Gemma (`gemma26b-asr-qwen06`) only from the comparison**. It uses Qwen and Soniox direct from the October speech-input source and both Gemini Live rows from the December 23-system snapshot, as recorded in its [assembly provenance](../experiments/2026-12-astra-fullstack-12-system/assembly-provenance.json). There are **5,184** cascade judgments, **1,291** Qwen/Soniox judgments, and **1,294** Gemini Live judgments. All four direct systems share the observations used by Experiment 1, not independent replications. Experiment 2's **641 matched cells** are unfiltered, unlike Experiment 1's own-CER-conditioned speech subsets.

## Rebuild from the Published Evidence

Install the pinned project dependencies once from the repository root:

```bash
npm ci
```

Dependency installation may contact the package registry; the following report operations themselves use local saved evidence and do not require model credentials, `.env`, the sibling collection checkout, or a running model server:

```bash
npm run experiments:rebuild
npm run experiments:verify
```

- **`experiments:rebuild`** verifies the six imported source snapshots' mappings and rebuilds their derived reports/charts, reconstructs the historical **11-system** and current **12-system** compositions, and recomputes the Gemini Live paired quality and text-timing reports and chart.
- **`experiments:verify`** checks the imported source/local hashes, pinned judge/dataset identities, composed selection and provenance, study inputs, and outputs recomputed from saved evidence. It is an offline evidence check, not proof that a fresh provider run will behave identically.

Both commands operate on the current publication checkout by default. They also accept `--root <publication-root>` after `--` to select another publication tree. Keep saved evidence and input snapshots intact; derived reports are replaceable, source observations are not.

## Reimport from the Saved Collection Checkout

When the saved `prompt-ab-tester` checkout is available, import the six source collections (the four integrated snapshots, the October speech-input source, and the November nine-cascade source) and the separate Experiment 3 study evidence:

```bash
npm run experiments:import -- --source-root ../prompt-ab-tester
```

The importer reads the six named source-run directories under `output/`, the exact source runtime revision, compact judge prompts, and referenced Index production inputs/assets. The November nine-cascade source also supplies its original `experiment-summary.json` and `assembly-provenance.json`, imported under `evidence/`. The pipeline derives both composed publications from their imported sources, with generated root manifests, root assembly provenance, and reports. There is no eleven- or twelve-arm upstream run to import. The separate study import reads saved December translation/judge manifests, translation failure history, collection timing reports, the transcript-event extract and its provenance, and the later diagnostic rerun evidence. Import does **not** invoke the source runner, translate, rejudge, regenerate audio, or modify the sibling checkout. Missing evidence is not authorization to recollect it or substitute another run.

`--source-root` is an import-only option. Import also accepts `--root <publication-root>`; rebuild/verify require only the publication tree. For example, an alternate collection location can be selected without copying its whole harness into this repository:

```bash
npm run experiments:import -- --source-root /path/to/prompt-ab-tester --root /path/to/publication
```

Use the six saved collection runs named above, not the October twenty-system union (`unified-20arm-astra-high-20261008-001`), the earlier 14-system snapshot alone, the historical September Gemini-judged nine-stack collection, or the Index 2B/9B experiments. The October integrated source added the saved Index 35B production arm to the 14-system snapshot; November added seven text systems. The December 23-system snapshot replaced Gemini 3.5 Live and added Gemini 4 Live. The current run carries all 23 rows and adds Muse and Inkling without rejudging.

The [25-system assembly provenance](../experiments/2026-12-astra-integrated-25-system/evidence/assembly-provenance.json) identifies the saved runs behind the additions. Each contributed 648 translations and 648 successful Astra-high judgments:

| Text system | Translation run | Judge run |
| --- | --- | --- |
| Muse Ember 1.1 | `exp1-muse-ember-1.1-free-20261209-001` | `exp1-muse-ember-1.1-free-astra-high-20261209-001` |
| Inkling 2 Mini | `exp1-inkling2mini-20261127-001` | `exp1-inkling2mini-astra-high-20261127-001` |

## Artifact Map

The six imported Astra source directories retain pinned inputs and saved evidence. The two composed directories separate their generated identities and provenance from selected records and reports; they do not relabel the upstream reports.

| Path within an experiment | Role |
| --- | --- |
| `README.md` | Setup, ranked results, coverage, and interpretation |
| `manifest.json` | Imported source identity/configuration, with private paths sanitized as needed; composed 11-/12-system directories instead have a **generated publication identity and participant selection** |
| `import-provenance.json` (source imports) | Source-to-publication mappings, source/local SHA256 values, and explicit transformations |
| `evidence/assembly-provenance.json` (integrated sources) | Lineage for each saved assembly, including the December Gemini Live replacement/addition and the later Muse and Inkling additions |
| `assembly-provenance.json` (composed publication root) | **Generated publication assembly**, including selected source records, hashes, exclusion and reuse lineage; not an imported source report |
| `inputs/runtime.json` | Exact pinned Astra source runtime bytes; do not substitute the root historical dataset |
| `inputs/judge-prompts/gemba-mqm-context-v2-compact/` | Frozen compact prompt `manifest.json`, `system.md`, `user-template.md`, `few-shot-messages.json`, and `response-schema.json` |
| `evidence/translations.jsonl` | Saved canonical translations; selected source records in each composed publication |
| `evidence/judge-normalized.jsonl`, `evidence/judge-raw.jsonl` | Saved judged penalties/context behavior and raw responses, reused without rejudging |
| `evidence/translation-failures.jsonl`, `evidence/judge-failures.jsonl` | Preserved source attempt journals / selected publication journals, not directly unresolved counts |
| `evidence/translation-metrics.jsonl`, `evidence/judge-metrics.jsonl` | Captured historical usage/timing, not measurements made by import/assembly |
| `evidence/source-reports/` (original imports) | Source report names retained, including status, coverage, slices, recognition/latency reports; links to source evidence point to these original directories |
| `evidence/preparation.json` (October speech-input source) | Historical source-specific preparation, not completion evidence for either composition |
| `evidence/assembly-provenance.json` (November nine-cascade source) | Original six-reused/three-new source-run identities, hashes, carried counts, failure counts, and zero-call source assembly |
| `evidence/experiment-summary.json` (November nine-cascade source) | Original **nine-arm** ranking/complete coverage, reuse/audit disclosure, Fun-ASR recognition, November-addition stage timings, and measurement limits |
| `inputs/asr/local/`, `inputs/asr/gemini/` (November source) | Saved Fun-ASR and Gemini manifests/transcript exports, including current/context input identities |
| `evidence/new-cascades/`, `evidence/asr/` (November source) | Three-addition manifest/provenance and current Fun-ASR runtime/readiness, recognition summary, and collection status |
| `reports/reused-cascade-observations.json` (November nine-cascade source) | Original payload-preservation check against all six historical cascades: 3,888 rows per translation, judgment, and metric artifact; current publication selects five of those six |
| `reports/summary-overall.penalty.primary.json` (integrated only) | Headline means with `participant_id`, `participant_display_name`, `mean_penalty`, `samples`, and `condition`: November and December text on own valid cells (October: 631 matched cells); speech on own-current-CER ≤ 5% subsets |
| `reports/primary-selected-cells.jsonl` (integrated only) | The current headline's **14,895** selected rows, including **1,291** speech observations with current reference/transcript and current/context CER |
| `reports/leaderboard.by-language.primary.json` (integrated only) | Language slices of the mixed-condition primary selections, retaining each row's own `samples` and `condition`; not matched across all systems |
| `reports/summary-overall.penalty.common-cell.json` | Integrated audits: 631 in October and November, 637 in December; October speech source: 635; November nine-cascade source: 648; composed primary rankings: **635** in November, **641** in December |
| `reports/summary-overall.penalty.json` | Each system's unfiltered all-valid mean using its own successful coverage, separate from matched-cell scores |
| `reports/leaderboard.by-language.common-cell.json` | Language slices of each explicitly scoped unfiltered common-cell set; integrated audit, speech-input matched primary |
| `reports/ranking-summary.json` | Rankings, identities, and coverage; integrated `primaryRanking`, `primaryIsMatchedComparison: false`, and `primarySelection` distinguish the conditional headline from unfiltered `commonCellRanking` / `availableCellRanking` |
| `reports/metric-capture-summary.json` (speech-input publications) | Derived captured translation/judge request metrics, not measured integrated ASR→MT latency |
| `assets/leaderboard.svg` | December integrated primary scores grouped by deployment type; December speech-input chart is an ASR × translation matrix of matched-641 means, with four all-in-one systems below |
| `reports/leaderboard.available.svg` | Available-result chart, not a substitute primary denominator |

The integrated snapshots retain Index production evidence under `evidence/index-production/` and a separately recomputed `reports/text-only/` view. The current view compares **21 text systems on 644 common cells**. This is not the 631-cell headline text denominator of the October 15-system snapshot. Consult each import mapping for source-specific provider details and input assets.

Source report names are retained, but **not every imported file is byte-identical to its private source**: absolute machine paths and private fields can require sanitization. Each `import-provenance.json` records source/local hashes and any transformation. The composed publications' root assembly provenance links back to the specific imported records instead of presenting them as new collections.

The current [full speech-cell report](../experiments/2026-12-astra-integrated-25-system/evidence/source-reports/audio-current-cer-le5-astra-high.json) covers **2,592** full-grid speech rows (648 per system), and the [selected speech export](../experiments/2026-12-astra-integrated-25-system/evidence/source-reports/audio-current-cer-le5-cells.jsonl) has **1,291** rows with reference and transcript. The observations are carried from the December 23-system snapshot. Its Qwen and Soniox measurements and selected rows match the November snapshot. The October-only shared-clean comparison retains its original 15-system scope.

Only the **historical October speech-input source** retains `fullstack-comparison.json`, `fullstack-current-cer-le5-comparison.json`, and `fullstack-current-cer-le5-cells.jsonl`, with that roster's all-nine and pairwise scopes. Its `reports/metric-capture-summary.json` describes saved request captures. The November nine-cascade `evidence/experiment-summary.json` separately reports Fun-ASR decode and MT request timing. Neither supports claiming integrated pipeline latency. Captured evidence does not imply that collection runtimes, model weights, or audio are bundled for fresh execution.

In the [October speech-input source](../experiments/2026-10-astra-fullstack-9-system/), `preparation.json.expectedCells` is **5,832**, while `source-reports/run-status.json.totalExpected` is **5,819**, a legacy available-translation count. Its 5,819 successful translations/judgments and 13 unresolved translations are historical; neither the counts nor the CER intersections describe the December composition.

The historical October `evidence/verification.json` is preflight evidence (`liveRunNotYetStarted: true`); `evidence/completion.json` records that source's later completion, not completion of either composition. Use the generated publication's root assembly provenance and canonical records for the selected observations.

The [Gemini Live study](../experiments/2026-12-gemini-live-translate-35-vs-4/) adds these artifacts:

| Study artifact | Role |
| --- | --- |
| [Manifest](../experiments/2026-12-gemini-live-translate-35-vs-4/manifest.json) and [import provenance](../experiments/2026-12-gemini-live-translate-35-vs-4/import-provenance.json) | Study identity, source runs, and explicit source/local SHA256 mappings |
| [Transcript-event extract](../experiments/2026-12-gemini-live-translate-35-vs-4/evidence/text-timing/live-transcript-timing.jsonl) and [extraction provenance](../experiments/2026-12-gemini-live-translate-35-vs-4/evidence/text-timing/extraction-provenance.json) | Saved client arrival events and per-turn speech anchors under `evidence/text-timing/`, derived from provider details; not raw provider payloads or audio |
| [Collection timing reports](../experiments/2026-12-gemini-live-translate-35-vs-4/evidence/source-reports/) | Saved per-turn values and summary checked against recomputation |
| [Paired quality](../experiments/2026-12-gemini-live-translate-35-vs-4/reports/paired-quality.json) | Pinned 23-system quality files and hashes, matched penalties and bootstrap intervals |
| [Text-timing summary](../experiments/2026-12-gemini-live-translate-35-vs-4/reports/text-timing.summary.json) and [text-timing SVG](../experiments/2026-12-gemini-live-translate-35-vs-4/assets/text-timing.svg) | Client text-arrival distributions and figure derived from the saved extract |
| [Translation failures](../experiments/2026-12-gemini-live-translate-35-vs-4/reports/translation-failures.json) | Unresolved Gemini 4 translation failures, excluded from scores; links the later diagnostic evidence |

## Dataset and Judge Identity Checks

The six imported Astra source snapshots and both composed publications pin the following identity. Experiment 3 reuses the December 23-system snapshot's inputs and judgments for quality:

```text
dataset SHA256: 765b89dc08b4edba4d29362224bb34bdd9e70856d904fb9f7c4e2ccb623e8879
judge backend: codex-oauth
judge identity: gpt-6-astra-effort-high
judge reasoning effort: high
judge response verbosity: low
judge prompt version / set: gemba-mqm-context-v2-compact
```

The original [November source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) also records judge-assets SHA256 `1a558a309e9f4ac01c5e07ea890e1c9c0b99752c5b087043d066ef0cbaca77a1`.

The historical root runtime SHA256 is `9ab9e98752155a83cda100fc121f1b952474c82c1a20607887d9eb774855d110`. It has the same 216 IDs and Korean source text, but includes 648 `relativeTimeLabel` fields (43 non-null) removed in the Astra source revision. This is a metadata revision, not just JSON formatting. Keep both exact revisions; Astra verification must use each experiment's `inputs/runtime.json`. [Dataset explanation](dataset.md).

The manifest's shared translation-prompt name and judge/runtime fingerprints are not claims of identical participant translation prompts. Preserve native overrides and provider inputs. In Experiment 1, Index uses official hosted `Index-Translate-35B-A3B`, temperature 0, and the frozen production prompt, not the historical `puripuly-translation-latest.md` policy snapshot or a local 35B model. A future edited application prompt must not silently replace saved production requests/assets, and this condition must not be inferred for a new cascade from its model name alone.

## Reconstructing Experiment 1's Selection Independently

The published evidence supports reconstructing the selection without the sibling source checkout, a model call, or trusting an aggregate mean:

Use the [December 25-system directory](../experiments/2026-12-astra-integrated-25-system/).

1. Read the pinned `inputs/runtime.json`, `manifest.json`, `evidence/translations.jsonl`, and `evidence/judge-normalized.jsonl`. Keep successful translations with `status: "ok"` Astra judgments; use source ID and target language to identify comparable cells and preserve participant IDs. For **each of the 21 text rows**, average that system's own successful cells (648; DeepL 644), without restricting to the all-25 637-cell intersection or the 644-cell text-only intersection.
2. In `evidence/source-reports/audio-current-cer-le5-astra-high.json`, inspect each speech participant's full `cells` array (**648 each, 2,592 total**). Independently select rows with `translated: true`, `translationFailed: false`, `recognition: "available"`, `judgeStatus: "ok"`, and **unrounded `currentCer <= 0.05`**. Apply no `contextCer` condition or cross-system intersection. Join `stableKey` to the canonical records' `stable_key`.
3. Cross-check the selected speech keys against `evidence/source-reports/audio-current-cer-le5-cells.jsonl`. Its **1,291** rows carry `current_reference`, `current_transcript`, `current_cer`, translation, and penalty. Match each reference to the canonical current text; trim reference and transcript, split into Unicode codepoints, compute Levenshtein distance, and divide by trimmed reference codepoint length. Apply no case, punctuation, internal-whitespace, or Unicode normalization and no rounding before threshold comparison. The selected export supports rechecking CER for retained rows, not fresh transcription.
4. Average the canonical successful judgments' `summary.total_penalty` over each selected participant's keys; do not average precomputed language means. The speech means and counts, rounded to three decimals, are **Qwen 1.168 / 286**, **Gemini 4 1.755 / 384**, **Gemini 3.5 2.280 / 264**, and **Soniox 3.501 / 357**. Combine with the 21 text rows for **14,895 participant-cell observations**, not an all-25 matched comparison.
5. Compare those keys, per-cell penalties, means, and counts with `reports/primary-selected-cells.jsonl`, `reports/summary-overall.penalty.primary.json`, and `reports/ranking-summary.json.primaryRanking`. The summary conditions are `own-available-successful` for text and `own-current-cer-le5-successful` for speech (the October snapshot used `unfiltered-all-system-common-631` for its 12 text rows). `primarySelection` records the scope, total selected observations, and evidence report; `primaryIsMatchedComparison` is **false**. Per-language reconstruction uses these same selected keys and the row-specific denominators in `leaderboard.by-language.primary.json`, not the old common-631 language report.

A context-CER threshold would implement a different condition. The October shared-clean intersection does not describe December's four direct speech systems.

## Reconstructing Current Experiment 2

Use the [December 12-system directory](../experiments/2026-12-astra-fullstack-12-system/). Read its pinned inputs and **generated** `manifest.json` and root `assembly-provenance.json`; `fullstack-12arm-publication-20261204` is not an upstream identity. Preserve the eight November-source cascades (excluding `gemma26b-asr-qwen06`), October-source `qwen38-live-translate-two-voice` and `soniox-translate-two-voice`, and December-source `gemini35-live-translate-two-voice` and `gemini4-live-translate-two-voice`. Compare each selected translation and `status: "ok"` normalized judgment with its source record without modifying the imported evidence.

Intersect successful source-ID/target-language keys across **all twelve** to obtain **641** matched cells. Average canonical `summary.total_penalty` values directly on those keys and compare with `reports/summary-overall.penalty.common-cell.json`. Separately average each participant's own successful cells and compare with `reports/summary-overall.penalty.json`: 646 Gemini 4 Live cells, 643 Soniox direct cells, and 648 for every other system. Confirm **7,769 / 7,776** overall, **5,184** cascade successes, **2,585** direct successes, **7** unresolved translations (Soniox 5, Gemini 4 Live 2), zero judge failures/unjudged successes, and `benchmarkValid: false`. Do not apply Experiment 1's CER filter or transfer October's historical 50/5 clean intersections to this roster.

The root `assembly-provenance.json` records the selection, source identities and hashes, exclusion, and reuse with Experiment 1. The original November [source assembly provenance](../experiments/2026-11-astra-fullstack-9-system/evidence/assembly-provenance.json) and [source summary](../experiments/2026-11-astra-fullstack-9-system/evidence/experiment-summary.json) retain their nine-arm scope and skipped old-judge audit. Publication assembly makes no provider calls or rejudgments.

## Reconstructing Experiment 3

Use the [Gemini Live study directory](../experiments/2026-12-gemini-live-translate-35-vs-4/). The publication scripts call `src/live-translate-study.ts` to recompute paired quality from the pinned 23-system input files listed in `reports/paired-quality.json`. They recompute per-turn client-side text timing and summary percentiles from `evidence/text-timing/live-transcript-timing.jsonl`, check them against the collection timing reports, and regenerate `reports/text-timing.summary.json`, `reports/translation-failures.json`, `assets/text-timing.svg`, and `manifest.json`. [Methodology](methodology.md#experiment-3--gemini-live-translate-35-vs-4) defines the pairing, measurements, and speech anchors.

The extract is imported evidence: rebuilding the study does not rerun the extractor on private provider details or retry the failed cells. The timing reflects one December collection and includes network delay at the client. It does not measure output audio, and the **3,000 ms** trailing silence differs from the October Gemini 3.5 protocol's **700 ms**.

## Reading Regenerated Results Correctly

- **Experiment 1:** the 21 text rows use own valid cells (648; DeepL 644) and the four speech rows use own current-CER ≤ 5% successful subsets. The unfiltered common-637 ranking is an audit view, not the headline. Residual current errors and unconstrained context CER prevent interpreting the speech subsets as ASR-free quality.
- **Experiment 2:** eight cascades and four all-in-one systems use the same **641** successful keys without a CER filter. Differences from the historical 11-system matched cascade means come from the changed intersection, not new cascade observations.
- **Experiment 3:** the paired quality views use matching cells from both December Gemini Live systems, excluding the two unresolved Gemini 4 Japanese cells. Its text-arrival timing uses client-received transcription fragments, not whole-session wall time or a server-side processing clock.
- **Historical source diagnostics:** the October shared-clean reports and November Fun-ASR recognition summary remain scoped to their own rosters and inputs. In particular, the October speech source's **50 current-clean / 5 current-and-context-clean** cells do not describe the December comparisons.
- Canonical successful translations and `status: "ok"` judges resolve earlier attempt failures; journal line counts are not unresolved-failure counts. Missing/failed cells are excluded, never assigned zero penalty.
- Saved request timing, separate ASR timing, and direct speech session timing have different boundaries. No integrated ASR→LLM end-to-end latency is measured by adding stage durations or rebuilding reports. Unknown historical Astra USD costs remain unknown rather than zero.

## Fresh Collection Is a Different Task

The advanced collection harness is the separate **`prompt-ab-tester`** project. Its Astra backend uses Codex Sign in with ChatGPT access and the versioned compact prompts, with saved model-plus-effort identity `gpt-6-astra-effort-high`. Authentication, model availability, account allowance/credits, translation APIs, local assets, speech adapters, and audio pipelines belong to that collection environment. Fresh collection/rejudgment consumes model/provider usage and requires separate authorization; it is not part of these offline reproduction commands.

This publication repository retains an **older Gemini/Vertex/OpenRouter runner** and historical registries/configuration. That local runner does **not** implement the Astra source backend or all collection adapters. Do not pass `codex-oauth`/Astra flags to it and call that supported fresh reproduction. The historical `.env.example`, llama.cpp helpers, Papago bridge, and old `bench:cli` instructions are for older experiments, not prerequisites for offline Astra reports.

Even a correctly configured fresh source-harness run may differ because of provider drift, nondeterminism, model availability, TTS behavior, and automated judging. The reproducible deliverable here is the saved-evidence publication with explicit lineage, not a promise of identical future service outputs.

## Public Release Packaging

```bash
npm run release:public
npm run release:verify
```

The release builder copies the allowlisted publication tree under `output/public-release/`. Verification reads the packaged tree's own six imports, both composed publications, and the Gemini Live study; it checks their derived artifacts against recomputation, requires the published source/historical artifacts, and scans for private paths and credential-like content. It does not consult the sibling collection checkout or make model calls.

The historical August 12-arm collection retains `run-state.json`, not a `fork-prepared.json` artifact; the separate archived issue-1 fork retains its original fork-preparation evidence.

## Historical Publications

The [historical context study](../experiments/2026-08-gemini35-live-10p-highjudge/ablation/) remains high-effort `google/gemini-3.7-flash:batch`, not Astra. Preserve its 642 matched pairs and combined history-plus-policy condition; do not rejudge or relabel it while regenerating Astra reports.

Older collection/reproduction details remain with their original snapshots:

- [Historical December integrated 23-system comparison](../experiments/2026-12-astra-integrated-23-system/) — preserves the 19 text + four speech roster and the Gemini Live source evidence used in Experiments 2 and 3
- [Historical November integrated 22-system comparison](../experiments/2026-11-astra-integrated-22-system/) — preserves the 19 text + three speech roster and the October Gemini 3.5 Live collection
- [Historical November 11-system speech-input publication](../experiments/2026-11-astra-fullstack-11-system/) — preserves the eight cascade + three all-in-one composition and its matched-635 ranking
- [Historical October integrated 15-system comparison](../experiments/2026-10-astra-integrated-15-system/) — 12 text + three speech systems, headline text on 631 cells; all 15 systems were carried into the November roster
- [Retained November nine-cascade source](../experiments/2026-11-astra-fullstack-9-system/) — unchanged nine-arm collection, 648 matched cells; not current Experiment 2
- [Historical October speech-input comparison](../experiments/2026-10-astra-fullstack-9-system/) — six cascades + three direct translators, 635 matched cells; its Qwen and Soniox direct observations are reused in December
- [September integrated 15-system comparison](../experiments/2026-09-integrated-15-system/)
- [September nine-stack full-stack comparison](../experiments/2026-09-fullstack/) — historical Gemini judge and 618 matched cells, separate from October Astra's 635
- [August high-judge comparison](../experiments/2026-08-gemini35-live-10p-highjudge/)
- [August issue-1 experiment and original reproduction instructions](../experiments/2026-08-issue1-milmmt-e4b-papago-deepseek-0731-archived/README.md#reproduction)
- [April context-v2 experiment](../experiments/2026-04-gemini-context-v2-archived/)

These paths are historical evidence, not alternative current leaderboards. Do not overwrite their source observations or mix their absolute penalties with current Astra results.
